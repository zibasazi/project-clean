'use client';

import React, { createContext, useContext } from 'react';
import { useChat } from '@/hooks/use-chat-simple';

interface ChatContextType {
  conversations: any[];
  messages: any[];
  currentUser: any;
  activeConversation: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  sendMessage: (messageData: any) => Promise<void>;
  setActiveConversation: (conversationId: string) => void;
  loadConversations: () => Promise<void>;
  searchMessages: (query: string) => Promise<any[]>;
  markMessageAsRead: (conversationId: string) => Promise<void>;
  sendTypingIndicator: (conversationId: string, isTyping: boolean) => Promise<void>;
  uploadFile: (file: File, conversationId: string) => Promise<any>;
  createConversation: (participantIds: string[]) => Promise<string>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const chatData = useChat();

  return (
    <ChatContext.Provider value={chatData}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}
