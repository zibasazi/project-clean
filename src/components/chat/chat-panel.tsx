
'use client';

import * as React from 'react';
import type { Chat, Message, MockUser } from '@/lib/chat-types';
import { getOrCreateChat, sendMessage } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface ChatPanelProps {
  chat: Chat;
  currentUser: MockUser;
}

export function ChatPanel({ chat, currentUser }: ChatPanelProps) {
  const [chatId, setChatId] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    let unsubscribe: () => void = () => {};
    
    const initChat = async () => {
        setLoading(true);
        try {
            // Get or create the chat session to get a stable ID
            const id = await getOrCreateChat(currentUser.uid, chat.companion.uid);
            setChatId(id);

            // Set up a real-time listener for messages
            const messagesQuery = query(collection(db, `chats/${id}/messages`), orderBy('timestamp', 'asc'));
            
            unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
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

        } catch(e) {
            console.error(e);
            toast({
                title: "خطا در بارگذاری چت",
                description: "امکان برقراری ارتباط با سرور چت وجود ندارد.",
                variant: 'destructive'
            })
            setLoading(false);
        }
    }

    initChat();

    // Cleanup the listener when the component unmounts or dependencies change
    return () => {
      unsubscribe();
    };
  }, [currentUser.uid, chat.companion.uid, toast]);


  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !chatId) return;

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

    const result = await sendMessage({
      chatId,
      senderId: currentUser.uid,
      text,
      replyTo: currentReplyTo ? {
          messageId: currentReplyTo.id,
          text: currentReplyTo.text,
          senderName: currentReplyTo.senderId === currentUser.uid ? currentUser.name : chat.companion.name
      } : null,
    });

    if (!result.success) {
      toast({
        title: 'خطا در ارسال پیام',
        description: result.error,
        variant: 'destructive',
      });
      // Revert optimistic update on failure
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
    }
  };

  if(loading && !chatId) {
     return (
      <div className="flex flex-col h-full items-center justify-center bg-zinc-800">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <p className="text-sm text-zinc-400 mt-2">در حال بارگذاری گفتگو...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-zinc-800">
      <ChatHeader user={chat.companion} />
      <ChatMessagesList
        messages={messages}
        currentUser={currentUser}
        loading={loading}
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
