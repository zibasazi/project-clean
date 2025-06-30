
'use client';

import * as React from 'react';
import type { Chat, Message, MockUser } from '@/lib/chat-types';
import { getChatMessages, sendMessage, getOrCreateChat } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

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

  const fetchMessages = React.useCallback(async (id: string) => {
    setLoading(true);
    const fetchedMessages = await getChatMessages(id);
    setMessages(fetchedMessages);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    const initChat = async () => {
        setLoading(true);
        try {
            // First, get or create the chat session to get a stable ID
            const id = await getOrCreateChat(currentUser.uid, chat.companion.uid);
            setChatId(id);
            // Then fetch messages for that ID
            await fetchMessages(id);

            // Set up polling
            const intervalId = setInterval(() => fetchMessages(id), 5000);
            return () => clearInterval(intervalId);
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
  }, [currentUser.uid, chat.companion.uid, fetchMessages, toast]);


  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !chatId) return;

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      senderId: currentUser.uid,
      text,
      timestamp: new Date(),
      type: 'text',
      status: 'sending',
      replyTo: replyTo
        ? {
            messageId: replyTo.id,
            text: replyTo.text,
            senderName:
              messages.find((m) => m.id === replyTo.id)?.senderId ===
              currentUser.uid
                ? currentUser.name
                : chat.companion.name,
          }
        : undefined,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setReplyTo(null);

    const result = await sendMessage({
      chatId,
      senderId: currentUser.uid,
      text,
      type: 'text',
      replyTo: replyTo
        ? {
            messageId: replyTo.id,
            text: replyTo.text,
            senderName:
              messages.find((m) => m.id === replyTo.id)?.senderId ===
              currentUser.uid
                ? currentUser.name
                : chat.companion.name,
          }
        : undefined,
    });

    if (result.success && chatId) {
      await fetchMessages(chatId); // Re-fetch to get the final message
    } else {
      toast({
        title: 'خطا',
        description: result.error,
        variant: 'destructive',
      });
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
    }
  };

  if(loading && !chatId) {
     return (
      <div className="flex flex-col h-full items-center justify-center bg-zinc-800">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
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
