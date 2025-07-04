
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreVertical, Phone, Video, Search, ArrowLeft } from 'lucide-react';
import type { Conversation } from '@/lib/chat-types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface ChatHeaderProps {
  conversation: Conversation;
  onBack?: () => void;
}

export function ChatHeader({ conversation, onBack }: ChatHeaderProps) {
  const { toast } = useToast();
  const { companion, requestId, requestTitle } = conversation;

  const handleFeatureClick = () => {
    toast({
      title: 'در حال توسعه',
      description: 'این قابلیت به زودی اضافه خواهد شد.',
    });
  };
  
  if (!companion) {
    return null; // or a skeleton loader
  }

  return (
    <div className="flex items-center justify-between p-3 border-b bg-card text-card-foreground">
      <div className="flex items-center gap-3 overflow-hidden">
         <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">بازگشت به لیست چت‌ها</span>
        </Button>
        <Link href={`/profile/${companion.username}`}>
            <Avatar className="cursor-pointer">
              <AvatarImage
                src={companion.photoURL ?? undefined}
                alt={companion.displayName ?? 'User'}
              />
              <AvatarFallback>{companion.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
            </Avatar>
        </Link>
        <div className="flex-1 overflow-hidden">
          <Link href={`/profile/${companion.username}`}>
              <h2 className="font-semibold text-base hover:underline truncate">{companion.displayName}</h2>
          </Link>
          <div className="flex items-center gap-1.5">
            <p className="text-xs text-muted-foreground font-mono" dir="ltr">@{companion.username}</p>
            {requestId && requestTitle && (
                <>
                    <span className="text-xs text-muted-foreground/60">•</span>
                    <Link href={`/requests/${requestId}`} className="text-xs text-primary hover:underline truncate" title={requestTitle}>
                        درباره: {requestTitle}
                    </Link>
                </>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="جستجو در گفتگو">
          <Search className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="تماس صوتی">
          <Phone className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick} aria-label="گزینه‌های بیشتر">
          <MoreVertical className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}
