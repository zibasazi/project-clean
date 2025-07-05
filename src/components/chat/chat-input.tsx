
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Mic, Send, X, Trash2, File as FileIcon, Image as ImageIcon, Video as VideoIcon, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Message } from '@/lib/chat-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '../ui/textarea';
import Image from 'next/image';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { Progress } from '../ui/progress';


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

interface Upload {
    id: string;
    file: File;
    progress: number;
    status: 'uploading' | 'completed' | 'error';
    downloadURL: string | null;
    error?: string;
}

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
             </AnimatePresence>

             <Button size="icon" variant="destructive" className="absolute top-1 right-1 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={onRemove}>
                <X className="w-4 h-4" />
             </Button>
        </div>
    )
}

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onSendMedia: (downloadURL: string, fileType: 'image' | 'video' | 'audio') => Promise<void>;
  uploadFile: (file: File, onProgress: (progress: number) => void) => Promise<string>;
  replyTo: Message | null;
  onClearReply: () => void;
}

export function ChatInput({ onSendMessage, onSendMedia, uploadFile, replyTo, onClearReply }: ChatInputProps) {
  const [value, setValue] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false);
  const [recordingTime, setRecordingTime] = React.useState(0);
  const [uploads, setUploads] = React.useState<Upload[]>([]);
  
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);
  const timerIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const cleanupRecording = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if(!value.trim()) return;
    onSendMessage(value);
    setValue('');
  };

  const handleSendBatch = async () => {
    if (uploads.some(u => u.status !== 'completed')) return;
    
    const uploadsToSend = [...uploads];
    const captionToSend = value;

    // Optimistically clear the UI
    setUploads([]);
    setValue('');

    // Sequentially send files, then caption
    for (const upload of uploadsToSend) {
        if(upload.downloadURL) {
            const fileType = upload.file.type.split('/')[0] as 'image' | 'video' | 'audio';
            await onSendMedia(upload.downloadURL, fileType);
        }
    }
    if (captionToSend.trim()) {
        await onSendMessage(captionToSend);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.closest('form');
      if (form) form.requestSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
        if (replyTo) onClearReply(); // Clear reply when attaching files
        
        files.forEach(file => {
            const tempId = `upload-${file.name}-${Date.now()}`;
            const newUpload: Upload = {
                id: tempId,
                file,
                progress: 0,
                status: 'uploading',
                downloadURL: null,
            };
            setUploads(prev => [...prev, newUpload]);

            uploadFile(file, (progress) => {
                setUploads(prev => prev.map(u => u.id === tempId ? {...u, progress} : u));
            })
            .then(downloadURL => {
                setUploads(prev => prev.map(u => u.id === tempId ? {...u, status: 'completed', progress: 100, downloadURL} : u));
            })
            .catch(error => {
                console.error("Upload failed in chat-input:", error);
                setUploads(prev => prev.map(u => u.id === tempId ? {...u, status: 'error', error: error.message || "آپلود ناموفق بود"} : u));
            });
        });
    }
    if (e.target) e.target.value = '';
  };


  const removeUpload = (uploadId: string) => {
    setUploads(prev => prev.filter(u => u.id !== uploadId));
  };
  
  const handleStartRecording = async () => {
    if (uploads.length > 0) {
        toast({ title: "توجه", description: "ابتدا فایل‌های پیوست شده را ارسال یا حذف کنید." });
        return;
    }
    if (replyTo) onClearReply();
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
        mediaRecorderRef.current.onstart = () => {
            setRecordingTime(0);
            timerIntervalRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        };
        
        mediaRecorderRef.current.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Microphone access denied:", err);
        toast({ title: "خطا", description: "دسترسی به میکروفون امکان‌پذیر نیست.", variant: "destructive" });
    }
  };

  const handleStopAndSend = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const audioFile = new File([audioBlob], "voice-message.webm", { type: 'audio/webm' });
            
            const tempId = `upload-voice-${Date.now()}`;
            const newUpload: Upload = {
                id: tempId,
                file: audioFile,
                progress: 0,
                status: 'uploading',
                downloadURL: null,
            };
            setUploads(prev => [...prev, newUpload]);

            uploadFile(audioFile, (p) => setUploads(pr => pr.map(u => u.id === tempId ? {...u, progress: p} : u)))
                .then(url => setUploads(pr => pr.map(u => u.id === tempId ? {...u, status: 'completed', progress: 100, downloadURL: url} : u)))
                .catch(err => setUploads(pr => pr.map(u => u.id === tempId ? {...u, status: 'error', error: err.message} : u)));

            cleanupRecording();
        };
        mediaRecorderRef.current.stop();
    }
  };
  
  const handleCancelRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.onstop = null; // Prevent sending
        mediaRecorderRef.current.stop();
    }
    cleanupRecording();
  }

  // --- RENDER LOGIC ---
  const isSendDisabled = uploads.some(u => u.status === 'uploading') || uploads.length === 0 || uploads.some(u => u.status === 'error');

  if (uploads.length > 0) {
    return (
        <motion.div 
            key="attachment-view"
            className="flex flex-col border-t bg-muted/30"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
            <div className="p-3 border-b border-border/50">
                <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex gap-3 pb-2">
                        {uploads.map((upload) => (
                            <UploadPreview key={upload.id} upload={upload} onRemove={() => removeUpload(upload.id)} />
                        ))}
                    </div>
                </ScrollArea>
            </div>
             <div className="p-3 pt-0">
                <form 
                    onSubmit={(e) => { e.preventDefault(); handleSendBatch(); }}
                    className="flex items-end gap-2"
                >
                    <Textarea placeholder="افزودن کپشن (اختیاری)..." value={value} onChange={e => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendBatch(); } }} rows={1} className="min-h-0 h-10 resize-none border-0 bg-background p-2 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-full" />
                    <Button type="submit" size="icon" className="rounded-full w-10 h-10 shrink-0" disabled={isSendDisabled}>
                       {uploads.some(u => u.status === 'uploading') ? <Loader2 className="size-5 animate-spin"/> : <Send className="size-5" />}
                    </Button>
                </form>
             </div>
        </motion.div>
    )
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
                        <Button variant="ghost" size="icon" onClick={onClearReply} className="h-7 w-7"><X className="h-4 w-4"/></Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        {isRecording ? (
             <div className="flex w-full items-center gap-2 transition-all duration-300">
                <Button variant="ghost" size="icon" type="button" className="text-destructive hover:bg-destructive/10" onClick={handleCancelRecording}><Trash2 className="size-5" /></Button>
                <div className="flex h-10 flex-1 items-center gap-3 rounded-full bg-background px-4">
                  <div className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75"></span><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-destructive"></span></div>
                  <p className="font-mono text-sm text-muted-foreground" suppressHydrationWarning>{formatRecordingTime(recordingTime)}</p>
                </div>
                <Button size="icon" type="button" className="rounded-full w-10 h-10 shrink-0" onClick={handleStopAndSend}><Send className="size-5" /></Button>
            </div>
        ) : (
            <form onSubmit={handleSendText} className="flex items-end gap-2" aria-label="فرم ارسال پیام">
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,video/*,audio/*" multiple />
                <Button variant="ghost" size="icon" type="button" onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground" aria-label="الصاق فایل"><Paperclip className="size-6" /></Button>
                <Textarea
                    value={value}
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="پیام..."
                    className="min-h-0 h-10 resize-none border-0 bg-background p-2 shadow-none focus-visible:ring-1 focus-visible:ring-ring rounded-full"
                    aria-label="کادر نوشتن پیام"
                    rows={1}
                />
                 <Button variant="ghost" size="icon" type="button" onClick={handleStartRecording} className="text-muted-foreground hover:text-foreground" aria-label="ضبط صدا"><Mic className="size-6" /></Button>
                <Button type="submit" size="icon" className="rounded-full w-10 h-10 shrink-0" disabled={!value.trim()} aria-label="ارسال پیام"><Send className="size-5" /></Button>
            </form>
        )}
    </div>
  );
}
