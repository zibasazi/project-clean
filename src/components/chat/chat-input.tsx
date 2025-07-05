
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  replyTo: Message | null;
  onClearReply: () => void;
}

export function ChatInput({ onSendMessage, replyTo, onClearReply }: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const { toast } = useToast();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if(!value.trim()) return;
    onSendMessage(value);
    setValue('');
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.closest('form');
      if (form) {
          form.requestSubmit();
      }
    }
  };

  const handleFeatureClick = (feature: string) => {
    toast({
      title: 'در حال توسعه',
      description: `قابلیت ${feature} به زودی اضافه خواهد شد.`,
    });
  };

  return (
    <div className="p-3 border-t bg-muted/30 text-card-foreground">
      <form 
        className="flex items-center gap-3"
        onSubmit={handleSend}
        aria-label="فرم ارسال پیام"
      >
        <Button variant="ghost" size="icon" type="button" onClick={() => handleFeatureClick('ارسال فایل')} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل">
            <PlusCircle className="size-6" />
            <span className="sr-only">Attach file</span>
        </Button>
        <Textarea
          value={value}
          onKeyDown={handleKeyDown}
          onChange={(e) => setValue(e.target.value)}
          placeholder="پیام..."
          className="min-h-0 h-10 resize-none border-0 bg-background p-2 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-full"
          aria-label="کادر نوشتن پیام"
        />
        <Button
            type="submit"
            size="icon"
            className="rounded-full w-10 h-10 shrink-0"
            disabled={!value.trim()}
            aria-label="ارسال پیام"
        >
            <Send className="size-5" />
        </Button>
      </form>
    </div>
  );
}
