'use client';

import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MoreVertical,
  Reply,
  Edit,
  Trash2,
  Forward,
  Copy,
  Download,
  Heart,
  ThumbsUp,
  Laugh,
  Angry,
  Frown,
  Clock,
  Check,
  CheckCheck,
  AlertCircle,
  Pin,
  Star,
  Eye,
  EyeOff,
  Flag,
  Shield,
  MessageCircle,
  Image as ImageIcon,
  Video,
  Music,
  File,
  MapPin,
  User,
  Calendar,
  Clock as ClockIcon
} from 'lucide-react';
import { Message, ChatUser } from '@/contexts/ChatContextNew';
import { MessageStatusIndicator } from './message-status-indicator';

interface MessageBubbleProps {
  message: Message;
  currentUser: ChatUser | null;
  sender?: ChatUser;
  isConsecutive?: boolean;
  showAvatar?: boolean;
  onReply?: (messageId: string) => void;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onForward?: (messageId: string) => void;
  onCopy?: (content: string) => void;
  onReaction?: (messageId: string, emoji: string) => void;
  onRemoveReaction?: (messageId: string, emoji: string) => void;
  onPin?: (messageId: string) => void;
  onReport?: (messageId: string) => void;
  onDownload?: (url: string, filename: string) => void;
  className?: string;
}

const REACTION_EMOJIS = [
  { emoji: '❤️', icon: Heart, label: 'Love' },
  { emoji: '👍', icon: ThumbsUp, label: 'Like' },
  { emoji: '😂', icon: Laugh, label: 'Laugh' },
  { emoji: '😢', icon: Frown, label: 'Sad' },
  { emoji: '😡', icon: Angry, label: 'Angry' },
];

