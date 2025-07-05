
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Conversation } from '@/lib/chat-types';
import { useChat } from '@/contexts/ChatContext';

export default function ChatPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const { conversations, activeConversationId, setActiveConversationId, error, isLoading } = useChat();
  const router = useRouter();

  const selectedConversation = React.useMemo(() => {
    return conversations.find(c => c.id === activeConversationId) ?? null;
  }, [conversations, activeConversationId]);
  
  const handleConversationSelect = (conversation: Conversation | null) => {
    setActiveConversationId(conversation ? conversation.id : null);
  };

  React.useEffect(() => {
    if (!authLoading && !userProfile) {
      router.replace('/'); // Redirect to home if not logged in
    }
  }, [userProfile, authLoading, router]);

  if (authLoading || !userProfile) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-65px)] overflow-hidden bg-background">
      <ChatLayout
        currentUser={userProfile}
        conversations={conversations}
        selectedConversation={selectedConversation}
        onConversationSelect={handleConversationSelect}
        isLoading={isLoading}
        error={error}
        isWidget={false}
      />
    </div>
  );
}
