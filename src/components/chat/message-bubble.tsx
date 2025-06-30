
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns';
import { Check, CheckCheck } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  senderName: string;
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
}: MessageBubbleProps) {
  
  const bubbleClasses = cn(
    'relative w-fit max-w-lg px-3 py-1.5 text-white shadow-md',
    isOwnMessage
      ? 'bg-blue-600 rounded-l-xl rounded-t-xl'
      : 'bg-zinc-700 rounded-r-xl rounded-t-xl',
    isFirstInGroup && (isOwnMessage ? 'rounded-tl-xl' : 'rounded-tr-xl'),
    isLastInGroup && (isOwnMessage ? 'rounded-bl-xl' : 'rounded-br-xl'),
    !isFirstInGroup && (isOwnMessage ? 'rounded-l-xl' : 'rounded-r-xl'),
    !isLastInGroup && (isOwnMessage ? 'rounded-l-xl' : 'rounded-r-xl'),
  );

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Check className="h-3.5 w-3.5" />;
      case 'sent':
        return <CheckCheck className="h-3.5 w-3.5" />;
      case 'read':
        return <CheckCheck className="h-3.5 w-3.5 text-sky-400" />;
      default:
        // Default to sent for received messages or if status is undefined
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
      <div className={bubbleClasses}>

        {message.replyTo && (
          <div className="border-r-2 border-blue-400 pr-2 mb-1.5 text-xs opacity-90">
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
