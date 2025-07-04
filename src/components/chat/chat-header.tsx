
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreVertical, Phone, Video, Search, ArrowLeft } from 'lucide-react';
import type { UserProfile } from '@/lib/mock-requests';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface ChatHeaderProps {
  user: UserProfile;
  onBack?: () => void;
}

export function ChatHeader({ user, onBack }: ChatHeaderProps) {
  const { toast } = useToast();

  const handleFeatureClick = () => {
    toast({
      title: 'در حال توسعه',
      description: 'این قابلیت به زودی اضافه خواهد شد.',
    });
  };

  return (
    <div className="flex items-center justify-between p-3 border-b bg-card text-card-foreground">
      <div className="flex items-center gap-3">
         <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">بازگشت به لیست چت‌ها</span>
        </Button>
        <Link href={`/profile/${user.username}`}>
            <Avatar className="cursor-pointer">
              <AvatarImage
                src={user.photoURL ?? undefined}
                alt={user.displayName ?? 'User'}
              />
              <AvatarFallback>{user.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
            </Avatar>
        </Link>
        <div>
          <Link href={`/profile/${user.username}`}>
              <h2 className="font-semibold text-base hover:underline">{user.displayName}</h2>
          </Link>
          <p className="text-xs text-muted-foreground font-mono" dir="ltr">@{user.username}</p>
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
