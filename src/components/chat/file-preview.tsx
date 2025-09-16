'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  File, 
  Image, 
  Video, 
  Music, 
  Download, 
  X, 
  Play, 
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw
} from 'lucide-react';

export interface FilePreviewProps {
  file: {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    thumbnail?: string;
  };
  onRemove?: (fileId: string) => void;
  onDownload?: (fileId: string) => void;
  className?: string;
  showControls?: boolean;
  isPreview?: boolean;
}

export const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  onRemove,
  onDownload,
  className,
  showControls = true,
  isPreview = false
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rotation, setRotation] = useState(0);

  const getFileIcon = () => {
    if (file.type.startsWith('image/')) return Image;
    if (file.type.startsWith('video/')) return Video;
    if (file.type.startsWith('audio/')) return Music;
    return File;
  };

  const getFileType = () => {
    if (file.type.startsWith('image/')) return 'تصویر';
    if (file.type.startsWith('video/')) return 'ویدیو';
    if (file.type.startsWith('audio/')) return 'صدا';
    if (file.type.includes('pdf')) return 'PDF';
    if (file.type.includes('word')) return 'Word';
    if (file.type.includes('excel')) return 'Excel';
    if (file.type.includes('powerpoint')) return 'PowerPoint';
    return 'فایل';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 بایت';
    const k = 1024;
    const sizes = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(file.id);
    } else {
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      link.click();
    }
  };

  const FileIcon = getFileIcon();
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');

  if (isPreview && isImage) {
    return (
      <div className={cn('relative group', className)}>
        <div className="relative overflow-hidden rounded-lg">
          <img
            src={file.thumbnail || file.url}
            alt={file.name}
            className={cn(
              'w-full h-auto max-h-64 object-cover transition-transform duration-300',
              `rotate-${rotation}`
            )}
            style={{ transform: `rotate(${rotation}deg)` }}
          />
          
          {/* Overlay Controls */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-2">
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={handleRotate}
                className="bg-white/20 hover:bg-white/30 text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </AdvancedButton>
              
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={handleFullscreen}
                className="bg-white/20 hover:bg-white/30 text-white"
              >
                <Maximize2 className="w-4 h-4" />
              </AdvancedButton>
              
              {showControls && onDownload && (
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="bg-white/20 hover:bg-white/30 text-white"
                >
                  <Download className="w-4 h-4" />
                </AdvancedButton>
              )}
            </div>
          </div>
        </div>
        
        {/* File Info */}
        <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <FileIcon className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {getFileType()} • {formatFileSize(file.size)}
                </p>
              </div>
            </div>
            
            {showControls && onRemove && (
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={() => onRemove(file.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <X className="w-4 h-4" />
              </AdvancedButton>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isPreview && isVideo) {
    return (
      <div className={cn('relative group', className)}>
        <div className="relative overflow-hidden rounded-lg bg-black">
          <video
            src={file.url}
            poster={file.thumbnail}
            className="w-full h-auto max-h-64 object-cover"
            controls={!showControls}
            muted={isMuted}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
          
          {/* Custom Controls */}
          {showControls && (
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-2">
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={handlePlayPause}
                  className="bg-white/20 hover:bg-white/30 text-white"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </AdvancedButton>
                
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={handleMuteToggle}
                  className="bg-white/20 hover:bg-white/30 text-white"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </AdvancedButton>
                
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={handleFullscreen}
                  className="bg-white/20 hover:bg-white/30 text-white"
                >
                  <Maximize2 className="w-4 h-4" />
                </AdvancedButton>
              </div>
            </div>
          )}
        </div>
        
        {/* File Info */}
        <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Video className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {getFileType()} • {formatFileSize(file.size)}
                </p>
              </div>
            </div>
            
            {showControls && onRemove && (
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={() => onRemove(file.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <X className="w-4 h-4" />
              </AdvancedButton>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isPreview && isAudio) {
    return (
      <div className={cn('relative group', className)}>
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
              <Music className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {file.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getFileType()} • {formatFileSize(file.size)}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={handlePlayPause}
                className="text-primary-600 hover:text-primary-700"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </AdvancedButton>
              
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={handleMuteToggle}
                className="text-gray-500 hover:text-gray-700"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </AdvancedButton>
              
              {showControls && onDownload && (
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <Download className="w-4 h-4" />
                </AdvancedButton>
              )}
              
              {showControls && onRemove && (
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(file.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <X className="w-4 h-4" />
                </AdvancedButton>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default file preview
  return (
    <div className={cn('p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700', className)}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
          <FileIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {file.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {getFileType()} • {formatFileSize(file.size)}
          </p>
        </div>
        
        {showControls && (
          <div className="flex items-center gap-1">
            {onDownload && (
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="text-gray-500 hover:text-gray-700"
              >
                <Download className="w-4 h-4" />
              </AdvancedButton>
            )}
            
            {onRemove && (
              <AdvancedButton
                variant="ghost"
                size="sm"
                onClick={() => onRemove(file.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <X className="w-4 h-4" />
              </AdvancedButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilePreview;