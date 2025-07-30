
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { MoreVertical, Phone, ArrowLeft } from 'lucide-react';
import type { PopulatedConversation } from '@/lib/chat-types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

interface ChatHeaderProps {
  conversation: PopulatedConversation;
  isCompanionTyping: boolean;
  onBack?: () => void;
  onStartCall: () => void;
  isCallInProgress: boolean;
}

export function ChatHeader({ conversation, isCompanionTyping, onBack, onStartCall, isCallInProgress }: ChatHeaderProps) {
  const { toast } = useToast();
  const { companion } = conversation;

  const handleMoreOptionsClick = () => {
    toast({
      title: 'در حال توسعه',
      description: 'گزینه‌های بیشتر به زودی اضافه خواهد شد.',
    });
  };
  
  if (!companion) {
    return (
        <div className="flex items-center justify-between p-3 border-b bg-card text-card-foreground">
            <div className="flex items-center gap-3 overflow-hidden">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
        </div>
    );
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
             <div className="h-5 overflow-hidden"> {/* Container to prevent layout shift */}
                <AnimatePresence>
                    {isCompanionTyping ? (
                         <motion.div
                            key="typing"
                            initial={{ y: -15, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 15, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-xs text-primary font-semibold"
                        >
                            در حال نوشتن...
                        </motion.div>
                    ) : conversation.requestTitle && (
                         <motion.div
                            key="ad-title"
                            initial={{ y: -15, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 15, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                         >
                            <Link href={`/requests/${conversation.requestId}`} className="text-xs text-muted-foreground hover:underline truncate" title={conversation.requestTitle}>
                                درباره: {conversation.requestTitle}
                            </Link>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onStartCall} 
          aria-label="تماس صوتی"
          disabled={isCallInProgress}
          className={cn(isCallInProgress && 'text-primary animate-pulse')}
        >
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleMoreOptionsClick} aria-label="گزینه‌های بیشتر">
          <MoreVertical className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}
