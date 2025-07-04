'use client';

import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';

interface AdContext {
  requestId: string;
  requestTitle: string;
}

interface StartConversationPayload {
  companionId: string;
  adContext?: AdContext;
}

interface ChatContextType {
  isWidgetOpen: boolean;
  openWidget: (payload: Partial<StartConversationPayload>) => void;
  closeWidget: () => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  startConversationPayload: StartConversationPayload | null;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [startConversationPayload, setStartConversationPayload] = useState<StartConversationPayload | null>(null);

  const openWidget = useCallback((payload: Partial<StartConversationPayload>) => {
    if (payload.companionId) {
      setStartConversationPayload(payload as StartConversationPayload);
    } else {
      setStartConversationPayload(null);
      setActiveConversationId(null);
    }
    setIsWidgetOpen(true);
  }, []);

  const closeWidget = () => {
    setIsWidgetOpen(false);
  };

  const contextValue = {
    isWidgetOpen,
    openWidget,
    closeWidget,
    activeConversationId,
    setActiveConversationId,
    startConversationPayload,
  };

  return (
    <ChatContext.Provider value={contextValue}>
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
