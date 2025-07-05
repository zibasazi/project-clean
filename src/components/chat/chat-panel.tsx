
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
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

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
                status: 'sent'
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

    const optimisticMessage: Message = {
      id: `temp-text-${Date.now()}`,
      senderId: currentUser.uid,
      text,
      timestamp: new Date(),
      type: 'text',
      status: 'sending',
      replyTo: replyTo || undefined,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    const currentReplyTo = replyTo;
    setReplyTo(null);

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
    if (!conversation.id) return;
    const fileType = file.type.split('/')[0] as 'image' | 'video' | 'audio';
    
    if (!['image', 'video', 'audio'].includes(fileType)) {
        toast({ title: "خطا", description: "فرمت فایل پشتیبانی نمی‌شود.", variant: "destructive"});
        return;
    }

    const tempId = `temp-media-${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempId,
      senderId: currentUser.uid,
      text: `در حال آپلود ${fileType === 'image' ? 'تصویر' : fileType === 'video' ? 'ویدیو' : 'صدا'}...`,
      timestamp: new Date(),
      type: fileType,
      status: 'uploading',
      progress: 0,
      mediaUrl: URL.createObjectURL(file), // Show a local preview
      replyTo: replyTo || undefined,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    const currentReplyTo = replyTo;
    setReplyTo(null);

    const storageRef = ref(storage, `chat_media/${conversation.id}/${Date.now()}_${file.name}`);
    
    const metadata = {
      contentType: file.type,
    };
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on('state_changed',
        (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setMessages(prev => prev.map(msg => 
                msg.id === tempId ? { ...msg, progress: progress } : msg
            ));
        },
        (error) => {
            console.error("Upload failed:", error);
            setMessages((prev) => prev.filter((m) => m.id !== tempId));
            toast({
                title: 'خطا در آپلود فایل',
                description: "مشکلی در آپلود فایل به وجود آمد. لطفاً دوباره تلاش کنید.",
                variant: 'destructive',
            });
        },
        async () => {
            try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                await sendMessage({
                    conversationId: conversation.id,
                    senderId: currentUser.uid,
                    text: '',
                    type: fileType,
                    mediaUrl: downloadURL,
                    replyTo: currentReplyTo ? {
                        messageId: currentReplyTo.id,
                        text: currentReplyTo.text || '',
                        senderName: currentReplyTo.senderId === currentUser.uid ? currentUser.displayName || 'شما' : conversation.companion.displayName || 'کاربر'
                    } : null,
                });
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
    <div className="flex flex-col h-full bg-card">
      <ChatHeader conversation={conversation} onBack={onBack} />
      <ChatMessagesList
        messages={messages}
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
