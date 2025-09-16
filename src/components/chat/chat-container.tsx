'use client';

import * as React from 'react';
import { useState } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { Conversation, ChatUser } from '@/lib/chat/types';
import { cn } from '@/lib/utils';
import { ConversationList } from './conversation-list';
import { MessageList } from './message-list';
import { MessageInput } from './message-input';
import { UserSearch } from './user-search';
import { UserProfile } from './user-profile';
import { AdContextCard } from './ad-context-card';
import { ChatHeader } from './chat-header';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Wifi, WifiOff, Search, Users } from 'lucide-react';

interface ChatContainerProps {
  className?: string;
  initialConversationId?: string;
}

export function ChatContainer({ className, initialConversationId }: ChatContainerProps) {
  const {
    currentUser,
    conversations,
    activeConversation,
    messages,
    typingUsers,
    isLoading,
    error,
    connectionStatus,
    loadMessages,
    setActiveConversation,
  } = useChatContext();

  const [selectedConversationId, setSelectedConversationId] = React.useState<string | null>(
    initialConversationId || null
  );

  // Read conversation ID from URL on mount
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const conversationId = urlParams.get('conversation');
    if (conversationId && conversationId !== selectedConversationId) {
      setSelectedConversationId(conversationId);
    }
  }, [selectedConversationId]);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);

  const selectedConversation = React.useMemo(() => {
    return conversations.find(conv => conv.id === selectedConversationId);
  }, [conversations, selectedConversationId]);

  // Load messages when conversation changes
  React.useEffect(() => {
    if (selectedConversationId) {
      loadMessages(selectedConversationId);
      const conversation = conversations.find(c => c.id === selectedConversationId);
      if (conversation) {
        setActiveConversation(conversation);
      }
    }
  }, [selectedConversationId, loadMessages, conversations, setActiveConversation]);

  // Check for user profile display from URL
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const showUserProfile = urlParams.get('showUserProfile');
    if (showUserProfile === 'true') {
      const userProfileData = localStorage.getItem('selected-user-profile');
      if (userProfileData) {
        try {
          const userData = JSON.parse(userProfileData);
          setSelectedUser(userData);
          setShowUserProfile(true);
          // Clean up localStorage
          localStorage.removeItem('selected-user-profile');
        } catch (error) {
          console.error('Error parsing user profile data:', error);
        }
      }
    }
  }, []);

  const handleConversationSelect = (conversationId: string) => {
    setSelectedConversationId(conversationId);
  };

  const handleBackToConversations = () => {
    setSelectedConversationId(null);
    setActiveConversation(null);
  };

  if (error) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show loading if still loading (with timeout)
  if (isLoading) {
    return (
      <div className={cn('flex flex-col items-center justify-center h-full gap-4', className)}>
        <LoadingSpinner />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        <p className="text-xs text-muted-foreground">اگر بارگذاری طولانی شد، صفحه را رفرش کنید</p>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!currentUser) {
    return (
      <div className={cn('flex flex-col items-center justify-center h-full', className)}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold">ورود به سیستم چت</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            برای استفاده از سیستم چت، لطفاً وارد حساب کاربری خود شوید
          </p>
          <div className="space-y-2">
            <button
              onClick={() => {
                const userData = {
                  uid: 'admin-uid',
                  email: 'admin@test.com',
                  displayName: 'مدیر سیستم',
                  username: 'admin',
                  role: 'super-admin',
                  bio: 'مدیر سیستم',
                  createdAt: Date.now(),
                  jumps: 999,
                };
                localStorage.setItem('test-user', JSON.stringify(userData));
                window.location.reload();
              }}
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              ورود به عنوان مدیر
            </button>
            <button
              onClick={() => {
                const userData = {
                  uid: 'user-uid',
                  email: 'user@test.com',
                  displayName: 'کاربر عادی',
                  username: 'user',
                  role: 'user',
                  bio: 'کاربر عادی',
                  createdAt: Date.now(),
                  jumps: 5,
                };
                localStorage.setItem('test-user', JSON.stringify(userData));
                window.location.reload();
              }}
              className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors"
            >
              ورود به عنوان کاربر
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex h-full bg-background', className)}>
      {/* Top Bar */}
      <div className="absolute top-4 right-4 z-50 flex items-center space-x-2 space-x-reverse">
        {/* Search Users Button */}
        <button
          onClick={() => setShowUserSearch(true)}
          className="p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors"
          title="جستجوی کاربران"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Connection Status */}
        <div className="flex items-center gap-2 text-sm">
          {connectionStatus === 'connected' ? (
            <div className="flex items-center gap-1 text-green-600">
              <Wifi className="h-4 w-4" />
              <span>متصل</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-600">
              <WifiOff className="h-4 w-4" />
              <span>
                {connectionStatus === 'reconnecting' ? 'در حال اتصال...' : 'قطع شده'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Conversations List */}
      {!selectedConversationId && (
        <div className="w-full md:w-1/3 lg:w-1/4 border-l">
          <ConversationList
            conversations={conversations}
            onConversationSelect={handleConversationSelect}
            isLoading={isLoading}
          />
        </div>
      )}

      {/* Chat Area */}
      {selectedConversationId && selectedConversation && (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <ChatHeader
            conversation={selectedConversation}
            onBack={handleBackToConversations}
            typingUsers={typingUsers.filter(u => u.conversationId === selectedConversationId)}
          />

          {/* Ad Context Card */}
          {selectedConversation.adContext && (
            <AdContextCard adContext={selectedConversation.adContext} />
          )}

          {/* Messages */}
          <div className="flex-1 overflow-hidden">
            <MessageList
              messages={messages}
              conversationId={selectedConversationId}
              isLoading={isLoading}
              currentUserId={currentUser?.id}
              onUserClick={(user) => {
                setSelectedUser(user);
                setShowUserProfile(true);
              }}
            />
          </div>

          {/* Message Input */}
          <MessageInput
            onSendMessage={sendMessage}
            disabled={connectionStatus !== 'connected'}
            currentUserId={currentUser?.id}
          />
        </div>
      )}

      {/* User Search Modal */}
      {showUserSearch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <UserSearch
            onUserSelect={(user) => {
              setSelectedUser(user);
              setShowUserSearch(false);
              setShowUserProfile(true);
            }}
            onClose={() => setShowUserSearch(false)}
          />
        </div>
      )}

      {/* User Profile Modal */}
      {showUserProfile && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <UserProfile
            user={selectedUser}
            currentUserId={currentUser?.id}
            onClose={() => {
              setShowUserProfile(false);
              setSelectedUser(null);
            }}
            onStartChat={(user) => {
              // Create or find conversation with this user
              console.log('Start chat with:', user);
              setShowUserProfile(false);
              setSelectedUser(null);
            }}
          />
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-40">
          <LoadingSpinner />
        </div>
      )}
    </div>
  );
}
