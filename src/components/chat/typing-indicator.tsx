'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface TypingIndicatorProps {
  isVisible: boolean;
  users: string[];
  className?: string;
}

export function TypingIndicator({ isVisible, users, className }: TypingIndicatorProps) {
  if (!isVisible || users.length === 0) {
    return null;
  }

  return (
    <div className={cn('flex items-center space-x-2 space-x-reverse p-2', className)}>
      <div className="flex space-x-1 space-x-reverse">
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="text-sm text-muted-foreground">
        {users.length === 1 
          ? `${users[0]} در حال تایپ است...`
          : `${users.length} نفر در حال تایپ هستند...`
        }
      </span>
    </div>
  );
}