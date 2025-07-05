
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns';
import { Check, CheckCheck, Clock, Reply, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
}

const truncateText = (text: string | undefined, length: number) => {
  if (!text) return '';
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
    'relative w-fit max-w-xs sm:max-w-sm shadow-sm group',
    'rounded-2xl', 
    message.type === 'text' ? 'px-3 py-2' : 'p-1 bg-transparent dark:bg-transparent shadow-none',
    isOwnMessage
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted text-foreground',
    isOwnMessage && message.type === 'text' && 'rounded-bl-md',
    !isOwnMessage && message.type === 'text' && 'rounded-br-md',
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
  
  const renderMessageContent = () => {
    if (message.status === 'sending' && message.mediaUrl?.startsWith('blob:')) {
        return (
            <div className="relative">
                <Image
                    src={message.mediaUrl}
                    alt="در حال آپلود..."
                    width={200}
                    height={200}
                    className="rounded-lg object-cover opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg">
                    <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
            </div>
        )
    }

    switch (message.type) {
        case 'image':
            return (
                <a href={message.mediaUrl!} target="_blank" rel="noopener noreferrer">
                    <Image
                        src={message.mediaUrl!}
                        alt="تصویر ارسال شده"
                        width={250}
                        height={250}
                        className="rounded-lg object-cover cursor-pointer hover:brightness-90 transition-all"
                    />
                </a>
            );
        case 'video':
            return (
                <video controls src={message.mediaUrl!} className="w-full max-w-[300px] rounded-lg" />
            );
        case 'audio':
             return (
                <audio controls src={message.mediaUrl!} className="w-full max-w-[250px]" />
             );
        case 'text':
        default:
            return <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex flex-col max-w-full group',
        isOwnMessage ? 'items-end' : 'items-start' // This should be inverted for RTL
      )}
    >
      <div className={cn('flex items-center gap-2', isOwnMessage ? 'flex-row-reverse' : 'flex-row')}>
        <div className={bubbleClasses}>
          {message.type === 'text' && (
            <button 
              onClick={(e) => { e.stopPropagation(); onReply(); }} 
              className={cn(
                "absolute top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/10 text-white/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity z-10",
                isOwnMessage ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"
              )}
              aria-label="پاسخ به این پیام"
            >
              <Reply className="w-4 h-4" />
            </button>
          )}

          {message.replyTo && (
            <div className={cn(
                "border-r-2 pr-2 mb-1.5 text-xs opacity-90 cursor-pointer",
                isOwnMessage ? "border-primary-foreground/50" : "border-primary"
              )}>
              <p className={cn("font-semibold", isOwnMessage ? "text-primary-foreground" : "text-primary")}>{message.replyTo.senderName}</p>
              <p>{truncateText(message.replyTo.text, 40)}</p>
            </div>
          )}
          
          {renderMessageContent()}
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
