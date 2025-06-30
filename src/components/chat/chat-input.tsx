
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Smile, Paperclip, Send, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import TextareaAutosize from 'react-textarea-autosize';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  replyTo: Message | null;
  onClearReply: () => void;
}

export function ChatInput({ onSendMessage, replyTo, onClearReply }: ChatInputProps) {
  const [text, setText] = React.useState('');
  const { toast } = useToast();

  const handleSend = () => {
    if(!text.trim()) return;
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
      title: 'در حال توسعه',
      description: 'این قابلیت به زودی اضافه خواهد شد.',
    });
  };

  return (
    <div className="p-3 border-t border-zinc-700 bg-zinc-800">
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: '0.75rem' }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="p-2.5 rounded-md bg-zinc-700/50 border-r-4 border-blue-500 overflow-hidden text-white"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-blue-400 text-sm">پاسخ به {replyTo.replyTo?.senderName || 'خودتان'}</p>
                <p className="text-xs text-zinc-300 truncate max-w-xs">{replyTo.text}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white" onClick={onClearReply}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-2">
        <div className="flex-1 relative flex items-center bg-zinc-700 rounded-full">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-zinc-400 hover:text-white">
                <Smile className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-zinc-700 bg-zinc-900 mb-2">
              {/* EmojiPicker would go here */}
              <p className="p-4 text-white">Emoji picker coming soon!</p>
            </PopoverContent>
          </Popover>

          <TextareaAutosize
            placeholder="پیام خود را بنویسید..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            maxRows={5}
            className="w-full text-base resize-none bg-transparent text-white placeholder-zinc-400 border-none focus:ring-0 px-2"
          />

          <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-zinc-400 hover:text-white" onClick={handleFeatureClick}>
            <Paperclip className="h-5 w-5" />
          </Button>
        </div>
        
        <Button size="icon" className="h-10 w-10 shrink-0 rounded-full bg-blue-600 hover:bg-blue-700" onClick={handleSend} disabled={!text.trim()}>
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
