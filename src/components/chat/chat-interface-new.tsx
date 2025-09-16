'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Phone, 
  Video, 
  MoreVertical, 
  Settings, 
  Users, 
  Star, 
  Pin, 
  VolumeX, 
  Archive, 
  Trash2,
  MessageCircle,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter,
  SortAsc,
  SortDesc,
  RefreshCw,
  Download,
  Upload,
  Share,
  Copy,
  Edit,
  Reply,
  Forward,
  Heart,
  Flag,
  Shield,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Bell,
  BellOff,
  Sun,
  Moon,
  Monitor,
  Maximize,
  Minimize,
  X,
  Plus,
  Minus,
  RotateCcw,
  Save,
  Send,
  Mic,
  MicOff,
  Paperclip,
  Smile,
  Image,
  File,
  MapPin,
  User,
  Calendar,
  Clock as ClockIcon,
  Battery,
  Signal,
  Wifi as WifiIcon
} from 'lucide-react';
import { useChat } from '@/contexts/ChatContextNew';
import ConversationListNew from './conversation-list-new';
import MessageBubbleNew from './message-bubble-new';
import { SearchComponent } from './search-component';
import { NotificationComponent } from './notification-component';
import { ThemeToggle } from './theme-toggle';
import MessageInputNew from './message-input-new';

interface ChatInterfaceProps {
  className?: string;
  initialConversationId?: string;
}

