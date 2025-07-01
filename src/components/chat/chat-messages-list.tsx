
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import type { Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessagesListProps {
  messages: Message[];
  currentUser: UserProfile;
  loading: boolean;
  onReply: (message: Message) => void;
}

export function ChatMessagesList({ messages, currentUser, loading, onReply }: ChatMessagesListProps) {
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport) {
      // A small timeout allows the DOM to update before we scroll
      setTimeout(() => {
        viewport.scrollTop = viewport.scrollHeight;
      }, 10);
    }
  }, [messages, loading]);

  const getGroupedMessages = () => {
    if (!messages) return [];
    return messages.reduce((acc, message, index) => {
      const prevMessage = messages[index - 1];
      const isSameSender = prevMessage && prevMessage.senderId === message.senderId;
      const isOwn = message.senderId === currentUser.uid;

      if (isSameSender) {
        acc[acc.length - 1].messages.push(message);
      } else {
        acc.push({
          senderId: message.senderId,
          isOwnMessage: isOwn,
          messages: [message],
        });
      }
      return acc;
    }, [] as Array<{ senderId: string; isOwnMessage: boolean; messages: Message[] }>);
  };
  
  const groupedMessages = getGroupedMessages();

  return (
    <ScrollArea
      className="flex-1 bg-zinc-800"
      ref={scrollAreaRef}
    >
        <div 
          className="h-full w-full" 
          ref={viewportRef}
          role="log"
          aria-live="polite"
        >
          <div className="p-4 space-y-1">
            {loading && messages.length === 0 && (
              <div className="flex justify-center items-center h-full py-10">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            )}
            {!loading && messages.length === 0 && (
              <div className="text-center text-zinc-400 py-10">
                <p>هنوز پیامی رد و بدل نشده است.</p>
                <p className="text-xs mt-1">اولین پیام را شما ارسال کنید!</p>
              </div>
            )}

            {groupedMessages.map((group, groupIndex) => (
                <div key={groupIndex} className={cn("flex flex-col", group.isOwnMessage ? 'items-start' : 'items-end')}>
                     {group.messages.map((message, messageIndex) => (
                        <MessageBubble
                            key={message.id}
                            message={message}
                            isOwnMessage={group.isOwnMessage}
                            onReply={() => onReply(message)}
                            isFirstInGroup={messageIndex === 0}
                            isLastInGroup={messageIndex === group.messages.length - 1}
                        />
                     ))}
                </div>
            ))}

          </div>
        </div>
    </ScrollArea>
  );
}
