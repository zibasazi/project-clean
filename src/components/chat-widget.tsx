'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useChat } from '@/contexts/ChatContext';
import ChatLayout from './chat/chat-layout';
import { cn } from '@/lib/utils';

export function ChatWidget() {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { conversations, setConversations, activeConversation, setActiveConversation, error, setError, isLoading, setIsLoading } = useChat();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleOpenChat = () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }
    setIsOpen(true);
  };

  const handleCloseChat = () => {
    setIsOpen(false);
  };

  if (!userProfile) {
    return (
      <Button
        onClick={handleOpenChat}
        className="fixed bottom-4 left-4 z-50 rounded-full shadow-lg"
        size="lg"
      >
        <MessageSquare className="w-5 h-5" />
        <span className="ml-2">چت</span>
      </Button>
    );
  }

  return (
    <>
      <Button
        onClick={handleOpenChat}
        className="fixed bottom-4 left-4 z-50 rounded-full shadow-lg"
        size="lg"
      >
        <MessageSquare className="w-5 h-5" />
        <span className="ml-2">گفتگوها</span>
        {conversations.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {conversations.length}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] overflow-hidden">
            <ChatLayout
              currentUser={userProfile}
              conversations={conversations}
              selectedConversation={activeConversation}
              onConversationSelect={setActiveConversation}
              isLoading={isLoading}
              error={error}
              isWidget={true}
              onClose={handleCloseChat}
            />
          </div>
        </div>
      )}
    </>
  );
}
