// Chat Messages List Component
// This component displays the list of messages in a conversation

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { MessageBubble } from './message-bubble';
import { TypingIndicator } from './typing-indicator';
import { Loader2 } from 'lucide-react';
import type { Message } from '@/lib/chat/types';

interface ChatMessagesListProps {
  conversationId: string;
  className?: string;
}

export function ChatMessagesList({ conversationId, className }: ChatMessagesListProps) {
  const { 
    messages, 
    isLoading, 
    typingUsers, 
    currentUser, 
    markMessageAsRead,
    loadMessages 
  } = useChatContext();
  
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Load messages when conversation changes
  useEffect(() => {
    if (conversationId) {
      loadMessages(conversationId);
    }
  }, [conversationId, loadMessages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark messages as read when they come into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id');
            if (messageId) {
              markMessageAsRead(messageId);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    const messageElements = document.querySelectorAll('[data-message-id]');
    messageElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [messages, markMessageAsRead]);

  // Load more messages when scrolling to top
  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = e.currentTarget;
    
    if (scrollTop === 0 && hasMore && !loadingMore) {
      setLoadingMore(true);
      try {
        // Load more messages (this would need to be implemented in the service)
        // await loadMessages(conversationId, messages.length + 20);
        setHasMore(false); // For now, disable infinite scroll
      } catch (error) {
        console.error('Error loading more messages:', error);
      } finally {
        setLoadingMore(false);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatMessageTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) { // Less than 1 minute
      return 'الآن';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes} دقیقه پیش`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours} ساعت پیش`;
    } else {
      return date.toLocaleDateString('fa-IR');
    }
  };

  const groupMessagesByDate = (messages: Message[]): { [date: string]: Message[] } => {
    const groups: { [date: string]: Message[] } = {};
    
    messages.forEach((message) => {
      const date = new Date(message.timestamp).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return groups;
  };

  const groupedMessages = groupMessagesByDate(messages);

  if (isLoading && messages.length === 0) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری پیام‌ها...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={messagesContainerRef}
      className={`flex flex-col h-full overflow-y-auto ${className}`}
      onScroll={handleScroll}
    >
      {/* Loading more indicator */}
      {loadingMore && (
        <div className="flex justify-center p-4">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Messages grouped by date */}
      {Object.entries(groupedMessages).map(([date, dateMessages]) => (
        <div key={date} className="space-y-2">
          {/* Date separator */}
          <div className="flex justify-center">
            <div className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
              {new Date(date).toLocaleDateString('fa-IR')}
            </div>
          </div>
          
          {/* Messages for this date */}
          {dateMessages.map((message, index) => {
            const isConsecutive = index > 0 && 
              dateMessages[index - 1].senderId === message.senderId &&
              (message.timestamp - dateMessages[index - 1].timestamp) < 300000; // 5 minutes
            
            return (
              <div
                key={message.id}
                data-message-id={message.id}
                className={`${isConsecutive ? 'mt-1' : 'mt-4'}`}
              >
                <MessageBubble
                  message={message}
                  isOwn={message.senderId === currentUser?.id}
                  showAvatar={!isConsecutive}
                  showTime={!isConsecutive || index === dateMessages.length - 1}
                  timeString={formatMessageTime(message.timestamp)}
                />
              </div>
            );
          })}
        </div>
      ))}

      {/* Typing indicators */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-2">
          <TypingIndicator users={typingUsers} />
        </div>
      )}

      {/* Scroll to bottom button */}
      {messages.length > 0 && (
        <div className="sticky bottom-4 flex justify-end pr-4">
          <button
            onClick={scrollToBottom}
            className="bg-primary text-primary-foreground rounded-full p-2 shadow-lg hover:bg-primary/90 transition-colors"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Empty state */}
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            شروع گفتگو
          </h3>
          <p className="text-sm text-muted-foreground">
            پیام اول خود را ارسال کنید تا گفتگو را شروع کنید
          </p>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}