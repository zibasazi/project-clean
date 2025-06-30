
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns';
import { Check, CheckCheck, Clock } from 'lucide-react';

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
    'relative w-fit max-w-lg px-3 py-1.5 text-white shadow-md group', // Added group for hover effect
    isOwnMessage
      ? 'bg-blue-600 rounded-l-xl'
      : 'bg-zinc-700 rounded-r-xl',
    isFirstInGroup && (isOwnMessage ? 'rounded-tr-xl' : 'rounded-tl-xl'),
    isLastInGroup && (isOwnMessage ? 'rounded-br-xl' : 'rounded-bl-xl'),
  );

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="h-3.5 w-3.5" />;
      case 'sent':
        return <Check className="h-3.5 w-3.5" />;
      case 'read':
        return <CheckCheck className="h-3.5 w-3.5 text-sky-400" />;
      default:
        return isOwnMessage ? <Check className="h-3.5 w-3.5" /> : null;
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col',
        isOwnMessage ? 'items-start' : 'items-end'
      )}
    >
      <div className={bubbleClasses} onClick={onReply}>

        {message.replyTo && (
          <div className="border-r-2 border-blue-400 pr-2 mb-1.5 text-xs opacity-90 cursor-pointer">
            <p className="font-semibold text-blue-300">{message.replyTo.senderName}</p>
            <p>{truncateText(message.replyTo.text, 40)}</p>
          </div>
        )}

        <div className="flex items-end gap-2">
           <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
            <div
                className={cn(
                    'flex items-center gap-1 text-xs select-none shrink-0',
                    isOwnMessage ? 'text-blue-200' : 'text-zinc-400'
                )}
                >
                <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
                {isOwnMessage && getStatusIcon()}
            </div>
        </div>
      </div>
    </div>
  );
}
