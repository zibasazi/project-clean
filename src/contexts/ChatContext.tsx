'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';

interface ChatContextType {
  isWidgetOpen: boolean;
  openWidget: (chatId?: string) => void;
  closeWidget: () => void;
  selectedChatId: string | null;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  const openWidget = (chatId?: string) => {
    if (chatId) {
      setSelectedChatId(chatId);
    } else {
        // If no chat is specified, clear selection
        // This will cause the chat list to be shown
        setSelectedChatId(null);
    }
    setIsWidgetOpen(true);
  };

  const closeWidget = () => {
    setIsWidgetOpen(false);
    // Optionally reset selected chat when closing
    // setSelectedChatId(null);
  };

  return (
    <ChatContext.Provider value={{ isWidgetOpen, openWidget, closeWidget, selectedChatId }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
