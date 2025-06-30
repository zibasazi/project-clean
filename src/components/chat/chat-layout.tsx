
'use client';

import * as React from 'react';
import type { Message, MockUser } from '@/lib/chat-types';
import { getChatMessages, sendMessage } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';

interface ChatLayoutProps {
  chatId: string;
  currentUser: MockUser;
  companionUser: MockUser;
}

export default function ChatLayout({ chatId, currentUser, companionUser }: ChatLayoutProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const { toast } = useToast();

  const fetchMessages = React.useCallback(async () => {
    setLoading(true);
    const fetchedMessages = await getChatMessages(chatId);
    setMessages(fetchedMessages);
    setLoading(false);
  }, [chatId]);

  React.useEffect(() => {
    fetchMessages();
    // Set up a polling mechanism for pseudo-realtime updates
    const intervalId = setInterval(fetchMessages, 5000); // Poll every 5 seconds
    return () => clearInterval(intervalId);
  }, [fetchMessages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        senderId: currentUser.uid,
        text,
        timestamp: new Date(),
        type: 'text',
        status: 'sending',
        replyTo: replyTo ? {
            messageId: replyTo.id,
            text: replyTo.text,
            senderName: messages.find(m => m.id === replyTo.id)?.senderId === currentUser.uid ? currentUser.name : companionUser.name,
        } : undefined,
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    setReplyTo(null);

    const result = await sendMessage({
      chatId,
      senderId: currentUser.uid,
      text,
      type: 'text',
      replyTo: replyTo ? {
        messageId: replyTo.id,
        text: replyTo.text,
        senderName: messages.find(m => m.id === replyTo.id)?.senderId === currentUser.uid ? currentUser.name : companionUser.name,
      } : undefined,
    });

    if (result.success) {
      await fetchMessages(); // Re-fetch to get the final message with server timestamp
    } else {
      toast({
        title: 'خطا',
        description: result.error,
        variant: 'destructive',
      });
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto bg-card dark:bg-zinc-900 shadow-xl rounded-lg overflow-hidden sm:my-4">
      <ChatHeader user={companionUser} />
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
