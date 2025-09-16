'use client';

import * as React from 'react';
import { Message } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Download, ZoomIn, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CHAT_CONFIG } from '@/lib/chat-config';

interface ImageMessageProps {
  message: Message;
  className?: string;
}

export function ImageMessage({ message, className }: ImageMessageProps) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  const imageUrl = message.content;
  const thumbnailUrl = message.metadata?.thumbnail || imageUrl;
  const fileName = message.metadata?.fileName || 'image';
  const dimensions = message.metadata?.dimensions;

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setIsLoading(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFullscreen = () => {
    setIsFullscreen(true);
  };

  if (imageError) {
    return (
      <div className={cn(
        'flex items-center justify-center p-4 bg-muted rounded-lg',
        className
      )}>
        <div className="text-center">
          <X className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">خطا در بارگذاری تصویر</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={cn('relative group', className)}>
        {/* Image Container */}
        <div className="relative overflow-hidden rounded-lg">
          {isLoading && (
            <div className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center">
              <div className="text-sm text-muted-foreground">در حال بارگذاری...</div>
            </div>
          )}
          
          <img
            src={thumbnailUrl}
            alt={fileName}
            className={cn(
              'max-w-full h-auto transition-opacity duration-300',
              isLoading ? 'opacity-0' : 'opacity-100',
              'cursor-pointer hover:opacity-90'
            )}
            style={{
              maxWidth: dimensions ? `${Math.min(dimensions.width, CHAT_CONFIG.ui.imageMaxWidth)}px` : undefined,
              maxHeight: dimensions ? `${Math.min(dimensions.height, CHAT_CONFIG.ui.imageMaxHeight)}px` : undefined,
            }}
            onLoad={handleImageLoad}
            onError={handleImageError}
            onClick={handleFullscreen}
          />

          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleFullscreen}
                className="h-8 w-8 p-0"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownload}
                className="h-8 w-8 p-0"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Image Info */}
        {dimensions && (
          <div className="mt-1 text-xs text-muted-foreground">
            {dimensions.width} × {dimensions.height}
          </div>
        )}
      </div>

      {/* Fullscreen Dialog */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="flex items-center justify-between">
              <span>{fileName}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4 mr-2" />
                دانلود
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="p-4 pt-0">
            <img
              src={imageUrl}
              alt={fileName}
              className="max-w-full max-h-[70vh] object-contain mx-auto"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}