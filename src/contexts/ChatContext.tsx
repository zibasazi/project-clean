// Chat Context Provider
// This context provides chat state and functionality to the entire app

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/use-chat';
import type { 
  Message, 
  Conversation, 
  ChatUser, 
  TypingIndicator, 
  Call,
  FileUpload,
  MessageSearchQuery,
  MessageSearchResult,
  ChatState,
  ConnectionStatus
} from '@/lib/chat/types';

interface ChatContextType {
  // State
  conversations: Conversation[];
  messages: Message[];
  typingUsers: TypingIndicator[];
  isLoading: boolean;
  connectionStatus: ConnectionStatus;
  unreadCount: number;
  currentUser: ChatUser | null;
  activeConversation: Conversation | null;
  searchResults: MessageSearchResult | null;
  error: string | null;
  
  // Actions
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: string, limit?: number) => Promise<void>;
  sendMessage: (content: string, type?: 'text' | 'image' | 'video' | 'audio' | 'file', metadata?: any) => Promise<void>;
  sendTypingIndicator: (isTyping: boolean) => Promise<void>;
  uploadFile: (file: File) => Promise<FileUpload | null>;
  searchMessages: (query: MessageSearchQuery) => Promise<MessageSearchResult | null>;
  markMessageAsRead: (messageId: string) => Promise<void>;
  createConversation: (participants: string[], type?: 'direct' | 'group', requestId?: string) => Promise<string | null>;
  setActiveConversation: (conversation: Conversation | null) => void;
  setCurrentUser: (user: ChatUser | null) => void;
  
  // Utils
  isConnected: boolean;
  connectionState: number;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: React.ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const { userProfile } = useAuth();
  const chatHook = useChat();

  // Convert userProfile to ChatUser format - remove chatHook from dependencies
  useEffect(() => {
    if (userProfile) {
      const chatUser: ChatUser = {
        id: userProfile.uid,
        name: userProfile.displayName || userProfile.email || 'Unknown User',
        username: userProfile.username || userProfile.email || 'unknown',
        displayName: userProfile.displayName || userProfile.email || 'Unknown User',
        avatar: userProfile.photoURL,
        isOnline: true,
        lastSeen: Date.now(),
        role: 'requester', // Default role, should be determined based on user data
        status: 'available',
        isVerified: userProfile.isVerified || false,
        followersCount: userProfile.followersCount || 0,
        followingCount: userProfile.followingCount || 0,
        postsCount: userProfile.postsCount || 0,
        joinedAt: userProfile.createdAt || Date.now(),
        location: userProfile.location || '',
        website: userProfile.website || '',
        socialLinks: userProfile.socialLinks || {},
      };
      
      chatHook.setCurrentUser(chatUser);
    } else {
      chatHook.setCurrentUser(null);
    }
  }, [userProfile]); // Remove chatHook from dependencies

  // Load conversations when user is available - remove chatHook from dependencies
  useEffect(() => {
    if (userProfile) {
      chatHook.loadConversations();
    }
  }, [userProfile]); // Remove chatHook from dependencies

  const contextValue: ChatContextType = {
    // State
    conversations: chatHook.conversations,
    messages: chatHook.messages,
    typingUsers: chatHook.typingUsers,
    isLoading: chatHook.isLoading,
    connectionStatus: chatHook.connectionStatus,
    unreadCount: chatHook.unreadCount,
    currentUser: chatHook.currentUser,
    activeConversation: chatHook.activeConversation,
    searchResults: chatHook.searchResults,
    error: chatHook.error,
    
    // Actions
    loadConversations: chatHook.loadConversations,
    loadMessages: chatHook.loadMessages,
    sendMessage: chatHook.sendMessage,
    sendTypingIndicator: chatHook.sendTypingIndicator,
    uploadFile: chatHook.uploadFile,
    searchMessages: chatHook.searchMessages,
    markMessageAsRead: chatHook.markMessageAsRead,
    createConversation: chatHook.createConversation,
    setActiveConversation: chatHook.setActiveConversation,
    setCurrentUser: chatHook.setCurrentUser,
    
    // Utils
    isConnected: chatHook.isConnected,
    connectionState: chatHook.connectionState,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
}

// Custom hook to use chat context
export function useChatContext(): ChatContextType {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}

// Export individual hooks for specific functionality
export function useConversations() {
  const { conversations, loadConversations, isLoading } = useChatContext();
  return { conversations, loadConversations, isLoading };
}

export function useMessages(conversationId?: string) {
  const { 
    messages, 
    loadMessages, 
    sendMessage, 
    markMessageAsRead, 
    isLoading 
  } = useChatContext();

  useEffect(() => {
    if (conversationId) {
      loadMessages(conversationId);
    }
  }, [conversationId, loadMessages]);

  return { messages, sendMessage, markMessageAsRead, isLoading };
}

export function useTypingIndicators() {
  const { typingUsers, sendTypingIndicator } = useChatContext();
  return { typingUsers, sendTypingIndicator };
}

export function useFileUpload() {
  const { uploadFile } = useChatContext();
  return { uploadFile };
}

export function useMessageSearch() {
  const { searchMessages, searchResults } = useChatContext();
  return { searchMessages, searchResults };
}

export function useConnectionStatus() {
  const { connectionStatus, isConnected, connectionState } = useChatContext();
  return { connectionStatus, isConnected, connectionState };
}

export function useChatNotifications() {
  const { currentUser, activeConversation } = useChatContext();
  
  // This would typically integrate with the notification service
  // For now, we'll return a simple interface
  return {
    showNotification: (title: string, body: string) => {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        new Notification(title, { body });
      }
    },
    isSupported: typeof window !== 'undefined' && 'Notification' in window,
  };
}