
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, X, File as FileIcon, Image as ImageIcon, Video as VideoIcon, Loader2, AlertCircle, Smile, Check } from 'lucide-react';
import type { Message, Upload } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';
import Image from 'next/image';
import { ScrollArea } from '../ui/scroll-area';
import { Progress } from '../ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import EmojiPicker, { Theme as EmojiTheme, EmojiStyle } from 'emoji-picker-react';
import { useTheme } from 'next-themes';
import { useDebounceCallback } from 'usehooks-ts';
import { useToast } from '@/hooks/use-toast';


const truncateText = (text: string, length: number) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

const UploadPreview = ({ upload, onRemove }: { upload: Upload, onRemove: () => void }) => {
    const fileType = upload.file.type.split('/')[0];
    const objectUrl = React.useMemo(() => URL.createObjectURL(upload.file), [upload.file]);

    React.useEffect(() => {
        return () => URL.revokeObjectURL(objectUrl);
    }, [objectUrl]);

    const renderIcon = () => {
        switch(fileType) {
            case 'image': return <ImageIcon className="w-8 h-8 text-muted-foreground" />;
            case 'video': return <VideoIcon className="w-8 h-8 text-muted-foreground" />;
            case 'audio': return <Mic className="w-8 h-8 text-muted-foreground" />;
            default: return <FileIcon className="w-8 h-8 text-muted-foreground" />;
        }
    }

    return (
        <div className="relative w-24 h-24 rounded-lg overflow-hidden border bg-background flex-shrink-0 group">
            {fileType === 'image' && upload.status !== 'error' ? (
                <Image src={objectUrl} alt={upload.file.name} fill className="object-cover" />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 text-center">
                    {renderIcon()}
                    <p className="text-xs text-muted-foreground line-clamp-2">{upload.file.name}</p>
                </div>
            )}
             
             <AnimatePresence>
             {upload.status === 'uploading' && (
                <motion.div
                    key="uploading"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white"
                >
                    <Progress value={upload.progress} className="h-1.5 w-20 bg-white/20" />
                    <span className="text-xs mt-2 font-mono">{upload.progress}%</span>
                </motion.div>
             )}
             {upload.status === 'error' && (
                <motion.div
                    key="error"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-destructive/80 backdrop-blur-sm flex flex-col items-center justify-center text-destructive-foreground p-2"
                >
                    <AlertCircle className="w-6 h-6" />
                    <p className="text-xs mt-1 text-center line-clamp-2">{upload.error}</p>
                </motion.div>
             )}
              {upload.status === 'completed' && (
                 <motion.div
                    key="completed"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-green-500/80 flex items-center justify-center"
                 >
                    <Check className="w-8 h-8 text-white" style={{ strokeWidth: 3 }} />
                 </motion.div>
              )}
             </AnimatePresence>

             <Button size="icon" variant="destructive" className="absolute top-1 right-1 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={onRemove}>
                <X className="w-4 h-4" />
             </Button>
        </div>
    )
}

interface ChatInputProps {
  onSendMessage: (text: string, replyTo: Message | null) => Promise<void>;
  onSend: (files: File[], caption: string) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  replyTo: Message | null;
  onClearReply: () => void;
  uploads: Upload[];
  onRemoveUpload: (id: string) => void;
}

export function ChatInput({ onSendMessage, onSend, onTyping, replyTo, onClearReply, uploads, onRemoveUpload }: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false); // This can be enhanced later.
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();

  const debouncedSetTyping = useDebounceCallback(onTyping, 2000);
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    onTyping(true);
    debouncedSetTyping(false);
  };
  
  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    onTyping(false);
    debouncedSetTyping.cancel();
    
    // If there are files, trigger the parent's send handler
    if (uploads.length > 0) {
        await onSend([], value); // The parent `chat-panel` already knows about the uploads
    } else if (value.trim()) {
      // Otherwise, send as a simple text message
      await onSendMessage(value, replyTo);
    }

    // Clear UI after sending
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
        onSend(files, value); // Pass newly selected files to parent
    }
    if (e.target) e.target.value = ''; // Reset file input
  };
  
  const handleEmojiClick = (emojiObject: { emoji: string; }) => {
    setValue(prev => prev + emojiObject.emoji);
    textareaRef.current?.focus();
  }

  const isSending = uploads.some(u => u.status === 'uploading');
  const isSendDisabled = (value.trim() === '' && uploads.length === 0) || isSending;

  return (
    <div className="flex flex-col border-t bg-muted/30 text-card-foreground">
        <AnimatePresence>
            {uploads.length > 0 && (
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
                                {uploads.map((upload) => (
                                    <UploadPreview key={upload.id} upload={upload} onRemove={() => onRemoveUpload(upload.id)} />
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                </motion.div>
            )}
            {replyTo && uploads.length === 0 && ( // Only show reply if not attaching files
                <motion.div
                    className="p-3 border-b"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="relative p-2 pl-3 rounded-lg bg-background border-l-4 border-primary overflow-hidden">
                        <p className="font-semibold text-primary text-sm">{replyTo.senderId}</p>
                        <p className="text-muted-foreground text-sm mt-0.5">{truncateText(replyTo.text, 50)}</p>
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
                        placeholder={uploads.length > 0 ? "افزودن کپشن..." : "پیام..."}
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
