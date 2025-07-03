
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { ChatInput as NewChatInput } from '@/components/ui/chat-input';
import { Paperclip, Mic, CornerDownLeft, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';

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
    <div className="p-3 border-t bg-card text-card-foreground">
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: '0.75rem' }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="p-2.5 rounded-md bg-muted/50 border-r-4 border-primary overflow-hidden"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-primary text-sm">پاسخ به {replyTo.senderId === 'currentUser' ? 'خودتان' : (replyTo as any).senderName || 'کاربر'}</p>
                <p className="text-xs text-muted-foreground truncate max-w-xs">{replyTo.text}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-foreground" onClick={onClearReply} aria-label="لغو پاسخ">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form 
        className="relative rounded-lg border bg-background focus-within:ring-1 focus-within:ring-ring"
        onSubmit={handleSend}
        aria-label="فرم ارسال پیام"
      >
        <NewChatInput
          value={value}
          onKeyDown={handleKeyDown}
          onChange={(e) => setValue(e.target.value)}
          placeholder="پیام خود را بنویسید..."
          className="placeholder:text-muted-foreground text-foreground"
          aria-label="کادر نوشتن پیام"
        />
        <div className="flex items-center p-3 pt-0">
          <Button variant="ghost" size="icon" type="button" onClick={() => handleFeatureClick('ارسال فایل')} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل">
            <Paperclip className="size-4" />
            <span className="sr-only">Attach file</span>
          </Button>

          <Button variant="ghost" size="icon" type="button" onClick={() => handleFeatureClick('ارسال پیام صوتی')} className="text-muted-foreground hover:text-foreground" aria-label="ارسال پیام صوتی">
            <Mic className="size-4" />
            <span className="sr-only">Use Microphone</span>
          </Button>

          <Button
            type="submit"
            size="sm"
            className="ms-auto gap-1.5"
            disabled={!value.trim()}
          >
            ارسال
            <CornerDownLeft className="size-3.5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
