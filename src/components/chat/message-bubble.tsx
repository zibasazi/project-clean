
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns';
import { Check, CheckCheck, Clock, Reply } from 'lucide-react';
import { motion } from 'framer-motion';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
}

const truncateText = (text: string, length: number) => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

export function MessageBubble({
  message,
  isOwnMessage,
  isFirstInGroup,
  isLastInGroup,
  onReply,
}: MessageBubbleProps) {
  
  const bubbleClasses = cn(
    'relative w-fit max-w-xs sm:max-w-sm px-3 py-2 shadow-sm group',
    'rounded-2xl', 
    isOwnMessage
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted text-foreground',
    isOwnMessage && 'rounded-bl-md',
    !isOwnMessage && 'rounded-br-md'
  );

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="h-3 w-3" />;
      case 'sent':
        return <Check className="h-3 w-3" />;
      case 'read':
        return <CheckCheck className="h-3 w-3" />;
      default:
        return isOwnMessage ? <Check className="h-3 w-3" /> : null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex flex-col max-w-full group',
        isOwnMessage ? 'items-start' : 'items-end'
      )}
    >
      <div className={cn('flex items-center gap-2', isOwnMessage ? 'flex-row' : 'flex-row-reverse')}>
        <div className={bubbleClasses}>
          {/* Reply button - shown on hover */}
          <button 
              onClick={(e) => { e.stopPropagation(); onReply(); }} 
              className={cn(
                "absolute top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/10 text-white/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity",
                 isOwnMessage ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2"
              )}
              aria-label="پاسخ به این پیام"
          >
              <Reply className="w-4 h-4" />
          </button>

          {/* Reply context block */}
          {message.replyTo && (
            <div className={cn(
                "border-l-2 pl-2 mb-1.5 text-xs opacity-90 cursor-pointer",
                isOwnMessage ? "border-primary-foreground/50" : "border-primary"
              )}>
              <p className={cn("font-semibold", isOwnMessage ? "text-primary-foreground" : "text-primary")}>{message.replyTo.senderName}</p>
              <p>{truncateText(message.replyTo.text, 40)}</p>
            </div>
          )}
          
          {/* Main message text */}
          <div className="flex items-end gap-2">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
          </div>
        </div>
      </div>
       {/* Timestamp and status - shown below the bubble */}
      <div className={cn("px-2 text-xs select-none text-muted-foreground/70 flex items-center gap-1", isLastInGroup ? 'mt-1' : 'h-0 opacity-0')}>
        <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
        {isOwnMessage && getStatusIcon()}
      </div>
    </motion.div>
  );
}
