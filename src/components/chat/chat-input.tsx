
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, X, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onSendMedia: (file: File) => void;
  replyTo: Message | null;
  onClearReply: () => void;
}

const truncateText = (text: string, length: number) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

const formatRecordingTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export function ChatInput({ onSendMessage, onSendMedia, replyTo, onClearReply }: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false);
  const [recordingTime, setRecordingTime] = React.useState(0);
  
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);
  const timerIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const cleanupRecording = () => {
    if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
    }
    if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };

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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        onSendMedia(file);
    }
    // Reset file input to allow selecting the same file again
    if (e.target) e.target.value = '';
  };
  
  const handleStartRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.onstart = () => {
            setRecordingTime(0);
            timerIntervalRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        };
        
        mediaRecorderRef.current.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Microphone access denied:", err);
        toast({ title: "خطا", description: "دسترسی به میکروفون امکان‌پذیر نیست. لطفاً در تنظیمات مرورگر خود این دسترسی را فعال کنید.", variant: "destructive" });
    }
  };

  const handleStopAndSend = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const audioFile = new File([audioBlob], "voice-message.webm", { type: 'audio/webm' });
            onSendMedia(audioFile);
            cleanupRecording();
        };
        mediaRecorderRef.current.stop();
    }
  };
  
  const handleCancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.onstop = null; // Prevent sending
        mediaRecorderRef.current.stop();
    }
    cleanupRecording();
  }


  return (
    <div className="p-3 border-t bg-muted/30 text-card-foreground">
        <AnimatePresence>
            {replyTo && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mb-2 p-2 rounded-lg bg-background border border-primary/50 overflow-hidden"
                >
                    <div className="flex justify-between items-center">
                        <div className="text-xs">
                            <p className="font-semibold text-primary">پاسخ به {replyTo.senderId}</p>
                            <p className="text-muted-foreground mt-0.5">{truncateText(replyTo.text, 50)}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={onClearReply} className="h-7 w-7">
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      <form 
        className="flex items-end gap-2"
        onSubmit={handleSend}
        aria-label="فرم ارسال پیام"
      >
        {isRecording ? (
             <div className="flex w-full items-center gap-2 transition-all duration-300">
                <Button variant="ghost" size="icon" type="button" className="text-destructive hover:bg-destructive/10" onClick={handleCancelRecording}>
                  <Trash2 className="size-5" />
                </Button>
                <div className="flex h-10 flex-1 items-center gap-3 rounded-full bg-background px-4">
                  <div className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75"></span>
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-destructive"></span>
                  </div>
                  <p className="font-mono text-sm text-muted-foreground" suppressHydrationWarning>{formatRecordingTime(recordingTime)}</p>
                </div>
                <Button size="icon" type="button" className="rounded-full w-10 h-10 shrink-0" onClick={handleStopAndSend}>
                  <Send className="size-5" />
                </Button>
            </div>
        ) : (
            <>
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,video/*,audio/*" />
                <Button variant="ghost" size="icon" type="button" onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل">
                    <Paperclip className="size-6" />
                </Button>
                <Textarea
                value={value}
                onKeyDown={handleKeyDown}
                onChange={(e) => setValue(e.target.value)}
                placeholder="پیام..."
                className="min-h-0 h-10 resize-none border-0 bg-background p-2 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-full"
                aria-label="کادر نوشتن پیام"
                rows={1}
                />
                 <Button variant="ghost" size="icon" type="button" onClick={handleStartRecording} className="text-muted-foreground hover:text-foreground" aria-label="ضبط صدا">
                    <Mic className="size-6" />
                </Button>
                <Button
                    type="submit"
                    size="icon"
                    className="rounded-full w-10 h-10 shrink-0"
                    disabled={!value.trim()}
                    aria-label="ارسال پیام"
                >
                    <Send className="size-5" />
                </Button>
            </>
        )}
      </form>
    </div>
  );
}
