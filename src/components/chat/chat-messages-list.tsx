
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import type { Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/lib/chat-types';
import { useInView } from 'react-intersection-observer';
import dayjs from 'dayjs';

type MessageGroup = { type: 'message'; group: { senderId: string; isOwnMessage: boolean; messages: Message[] } } | { type: 'date_separator'; date: string };

const DateSeparator = ({ date }: { date: string }) => (
    <div className="text-center text-xs text-muted-foreground my-4">
        <span className="bg-background px-2 rounded-full border">{date}</span>
    </div>
);

export function ChatMessagesList({ 
    messages, 
    conversation, 
    currentUser, 
    loading, 
    hasMore, 
    onLoadMore 
}: {
    messages: Message[],
    conversation: Conversation,
    currentUser: UserProfile,
    loading: boolean,
    hasMore: boolean,
    onLoadMore: () => void,
}) {
    const { ref: loadMoreRef, inView } = useInView({ threshold: 0.5 });
    const viewportRef = React.useRef<HTMLDivElement>(null);
    const [isLoadingMore, setIsLoadingMore] = React.useState(false);
    const bottomRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    React.useEffect(() => {
        const load = async () => {
            if (inView && hasMore && !isLoadingMore) {
                setIsLoadingMore(true);
                await onLoadMore();
                setIsLoadingMore(false);
            }
        };
        load();
    }, [inView, hasMore, isLoadingMore, onLoadMore]);
  
  const companion = conversation.participants.find(p => p !== currentUser.uid);

  const getGroupedMessages = (): MessageGroup[] => {
    if (!messages) return [];
    
    let lastDate: string | null = null;
    const result: MessageGroup[] = [];

    const reversedMessages = [...messages].reverse();

    reversedMessages.forEach((message, index) => {
        const messageDate = dayjs(message.timestamp);
        let dateString: string;

        if (dayjs().isSame(messageDate, 'day')) {
            dateString = 'امروز';
        } else if (dayjs().subtract(1, 'day').isSame(messageDate, 'day')) {
            dateString = 'دیروز';
        } else {
            dateString = messageDate.format('dddd, D MMMM');
        }

        if (dateString !== lastDate) {
            result.unshift({ type: 'date_separator', date: dateString });
            lastDate = dateString;
        }
        
        const prevMessage = reversedMessages[index - 1];
        const isSameSenderAsPrev = prevMessage && prevMessage.senderId === message.senderId;
        const lastGroup = result[0];

        if (lastGroup?.type === 'message' && isSameSenderAsPrev) {
             lastGroup.group.messages.unshift(message);
        } else {
            result.unshift({
                type: 'message',
                group: {
                    senderId: message.senderId,
                    isOwnMessage: message.senderId === currentUser.uid,
                    messages: [message],
                }
            });
        }
    });

    return result.reverse();
  };
  
  const groupedMessages = getGroupedMessages();

  return (
    <ScrollArea className="flex-1 bg-card" viewportRef={viewportRef}>
        <div className="p-4 space-y-1">
             {hasMore && (
                <div ref={loadMoreRef} className="flex justify-center py-4">
                    {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
                </div>
            )}
            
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

            {groupedMessages.map((item, index) => {
                if (item.type === 'date_separator') {
                    return <DateSeparator key={`date-${item.date}-${index}`} date={item.date} />;
                }
                const { group } = item;
                return (
                    <div key={`group-${index}`} className={cn("flex flex-col", group.isOwnMessage ? 'items-end' : 'items-start')}>
                         {group.messages.map((message, messageIndex) => {
                            const isRead = companion ? (message.readBy || []).includes(companion) : false;
                            return (
                                <MessageBubble
                                    key={message.id}
                                    message={message}
                                    isOwnMessage={group.isOwnMessage}
                                    isFirstInGroup={messageIndex === 0}
                                    isLastInGroup={messageIndex === group.messages.length - 1}
                                    isRead={isRead}
                                />
                            )
                         })}
                    </div>
                );
            })}
          <div ref={bottomRef} />
        </div>
    </ScrollArea>
  );
}
