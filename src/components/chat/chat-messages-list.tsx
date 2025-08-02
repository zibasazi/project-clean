
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import type { Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PopulatedConversation } from '@/lib/chat-types';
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
    onLoadMore,
    onStartEdit,
    onStartReply,
    activeMessageId,
    setActiveMessageId,
}: {
    messages: Message[],
    conversation: PopulatedConversation,
    currentUser: UserProfile,
    loading: boolean,
    hasMore: boolean,
    onLoadMore: () => void,
    onStartEdit: (message: Message) => void,
    onStartReply: (message: Message) => void,
    activeMessageId: string | null;
    setActiveMessageId: (id: string | null) => void;
}) {
    const { ref: loadMoreRef, inView } = useInView({ threshold: 0.5 });
    const viewportRef = React.useRef<HTMLDivElement>(null);
    const [isLoadingMore, setIsLoadingMore] = React.useState(false);
    const bottomRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        // Scroll to bottom on initial load or when a new message is added by the user
        if (messages.length > 0 && messages[messages.length - 1].senderId === currentUser.uid) {
           bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        } else if (loading && messages.length === 0) {
            bottomRef.current?.scrollIntoView();
        }
    }, [messages, currentUser.uid, loading]);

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
  
  const companionId = Object.keys(conversation.participantIds).find(p => p !== currentUser.uid);

  const getGroupedMessages = React.useCallback((): MessageGroup[] => {
    if (!messages || messages.length === 0) return [];
    
    const result: MessageGroup[] = [];
    let lastDate: string | null = null;
    let currentGroup: Message[] = [];

    for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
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
            if (currentGroup.length > 0) {
                 result.push({
                    type: 'message',
                    group: {
                        senderId: currentGroup[0].senderId,
                        isOwnMessage: currentGroup[0].senderId === currentUser.uid,
                        messages: [...currentGroup],
                    }
                });
                currentGroup = [];
            }
            result.push({ type: 'date_separator', date: dateString });
            lastDate = dateString;
        }
        
        const prevMessage = messages[i - 1];
        const isSameSender = prevMessage && prevMessage.senderId === message.senderId;
        const timeDiff = prevMessage ? messageDate.diff(dayjs(prevMessage.timestamp), 'minute') : Infinity;

        if (isSameSender && timeDiff < 5) {
            currentGroup.push(message);
        } else {
            if (currentGroup.length > 0) {
                result.push({
                    type: 'message',
                    group: {
                        senderId: currentGroup[0].senderId,
                        isOwnMessage: currentGroup[0].senderId === currentUser.uid,
                        messages: [...currentGroup],
                    }
                });
            }
            currentGroup = [message];
        }
    }

    if (currentGroup.length > 0) {
        result.push({
            type: 'message',
            group: {
                senderId: currentGroup[0].senderId,
                isOwnMessage: currentGroup[0].senderId === currentUser.uid,
                messages: [...currentGroup],
            }
        });
    }

    return result;
  }, [messages, currentUser.uid]);
  
  const groupedMessages = getGroupedMessages();

  return (
    <ScrollArea className="flex-1 bg-card" viewportRef={viewportRef} onClick={() => setActiveMessageId(null)}>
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
                    <div key={`group-${index}-${group.messages[0].id}`} className={cn("flex flex-col gap-0.5", group.isOwnMessage ? 'items-end' : 'items-start')} onClick={(e) => e.stopPropagation()}>
                         {group.messages.map((message, messageIndex) => {
                            const isRead = companionId ? message.readBy?.[companionId] === true : false;
                            return (
                                <MessageBubble
                                    key={message.id}
                                    message={message}
                                    isOwnMessage={group.isOwnMessage}
                                    isFirstInGroup={messageIndex === 0}
                                    isLastInGroup={messageIndex === group.messages.length - 1}
                                    isRead={isRead}
                                    isActive={activeMessageId === message.id}
                                    onActivate={() => setActiveMessageId(message.id)}
                                    onStartEdit={onStartEdit}
                                    onStartReply={onStartReply}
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
