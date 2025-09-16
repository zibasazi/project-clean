'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AdvancedInput } from '@/components/ui/advanced-input';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Pin, 
  Archive, 
  VolumeX, 
  Delete,
  Phone,
  Video,
  MessageCircle,
  Clock,
  Check,
  CheckCheck
} from 'lucide-react';

export interface Conversation {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  lastMessage: {
    content: string;
    timestamp: number;
    senderId: string;
    status: 'sent' | 'delivered' | 'read';
  };
  unreadCount: number;
  isOnline: boolean;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  lastSeen: number;
  adContext?: {
    id: string;
    title: string;
    price: number;
    currency: string;
    image: string;
  };
  participants: string[];
  type: 'direct' | 'group' | 'channel';
}

export interface ConversationListProps {
  conversations: Conversation[];
  selectedConversationId?: string;
  onSelectConversation: (conversationId: string) => void;
  onSearch?: (query: string) => void;
  onFilter?: (filter: string) => void;
  onPin?: (conversationId: string) => void;
  onArchive?: (conversationId: string) => void;
  onMute?: (conversationId: string) => void;
  onDelete?: (conversationId: string) => void;
  onCall?: (conversationId: string) => void;
  onVideoCall?: (conversationId: string) => void;
  className?: string;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onSearch,
  onFilter,
  onPin,
  onArchive,
  onMute,
  onDelete,
  onCall,
  onVideoCall,
  className,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'pinned' | 'archived'>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Filter conversations based on search and filter
  const filteredConversations = useMemo(() => {
    let filtered = conversations;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(conv =>
        conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.lastMessage.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    switch (activeFilter) {
      case 'unread':
        filtered = filtered.filter(conv => conv.unreadCount > 0);
        break;
      case 'pinned':
        filtered = filtered.filter(conv => conv.isPinned);
        break;
      case 'archived':
        filtered = filtered.filter(conv => conv.isArchived);
        break;
      default:
        filtered = filtered.filter(conv => !conv.isArchived);
    }

    // Sort conversations
    return filtered.sort((a, b) => {
      // Pinned conversations first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      
      // Then by last message timestamp
      return b.lastMessage.timestamp - a.lastMessage.timestamp;
    });
  }, [conversations, searchQuery, activeFilter]);

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'الان';
    if (minutes < 60) return `${minutes}د`;
    if (hours < 24) return `${hours}س`;
    if (days < 7) return `${days}روز`;
    
    const date = new Date(timestamp);
    return date.toLocaleDateString('fa-IR', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleFilter = (filter: string) => {
    setActiveFilter(filter as any);
    onFilter?.(filter);
  };

  return (
    <div className={cn('flex flex-col h-full bg-white dark:bg-gray-900', className)}>
      {/* Filters */}
      {showFilters && (
        <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'همه' },
              { key: 'unread', label: 'خوانده نشده' },
              { key: 'pinned', label: 'سنجاق شده' },
              { key: 'archived', label: 'آرشیو شده' },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => handleFilter(filter.key)}
                className={cn(
                  'px-3 py-1 rounded-full text-sm transition-colors',
                  activeFilter === filter.key
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <MessageCircle className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm">هیچ گفتگویی یافت نشد</p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              className={cn(
                'flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-800',
                selectedConversationId === conversation.id && 'bg-primary-50 dark:bg-primary-900/20'
              )}
              onClick={() => onSelectConversation(conversation.id)}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0 mr-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={conversation.avatar} />
                  <AvatarFallback>
                    {conversation.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                {conversation.isOnline && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                      {conversation.name}
                    </h3>
                    {conversation.isPinned && (
                      <Pin className="w-3 h-3 text-gray-400" />
                    )}
                    {conversation.isMuted && (
                      <VolumeX className="w-3 h-3 text-gray-400" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatTime(conversation.lastMessage.timestamp)}
                    </span>
                    {conversation.unreadCount > 0 && (
                      <Badge variant="destructive" className="text-xs px-2 py-0.5">
                        {conversation.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">
                    {conversation.lastMessage.content}
                  </p>
                  
                  <div className="flex items-center gap-1 ml-2">
                    {getStatusIcon(conversation.lastMessage.status)}
                  </div>
                </div>

                {/* Ad Context */}
                {conversation.adContext && (
                  <div className="mt-2 flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                    <img 
                      src={conversation.adContext.image} 
                      alt={conversation.adContext.title}
                      className="w-8 h-8 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                        {conversation.adContext.title}
                      </p>
                      <p className="text-xs text-primary-500 font-medium">
                        {conversation.adContext.price.toLocaleString()} {conversation.adContext.currency}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {onCall && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCall(conversation.id);
                    }}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  >
                    <Phone className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                )}
                
                {onVideoCall && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onVideoCall(conversation.id);
                    }}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  >
                    <Video className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConversationList;