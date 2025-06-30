
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreVertical, Phone, Video } from 'lucide-react';
import type { MockUser } from '@/lib/chat-types';
import { useToast } from '@/hooks/use-toast';

interface ChatHeaderProps {
  user: MockUser;
}

export function ChatHeader({ user }: ChatHeaderProps) {
  const { toast } = useToast();
  
  const handleFeatureClick = () => {
    toast({
      title: "در حال توسعه",
      description: "این قابلیت به زودی اضافه خواهد شد.",
    });
  };

  return (
    <div className="flex items-center justify-between p-3 border-b border-border bg-muted/20">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={user.avatar ?? undefined} alt={user.name ?? 'User'} />
          <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-semibold text-base">{user.name}</h2>
          <p className="text-xs text-muted-foreground">آنلاین</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={handleFeatureClick}>
          <Video className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick}>
          <Phone className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleFeatureClick}>
          <MoreVertical className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}
