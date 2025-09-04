
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, X, Loader2, Smile, Edit, MapPin } from 'lucide-react';
import type { Message, Upload } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import EmojiPicker, { Theme as EmojiTheme, EmojiStyle } from 'emoji-picker-react';
import { useTheme } from 'next-themes';
import { useDebounceCallback } from 'usehooks-ts';
import { UploadItem } from './upload-item';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSendMessage: (text: string, replyTo: Message | null) => Promise<void>;
  onEditMessage: (message: Message, newText: string) => Promise<void>;
  onSelectFiles: (files: File[]) => void;
  onTyping: (isTyping: boolean) => void;
  replyTo: Message | null;
  onClearReply: () => void;
  editingMessage: Message | null;
  onClearEditing: () => void;
  uploads: Upload[];
  onUploadComplete: (uploadId: string, downloadURL: string, file: File) => void;
  conversationId: string;
}

export function ChatInput({ 
    onSendMessage,
    onEditMessage,
    onSelectFiles, 
    onTyping, 
    replyTo, 
    onClearReply,
    editingMessage,
    onClearEditing,
    uploads, 
    onUploadComplete,
    conversationId
}: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const recordedChunksRef = React.useRef<Blob[]>([]);
  const recorderStreamRef = React.useRef<MediaStream | null>(null);
  const [recordSeconds, setRecordSeconds] = React.useState(0);
  const recordTimerRef = React.useRef<number | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  
  const { resolvedTheme } = useTheme();

  const debouncedSetTyping = useDebounceCallback(onTyping, 2000);
  
  React.useEffect(() => {
    if (editingMessage) {
        setValue(editingMessage.text || '');
        textareaRef.current?.focus();
        onClearReply(); // Cannot edit and reply at the same time
    } else {
        setValue('');
    }
  }, [editingMessage, onClearReply]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    if (!editingMessage) {
        onTyping(true);
        debouncedSetTyping(false);
    }
  };

  const stopRecordingTimer = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  };

  const startRecording = async () => {
    if (isRecording) return;
    try {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorderStreamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      recordedChunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      mediaRecorder.onstop = () => {
        stopRecordingTimer();
        setRecordSeconds(0);
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        if (blob.size > 0) {
          const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
          onSelectFiles([file]);
        }
        // cleanup
        recorderStreamRef.current?.getTracks().forEach((t) => t.stop());
        recorderStreamRef.current = null;
        mediaRecorderRef.current = null;
      };
      mediaRecorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      // silently ignore
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    setIsRecording(false);
    mediaRecorderRef.current?.stop();
  };

  const formatSeconds = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  const handleShareLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const url = `https://maps.google.com/?q=${latitude},${longitude}`;
        onSendMessage(`📍 موقعیت: ${url}`, null);
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  };
  
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    onTyping(false);
    debouncedSetTyping.cancel();
    
    if (value.trim()) {
      setIsSubmitting(true);
      if (editingMessage) {
        await onEditMessage(editingMessage, value);
        onClearEditing();
      } else {
        await onSendMessage(value, replyTo);
        onClearReply();
      }
      setIsSubmitting(false);
    }
    setValue('');
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape' && editingMessage) {
      onClearEditing();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
        onClearReply(); // Clear reply when attaching new files
        onClearEditing(); // Clear edit when attaching new files
        onSelectFiles(files);
    }
    if (e.target) e.target.value = ''; // Reset file input
  };
  
  const handleEmojiClick = (emojiObject: { emoji: string; }) => {
    setValue(prev => prev + emojiObject.emoji);
    textareaRef.current?.focus();
  }
  
  const isUploading = uploads.some(u => u.status === 'uploading');
  const isSendDisabled = value.trim() === '' || isSubmitting || isUploading;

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
                                    <UploadItem 
                                        key={upload.id} 
                                        upload={upload} 
                                        setUploads={() => {}} // This should be managed in the parent
                                        onUploadComplete={onUploadComplete}
                                        conversationId={conversationId}
                                    />
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                </motion.div>
            )}
            {isRecording && (
                <motion.div
                    key="recording-view"
                    className="p-2 border-b bg-background/50 text-destructive flex items-center gap-2"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <span className="inline-block w-2 h-2 rounded-full bg-destructive animate-pulse" />
                    <span className="text-sm font-semibold">در حال ضبط...</span>
                    <span className="text-xs">{formatSeconds(recordSeconds)}</span>
                    <Button variant="destructive" size="sm" className="ml-auto" onClick={stopRecording}>توقف و ارسال</Button>
                </motion.div>
            )}
            {editingMessage && (
                 <motion.div
                    className="p-2 border-b bg-background/50"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-primary">
                            <Edit className="w-4 h-4" />
                            <span className="font-semibold">ویرایش پیام</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={onClearEditing} className="h-7 w-7"><X className="h-4 w-4"/></Button>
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
                        <p className="font-semibold text-primary text-sm">{replyTo.senderId === "YOU" ? "شما" : (replyTo as any).senderName}</p>
                        <p className="text-muted-foreground text-sm mt-0.5">{replyTo.text ? (replyTo.text.length > 50 ? `${replyTo.text.substring(0, 50)}...` : replyTo.text) : ''}</p>
                         <Button variant="ghost" size="icon" onClick={onClearReply} className="absolute h-7 w-7 top-1/2 -translate-y-1/2 left-1"><X className="h-4 w-4"/></Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        <div className="p-3">
            <form onSubmit={handleSubmit} className="flex items-end gap-2" aria-label="فرم ارسال پیام">
                 <div className="flex-1 relative">
                    <Textarea
                        ref={textareaRef}
                        value={value}
                        onKeyDown={handleKeyDown}
                        onChange={handleTextChange}
                        placeholder={"پیام..."}
                        className={cn("min-h-0 h-10 resize-none border-0 bg-background p-2 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-lg", editingMessage ? 'pr-2' : 'pr-10')}
                        aria-label="کادر نوشتن پیام"
                        rows={1}
                    />
                     {!editingMessage && (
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
                     )}
                 </div>
                
                {!editingMessage && (
                    <>
                    <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,video/*,audio/*" multiple />
                    <Button variant="ghost" size="icon" type="button" onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل"><Paperclip className="size-5" /></Button>
                    <Button variant={isRecording ? 'destructive' : 'ghost'} size="icon" type="button" onClick={() => (isRecording ? stopRecording() : startRecording())} className="text-muted-foreground hover:text-foreground" aria-label={isRecording ? 'توقف ضبط' : 'ضبط صوت'}>
                        <Mic className="size-5" />
                    </Button>
                    <Button variant="ghost" size="icon" type="button" onClick={handleShareLocation} className="text-muted-foreground hover:text-foreground" aria-label="ارسال موقعیت">
                        <MapPin className="size-5" />
                    </Button>
                    </>
                )}

                <Button type="submit" size="icon" className="rounded-lg w-10 h-10 shrink-0" disabled={isSendDisabled} aria-label={editingMessage ? 'ویرایش پیام' : 'ارسال پیام'}>
                    {isSubmitting ? <Loader2 className="size-5 animate-spin" /> : editingMessage ? <Edit className="size-5" /> : <Send className="size-5" />}
                </Button>
            </form>
        </div>
    </div>
  );
}

    