'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  Check, 
  CheckCheck, 
  AlertCircle, 
  RefreshCw,
  Eye,
  Users
} from 'lucide-react';
import { 
  messageStatusService, 
  MessageStatusInfo, 
  ReadReceipt 
} from '@/lib/chat/message-status-service';
import { MessageStatus } from '@/lib/chat/models';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface MessageStatusIndicatorProps {
  messageId: string;
  status: MessageStatus;
  showText?: boolean;
  showTimestamp?: boolean;
  showReadReceipts?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MessageStatusIndicator: React.FC<MessageStatusIndicatorProps> = ({
  messageId,
  status,
  showText = false,
  showTimestamp = false,
  showReadReceipts = false,
  size = 'sm',
  className,
}) => {
  const [statusInfo, setStatusInfo] = useState<MessageStatusInfo | null>(null);
  const [readReceipts, setReadReceipts] = useState<ReadReceipt[]>([]);

  useEffect(() => {
    const unsubscribe = messageStatusService.subscribe((updates) => {
      const relevantUpdate = updates.find(update => update.messageId === messageId);
      if (relevantUpdate) {
        const info = messageStatusService.getMessageStatus(messageId);
        setStatusInfo(info || null);
        
        if (showReadReceipts) {
          const receipts = messageStatusService.getReadReceipts(messageId);
          setReadReceipts(receipts);
        }
      }
    });

    // Get initial status
    const info = messageStatusService.getMessageStatus(messageId);
    setStatusInfo(info || null);
    
    if (showReadReceipts) {
      const receipts = messageStatusService.getReadReceipts(messageId);
      setReadReceipts(receipts);
    }

    return unsubscribe;
  }, [messageId, showReadReceipts]);

  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return <RefreshCw className={getSizeClasses()} />;
      case 'sent':
        return <Check className={getSizeClasses()} />;
      case 'delivered':
        return <CheckCheck className={getSizeClasses()} />;
      case 'read':
        return <CheckCheck className={getSizeClasses()} />;
      case 'failed':
        return <AlertCircle className={getSizeClasses()} />;
      default:
        return <Clock className={getSizeClasses()} />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'sending':
        return 'text-gray-400';
      case 'sent':
        return 'text-gray-500';
      case 'delivered':
        return 'text-gray-600';
      case 'read':
        return 'text-blue-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'sending':
        return 'در حال ارسال';
      case 'sent':
        return 'ارسال شد';
      case 'delivered':
        return 'تحویل داده شد';
      case 'read':
        return 'خوانده شد';
      case 'failed':
        return 'خطا در ارسال';
      default:
        return 'نامشخص';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-3 h-3';
      case 'md':
        return 'w-4 h-4';
      case 'lg':
        return 'w-5 h-5';
      default:
        return 'w-4 h-4';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) { // Less than 1 minute
      return 'همین الان';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes} دقیقه پیش`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours} ساعت پیش`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days} روز پیش`;
    }
  };

  return (
    <div className={cn('flex items-center space-x-1', className)}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={cn('flex items-center', getStatusColor())}>
              {getStatusIcon()}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm">
              <div className="font-medium">{getStatusText()}</div>
              {showTimestamp && statusInfo && (
                <div className="text-xs text-gray-400 mt-1">
                  {formatTimestamp(statusInfo.sentAt)}
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {showText && (
        <span className={cn('text-xs', getStatusColor())}>
          {getStatusText()}
        </span>
      )}

      {showReadReceipts && readReceipts.length > 0 && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
              >
                <Eye className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-sm">
                <div className="font-medium mb-2">خوانده شده توسط:</div>
                <div className="space-y-1">
                  {readReceipts.map((receipt) => (
                    <div key={receipt.userId} className="flex items-center justify-between">
                      <span className="text-xs">
                        کاربر {receipt.userId.slice(-4)}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTimestamp(receipt.readAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
};

// Read receipts component
interface ReadReceiptsProps {
  messageId: string;
  className?: string;
}

export const ReadReceipts: React.FC<ReadReceiptsProps> = ({
  messageId,
  className,
}) => {
  const [readReceipts, setReadReceipts] = useState<ReadReceipt[]>([]);

  useEffect(() => {
    const unsubscribe = messageStatusService.subscribe((updates) => {
      const relevantUpdate = updates.find(update => update.messageId === messageId);
      if (relevantUpdate) {
        const receipts = messageStatusService.getReadReceipts(messageId);
        setReadReceipts(receipts);
      }
    });

    // Get initial receipts
    const receipts = messageStatusService.getReadReceipts(messageId);
    setReadReceipts(receipts);

    return unsubscribe;
  }, [messageId]);

  if (readReceipts.length === 0) {
    return null;
  }

  return (
    <div className={cn('flex items-center space-x-1', className)}>
      <Eye className="w-3 h-3 text-gray-400" />
      <span className="text-xs text-gray-500">
        {readReceipts.length} نفر خوانده
      </span>
    </div>
  );
};

// Message status summary component
interface MessageStatusSummaryProps {
  conversationId: string;
  userId: string;
  className?: string;
}

export const MessageStatusSummary: React.FC<MessageStatusSummaryProps> = ({
  conversationId,
  userId,
  className,
}) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastReadMessage, setLastReadMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = messageStatusService.subscribe((updates) => {
      const unreadMessages = messageStatusService.getUnreadMessages(conversationId, userId);
      const lastRead = messageStatusService.getLastReadMessage(conversationId, userId);
      
      setUnreadCount(unreadMessages.length);
      setLastReadMessage(lastRead);
    });

    // Get initial data
    const unreadMessages = messageStatusService.getUnreadMessages(conversationId, userId);
    const lastRead = messageStatusService.getLastReadMessage(conversationId, userId);
    
    setUnreadCount(unreadMessages.length);
    setLastReadMessage(lastRead);

    return unsubscribe;
  }, [conversationId, userId]);

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      {unreadCount > 0 && (
        <Badge variant="destructive" className="text-xs">
          {unreadCount} پیام خوانده نشده
        </Badge>
      )}
      
      {lastReadMessage && (
        <span className="text-xs text-gray-500">
          آخرین پیام خوانده شده: {lastReadMessage.slice(-4)}
        </span>
      )}
    </div>
  );
};
