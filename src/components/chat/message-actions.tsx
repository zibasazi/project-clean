'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Reply, 
  Edit, 
  Trash2, 
  Share, 
  Copy, 
  Star, 
  Flag, 
  MoreVertical,
  Check,
  X
} from 'lucide-react';

export interface MessageActionProps {
  messageId: string;
  messageContent: string;
  isOwnMessage: boolean;
  onReply: (messageId: string, content: string) => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onCopy: (content: string) => void;
  onStar: (messageId: string) => void;
  onFlag: (messageId: string) => void;
  className?: string;
}

export const MessageActions: React.FC<MessageActionProps> = ({
  messageId,
  messageContent,
  isOwnMessage,
  onReply,
  onEdit,
  onDelete,
  onForward,
  onCopy,
  onStar,
  onFlag,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(messageContent);

  const handleEdit = () => {
    if (isEditing) {
      onEdit(messageId, editContent);
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(messageContent);
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const actions = [
    {
      id: 'reply',
      label: 'پاسخ',
      icon: Reply,
      onClick: () => {
        onReply(messageId, messageContent);
        setIsOpen(false);
      },
      show: true
    },
    {
      id: 'edit',
      label: 'ویرایش',
      icon: Edit,
      onClick: handleEdit,
      show: isOwnMessage
    },
    {
      id: 'forward',
      label: 'ارسال مجدد',
      icon: Share,
      onClick: () => {
        onForward(messageId);
        setIsOpen(false);
      },
      show: true
    },
    {
      id: 'copy',
      label: 'کپی',
      icon: Copy,
      onClick: () => {
        onCopy(messageContent);
        setIsOpen(false);
      },
      show: true
    },
    {
      id: 'star',
      label: 'ستاره',
      icon: Star,
      onClick: () => {
        onStar(messageId);
        setIsOpen(false);
      },
      show: true
    },
    {
      id: 'flag',
      label: 'پرچم',
      icon: Flag,
      onClick: () => {
        onFlag(messageId);
        setIsOpen(false);
      },
      show: true
    },
    {
      id: 'delete',
      label: 'حذف',
      icon: Trash2,
      onClick: () => {
        onDelete(messageId);
        setIsOpen(false);
      },
      show: isOwnMessage,
      destructive: true
    }
  ];

  if (isEditing) {
    return (
      <div className={cn('p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700', className)}>
        <textarea
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          onKeyDown={handleKeyPress}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
          rows={3}
          autoFocus
        />
        <div className="flex items-center justify-end gap-2 mt-2">
          <AdvancedButton
            variant="ghost"
            size="sm"
            onClick={handleCancelEdit}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-4 h-4" />
            لغو
          </AdvancedButton>
          <AdvancedButton
            variant="primary"
            size="sm"
            onClick={handleEdit}
            disabled={!editContent.trim()}
          >
            <Check className="w-4 h-4" />
            ذخیره
          </AdvancedButton>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      <AdvancedButton
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        aria-label="گزینه‌های پیام"
        aria-expanded={isOpen}
      >
        <MoreVertical className="w-4 h-4" />
      </AdvancedButton>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          
          {/* Actions Menu */}
          <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 min-w-[160px]">
            {actions.filter(action => action.show).map((action) => (
              <button
                key={action.id}
                onClick={action.onClick}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
                  action.destructive && 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                )}
              >
                <action.icon className="w-4 h-4" />
                {action.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MessageActions;