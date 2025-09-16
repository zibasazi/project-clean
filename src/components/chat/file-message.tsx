'use client';

import * as React from 'react';
import { Message } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  File, 
  FileText, 
  Image as FileImage, 
  Video as FileVideo, 
  Music as FileAudio,
  Archive as FileArchive,
  Code as FileCode
} from 'lucide-react';

interface FileMessageProps {
  message: Message;
  className?: string;
}

export function FileMessage({ message, className }: FileMessageProps) {
  const fileName = message.metadata?.fileName || 'file';
  const fileSize = message.metadata?.fileSize;
  const mimeType = message.metadata?.mimeType || '';

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <FileImage className="h-5 w-5" />;
    if (mimeType.startsWith('video/')) return <FileVideo className="h-5 w-5" />;
    if (mimeType.startsWith('audio/')) return <FileAudio className="h-5 w-5" />;
    if (mimeType === 'application/pdf') return <File className="h-5 w-5 text-red-500" />;
    if (mimeType.startsWith('text/')) return <FileText className="h-5 w-5" />;
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) {
      return <FileArchive className="h-5 w-5" />;
    }
    if (mimeType.includes('javascript') || mimeType.includes('json') || mimeType.includes('xml')) {
      return <FileCode className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  const getFileTypeColor = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return 'bg-green-100 text-green-800';
    if (mimeType.startsWith('video/')) return 'bg-purple-100 text-purple-800';
    if (mimeType.startsWith('audio/')) return 'bg-blue-100 text-blue-800';
    if (mimeType === 'application/pdf') return 'bg-red-100 text-red-800';
    if (mimeType.startsWith('text/')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = message.content;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={cn('bg-muted rounded-lg p-4', className)}>
      <div className="flex items-center gap-3">
        {/* File Icon */}
        <div className="flex-shrink-0">
          {getFileIcon(mimeType)}
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-medium truncate">{fileName}</p>
            <Badge 
              variant="secondary" 
              className={cn('text-xs', getFileTypeColor(mimeType))}
            >
              {mimeType.split('/')[1]?.toUpperCase() || 'FILE'}
            </Badge>
          </div>
          
          {fileSize && (
            <p className="text-xs text-muted-foreground">
              {formatFileSize(fileSize)}
            </p>
          )}
        </div>

        {/* Download Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownload}
          className="flex-shrink-0 h-8 w-8 p-0"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}