export const ChatInterfaceNew: React.FC<ChatInterfaceProps> = ({
  className,
  initialConversationId,
}) => {
  const { 
    state, 
    setActiveConversation, 
    loadMessages, 
    sendMessage, 
    markMessageAsRead,
    sendTypingIndicator,
    connect,
    disconnect
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [showMessageActions, setShowMessageActions] = useState<string | null>(null);
  const [replyToMessage, setReplyToMessage] = useState<{ id: string; content: string; senderName: string } | null>(null);
  const [editMessage, setEditMessage] = useState<string | null>(null);
  const [forwardMessages, setForwardMessages] = useState<string[]>([]);
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const [showMessageSelection, setShowMessageSelection] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.currentMessages]);

  // Load messages when conversation changes
  useEffect(() => {
    if (state.activeConversation) {
      loadMessages(state.activeConversation.id);
    }
  }, [state.activeConversation, loadMessages]);

  // Connect to WebSocket when component mounts
  useEffect(() => {
    if (state.currentUser) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [state.currentUser, connect, disconnect]);

  // Handle conversation selection
  const handleConversationSelect = useCallback((conversation: any) => {
    setActiveConversation(conversation);
    setSidebarOpen(false);
    setSearchQuery('');
    setShowSearch(false);
  }, [setActiveConversation]);

  // Handle message sending
  const handleSendMessage = useCallback((content: string, type: string, metadata?: any) => {
    if (!state.activeConversation) return;
    
    sendMessage(content, type as any, metadata);
    
    // Clear reply if it was a reply
    if (replyToMessage) {
      setReplyToMessage(null);
    }
  }, [state.activeConversation, sendMessage, replyToMessage]);

  // Handle message actions
  const handleMessageReply = useCallback((messageId: string) => {
    const message = state.currentMessages.find(m => m.id === messageId);
    if (message) {
      setReplyToMessage({
        id: messageId,
        content: message.content,
        senderName: message.senderId === state.currentUser?.id ? 'شما' : 'کاربر',
      });
    }
  }, [state.currentMessages, state.currentUser]);

  const handleMessageEdit = useCallback((messageId: string) => {
    setEditMessage(messageId);
  }, []);

  const handleMessageDelete = useCallback((messageId: string) => {
    // TODO: Implement message deletion
    console.log('Delete message:', messageId);
  }, []);

  const handleMessageForward = useCallback((messageId: string) => {
    setForwardMessages(prev => [...prev, messageId]);
  }, []);

  const handleMessageCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content);
  }, []);

  const handleMessageReaction = useCallback((messageId: string, emoji: string) => {
    // TODO: Implement message reaction
    console.log('React to message:', messageId, emoji);
  }, []);

  const handleMessageRemoveReaction = useCallback((messageId: string, emoji: string) => {
    // TODO: Implement remove reaction
    console.log('Remove reaction:', messageId, emoji);
  }, []);

  const handleMessagePin = useCallback((messageId: string) => {
    // TODO: Implement message pinning
    console.log('Pin message:', messageId);
  }, []);

  const handleMessageReport = useCallback((messageId: string) => {
    // TODO: Implement message reporting
    console.log('Report message:', messageId);
  }, []);

  const handleFileDownload = useCallback((url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  }, []);

  // Handle typing indicator
  const handleTyping = useCallback((isTyping: boolean) => {
    sendTypingIndicator(isTyping);
  }, [sendTypingIndicator]);

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setShowSearch(true);
  }, []);

  // Handle search result selection
  const handleSearchResultSelect = useCallback((result: any) => {
    if (result.type === 'message' && result.conversationId) {
      // Find and select the conversation
      const conversation = state.conversations.find(c => c.id === result.conversationId);
      if (conversation) {
        setActiveConversation(conversation);
        setShowSearch(false);
        setSearchQuery('');
      }
    } else if (result.type === 'conversation' && result.conversationId) {
      // Select the conversation
      const conversation = state.conversations.find(c => c.id === result.conversationId);
      if (conversation) {
        setActiveConversation(conversation);
        setShowSearch(false);
        setSearchQuery('');
      }
    }
  }, [state.conversations, setActiveConversation]);

  // Handle call
  const handleCall = useCallback((type: 'audio' | 'video') => {
    if (!state.activeConversation) return;
    setShowCall(true);
    // TODO: Implement call functionality
  }, [state.activeConversation]);

  // Handle settings
  const handleSettings = useCallback(() => {
    setShowSettings(true);
  }, []);

  // Handle new conversation
  const handleNewConversation = useCallback(() => {
    // TODO: Implement new conversation
    console.log('New conversation');
  }, []);

  // Handle message selection
  const handleMessageSelect = useCallback((messageId: string) => {
    setSelectedMessages(prev => 
      prev.includes(messageId) 
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMessages.length === state.currentMessages.length) {
      setSelectedMessages([]);
    } else {
      setSelectedMessages(state.currentMessages.map(m => m.id));
    }
  }, [selectedMessages.length, state.currentMessages]);

  const handleDeleteSelected = useCallback(() => {
    selectedMessages.forEach(messageId => {
      handleMessageDelete(messageId);
    });
    setSelectedMessages([]);
    setShowMessageSelection(false);
  }, [selectedMessages, handleMessageDelete]);

  const handleForwardSelected = useCallback(() => {
    setForwardMessages(selectedMessages);
    setSelectedMessages([]);
    setShowMessageSelection(false);
  }, [selectedMessages]);

  // Get conversation name
  const getConversationName = () => {
    if (!state.activeConversation) return 'گفتگو';
    
    if (state.activeConversation.type === 'group' && state.activeConversation.name) {
      return state.activeConversation.name;
    }
    if (state.activeConversation.type === 'request' && state.activeConversation.requestTitle) {
      return state.activeConversation.requestTitle;
    }
    
    return 'گفتگو';
  };

  // Get conversation avatar
  const getConversationAvatar = () => {
    if (!state.activeConversation) return undefined;
    
    if (state.activeConversation.avatar) return state.activeConversation.avatar;
    if (state.activeConversation.type === 'request' && state.activeConversation.adContext) {
      return state.activeConversation.adContext.requesterAvatar;
    }
    
    return undefined;
  };

  // Get online status
  const getOnlineStatus = () => {
    if (!state.activeConversation) return false;
    
    if (state.activeConversation.type === 'direct') {
      const otherParticipantId = Object.keys(state.activeConversation.participants).find(
        id => id !== state.currentUser?.id
      );
      return otherParticipantId ? state.onlineUsers.has(otherParticipantId) : false;
    }
    
    return false;
  };

  // Get unread count
  const getUnreadCount = () => {
    if (!state.activeConversation || !state.currentUser) return 0;
    return state.activeConversation.unreadCount[state.currentUser.id] || 0;
  };

  // Get typing users
  const getTypingUsers = () => {
    if (!state.activeConversation) return [];
    return state.typingUsers.filter(t => t.conversationId === state.activeConversation?.id);
  };

  return (
    <div className={cn('flex h-screen bg-gray-50 dark:bg-gray-900', className)}>
      {/* Search Overlay */}
      {showSearch && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl h-5/6 bg-white dark:bg-gray-900 rounded-lg shadow-xl">
            <SearchComponent
              onResultSelect={handleSearchResultSelect}
              onClose={() => setShowSearch(false)}
              className="h-full"
            />
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className={cn(
        'w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        'lg:relative absolute inset-y-0 left-0 z-10'
      )}>
        <ConversationListNew
          onConversationSelect={handleConversationSelect}
          onNewConversation={handleNewConversation}
          onSearch={handleSearch}
          onSettings={handleSettings}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {state.activeConversation ? (
          <>
            {/* Chat Header */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  {/* Mobile menu button */}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="lg:hidden h-8 w-8 p-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  {/* Avatar */}
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarImage src={getConversationAvatar()} alt={getConversationName()} />
                    <AvatarFallback className="text-sm">
                      {getConversationName().charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Conversation info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {getConversationName()}
                      </h3>
                      {getOnlineStatus() && (
                        <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      )}
                      {state.activeConversation.isPinned && (
                        <Pin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                      {state.activeConversation.isMuted[state.currentUser?.id || ''] && (
                        <VolumeX className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {getOnlineStatus() ? 'آنلاین' : 'آفلاین'}
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center space-x-1 flex-shrink-0">
                  <NotificationComponent
                    onNotificationClick={(notification) => {
                      if (notification.conversationId) {
                        const conversation = state.conversations.find(c => c.id === notification.conversationId);
                        if (conversation) {
                          setActiveConversation(conversation);
                        }
                      }
                    }}
                  />
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowSearch(!showSearch)}
                    className="h-8 w-8 p-0"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                  
                  {state.activeConversation.type === 'direct' && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCall('audio')}
                        className="h-8 w-8 p-0"
                      >
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCall('video')}
                        className="h-8 w-8 p-0"
                      >
                        <Video className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  
                  <ThemeToggle />
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleSettings}
                    className="h-8 w-8 p-0"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Search bar */}
              {showSearch && (
                <div className="mt-3 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    ref={searchInputRef}
                    placeholder="جستجو در پیام‌ها..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4"
                  />
                </div>
              )}

              {/* Typing indicators */}
              {getTypingUsers().length > 0 && (
                <div className="mt-2 flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                  <span>
                    {getTypingUsers().map(t => t.userName).join(', ')} در حال تایپ...
                  </span>
                </div>
              )}
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-hidden relative">
              <ScrollArea ref={messagesContainerRef} className="h-full">
                <div className="p-4 space-y-4">
                  {state.currentMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
                      <MessageCircle className="w-12 h-12 mb-4" />
                      <p className="text-sm">هیچ پیامی وجود ندارد</p>
                      <p className="text-xs">پیام خود را بنویسید تا گفتگو را شروع کنید</p>
                    </div>
                  ) : (
                    state.currentMessages.map((message, index) => {
                      const prevMessage = index > 0 ? state.currentMessages[index - 1] : null;
                      const isConsecutive = prevMessage && 
                        prevMessage.senderId === message.senderId &&
                        (message.timestamp - prevMessage.timestamp) < 300000; // 5 minutes
                      
                      return (
                        <MessageBubbleNew
                          key={message.id}
                          message={message}
                          currentUser={state.currentUser}
                          isConsecutive={isConsecutive}
                          showAvatar={!isConsecutive}
                          onReply={handleMessageReply}
                          onEdit={handleMessageEdit}
                          onDelete={handleMessageDelete}
                          onForward={handleMessageForward}
                          onCopy={handleMessageCopy}
                          onReaction={handleMessageReaction}
                          onRemoveReaction={handleMessageRemoveReaction}
                          onPin={handleMessagePin}
                          onReport={handleMessageReport}
                          onDownload={handleFileDownload}
                        />
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Message selection toolbar */}
              {showMessageSelection && (
                <div className="absolute top-0 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleSelectAll}
                      className="text-sm"
                    >
                      {selectedMessages.length === state.currentMessages.length ? 'لغو انتخاب همه' : 'انتخاب همه'}
                    </Button>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedMessages.length} پیام انتخاب شده
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleForwardSelected}
                      className="h-8 w-8 p-0"
                    >
                      <Forward className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleDeleteSelected}
                      className="h-8 w-8 p-0 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowMessageSelection(false)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Message Input */}
            <MessageInputNew
              onSendMessage={handleSendMessage}
              onTyping={handleTyping}
              placeholder="پیام خود را بنویسید..."
              disabled={!state.isConnected}
            />
          </>
        ) : (
          /* No conversation selected */
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <MessageCircle className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-medium mb-2">گفتگویی انتخاب نشده</h3>
            <p className="text-sm text-center max-w-sm">
              برای شروع گفتگو، یکی از گفتگوهای موجود را انتخاب کنید
            </p>
          </div>
        )}
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-5 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default ChatInterfaceNew;
