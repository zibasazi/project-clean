'use client';

import * as React from 'react';
import { Message } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Download, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { CHAT_CONFIG } from '@/lib/chat-config';

interface AudioMessageProps {
  message: Message;
  className?: string;
}

export function AudioMessage({ message, className }: AudioMessageProps) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [audioError, setAudioError] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const audioUrl = message.content;
  const fileName = message.metadata?.fileName || 'audio';
  const audioDuration = message.metadata?.duration || 0;

  const handleAudioLoad = () => {
    setIsLoading(false);
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleAudioError = () => {
    setAudioError(true);
    setIsLoading(false);
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  React.useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', () => setIsPlaying(false));
      audio.addEventListener('loadeddata', handleAudioLoad);
      audio.addEventListener('error', handleAudioError);

      return () => {
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', () => setIsPlaying(false));
        audio.removeEventListener('loadeddata', handleAudioLoad);
        audio.removeEventListener('error', handleAudioError);
      };
    }
  }, []);

  if (audioError) {
    return (
      <div className={cn(
        'flex items-center justify-center p-4 bg-muted rounded-lg',
        className
      )}>
        <div className="text-center">
          <div className="h-8 w-8 mx-auto mb-2 text-muted-foreground">🎵</div>
          <p className="text-sm text-muted-foreground">خطا در بارگذاری فایل صوتی</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Audio Player */}
      <div className="bg-muted rounded-lg p-4">
        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <div className="text-sm text-muted-foreground">در حال بارگذاری...</div>
          </div>
        )}

        {!isLoading && (
          <>
            {/* File Info */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Volume2 className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium truncate max-w-48">{fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(duration || audioDuration)}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="h-8 w-8 p-0"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
              <Slider
                value={[currentTime]}
                onValueChange={handleSeek}
                max={duration || audioDuration}
                step={0.1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration || audioDuration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePlayPause}
                  className="h-10 w-10 p-0"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMuteToggle}
                  className="h-8 w-8 p-0"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* File Size */}
              {message.metadata?.fileSize && (
                <span className="text-xs text-muted-foreground">
                  {(message.metadata.fileSize / 1024 / 1024).toFixed(1)} MB
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        className="hidden"
      />
    </div>
  );
}