'use client';

import * as React from 'react';
import { Message } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Download, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { CHAT_CONFIG } from '@/lib/chat-config';

interface VideoMessageProps {
  message: Message;
  className?: string;
}

export function VideoMessage({ message, className }: VideoMessageProps) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(true);
  const [videoError, setVideoError] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const videoUrl = message.content;
  const thumbnailUrl = message.metadata?.thumbnail;
  const fileName = message.metadata?.fileName || 'video';
  const duration = message.metadata?.duration;
  const dimensions = message.metadata?.dimensions;

  const handleVideoLoad = () => {
    setIsLoading(false);
  };

  const handleVideoError = () => {
    setVideoError(true);
    setIsLoading(false);
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (videoError) {
    return (
      <div className={cn(
        'flex items-center justify-center p-4 bg-muted rounded-lg',
        className
      )}>
        <div className="text-center">
          <div className="h-8 w-8 mx-auto mb-2 text-muted-foreground">📹</div>
          <p className="text-sm text-muted-foreground">خطا در بارگذاری ویدئو</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative group', className)}>
      {/* Video Container */}
      <div className="relative overflow-hidden rounded-lg bg-black">
        {isLoading && (
          <div className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center">
            <div className="text-sm text-muted-foreground">در حال بارگذاری...</div>
          </div>
        )}
        
        <video
          ref={videoRef}
          src={videoUrl}
          poster={thumbnailUrl}
          className={cn(
            'max-w-full h-auto transition-opacity duration-300',
            isLoading ? 'opacity-0' : 'opacity-100'
          )}
          style={{
            maxWidth: dimensions ? `${Math.min(dimensions.width, CHAT_CONFIG.ui.videoMaxWidth)}px` : undefined,
            maxHeight: dimensions ? `${Math.min(dimensions.height, CHAT_CONFIG.ui.videoMaxHeight)}px` : undefined,
          }}
          onLoadedData={handleVideoLoad}
          onError={handleVideoError}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          muted={isMuted}
          preload="metadata"
        />

        {/* Video Controls Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex gap-2">
            <Button
              variant="secondary"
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
              variant="secondary"
              size="sm"
              onClick={handleMuteToggle}
              className="h-10 w-10 p-0"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              className="h-10 w-10 p-0"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Duration Badge */}
        {duration && (
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {formatDuration(duration)}
          </div>
        )}
      </div>

      {/* Video Info */}
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
        <span>{fileName}</span>
        {dimensions && (
          <span>{dimensions.width} × {dimensions.height}</span>
        )}
      </div>
    </div>
  );
}