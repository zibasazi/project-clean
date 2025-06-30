
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns-jalali';
import { Reply, Check, CheckCheck } from 'lucide-react';
import { Button } from '../ui/button';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  senderName: string;
  onReply: () => void;
}

const truncateText = (text: string, length: number) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
}

export function MessageBubble({ message, isOwnMessage, senderName, onReply }: MessageBubbleProps) {
  const bubbleClasses = cn(
    'relative w-fit max-w-[80%] rounded-xl px-4 py-2.5 text-sm shadow-md group',
    isOwnMessage
      ? 'ml-auto rounded-br-none bg-primary text-primary-foreground'
      : 'mr-auto rounded-bl-none bg-muted text-foreground'
  );

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Check className="h-3.5 w-3.5" />;
      case 'sent':
        return <CheckCheck className="h-3.5 w-3.5" />;
      case 'read':
        return <CheckCheck className="h-3.5 w-3.5 text-blue-400" />;
      default:
        return <Check className="h-3.5 w-3.5" />; // Default to sent
    }
  };

  return (
    <div className={cn('flex flex-col', isOwnMessage ? 'items-end' : 'items-start')}>
        <div className={bubbleClasses}>
            <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                    'absolute top-1/2 -translate-y-1/2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity',
                    isOwnMessage ? '-left-9' : '-right-9'
                )}
                onClick={onReply}
            >
                <Reply className="w-4 h-4 text-muted-foreground" />
            </Button>

            {message.replyTo && (
                <div className="border-r-2 border-accent pr-2 mb-2 text-xs opacity-80">
                    <p className="font-semibold">{message.replyTo.senderName}</p>
                    <p>{truncateText(message.replyTo.text, 40)}</p>
                </div>
            )}

            <p className="whitespace-pre-wrap">{message.text}</p>
            <div className={cn(
                "flex items-center gap-1.5 mt-1.5 text-xs",
                isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
            )}>
                <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
                {isOwnMessage && getStatusIcon()}
            </div>
        </div>
    </div>
  );
}
