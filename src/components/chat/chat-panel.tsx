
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
        // The optimistic message is no longer needed here, the listener will update the UI.
    } catch (err: any) {
        toast({
            title: 'خطا در ارسال پیام',
            description: err.message,
            variant: 'destructive',
        });
    }
  };

  const uploadFile = (file: File, onProgress: (progress: number) => void): Promise<string> => {
    return new Promise((resolve, reject) => {
        if (!conversation.id || !currentUser) {
            return reject(new Error("اطلاعات کاربر یا گفتگو نامعتبر است."));
        }
        
        const MAX_FILE_SIZE_MB = 10;
        const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
        const ALLOWED_TYPES = ['image', 'video', 'audio'];
        const fileType = file.type.split('/')[0];

        if (!ALLOWED_TYPES.includes(fileType)) {
            return reject(new Error("فقط فایل‌های تصویری، ویدیویی یا صوتی مجاز هستند."));
        }
        
        if (file.size > MAX_FILE_SIZE_BYTES) {
            return reject(new Error(`حجم فایل بیش از ${MAX_FILE_SIZE_MB} مگابایت است.`));
        }

        const storageRef = ref(storage, `chat_media/${conversation.id}/${Date.now()}_${file.name}`);
        
        const metadata = {
            contentType: file.type || 'application/octet-stream'
        };
        
        const uploadTask = uploadBytesResumable(storageRef, file, metadata);

        uploadTask.on('state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                onProgress(Math.round(progress));
            },
            (error) => {
                console.error("Firebase Storage Upload failed:", error.code, error.message);
                let description = "مشکلی در آپلود فایل به وجود آمد.";
                switch (error.code) {
                    case 'storage/unauthorized':
                        description = "شما اجازه آپلود فایل را ندارید."; break;
                    case 'storage/retry-limit-exceeded':
                         description = "زمان تلاش مجدد برای عملیات به پایان رسید. (خطای شبکه)"; break;
                    default:
                        description = "یک خطای ناشناخته رخ داد. اتصال اینترنت خود را بررسی کنید."; break;
                }
                reject(new Error(description));
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve(downloadURL);
                } catch (err) {
                    reject(new Error("خطا در دریافت لینک دانلود."));
                }
            }
        );
    });
  };
  
   const handleSendMediaMessage = async (downloadURL: string, fileType: 'image' | 'video' | 'audio') => {
      try {
          await sendMessage({
              conversationId: conversation.id,
              senderId: currentUser.uid,
              text: '',
              type: fileType,
              mediaUrl: downloadURL,
              replyTo: null,
          });
      } catch (err: any) {
          toast({
              title: 'خطا در ارسال پیام',
              description: "مشکلی در ارسال پیام مدیا به وجود آمد.",
              variant: 'destructive',
          });
      }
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
        onSendMedia={handleSendMediaMessage}
        uploadFile={uploadFile}
        replyTo={replyTo}
        onClearReply={() => setReplyTo(null)}
      />
    </div>
  );
}
