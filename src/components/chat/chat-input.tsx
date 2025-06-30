
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Smile, Paperclip, Send } from 'lucide-react';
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
            className="p-2 mb-3 rounded-md bg-zinc-700/50 border-r-4 border-blue-500 overflow-hidden text-white"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-blue-400 text-sm">پاسخ به {replyTo.senderId}</p>
                <p className="text-xs text-zinc-300 truncate max-w-xs">{replyTo.text}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white" onClick={onClearReply}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-2">
        <div className="flex-1 relative flex items-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
                <Smile className="h-5 w-5 text-zinc-400" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-zinc-700 bg-zinc-900 mb-2">
              {/* EmojiPicker might need theme adjustments for dark mode */}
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
        </div>

        <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" onClick={handleFeatureClick}>
          <Paperclip className="h-5 w-5 text-zinc-400" />
        </Button>
        <Button size="icon" className="h-10 w-10 shrink-0 rounded-full bg-blue-600 hover:bg-blue-700" onClick={handleSend} disabled={!text.trim()}>
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
