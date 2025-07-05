
'use client';

import * as React from 'react';
import type { Conversation, Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp, writeBatch, doc } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useInView } from 'react-intersection-observer';

interface ChatPanelProps {
  conversation: Conversation;
  currentUser: UserProfile;
  onBack?: () => void;
}

export function ChatPanel({ conversation, currentUser, onBack }: ChatPanelProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const { toast } = useToast();
  
  const { ref: topMessageRef, inView } = useInView();

  // Mark messages as read when they come into view
  React.useEffect(() => {
    if (inView && messages.length > 0) {
      const unreadMessages = messages.filter(
        (m) => m.senderId !== currentUser.uid && !m.readBy.includes(currentUser.uid)
      );
      if (unreadMessages.length > 0) {
        const batch = writeBatch(db);
        unreadMessages.forEach((message) => {
          const messageRef = doc(db, `conversations/${conversation.id}/messages`, message.id);
          batch.update(messageRef, {
            readBy: [...message.readBy, currentUser.uid],
          });
        });
        batch.commit().catch(console.error);
      }
    }
  }, [inView, messages, currentUser.uid, conversation.id]);


  React.useEffect(() => {
    if (!conversation.id) {
      setLoading(false);
      return;
    };

    setLoading(true);
    const messagesQuery = query(collection(db, `conversations/${conversation.id}/messages`), orderBy('timestamp', 'asc'));
    
    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
        const fetchedMessages = querySnapshot.docs.map(docSnap => {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                senderId: data.senderId,
                text: data.text,
                timestamp: (data.timestamp as Timestamp)?.toDate() || new Date(),
                type: data.type,
                replyTo: data.replyTo,
                mediaUrl: data.mediaUrl,
                status: 'sent', // Default to sent, read status is handled separately
                readBy: data.readBy || [],
            } as Message;
        });
        setMessages(fetchedMessages);
        setLoading(false);
    }, (error) => {
        console.error("Conversation snapshot error:", error);
        toast({ title: "خطا", description: "ارتباط با سرور چت قطع شد.", variant: "destructive" });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [conversation.id, toast]);


  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !conversation.id) return;

    const currentReplyTo = replyTo; // Capture reply state at the time of sending
    setReplyTo(null); // Clear reply state immediately for next message

    const optimisticMessage: Message = {
      id: `temp-text-${Date.now()}`,
      senderId: currentUser.uid,
      text,
      timestamp: new Date(),
      type: 'text',
      status: 'sending',
      replyTo: currentReplyTo || undefined,
      readBy: [currentUser.uid],
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
        await sendMessage({
          conversationId: conversation.id,
          senderId: currentUser.uid,
          text,
          type: 'text',
          replyTo: currentReplyTo ? {
              messageId: currentReplyTo.id,
              text: currentReplyTo.text || '',
              senderName: currentReplyTo.senderId === currentUser.uid ? currentUser.displayName || 'شما' : conversation.companion.displayName || 'کاربر'
          } : null,
        });
        // The optimistic message will be replaced by the real one from the snapshot listener.
    } catch (err: any) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
        toast({
            title: 'خطا در ارسال پیام',
            description: err.message,
            variant: 'destructive',
        });
    }
  };

  const handleSendMedia = async (file: File) => {
    if (!conversation.id || !currentUser) return;
    
    const MAX_FILE_SIZE_MB = 10;
    const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
    const ALLOWED_TYPES = ['image', 'video', 'audio'];
    const fileType = file.type.split('/')[0];

    if (!ALLOWED_TYPES.includes(fileType)) {
        toast({ title: "فرمت نامعتبر", description: "فقط فایل‌های تصویری، ویدیویی یا صوتی مجاز هستند.", variant: "destructive"});
        return;
    }
    
    if (file.size > MAX_FILE_SIZE_BYTES) {
        toast({ title: "حجم فایل زیاد است", description: `حداکثر حجم مجاز برای فایل ${MAX_FILE_SIZE_MB} مگابایت است.`, variant: "destructive"});
        return;
    }

    const tempId = `temp-media-${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempId,
      senderId: currentUser.uid,
      text: `در حال آپلود ${fileType === 'image' ? 'تصویر' : fileType === 'video' ? 'ویدیو' : 'صدا'}...`,
      timestamp: new Date(),
      type: fileType as 'image' | 'video' | 'audio',
      status: 'uploading',
      progress: 0,
      mediaUrl: URL.createObjectURL(file),
      readBy: [currentUser.uid],
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    const storageRef = ref(storage, `chat_media/${conversation.id}/${Date.now()}_${file.name}`);
    
    const metadata = {
        contentType: file.type || 'application/octet-stream'
    };
    
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on('state_changed',
        (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setMessages(prev => prev.map(msg => 
                msg.id === tempId ? { ...msg, progress: Math.round(progress) } : msg
            ));
        },
        (error) => {
            console.error("Firebase Storage Upload failed:", error.code, error.message);
            setMessages((prev) => prev.filter((m) => m.id !== tempId));
            
            let description = "مشکلی در آپلود فایل به وجود آمد. لطفاً دوباره تلاش کنید.";
            switch (error.code) {
                case 'storage/unauthorized':
                    description = "شما اجازه آپلود فایل را ندارید. لطفاً از حساب کاربری خود خارج و دوباره وارد شوید.";
                    break;
                case 'storage/canceled':
                    description = "آپلود فایل لغو شد.";
                    break;
                case 'storage/object-not-found':
                    description = "فایل مورد نظر یافت نشد.";
                    break;
                case 'storage/quota-exceeded':
                    description = "فضای ذخیره‌سازی شما پر شده است.";
                    break;
                case 'storage/retry-limit-exceeded':
                     description = "زمان تلاش مجدد برای عملیات به پایان رسید، لطفاً دوباره امتحان کنید. (این خطا ممکن است به دلیل مشکلات شبکه یا قوانین فضای ذخیره‌سازی باشد).";
                     break;
                case 'storage/unknown':
                default:
                    description = "یک خطای ناشناخته رخ داد. اتصال اینترنت خود را بررسی کنید.";
                    break;
            }
            toast({ title: 'خطا در آپلود فایل', description, variant: 'destructive' });
        },
        async () => {
            try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                await sendMessage({
                    conversationId: conversation.id,
                    senderId: currentUser.uid,
                    text: '',
                    type: fileType as 'image' | 'video' | 'audio',
                    mediaUrl: downloadURL,
                    replyTo: null, // Replies not attached to media
                });
                // Optimistic message will be replaced by the real one from the snapshot listener,
                // so we can remove it now to avoid duplicates.
                setMessages((prev) => prev.filter((m) => m.id !== tempId));

            } catch (err: any) {
                console.error("Error sending media message:", err);
                setMessages((prev) => prev.filter((m) => m.id !== tempId));
                toast({
                    title: 'خطا در ارسال پیام',
                    description: "مشکلی در ارسال پیام مدیا به وجود آمد.",
                    variant: 'destructive',
                });
            }
        }
    );
  };


  if(loading && messages.length === 0) {
     return (
      <div className="flex flex-col h-full items-center justify-center bg-card">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground mt-2">در حال بارگذاری گفتگو...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card" ref={topMessageRef}>
      <ChatHeader conversation={conversation} onBack={onBack} />
      <ChatMessagesList
        messages={messages}
        conversation={conversation}
        currentUser={currentUser}
        loading={loading && messages.length === 0}
        onReply={setReplyTo}
      />
      <ChatInput
        onSendMessage={handleSendMessage}
        onSendMedia={handleSendMedia}
        replyTo={replyTo}
        onClearReply={() => setReplyTo(null)}
      />
    </div>
  );
}
