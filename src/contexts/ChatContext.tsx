
'use client';

import React, { createContext, useContext } from 'react';
import { create } from 'zustand';
import type { Conversation } from '@/lib/chat-types';

interface AdContext {
  requestId: string;
  requestTitle: string;
}

interface StartConversationPayload {
  companionId: string;
  adContext?: AdContext;
}

interface ChatState {
  isWidgetOpen: boolean;
  activeConversationId: string | null;
  startConversationPayload: StartConversationPayload | null;
  conversations: Conversation[];
  isLoading: boolean;
  error: string | null;
}

interface ChatActions {
  openWidget: (payload: Partial<StartConversationPayload>) => void;
  closeWidget: () => void;
  setActiveConversationId: (id: string | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

type ChatStore = ChatState & ChatActions;

export const useChat = create<ChatStore>((set, get) => ({
  // State
  isWidgetOpen: false,
  activeConversationId: null,
  startConversationPayload: null,
  conversations: [],
  isLoading: true,
  error: null,

  // Actions
  openWidget: (payload) => {
    if (payload.companionId) {
      set({ startConversationPayload: payload as StartConversationPayload });
    } else {
      set({ startConversationPayload: null, activeConversationId: null });
    }
    set({ isWidgetOpen: true });
  },
  closeWidget: () => set({ isWidgetOpen: false }),
  setActiveConversationId: (id) => set({ activeConversationId: id }),
  setConversations: (conversations) => set({ conversations }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));


// This context is no longer strictly necessary with Zustand, but can be kept for consumers who prefer the context pattern.
const ChatContext = React.createContext<ChatStore | undefined>(undefined);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  // useChat already creates a singleton store, so we can just provide it.
  return <ChatContext.Provider value={useChat()}>{children}</ChatContext.Provider>;
};

export const useChatContext = () => {
  // This hook can be used by components wrapped in ChatProvider
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};
