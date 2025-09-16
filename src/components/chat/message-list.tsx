'use client';

import * as React from 'react';
import { Message, ChatUser } from '@/lib/chat/types';
import { cn } from '@/lib/utils';
import { MessageBubble } from './message-bubble';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ArrowDown, RefreshCw } from 'lucide-react';
import { CHAT_CONFIG } from '@/lib/chat-config';

interface MessageListProps {
  messages: Message[];
  conversationId: string;
  isLoading?: boolean;
  className?: string;
  currentUserId?: string;
  onUserClick?: (user: ChatUser) => void;
}

export function MessageList({ 
  messages, 
  conversationId, 
  isLoading, 
  className,
  currentUserId,
  onUserClick
}: MessageListProps) {
  const [showScrollToBottom, setShowScrollToBottom] = React.useState(false);
  const [isAtBottom, setIsAtBottom] = React.useState(true);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Group messages by date
  const groupedMessages = React.useMemo(() => {
    const groups: { [key: string]: Message[] } = {};
    
    messages.forEach(message => {
      const date = new Date(message.timestamp).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });

    return Object.entries(groups).map(([date, messages]) => ({
      date,
      messages: messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    }));
  }, [messages]);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setIsAtBottom(true);
    setShowScrollToBottom(false);
  };

  // Handle scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    setIsAtBottom(isNearBottom);
    setShowScrollToBottom(!isNearBottom && messages.length > 0);
  };

  // Auto scroll to bottom on new messages
  React.useEffect(() => {
    if (isAtBottom) {
      scrollToBottom();
    }
  }, [messages.length]);

  // Handle load more messages
  const handleLoadMore = () => {
    // This would typically load more messages from the API
    console.log('Load more messages');
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'امروز';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'دیروز';
    } else {
      return date.toLocaleDateString('fa-IR');
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={cn('relative h-full', className)}>
      <ScrollArea
        ref={scrollAreaRef}
        className="h-full"
        onScrollCapture={handleScroll}
      >
        <div className="p-4 space-y-4">
          {/* Load More Button */}
          {messages.length >= CHAT_CONFIG.messages.paginationLimit && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadMore}
                disabled={isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                بارگذاری پیام‌های بیشتر
              </Button>
            </div>
          )}

          {/* Messages */}
          {groupedMessages.map(({ date, messages: dayMessages }) => (
            <div key={date} className="space-y-2">
              {/* Date Separator */}
              <div className="flex items-center justify-center">
                <div className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
                  {formatDate(date)}
                </div>
              </div>

              {/* Messages for this date */}
              {dayMessages.map((message, index) => {
                const prevMessage = index > 0 ? dayMessages[index - 1] : null;
                const nextMessage = index < dayMessages.length - 1 ? dayMessages[index + 1] : null;
                
                const isOwn = currentUserId ? message.senderId === currentUserId : false;
                const showAvatar = !isOwn && (
                  !prevMessage || 
                  prevMessage.senderId !== message.senderId ||
                  new Date(message.timestamp).getTime() - new Date(prevMessage.timestamp).getTime() > 5 * 60 * 1000 // 5 minutes
                );

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isOwn={isOwn}
                    showAvatar={showAvatar}
                    onUserClick={onUserClick}
                  />
                );
              })}
            </div>
          ))}

          {/* Messages End Marker */}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Scroll to Bottom Button */}
      {showScrollToBottom && (
        <div className="absolute bottom-4 right-4 z-10">
          <Button
            variant="secondary"
            size="sm"
            onClick={scrollToBottom}
            className="h-10 w-10 p-0 rounded-full shadow-lg"
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && messages.length > 0 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span className="text-sm">در حال بارگذاری...</span>
          </div>
        </div>
      )}
    </div>
  );
}
