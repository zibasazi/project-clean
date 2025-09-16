'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Pin, 
  VolumeX, 
  Archive, 
  Trash2,
  MessageCircle,
  Users,
  Phone,
  Video,
  Star,
  Clock,
  Check,
  CheckCheck,
  ChevronRight,
  Plus,
  Settings
} from 'lucide-react';
import { Conversation, ChatUser } from '@/contexts/ChatContextNew';
import { useChat } from '@/contexts/ChatContextNew';
import { OnlineStatusIndicator } from './online-status-indicator';

interface ConversationListProps {
  className?: string;
  onConversationSelect?: (conversation: Conversation) => void;
  onNewConversation?: () => void;
  onSearch?: (query: string) => void;
  onFilter?: (filter: string) => void;
  onSettings?: () => void;
}

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  currentUser: ChatUser | null;
  onSelect: (conversation: Conversation) => void;
  onPin: (conversationId: string) => void;
  onMute: (conversationId: string) => void;
  onArchive: (conversationId: string) => void;
  onDelete: (conversationId: string) => void;
  onCall: (conversationId: string, type: 'audio' | 'video') => void;
}

const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isSelected,
  currentUser,
  onSelect,
  onPin,
  onMute,
  onArchive,
  onDelete,
  onCall,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isMuted, setIsMuted] = useState(conversation.isMuted[currentUser?.id || ''] || false);

  const handlePin = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPinned(!isPinned);
    onPin(conversation.id);
  }, [isPinned, conversation.id, onPin]);

  const handleMute = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
    onMute(conversation.id);
  }, [isMuted, conversation.id, onMute]);

  const handleArchive = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onArchive(conversation.id);
  }, [conversation.id, onArchive]);

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(conversation.id);
  }, [conversation.id, onDelete]);

  const handleAudioCall = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onCall(conversation.id, 'audio');
  }, [conversation.id, onCall]);

  const handleVideoCall = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onCall(conversation.id, 'video');
  }, [conversation.id, onCall]);

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'الان';
    if (minutes < 60) return `${minutes} دقیقه`;
    if (hours < 24) return `${hours} ساعت`;
    if (days < 7) return `${days} روز`;
    
    return new Date(timestamp).toLocaleDateString('fa-IR');
  };

  const getConversationName = () => {
    if (conversation.type === 'group' && conversation.name) {
      return conversation.name;
    }
    if (conversation.type === 'request' && conversation.requestTitle) {
      return conversation.requestTitle;
    }
    // For direct conversations, get the other participant's name
    const otherParticipantId = Object.keys(conversation.participants).find(
      id => id !== currentUser?.id
    );
    return otherParticipantId ? `User ${otherParticipantId.slice(-4)}` : 'Unknown';
  };

  const getConversationAvatar = () => {
    if (conversation.avatar) return conversation.avatar;
    if (conversation.type === 'request' && conversation.adContext) {
      return conversation.adContext.requesterAvatar;
    }
    return undefined;
  };

  const getLastMessagePreview = () => {
    if (!conversation.lastMessage) return 'هیچ پیامی وجود ندارد';
    
    const { content, type, senderId } = conversation.lastMessage;
    const isFromCurrentUser = senderId === currentUser?.id;
    const prefix = isFromCurrentUser ? 'شما: ' : '';
    
    switch (type) {
      case 'image':
        return `${prefix}📷 تصویر`;
      case 'video':
        return `${prefix}🎥 ویدیو`;
      case 'audio':
        return `${prefix}🎵 صوت`;
      case 'file':
        return `${prefix}📎 فایل`;
      case 'location':
        return `${prefix}📍 موقعیت`;
      case 'contact':
        return `${prefix}👤 مخاطب`;
      default:
        return `${prefix}${content}`;
    }
  };

  const unreadCount = currentUser ? conversation.unreadCount[currentUser.id] || 0 : 0;

  return (
    <div
      className={cn(
        'relative group p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors',
        isSelected && 'bg-blue-50 dark:bg-blue-900/20 border-r-2 border-blue-500'
      )}
      onClick={() => onSelect(conversation)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-center space-x-3">
        {/* Avatar with Online Status */}
        <div className="relative flex-shrink-0">
          {conversation.type === 'direct' ? (
            <OnlineStatusIndicator
              userId={getOtherParticipantId()}
              userName={getConversationName()}
              userAvatar={getConversationAvatar()}
              showStatus={false}
              showLastSeen={false}
              size="lg"
            />
          ) : (
            <Avatar className="w-12 h-12">
              <AvatarImage src={getConversationAvatar()} alt={getConversationName()} />
              <AvatarFallback className="text-sm">
                {getConversationName().charAt(0)}
              </AvatarFallback>
            </Avatar>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate text-sm">
              {getConversationName()}
            </h3>
            <div className="flex items-center space-x-1">
              {conversation.lastMessageAt && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatTime(conversation.lastMessageAt)}
                </span>
              )}
              {isPinned && (
                <Pin className="w-3 h-3 text-gray-400" />
              )}
              {isMuted && (
                <VolumeX className="w-3 h-3 text-gray-400" />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">
              {getLastMessagePreview()}
            </p>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs">
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </div>

          {/* Message status for last message */}
          {conversation.lastMessage && conversation.lastMessage.senderId === currentUser?.id && (
            <div className="flex items-center justify-end mt-1">
              {conversation.lastMessage.status === 'sending' && (
                <Clock className="w-3 h-3 text-gray-400" />
              )}
              {conversation.lastMessage.status === 'sent' && (
                <Check className="w-3 h-3 text-gray-400" />
              )}
              {conversation.lastMessage.status === 'delivered' && (
                <CheckCheck className="w-3 h-3 text-gray-400" />
              )}
              {conversation.lastMessage.status === 'read' && (
                <CheckCheck className="w-3 h-3 text-blue-500" />
              )}
              {conversation.lastMessage.status === 'failed' && (
                <span className="text-xs text-red-500">خطا</span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {conversation.type === 'direct' && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleAudioCall}
                  className="h-8 w-8 p-0"
                >
                  <Phone className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleVideoCall}
                  className="h-8 w-8 p-0"
                >
                  <Video className="w-4 h-4" />
                </Button>
              </>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={handlePin}
              className="h-8 w-8 p-0"
            >
              <Pin className={cn("w-4 h-4", isPinned && "text-blue-500")} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleMute}
              className="h-8 w-8 p-0"
            >
              <VolumeX className={cn("w-4 h-4", isMuted && "text-red-500")} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleArchive}
              className="h-8 w-8 p-0"
            >
              <Archive className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDelete}
              className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Conversation type indicator */}
      <div className="absolute top-2 left-2">
        {conversation.type === 'group' && (
          <Users className="w-3 h-3 text-blue-500" />
        )}
        {conversation.type === 'request' && (
          <Star className="w-3 h-3 text-yellow-500" />
        )}
        {conversation.type === 'support' && (
          <MessageCircle className="w-3 h-3 text-green-500" />
        )}
      </div>
    </div>
  );
};

export const ConversationListNew: React.FC<ConversationListProps> = ({
  className,
  onConversationSelect,
  onNewConversation,
  onSearch,
  onFilter,
  onSettings,
}) => {
  const { state } = useChat();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'pinned' | 'archived'>('all');

  const filteredConversations = useMemo(() => {
    let conversations = state.conversations;

    // Apply search filter
    if (searchQuery) {
      conversations = conversations.filter(conv => {
        const name = conv.name || conv.requestTitle || 'Unknown';
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    // Apply type filter
    switch (filter) {
      case 'unread':
        conversations = conversations.filter(conv => 
          state.currentUser && (conv.unreadCount[state.currentUser.id] || 0) > 0
        );
        break;
      case 'pinned':
        conversations = conversations.filter(conv => conv.isPinned);
        break;
      case 'archived':
        conversations = conversations.filter(conv => conv.isArchived);
        break;
      default:
        conversations = conversations.filter(conv => !conv.isArchived);
    }

    // Sort by last message time
    return conversations.sort((a, b) => {
      const aTime = a.lastMessageAt || a.lastActivity;
      const bTime = b.lastMessageAt || b.lastActivity;
      return bTime - aTime;
    });
  }, [state.conversations, state.currentUser, searchQuery, filter]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  }, [onSearch]);

  const handleFilter = useCallback((newFilter: string) => {
    setFilter(newFilter as any);
    onFilter?.(newFilter);
  }, [onFilter]);

  const handleConversationSelect = useCallback((conversation: Conversation) => {
    onConversationSelect?.(conversation);
  }, [onConversationSelect]);

  const handlePin = useCallback((conversationId: string) => {
    // TODO: Implement pin functionality
    console.log('Pin conversation:', conversationId);
  }, []);

  const handleMute = useCallback((conversationId: string) => {
    // TODO: Implement mute functionality
    console.log('Mute conversation:', conversationId);
  }, []);

  const handleArchive = useCallback((conversationId: string) => {
    // TODO: Implement archive functionality
    console.log('Archive conversation:', conversationId);
  }, []);

  const handleDelete = useCallback((conversationId: string) => {
    // TODO: Implement delete functionality
    console.log('Delete conversation:', conversationId);
  }, []);

  const handleCall = useCallback((conversationId: string, type: 'audio' | 'video') => {
    // TODO: Implement call functionality
    console.log('Call conversation:', conversationId, type);
  }, []);

  return (
    <div className={cn('flex flex-col h-full bg-white dark:bg-gray-900', className)}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            گفتگوها
          </h2>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={onNewConversation}
              className="h-8 w-8 p-0"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onSettings}
              className="h-8 w-8 p-0"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="جستجو در گفتگوها..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 pr-4"
          />
        </div>


        {/* Filters */}
        <div className="flex space-x-2">
          {[
            { key: 'all', label: 'همه' },
            { key: 'unread', label: 'خوانده نشده' },
            { key: 'pinned', label: 'سنجاق شده' },
            { key: 'archived', label: 'آرشیو' },
          ].map(({ key, label }) => (
            <Button
              key={key}
              size="sm"
              variant={filter === key ? 'default' : 'ghost'}
              onClick={() => handleFilter(key)}
              className="text-xs"
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <MessageCircle className="w-12 h-12 mb-4" />
            <p className="text-sm">
              {searchQuery ? 'هیچ گفتگویی یافت نشد' : 'هیچ گفتگویی وجود ندارد'}
            </p>
            {!searchQuery && (
              <Button
                size="sm"
                onClick={onNewConversation}
                className="mt-2"
              >
                شروع گفتگوی جدید
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isSelected={state.activeConversation?.id === conversation.id}
                currentUser={state.currentUser}
                onSelect={handleConversationSelect}
                onPin={handlePin}
                onMute={handleMute}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onCall={handleCall}
              />
            ))}
          </div>
        )}
      </ScrollArea>

    </div>
  );
};

export default ConversationListNew;
