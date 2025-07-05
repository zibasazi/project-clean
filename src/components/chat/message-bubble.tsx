
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/chat-types';
import { format } from 'date-fns';
import { Check, CheckCheck, Clock, Reply, Loader2, Play, Pause } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import VideoPlayer from '@/components/video-player';
import { Button } from '../ui/button';
import type { UserProfile } from '@/lib/mock-requests';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  isRead: boolean;
}

const truncateText = (text: string | undefined, length: number) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

const formatAudioTime = (time: number) => {
    if (isNaN(time) || !isFinite(time)) {
        return '0:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};


const AudioPlayerBubble = ({ message, isOwnMessage }: { message: Message, isOwnMessage: boolean }) => {
    const audioRef = React.useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [duration, setDuration] = React.useState(0);

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };
    
    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (audioRef.current && duration) {
            const progressBar = e.currentTarget;
            const rect = progressBar.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const percentage = (x / rect.width);
            const newTime = percentage * duration;
            audioRef.current.currentTime = newTime;
        }
    }

    React.useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.addEventListener('timeupdate', handleTimeUpdate);
            audio.addEventListener('loadedmetadata', handleLoadedMetadata);
            audio.addEventListener('ended', () => setIsPlaying(false));
            return () => {
                audio.removeEventListener('timeupdate', handleTimeUpdate);
                audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
                // eslint-disable-next-line react-hooks/exhaustive-deps
                audio.removeEventListener('ended', () => setIsPlaying(false));
            };
        }
    }, []);

    return (
        <div className={cn("flex items-center gap-2 p-2 w-[240px]", isOwnMessage ? 'text-primary-foreground' : 'text-foreground')}>
            <audio ref={audioRef} src={message.mediaUrl} className="hidden" preload="metadata" />
            <Button size="icon" variant="ghost" className={cn("w-9 h-9 flex-shrink-0", isOwnMessage ? "hover:bg-white/20" : "hover:bg-black/10")} onClick={handlePlayPause}>
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <div className="flex-1 flex flex-col gap-1.5">
                <div 
                    className={cn("w-full h-1 rounded-full cursor-pointer", isOwnMessage ? 'bg-white/30' : 'bg-black/20')}
                    onClick={handleSeek}
                >
                    <div className={cn("h-full rounded-full", isOwnMessage ? 'bg-white' : 'bg-primary')} style={{ width: `${progress}%` }} />
                </div>
                <span className={cn("text-xs font-mono self-end", isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                    {formatAudioTime(duration)}
                </span>
            </div>
        </div>
    );
};


export function MessageBubble({
  message,
  isOwnMessage,
  onReply,
  isLastInGroup,
  isRead
}: MessageBubbleProps) {
  
  const bubbleClasses = cn(
    'relative w-fit max-w-xs sm:max-w-sm shadow-sm group',
    'rounded-2xl', 
    message.type === 'text' || message.type === 'audio' ? 'px-3 py-2' : 'p-0 overflow-hidden',
    isOwnMessage
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted text-foreground',
    message.type === 'video' ? 'bg-transparent shadow-none' : (message.type === 'image' ? 'p-1.5 overflow-hidden bg-background/30' : ''),
    isOwnMessage && (message.type === 'text' || message.type === 'audio') ? 'rounded-bl-md' : '',
    !isOwnMessage && (message.type === 'text' || message.type === 'audio') ? 'rounded-br-md' : '',
  );

  const getStatusIcon = () => {
    switch (message.status) {
      case 'uploading':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'sending':
        return <Clock className="h-4 w-4" />;
      case 'sent':
         return isRead ? <CheckCheck className="h-4 w-4 text-blue-400" /> : <CheckCheck className="h-4 w-4" />;
      default:
        // Default to sent status if status is not available
        return isRead ? <CheckCheck className="h-4 w-4 text-blue-400" /> : <Check className="h-4 w-4" />;
    }
  };
  
  const renderMessageContent = () => {
    const isUploading = message.status === 'uploading';

    const renderMediaWithProgress = (mediaElement: React.ReactNode) => (
        <div className="relative">
            {mediaElement}
            {isUploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm text-white p-2 rounded-lg">
                     <Loader2 className="h-6 w-6 animate-spin mb-2" />
                     <Progress value={message.progress || 0} className="h-1.5 w-24 mb-1 bg-white/20" />
                     <span className="text-xs font-semibold">{message.progress || 0}%</span>
                </div>
            )}
        </div>
    );

    switch (message.type) {
        case 'image':
            return renderMediaWithProgress(
                <Image
                    src={message.mediaUrl!}
                    alt="تصویر ارسالی"
                    width={250}
                    height={250}
                    className={cn(
                      "rounded-lg object-cover cursor-pointer hover:brightness-90 transition-all",
                      isUploading && "opacity-50"
                    )}
                />
            );
        case 'video':
             return message.mediaUrl ? <VideoPlayer src={message.mediaUrl} /> : null;
        case 'audio':
            return <AudioPlayerBubble message={message} isOwnMessage={isOwnMessage} />;
        case 'text':
        default:
            return <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex flex-col max-w-full group',
        isOwnMessage ? 'items-end' : 'items-start'
      )}
    >
      <div className={cn('flex items-center gap-2', isOwnMessage ? 'flex-row-reverse' : 'flex-row')}>
        <div className={bubbleClasses}>
          {message.type === 'text' && (
            <button 
              onClick={(e) => { e.stopPropagation(); onReply(); }} 
              className={cn(
                "absolute top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/10 text-white/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity z-10",
                isOwnMessage ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"
              )}
              aria-label="پاسخ به این پیام"
            >
              <Reply className="w-4 h-4" />
            </button>
          )}

          {message.replyTo && (
            <div className={cn(
                "border-r-2 pr-2 mb-1.5 text-xs opacity-90 cursor-pointer",
                isOwnMessage ? "border-primary-foreground/50" : "border-primary"
              )}>
              <p className={cn("font-semibold", isOwnMessage ? "text-primary-foreground" : "text-primary")}>{message.replyTo.senderName}</p>
              <p>{truncateText(message.replyTo.text, 40)}</p>
            </div>
          )}
          
          {renderMessageContent()}
        </div>
      </div>
       <div className={cn("px-2 text-xs select-none text-muted-foreground/70 flex items-center gap-1", isLastInGroup ? 'mt-1' : 'h-0 opacity-0')}>
        {isOwnMessage && getStatusIcon()}
        <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
      </div>
    </motion.div>
  );
}
