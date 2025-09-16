/**
 * Wireframe Chat Interface Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive chat interface system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Smile, 
  MoreVertical, 
  Phone, 
  Video, 
  Search, 
  Filter, 
  Settings, 
  Star, 
  Pin, 
  Archive, 
  Trash2, 
  VolumeX, 
  Volume2, 
  Eye, 
  EyeOff, 
  Check, 
  CheckCheck, 
  Clock, 
  AlertCircle, 
  Heart, 
  ThumbsUp, 
  Laugh, 
  Angry, 
  Frown, 
  Reply, 
  Forward, 
  Edit, 
  Copy, 
  Download, 
  Flag, 
  Shield, 
  User, 
  Users, 
  MessageCircle, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal
} from 'lucide-react';

// Chat Variants
type ChatVariant = 'default' | 'minimal' | 'compact' | 'extended';
type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

// Message Interface
interface Message {
  id: string;
  content: string;
  type: MessageType;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  timestamp: number;
  status: MessageStatus;
  isEdited?: boolean;
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  reactions?: Array<{
    emoji: string;
    count: number;
    users: string[];
  }>;
  metadata?: {
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    imageUrl?: string;
    videoUrl?: string;
    audioUrl?: string;
    location?: {
      lat: number;
      lng: number;
      address: string;
    };
    contact?: {
      name: string;
      phone: string;
      email?: string;
    };
  };
}

// Chat User Interface
interface ChatUser {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: number;
  status?: 'available' | 'away' | 'busy' | 'invisible';
  isTyping?: boolean;
}

// Wireframe Chat Interface Props
interface WireframeChatInterfaceProps extends WireframeProps {
  messages: Message[];
  currentUser: ChatUser;
  participants: ChatUser[];
  onSendMessage: (content: string, type: MessageType, metadata?: any) => void;
  onTyping: (isTyping: boolean) => void;
  onReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  className?: string;
}

// Wireframe Chat Interface Component
export const WireframeChatInterface: React.FC<WireframeChatInterfaceProps> = ({
  messages,
  currentUser,
  participants,
  onSendMessage,
  onTyping,
  onReaction,
  onReply,
  onForward,
  onEdit,
  onDelete,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isTyping) {
      onTyping(true);
      const timeout = setTimeout(() => {
        setIsTyping(false);
        onTyping(false);
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [isTyping, onTyping]);

  const handleSendMessage = () => {
    if (!newMessage.trim() && !replyTo) return;

    onSendMessage(newMessage, 'text', {
      replyTo: replyTo?.id
    });

    setNewMessage('');
    setReplyTo(null);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleMessageChange = (value: string) => {
    setNewMessage(value);
    if (value.trim() && !isTyping) {
      setIsTyping(true);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: number) => {
    const today = new Date();
    const messageDate = new Date(timestamp);
    const diffTime = today.getTime() - messageDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'امروز';
    if (diffDays === 2) return 'دیروز';
    if (diffDays <= 7) return messageDate.toLocaleDateString('fa-IR', { weekday: 'long' });
    return messageDate.toLocaleDateString('fa-IR');
  };

  const chatClasses = cn(
    'flex flex-col h-full bg-white dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={chatClasses} {...props}>
      {/* Chat Header */}
      <WireframeChatHeader
        participants={participants}
        currentUser={currentUser}
        onCall={() => {}}
        onVideoCall={() => {}}
        onSearch={() => {}}
        onSettings={() => {}}
      />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 py-4">
        {messages.map((message, index) => {
          const prevMessage = messages[index - 1];
          const showAvatar = !prevMessage || prevMessage.senderId !== message.senderId;
          const showDate = !prevMessage || formatDate(prevMessage.timestamp) !== formatDate(message.timestamp);

          return (
            <React.Fragment key={message.id}>
              {showDate && (
                <div className="flex justify-center">
                  <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(message.timestamp)}
                  </div>
                </div>
              )}
              
              <WireframeMessageBubble
                message={message}
                isFromCurrentUser={message.senderId === currentUser.id}
                showAvatar={showAvatar}
                onReaction={onReaction}
                onReply={onReply}
                onForward={onForward}
                onEdit={onEdit}
                onDelete={onDelete}
                onSelect={setSelectedMessage}
              />
            </React.Fragment>
          );
        })}
        
        {isTyping && (
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <div className="w-4 h-4 bg-gray-400 rounded-full" />
            </div>
            <div className="flex space-x-1 rtl:space-x-reverse">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Preview */}
      {replyTo && (
        <div className="bg-gray-50 dark:bg-gray-800 border-r-4 border-primary p-3 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">پاسخ به {replyTo.senderName}</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{replyTo.content}</p>
            </div>
            <button
              onClick={() => setReplyTo(null)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Message Input */}
      <WireframeMessageInput
        value={newMessage}
        onChange={handleMessageChange}
        onSend={handleSendMessage}
        onKeyPress={handleKeyPress}
        onFileSelect={() => setShowFilePicker(!showFilePicker)}
        onVoiceRecord={() => setShowVoiceRecorder(!showVoiceRecorder)}
        onEmojiSelect={() => setShowEmojiPicker(!showEmojiPicker)}
        placeholder="پیام خود را بنویسید..."
        disabled={false}
      />

      {/* Message Actions Modal */}
      {selectedMessage && (
        <WireframeMessageActions
          message={selectedMessage}
          onClose={() => setSelectedMessage(null)}
          onReaction={onReaction}
          onReply={onReply}
          onForward={onForward}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    </div>
  );
};

// Wireframe Chat Header Component
export const WireframeChatHeader: React.FC<{
  participants: ChatUser[];
  currentUser: ChatUser;
  onCall: () => void;
  onVideoCall: () => void;
  onSearch: () => void;
  onSettings: () => void;
  className?: string;
}> = ({ participants, currentUser, onCall, onVideoCall, onSearch, onSettings, className }) => {
  const otherParticipant = participants.find(p => p.id !== currentUser.id);
  const isGroup = participants.length > 2;

  const headerClasses = cn(
    'flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900',
    className
  );

  return (
    <div className={headerClasses}>
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        <div className="relative">
          {isGroup ? (
            <div className="flex -space-x-2 rtl:space-x-2">
              {participants.slice(0, 3).map((participant, index) => (
                <div key={participant.id} className="relative">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    {participant.avatar ? (
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                  {participant.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
                  )}
                </div>
              ))}
              {participants.length > 3 && (
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-xs font-medium text-gray-500">
                  +{participants.length - 3}
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                {otherParticipant?.avatar ? (
                  <img
                    src={otherParticipant.avatar}
                    alt={otherParticipant.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5 text-gray-500" />
                )}
              </div>
              {otherParticipant?.isOnline && (
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
              )}
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {isGroup ? 'گروه' : otherParticipant?.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {isGroup 
              ? `${participants.length} عضو`
              : otherParticipant?.isOnline 
                ? 'آنلاین' 
                : otherParticipant?.lastSeen 
                  ? `آخرین بازدید ${formatTime(otherParticipant.lastSeen)}`
                  : 'آفلاین'
            }
          </p>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 rtl:space-x-reverse">
        <button
          onClick={onCall}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200"
        >
          <Phone className="w-5 h-5" />
        </button>
        
        <button
          onClick={onVideoCall}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200"
        >
          <Video className="w-5 h-5" />
        </button>
        
        <button
          onClick={onSearch}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200"
        >
          <Search className="w-5 h-5" />
        </button>
        
        <button
          onClick={onSettings}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Wireframe Message Bubble Component
export const WireframeMessageBubble: React.FC<{
  message: Message;
  isFromCurrentUser: boolean;
  showAvatar: boolean;
  onReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  onSelect: (message: Message) => void;
  className?: string;
}> = ({
  message,
  isFromCurrentUser,
  showAvatar,
  onReaction,
  onReply,
  onForward,
  onEdit,
  onDelete,
  onSelect,
  className
}) => {
  const [showActions, setShowActions] = useState(false);

  const bubbleClasses = cn(
    'flex space-x-2 rtl:space-x-reverse',
    {
      'flex-row-reverse': isFromCurrentUser,
    },
    className
  );

  const messageClasses = cn(
    'max-w-xs lg:max-w-md px-4 py-2 rounded-2xl',
    {
      'bg-primary text-primary-foreground': isFromCurrentUser,
      'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white': !isFromCurrentUser,
    }
  );

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: MessageStatus) => {
    switch (status) {
      case 'sending':
        return <Clock className="w-3 h-3" />;
      case 'sent':
        return <Check className="w-3 h-3" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className={bubbleClasses}>
      {showAvatar && !isFromCurrentUser && (
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
          {message.senderAvatar ? (
            <img
              src={message.senderAvatar}
              alt={message.senderName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <User className="w-4 h-4 text-gray-500" />
          )}
        </div>
      )}
      
      <div className="flex flex-col space-y-1">
        {!isFromCurrentUser && showAvatar && (
          <p className="text-xs text-gray-500 dark:text-gray-400 px-2">
            {message.senderName}
          </p>
        )}
        
        <div
          className={messageClasses}
          onContextMenu={(e) => {
            e.preventDefault();
            setShowActions(!showActions);
          }}
        >
          {message.replyTo && (
            <div className="border-r-4 border-primary/50 pr-2 mb-2">
              <p className="text-xs text-primary/70">{message.replyTo.senderName}</p>
              <p className="text-sm text-primary/90 truncate">{message.replyTo.content}</p>
            </div>
          )}
          
          <div className="space-y-2">
            {message.type === 'text' && (
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            )}
            
            {message.type === 'image' && message.metadata?.imageUrl && (
              <img
                src={message.metadata.imageUrl}
                alt="تصویر"
                className="max-w-full h-auto rounded-lg"
              />
            )}
            
            {message.type === 'file' && (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Paperclip className="w-4 h-4" />
                <div>
                  <p className="text-sm font-medium">{message.metadata?.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {message.metadata?.fileSize && `${(message.metadata.fileSize / 1024).toFixed(1)} KB`}
                  </p>
                </div>
              </div>
            )}
            
            {message.isEdited && (
              <p className="text-xs text-gray-500 dark:text-gray-400 italic">ویرایش شده</p>
            )}
          </div>
          
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatTime(message.timestamp)}
            </span>
            
            {isFromCurrentUser && (
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                {getStatusIcon(message.status)}
              </div>
            )}
          </div>
        </div>
        
        {message.reactions && message.reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.reactions.map((reaction, index) => (
              <button
                key={index}
                onClick={() => onReaction(message.id, reaction.emoji)}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                {reaction.emoji} {reaction.count}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {showAvatar && isFromCurrentUser && (
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-gray-500" />
        </div>
      )}
    </div>
  );
};

// Wireframe Message Input Component
export const WireframeMessageInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onFileSelect: () => void;
  onVoiceRecord: () => void;
  onEmojiSelect: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}> = ({
  value,
  onChange,
  onSend,
  onKeyPress,
  onFileSelect,
  onVoiceRecord,
  onEmojiSelect,
  placeholder = 'پیام خود را بنویسید...',
  disabled = false,
  className
}) => {
  const inputClasses = cn(
    'flex items-end space-x-2 rtl:space-x-reverse p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900',
    className
  );

  return (
    <div className={inputClasses}>
      <button
        onClick={onFileSelect}
        disabled={disabled}
        className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200 disabled:opacity-50"
      >
        <Paperclip className="w-5 h-5" />
      </button>
      
      <button
        onClick={onVoiceRecord}
        disabled={disabled}
        className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200 disabled:opacity-50"
      >
        <Mic className="w-5 h-5" />
      </button>
      
      <div className="flex-1 relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyPress={onKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
          rows={1}
          style={{ minHeight: '44px', maxHeight: '120px' }}
        />
      </div>
      
      <button
        onClick={onEmojiSelect}
        disabled={disabled}
        className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200 disabled:opacity-50"
      >
        <Smile className="w-5 h-5" />
      </button>
      
      <button
        onClick={onSend}
        disabled={disabled || !value.trim()}
        className="p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send className="w-5 h-5" />
      </button>
    </div>
  );
};

// Wireframe Message Actions Component
export const WireframeMessageActions: React.FC<{
  message: Message;
  onClose: () => void;
  onReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  className?: string;
}> = ({
  message,
  onClose,
  onReaction,
  onReply,
  onForward,
  onEdit,
  onDelete,
  className
}) => {
  const actionsClasses = cn(
    'fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center',
    className
  );

  const actionButtons = [
    { icon: Heart, label: '❤️', onClick: () => onReaction(message.id, '❤️') },
    { icon: ThumbsUp, label: '👍', onClick: () => onReaction(message.id, '👍') },
    { icon: Laugh, label: '😂', onClick: () => onReaction(message.id, '😂') },
    { icon: Angry, label: '😠', onClick: () => onReaction(message.id, '😠') },
    { icon: Reply, label: 'پاسخ', onClick: () => onReply(message.id) },
    { icon: Forward, label: 'ارسال مجدد', onClick: () => onForward(message.id) },
    { icon: Edit, label: 'ویرایش', onClick: () => onEdit(message.id) },
    { icon: Copy, label: 'کپی', onClick: () => navigator.clipboard.writeText(message.content) },
    { icon: Download, label: 'دانلود', onClick: () => {} },
    { icon: Flag, label: 'گزارش', onClick: () => {} },
    { icon: Trash2, label: 'حذف', onClick: () => onDelete(message.id) },
  ];

  return (
    <div className={actionsClasses} onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-lg p-4 max-w-sm w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-4 gap-2">
          {actionButtons.map((action, index) => (
            <button
              key={index}
              onClick={() => {
                action.onClick();
                onClose();
              }}
              className="flex flex-col items-center space-y-1 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
            >
              <action.icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WireframeChatInterface;
