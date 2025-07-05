
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreVertical, Phone, Video, ArrowLeft } from 'lucide-react';
import type { Conversation } from '@/lib/chat-types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface ChatHeaderProps {
  conversation: Conversation;
  onBack?: () => void;
}

export function ChatHeader({ conversation, onBack }: ChatHeaderProps) {
  const { toast } = useToast();
  const { companion } = conversation;

  const handleFeatureClick = () => {
    toast({
      title: 'در حال توسعه',
      description: 'این قابلیت به زودی اضافه خواهد شد.',
    });
  };
  
  if (!companion) {
    return null; 
  }

  return (
    <div className="flex items-center justify-between p-3 border-b bg-card text-card-foreground">
      <div className="flex items-center gap-3 overflow-hidden">
         <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">بازگشت</span>
        </Button>
        <div className="flex-1 overflow-hidden">
            <Link href={`/profile/${companion.username}`}>
                <h2 className="font-semibold text-base hover:underline truncate">{companion.displayName}</h2>
            </Link>
            {conversation.requestTitle && (
                 <Link href={`/requests/${conversation.requestId}`} className="text-xs text-primary hover:underline truncate" title={conversation.requestTitle}>
                    درباره: {conversation.requestTitle}
                 </Link>
            )}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="تماس صوتی">
          <Phone className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="تماس تصویری">
          <Video className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="گزینه‌های بیشتر">
          <MoreVertical className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}
