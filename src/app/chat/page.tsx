'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Conversation } from '@/lib/chat-types';
import { useChat } from '@/contexts/ChatContext';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function ChatPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const { 
    conversations, 
    setConversations,
    activeConversationId, 
    setActiveConversationId, 
    error,
    setError, 
    isLoading,
    setIsLoading
  } = useChat();

  // This effect fetches the user's conversations when the page is loaded.
  React.useEffect(() => {
    if (!userProfile) {
      if (!authLoading) {
        // If auth is done loading and there's no user, redirect.
        router.replace('/');
      }
      return;
    }

    setIsLoading(true);
    const q = query(
      collection(db, 'conversations'), 
      where('participants', 'array-contains', userProfile.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const convsData = querySnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        const companionUID = data.participants.find((p: string) => p !== userProfile.uid);
        
        return {
          id: docSnap.id,
          participants: data.participants,
          participantsInfo: data.participantsInfo || {},
          lastMessage: data.lastMessage ? {
            ...data.lastMessage,
            timestamp: data.lastMessage.timestamp?.toDate() || new Date(0),
          } : null,
          updatedAt: data.updatedAt?.toDate() || new Date(0),
          requestId: data.requestId,
          requestTitle: data.requestTitle,
          companion: {
            uid: companionUID,
            displayName: data.participantsInfo?.[companionUID]?.displayName || 'کاربر',
            photoURL: data.participantsInfo?.[companionUID]?.photoURL,
            username: data.participantsInfo?.[companionUID]?.username || 'نامشخص',
          }
        } as Conversation;
      });
      
      // Sorting on the client-side to avoid needing a composite index
      convsData.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

      setConversations(convsData);
      setIsLoading(false);
      setError(null);
    }, (err: any) => {
      console.error("Error fetching conversations:", err);
      const errorMessage = err.message || 'خطا در بارگذاری گفتگوها. لطفاً اتصال اینترنت خود را بررسی کنید.';
      setError(errorMessage);
      setIsLoading(false);
    });

    // Cleanup the listener when the component unmounts or user changes.
    return () => unsubscribe();
  }, [userProfile, authLoading, router, setConversations, setIsLoading, setError]);

  // New effect to handle pre-selecting a conversation from URL
  React.useEffect(() => {
    const convIdFromUrl = searchParams.get('convId');
    if (convIdFromUrl && conversations.length > 0) {
      // Check if the conversation exists in the list before setting
      const convExists = conversations.some(c => c.id === convIdFromUrl);
      if (convExists) {
        setActiveConversationId(convIdFromUrl);
      }
    }
  }, [searchParams, conversations, setActiveConversationId]);

  const selectedConversation = React.useMemo(() => {
    return conversations.find(c => c.id === activeConversationId) ?? null;
  }, [conversations, activeConversationId]);
  
  const handleConversationSelect = (conversation: Conversation | null) => {
    setActiveConversationId(conversation ? conversation.id : null);
    // Clear URL parameter when user selects a different chat
    router.replace('/chat', { scroll: false });
  };

  // Show a loader while authentication is in progress.
  if (authLoading || !userProfile) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Render the chat layout with the fetched data.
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
