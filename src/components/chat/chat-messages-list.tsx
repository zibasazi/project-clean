
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import type { Message, MockUser } from '@/lib/chat-types';
import { Loader2 } from 'lucide-react';

interface ChatMessagesListProps {
  messages: Message[];
  currentUser: MockUser;
  loading: boolean;
  onReply: (message: Message) => void;
}

export function ChatMessagesList({ messages, currentUser, loading, onReply }: ChatMessagesListProps) {
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1" ref={scrollAreaRef}>
      <div className="p-4 space-y-4">
        {loading && messages.length === 0 && (
          <div className="flex justify-center items-center h-full py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {!loading && messages.length === 0 && (
          <div className="text-center text-muted-foreground py-10">
            <p>هنوز پیامی رد و بدل نشده است.</p>
            <p className="text-xs mt-1">اولین پیام را شما ارسال کنید!</p>
          </div>
        )}
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={message.senderId === currentUser.uid}
            onReply={() => onReply(message)}
            senderName={message.senderId === currentUser.uid ? currentUser.name : 'Companion'}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
