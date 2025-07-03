
'use client';

import * as React from 'react';
import type { Chat, Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface ChatPanelProps {
  chat: Chat;
  currentUser: UserProfile;
  onBack?: () => void;
}

export function ChatPanel({ chat, currentUser, onBack }: ChatPanelProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if (!chat.id) {
      setLoading(false);
      return;
    };

    setLoading(true);
    const messagesQuery = query(collection(db, `chats/${chat.id}/messages`), orderBy('timestamp', 'asc'));
    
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
                status: 'sent' // Assume sent once received from Firestore
            } as Message;
        });
        setMessages(fetchedMessages);
        setLoading(false);
    }, (error) => {
        console.error("Chat snapshot error:", error);
        toast({ title: "خطا", description: "ارتباط با سرور چت قطع شد.", variant: "destructive" });
        setLoading(false);
    });

    // Cleanup the listener when the component unmounts or dependencies change
    return () => {
      unsubscribe();
    };
  }, [chat.id, toast]);


  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !chat.id) return;

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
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
          chatId: chat.id,
          senderId: currentUser.uid,
          text,
          replyTo: currentReplyTo ? {
              messageId: currentReplyTo.id,
              text: currentReplyTo.text,
              senderName: currentReplyTo.senderId === currentUser.uid ? currentUser.displayName || 'شما' : chat.companion.displayName || 'کاربر'
          } : null,
        });
    } catch (err: any) {
        // Revert optimistic update on failure
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد. پیام شما ارسال نشد."
            : "مشکلی در ارسال پیام پیش آمد.";
        toast({
            title: 'خطا در ارسال پیام',
            description,
            variant: 'destructive',
        });
    }
  };

  if(loading && messages.length === 0) {
     return (
      <div className="flex flex-col h-full items-center justify-center bg-zinc-800">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <p className="text-sm text-zinc-400 mt-2">در حال بارگذاری گفتگو...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-zinc-800">
      <ChatHeader user={chat.companion} onBack={onBack} />
      <ChatMessagesList
        messages={messages}
        currentUser={currentUser}
        loading={loading && messages.length === 0}
        onReply={setReplyTo}
      />
      <ChatInput
        onSendMessage={handleSendMessage}
        replyTo={replyTo}
        onClearReply={() => setReplyTo(null)}
      />
    </div>
  );
}
