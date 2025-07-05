
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import type { Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/lib/chat-types';

interface ChatMessagesListProps {
  messages: Message[];
  conversation: Conversation;
  currentUser: UserProfile;
  loading: boolean;
  onReply: (message: Message) => void;
}

export function ChatMessagesList({ messages, conversation, currentUser, loading, onReply }: ChatMessagesListProps) {
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport) {
      setTimeout(() => {
        viewport.scrollTop = viewport.scrollHeight;
      }, 10);
    }
  }, [messages, loading]);
  
  const companion = conversation.participants.find(p => p !== currentUser.uid);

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
      className="flex-1 bg-card"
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
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {!loading && messages.length === 0 && (
              <div className="text-center text-muted-foreground py-10">
                <p>هنوز پیامی رد و بدل نشده است.</p>
                <p className="text-xs mt-1">اولین پیام را شما ارسال کنید!</p>
              </div>
            )}

            {groupedMessages.map((group, groupIndex) => (
                <div key={groupIndex} className={cn("flex flex-col", group.isOwnMessage ? 'items-end' : 'items-start')}>
                     {group.messages.map((message, messageIndex) => {
                        const isRead = companion ? message.readBy.includes(companion) : false;
                        return (
                            <MessageBubble
                                key={message.id}
                                message={message}
                                isOwnMessage={group.isOwnMessage}
                                onReply={() => onReply(message)}
                                isFirstInGroup={messageIndex === 0}
                                isLastInGroup={messageIndex === group.messages.length - 1}
                                isRead={isRead}
                            />
                        )
                     })}
                </div>
            ))}

          </div>
        </div>
    </ScrollArea>
  );
}
