
'use client';

import * as React from 'react';
import EmojiPicker, { Theme as EmojiTheme } from 'emoji-picker-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Smile, Paperclip, Mic, Send, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  replyTo: Message | null;
  onClearReply: () => void;
}

export function ChatInput({ onSendMessage, replyTo, onClearReply }: ChatInputProps) {
  const [text, setText] = React.useState('');
  const { toast } = useToast();
  const textAreaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    onSendMessage(text);
    setText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFeatureClick = () => {
    toast({
      title: "در حال توسعه",
      description: "این قابلیت به زودی اضافه خواهد شد.",
    });
  };

  return (
    <div className="p-3 border-t border-border bg-muted/20">
      
      <AnimatePresence>
      {replyTo && (
        <motion.div 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: '0.75rem' }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="p-2 mb-3 rounded-md bg-muted border-l-4 border-primary overflow-hidden"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-primary text-sm">پاسخ به</p>
              <p className="text-xs text-muted-foreground truncate max-w-xs">{replyTo.text}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClearReply}>
                <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
            <Textarea
                ref={textAreaRef}
                placeholder="پیام خود را بنویسید..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                className="pr-10 text-base resize-none overflow-y-auto max-h-32 bg-background"
            />
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="absolute right-1 bottom-1.5 h-8 w-8">
                        <Smile className="h-5 w-5 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 border-none" side="top" align="end">
                    <EmojiPicker
                        onEmojiClick={({ emoji }) => {
                           setText(prev => prev + emoji);
                           textAreaRef.current?.focus();
                        }}
                        theme={EmojiTheme.AUTO}
                    />
                </PopoverContent>
            </Popover>
        </div>
        
        {text ? (
          <Button size="icon" className="h-10 w-10 shrink-0" onClick={handleSend}>
            <Send className="h-5 w-5" />
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" onClick={handleFeatureClick}>
                <Paperclip className="h-5 w-5 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" onClick={handleFeatureClick}>
                <Mic className="h-5 w-5 text-muted-foreground" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
