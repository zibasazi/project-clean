'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { 
  Reply, 
  Image as ImageIcon, 
  Video, 
  Music, 
  File,
  FileText
} from 'lucide-react';

interface ReplyMessageProps {
  replyMessage: {
    id: string;
    content: string;
    senderName: string;
    type: string;
  };
  className?: string;
}

export function ReplyMessage({ replyMessage, className }: ReplyMessageProps) {
  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="h-3 w-3" />;
      case 'video':
        return <Video className="h-3 w-3" />;
      case 'audio':
        return <Music className="h-3 w-3" />;
      case 'file':
        return <File className="h-3 w-3" />;
      default:
        return <FileText className="h-3 w-3" />;
    }
  };

  const truncateContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div className={cn(
      'flex items-start gap-2 p-2 bg-muted/50 rounded-lg border-r-2 border-primary/30',
      className
    )}>
      {/* Reply Icon */}
      <div className="flex-shrink-0 mt-0.5">
        <Reply className="h-3 w-3 text-muted-foreground" />
      </div>

      {/* Reply Content */}
      <div className="flex-1 min-w-0">
        {/* Sender Name */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-primary">
            {replyMessage.senderName}
          </span>
          {replyMessage.type !== 'text' && (
            <div className="flex items-center gap-1">
              {getMessageIcon(replyMessage.type)}
              <Badge variant="outline" className="text-xs px-1 py-0">
                {replyMessage.type}
              </Badge>
            </div>
          )}
        </div>

        {/* Message Preview */}
        <p className="text-xs text-muted-foreground line-clamp-2">
          {replyMessage.type === 'text' 
            ? truncateContent(replyMessage.content)
            : `فایل ${replyMessage.type}`
          }
        </p>
      </div>
    </div>
  );
}