export const MessageBubbleNew: React.FC<MessageBubbleProps> = ({
  message,
  currentUser,
  sender,
  isConsecutive = false,
  showAvatar = true,
  onReply,
  onEdit,
  onDelete,
  onForward,
  onCopy,
  onReaction,
  onRemoveReaction,
  onPin,
  onReport,
  onDownload,
  className,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showReply, setShowReply] = useState(false);
  const [replyMessage, setReplyMessage] = useState<Message | null>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const isFromCurrentUser = message.senderId === currentUser?.id;
  const isDeleted = message.deletedAt;
  const isEdited = message.editedAt;

  // Format time
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Format date
  const formatDate = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const days = Math.floor(diff / 86400000);
    
    if (days === 0) return 'امروز';
    if (days === 1) return 'دیروز';
    if (days < 7) return `${days} روز پیش`;
    
    return new Date(timestamp).toLocaleDateString('fa-IR');
  };

  // Get message status icon
  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  // Handle message actions
  const handleReply = useCallback(() => {
    onReply?.(message.id);
    setShowActions(false);
  }, [message.id, onReply]);

  const handleEdit = useCallback(() => {
    onEdit?.(message.id);
    setShowActions(false);
  }, [message.id, onEdit]);

  const handleDelete = useCallback(() => {
    onDelete?.(message.id);
    setShowActions(false);
  }, [message.id, onDelete]);

  const handleForward = useCallback(() => {
    onForward?.(message.id);
    setShowActions(false);
  }, [message.id, onForward]);

  const handleCopy = useCallback(() => {
    onCopy?.(message.content);
    setShowActions(false);
  }, [message.content, onCopy]);

  const handleReaction = useCallback((emoji: string) => {
    if (message.reactions?.[emoji]?.includes(currentUser?.id || '')) {
      onRemoveReaction?.(message.id, emoji);
    } else {
      onReaction?.(message.id, emoji);
    }
    setShowReactions(false);
  }, [message.id, message.reactions, currentUser?.id, onReaction, onRemoveReaction]);

  const handlePin = useCallback(() => {
    onPin?.(message.id);
    setShowActions(false);
  }, [message.id, onPin]);

  const handleReport = useCallback(() => {
    onReport?.(message.id);
    setShowActions(false);
  }, [message.id, onReport]);

  const handleDownload = useCallback(() => {
    if (message.metadata?.fileUrl) {
      onDownload?.(message.metadata.fileUrl, message.metadata.fileName || 'file');
    }
  }, [message.metadata, onDownload]);

  // Render message content based on type
  const renderMessageContent = () => {
    if (isDeleted) {
      return (
        <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 italic">
          <Trash2 className="w-4 h-4" />
          <span>این پیام حذف شده است</span>
        </div>
      );
    }

    switch (message.type) {
      case 'text':
        return (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <img
              src={message.metadata?.fileUrl || message.content}
              alt="تصویر"
              className="max-w-xs rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.open(message.metadata?.fileUrl || message.content, '_blank')}
            />
            {message.metadata?.fileName && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {message.metadata.fileName}
              </p>
            )}
          </div>
        );

      case 'video':
        return (
          <div className="space-y-2">
            <video
              src={message.metadata?.fileUrl || message.content}
              controls
              className="max-w-xs rounded-lg"
              poster={message.metadata?.thumbnailUrl}
            />
            {message.metadata?.fileName && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {message.metadata.fileName}
              </p>
            )}
          </div>
        );

      case 'audio':
        return (
          <div className="space-y-2">
            <audio
              src={message.metadata?.fileUrl || message.content}
              controls
              className="w-full max-w-xs"
            />
            {message.metadata?.fileName && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {message.metadata.fileName}
              </p>
            )}
          </div>
        );

      case 'file':
        return (
          <div className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg max-w-xs">
            <File className="w-8 h-8 text-blue-500" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {message.metadata?.fileName || 'فایل'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {message.metadata?.fileSize ? `${Math.round(message.metadata.fileSize / 1024)} KB` : ''}
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDownload}
              className="h-8 w-8 p-0"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        );

      case 'location':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg max-w-xs">
              <MapPin className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  موقعیت مکانی
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {message.metadata?.location?.address || 'موقعیت به اشتراک گذاشته شده'}
                </p>
              </div>
            </div>
            {message.metadata?.location && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const { latitude, longitude } = message.metadata.location;
                  window.open(`https://maps.google.com/?q=${latitude},${longitude}`, '_blank');
                }}
                className="text-xs"
              >
                مشاهده در نقشه
              </Button>
            )}
          </div>
        );

      case 'contact':
        return (
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg max-w-xs">
            <div className="flex items-center space-x-3">
              <User className="w-8 h-8 text-blue-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {message.metadata?.contact?.name || 'مخاطب'}
                </p>
                {message.metadata?.contact?.phone && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {message.metadata.contact.phone}
                  </p>
                )}
                {message.metadata?.contact?.email && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {message.metadata.contact.email}
                  </p>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-gray-500 dark:text-gray-400 italic">
            پیام پشتیبانی نشده
          </div>
        );
    }
  };

  // Render reply preview
  const renderReplyPreview = () => {
    if (!message.replyTo || !replyMessage) return null;

    return (
      <div className="mb-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg border-r-4 border-blue-500">
        <div className="flex items-center space-x-2 mb-1">
          <Reply className="w-3 h-3 text-blue-500" />
          <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
            {replyMessage.senderId === currentUser?.id ? 'شما' : sender?.name || 'کاربر'}
          </span>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
          {replyMessage.content}
        </p>
      </div>
    );
  };

  // Render reactions
  const renderReactions = () => {
    if (!message.reactions || Object.keys(message.reactions).length === 0) return null;

    return (
      <div className="flex flex-wrap gap-1 mt-2">
        {Object.entries(message.reactions).map(([emoji, userIds]) => (
          <Button
            key={emoji}
            size="sm"
            variant={userIds.includes(currentUser?.id || '') ? 'default' : 'outline'}
            onClick={() => handleReaction(emoji)}
            className="h-6 px-2 text-xs"
          >
            <span className="mr-1">{emoji}</span>
            <span>{userIds.length}</span>
          </Button>
        ))}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'group relative flex items-end space-x-2 mb-4',
        isFromCurrentUser ? 'flex-row-reverse space-x-reverse' : 'flex-row',
        className
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      {showAvatar && !isConsecutive && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={sender?.avatar} alt={sender?.name || 'User'} />
          <AvatarFallback className="text-xs">
            {sender?.name?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Spacer for consecutive messages */}
      {!showAvatar && !isConsecutive && (
        <div className="w-8" />
      )}

      {/* Message content */}
      <div className="flex flex-col max-w-xs lg:max-w-md">
        {/* Sender name for group chats */}
        {!isFromCurrentUser && !isConsecutive && sender && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-1">
            {sender.name}
          </p>
        )}

        {/* Reply preview */}
        {renderReplyPreview()}

        {/* Message bubble */}
        <div
          className={cn(
            'relative px-3 py-2 rounded-2xl break-words',
            isFromCurrentUser
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md',
            isDeleted && 'opacity-50'
          )}
        >
          {renderMessageContent()}

          {/* Edit indicator */}
          {isEdited && (
            <div className="flex items-center space-x-1 mt-1">
              <Edit className="w-3 h-3 opacity-70" />
              <span className="text-xs opacity-70">ویرایش شده</span>
            </div>
          )}

          {/* Message actions */}
          {showActions && !isDeleted && (
            <div
              ref={actionsRef}
              className={cn(
                'absolute top-0 z-10 flex items-center space-x-1 p-1 bg-white dark:bg-gray-700 rounded-lg shadow-lg border',
                isFromCurrentUser ? 'left-0 transform -translate-x-full' : 'right-0'
              )}
            >
              <Button
                size="sm"
                variant="ghost"
                onClick={handleReply}
                className="h-6 w-6 p-0"
              >
                <Reply className="w-3 h-3" />
              </Button>
              
              {isFromCurrentUser && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleEdit}
                  className="h-6 w-6 p-0"
                >
                  <Edit className="w-3 h-3" />
                </Button>
              )}

              <Button
                size="sm"
                variant="ghost"
                onClick={handleForward}
                className="h-6 w-6 p-0"
              >
                <Forward className="w-3 h-3" />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={handleCopy}
                className="h-6 w-6 p-0"
              >
                <Copy className="w-3 h-3" />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowReactions(!showReactions)}
                className="h-6 w-6 p-0"
              >
                <Heart className="w-3 h-3" />
              </Button>

              {!isFromCurrentUser && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleReport}
                  className="h-6 w-6 p-0 text-red-500"
                >
                  <Flag className="w-3 h-3" />
                </Button>
              )}

              {isFromCurrentUser && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  className="h-6 w-6 p-0 text-red-500"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              )}
            </div>
          )}

          {/* Reaction picker */}
          {showReactions && (
            <div
              className={cn(
                'absolute top-0 z-20 flex items-center space-x-1 p-2 bg-white dark:bg-gray-700 rounded-lg shadow-lg border',
                isFromCurrentUser ? 'left-0 transform -translate-x-full' : 'right-0'
              )}
            >
              {REACTION_EMOJIS.map(({ emoji, icon: Icon, label }) => (
                <Button
                  key={emoji}
                  size="sm"
                  variant="ghost"
                  onClick={() => handleReaction(emoji)}
                  className="h-8 w-8 p-0"
                  title={label}
                >
                  <span className="text-lg">{emoji}</span>
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Reactions */}
        {renderReactions()}

        {/* Message info */}
        <div className={cn(
          'flex items-center space-x-1 mt-1 text-xs text-gray-500 dark:text-gray-400',
          isFromCurrentUser ? 'justify-end' : 'justify-start'
        )}>
          <span>{formatTime(message.timestamp)}</span>
          {isFromCurrentUser && (
            <MessageStatusIndicator
              messageId={message.id}
              status={message.status}
              showText={false}
              showTimestamp={false}
              size="sm"
            />
          )}
          {isEdited && (
            <span className="italic">(ویرایش شده)</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubbleNew;
