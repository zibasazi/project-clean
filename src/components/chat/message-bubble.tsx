'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { 
  Check, 
  CheckCheck, 
  Clock, 
  MoreVertical, 
  Reply, 
  Forward, 
  Copy, 
  Edit, 
  Trash2, 
  Heart,
  Smile,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import { AdvancedButton } from '@/components/ui/advanced-button';
// import { MessageActions } from './message-actions';

export interface MessageBubbleProps {
  id: string;
  content: string;
  timestamp: number;
  senderId: string;
  currentUserId: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  type: 'text' | 'image' | 'file' | 'voice' | 'video' | 'system';
  isEdited?: boolean;
  editedAt?: number;
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  reactions?: Record<string, string[]>; // emoji -> userIds
  onReply?: (messageId: string) => void;
  onForward?: (messageId: string) => void;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onReaction?: (messageId: string, emoji: string) => void;
  onCopy?: (content: string) => void;
  className?: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  id,
  content,
  timestamp,
  senderId,
  currentUserId,
  status,
  type,
  isEdited = false,
  editedAt,
  replyTo,
  reactions = {},
  onReply,
  onForward,
  onEdit,
  onDelete,
  onReaction,
  onCopy,
  className,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const isOwn = senderId === currentUserId;
  const isSystem = type === 'system';

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fa-IR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      case 'failed':
        return <div className="w-3 h-3 rounded-full bg-red-500" />;
      default:
        return null;
    }
  };

  const getReactionCount = (emoji: string) => {
    return reactions[emoji]?.length || 0;
  };

  const hasUserReacted = (emoji: string) => {
    return reactions[emoji]?.includes(currentUserId) || false;
  };

  const handleReaction = (emoji: string) => {
    if (onReaction) {
      onReaction(id, emoji);
    }
    setShowReactions(false);
  };

  const quickReactions = ['❤️', '👍', '👎', '😂', '😮', '😢'];

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-3 py-1 rounded-full">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex group',
        isOwn ? 'justify-end' : 'justify-start',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
        {/* Reply Context */}
        {replyTo && (
          <div className="mb-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg border-r-4 border-primary-500">
            <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
              {replyTo.senderName}
            </p>
            <p className="text-sm text-gray-800 dark:text-gray-200 truncate">
              {replyTo.content}
            </p>
          </div>
        )}

        {/* Message Bubble */}
        <div
          ref={bubbleRef}
          className={cn(
            'relative px-4 py-2 rounded-2xl break-words transition-all duration-200',
            isOwn 
              ? 'bg-primary-500 text-white rounded-br-md' 
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md',
            isHovered && 'shadow-lg',
            status === 'failed' && 'opacity-70'
          )}
        >
          {/* Message Content */}
          <div className="text-sm leading-relaxed">
            {content}
            {isEdited && (
              <span className="text-xs opacity-70 ml-1">(ویرایش شده)</span>
            )}
          </div>

          {/* Message Footer */}
          <div className="flex items-center justify-end mt-1 space-x-1">
            <span className="text-xs opacity-70">
              {formatTime(timestamp)}
            </span>
            {isOwn && getStatusIcon()}
          </div>

          {/* Reactions */}
          {Object.keys(reactions).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {Object.entries(reactions).map(([emoji, userIds]) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className={cn(
                    'flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors',
                    hasUserReacted(emoji)
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  )}
                >
                  <span>{emoji}</span>
                  <span>{userIds.length}</span>
                </button>
              ))}
            </div>
          )}

          {/* Message Actions - Temporarily disabled */}
          {isHovered && (
            <div className="absolute -top-8 right-0 flex items-center gap-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-1">
              <button
                onClick={() => onReply?.(id)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="پاسخ"
              >
                <Reply className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => onCopy?.(content)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="کپی"
              >
                <Copy className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => onForward?.(id)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="ارسال مجدد"
              >
                <Forward className="w-4 h-4" />
              </button>
              
              {isOwn && (
                <>
                  <button
                    onClick={() => onEdit?.(id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                    title="ویرایش"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => onDelete?.(id)}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Quick Reactions */}
        {showReactions && (
          <div className="absolute -top-12 left-0 flex items-center gap-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-2">
            {quickReactions.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;