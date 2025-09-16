'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TextMessageProps {
  content: string;
  className?: string;
}

export function TextMessage({ content, className }: TextMessageProps) {
  // Simple link detection and formatting
  const formatText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    
    return parts.map((part, index) => {
      if (urlRegex.test(part)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:no-underline"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <div className={cn('whitespace-pre-wrap break-words', className)}>
      {formatText(content)}
    </div>
  );
}