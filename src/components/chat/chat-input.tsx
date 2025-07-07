
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, X, File as FileIcon, Image as ImageIcon, Video as VideoIcon, Loader2, AlertCircle, Smile, Check } from 'lucide-react';
import type { Message, Upload } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import EmojiPicker, { Theme as EmojiTheme, EmojiStyle } from 'emoji-picker-react';
import { useTheme } from 'next-themes';
import { useDebounceCallback } from 'usehooks-ts';
import { UploadItem } from './upload-item';

interface ChatInputProps {
  onSendMessage: (text: string, replyTo: Message | null) => Promise<void>;
  onSelectFiles: (files: File[]) => void;
  onTyping: (isTyping: boolean) => void;
  replyTo: Message | null;
  onClearReply: () => void;
  uploads: Upload[];
  onUploadComplete: (uploadId: string, downloadURL: string, file: File) => void;
  conversationId: string;
}

export function ChatInput({ 
    onSendMessage, 
    onSelectFiles, 
    onTyping, 
    replyTo, 
    onClearReply, 
    uploads, 
    onUploadComplete,
    conversationId
}: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false); // This can be enhanced later.
  const [uploadsState, setUploadsState] = React.useState<Upload[]>([]);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  
  const { resolvedTheme } = useTheme();

  const debouncedSetTyping = useDebounceCallback(onTyping, 2000);
  
  React.useEffect(() => {
    setUploadsState(uploads);
  }, [uploads]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    onTyping(true);
    debouncedSetTyping(false);
  };
  
  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    onTyping(false);
    debouncedSetTyping.cancel();
    
    if (value.trim()) {
      await onSendMessage(value, replyTo);
    }

    setValue('');
    onClearReply();
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
        onClearReply(); // Clear reply when attaching new files
        onSelectFiles(files);
    }
    if (e.target) e.target.value = ''; // Reset file input
  };
  
  const handleEmojiClick = (emojiObject: { emoji: string; }) => {
    setValue(prev => prev + emojiObject.emoji);
    textareaRef.current?.focus();
  }

  const isSending = uploads.some(u => u.status === 'uploading');
  const isSendDisabled = value.trim() === '' || isSending;

  return (
    <div className="flex flex-col border-t bg-muted/30 text-card-foreground">
        <AnimatePresence>
            {uploadsState.length > 0 && (
                <motion.div 
                    key="attachment-view"
                    className="flex flex-col border-b"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                    <div className="p-3">
                        <ScrollArea className="w-full whitespace-nowrap">
                            <div className="flex gap-3 pb-2">
                                {uploadsState.map((upload) => (
                                    <UploadItem 
                                        key={upload.id} 
                                        upload={upload} 
                                        setUploads={setUploadsState}
                                        onUploadComplete={onUploadComplete}
                                        conversationId={conversationId}
                                    />
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                </motion.div>
            )}
            {replyTo && (
                <motion.div
                    className="p-3 border-b"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="relative p-2 pl-3 rounded-lg bg-background border-l-4 border-primary overflow-hidden">
                        <p className="font-semibold text-primary text-sm">{replyTo.senderId}</p>
                        <p className="text-muted-foreground text-sm mt-0.5">{replyTo.text ? (replyTo.text.length > 50 ? `${replyTo.text.substring(0, 50)}...` : replyTo.text) : ''}</p>
                         <Button variant="ghost" size="icon" onClick={onClearReply} className="absolute h-7 w-7 top-1/2 -translate-y-1/2 left-1"><X className="h-4 w-4"/></Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        <div className="p-3">
        {isRecording ? (
             <div className="flex w-full items-center gap-2">
                {/* Voice recording UI can be enhanced here */}
             </div>
        ) : (
            <form onSubmit={handleSend} className="flex items-end gap-2" aria-label="فرم ارسال پیام">
                 <div className="flex-1 relative">
                    <Textarea
                        ref={textareaRef}
                        value={value}
                        onKeyDown={handleKeyDown}
                        onChange={handleTextChange}
                        placeholder={"پیام..."}
                        className="min-h-0 h-10 resize-none border-0 bg-background p-2 pr-10 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-full"
                        aria-label="کادر نوشتن پیام"
                        rows={1}
                    />
                     <Popover>
                        <PopoverTrigger asChild>
                             <Button variant="ghost" size="icon" type="button" className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground h-8 w-8" aria-label="انتخاب ایموجی"><Smile className="size-5" /></Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 border-0" side="top" align="end">
                            <EmojiPicker 
                                onEmojiClick={handleEmojiClick}
                                theme={resolvedTheme === 'dark' ? EmojiTheme.DARK : EmojiTheme.LIGHT}
                                emojiStyle={EmojiStyle.NATIVE}
                                lazyLoadEmojis={true}
                             />
                        </PopoverContent>
                    </Popover>
                 </div>

                <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,video/*,audio/*" multiple />
                <Button variant="ghost" size="icon" type="button" onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل"><Paperclip className="size-5" /></Button>
                <Button type="submit" size="icon" className="rounded-full w-10 h-10 shrink-0" disabled={isSendDisabled} aria-label="ارسال پیام">
                    {isSending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
                </Button>
            </form>
        )}
        </div>
    </div>
  );
}
