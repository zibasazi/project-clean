
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, MessageSquare } from 'lucide-react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Conversation, PopulatedConversation } from '@/lib/chat-types';
import { useChat } from '@/contexts/ChatContext';
// Firebase imports removed - using local backend only
import { USE_LOCAL_BACKEND, LOCAL_API_BASE } from '@/lib/runtime-config';
import { getSocket } from '@/lib/socket';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '@/lib/mock-requests';

export default function ChatPageClient() {
  const { userProfile, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  
  const { 
    conversations, 
    setConversations,
    activeConversation, 
    setActiveConversation, 
    error,
    setError, 
    isLoading,
    setIsLoading
  } = useChat();

  // Fetch user's conversations
  React.useEffect(() => {
    if (authLoading || !userProfile) {
        setIsLoading(false);
        setConversations([]);
        return;
    }

    setIsLoading(true);
    if (USE_LOCAL_BACKEND) {
      // Use local backend: derive conversations from messages and participants
      const fetchConversations = async () => {
        try {
          console.log(`Fetching conversations for user: ${userProfile.uid}`);
          const res = await fetch(`${LOCAL_API_BASE}/conversations/${userProfile.uid}`, { 
            cache: 'no-store',
            headers: {
              'Content-Type': 'application/json',
            }
          });
          
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          
          const list = await res.json();
          console.log('Fetched conversations:', list);
          setConversations(list as unknown as Conversation[]);
          setError(null);
        } catch (e) {
          console.error("Error fetching conversations:", e);
          setError('خطا در بارگذاری گفتگوها.');
          setConversations([]);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchConversations();
      
      // Initialize socket connection
      try {
        const socket = getSocket();
        if (socket) {
          socket.emit('join', { uid: userProfile.uid });
        }
      } catch (error) {
        console.error('Socket connection error:', error);
      }
      return;
    }

    // Firebase mode is disabled - only local backend is supported
    console.warn("Firebase mode is not supported in this configuration");
    setConversations([]);
    setIsLoading(false);
  }, [userProfile, authLoading, setConversations, setIsLoading, setError]);


  const handleConversationSelect = React.useCallback(async (conversation: Conversation | null) => {
    if (!conversation) {
        setActiveConversation(null);
        return;
    }
    if (!userProfile) return;

    const companionId = Object.keys(conversation.participantIds).find(p => p !== userProfile.uid);
    if (!companionId) {
        setError("خطا: اطلاعات مخاطب یافت نشد.");
        setActiveConversation(null);
        return;
    }

    try {
        // Always use local backend mode - create a mock companion profile
        const companion: UserProfile = {
          uid: companionId,
          userName: `User ${companionId.slice(0, 8)}`,
          email: `${companionId}@example.com`,
          avatarImage: undefined,
          avatarFallback: companionId.slice(0, 2).toUpperCase(),
          username: companionId,
          displayName: `User ${companionId.slice(0, 8)}`,
          bio: '',
          location: '',
          phoneNumber: '',
          isVerified: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        const populatedConversation: PopulatedConversation = {
          ...conversation,
          companion: companion,
        };
        setActiveConversation(populatedConversation);
    } catch (err: any) {
        console.error("Failed to populate companion info:", err);
        setError("خطا در بارگذاری اطلاعات مخاطب.");
        setActiveConversation(null);
    }
  }, [userProfile, setActiveConversation, setError]);
  
  if (authLoading) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="flex flex-col h-[calc(100vh-64px)] w-full items-center justify-center text-center bg-muted/20" dir="rtl">
        <MessageSquare className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-bold">بخش گفتگو</h2>
        <p className="max-w-sm text-muted-foreground mt-2">برای مشاهده گفتگوهای خود و ارسال پیام به دیگران، لطفاً ابتدا وارد حساب کاربری خود شوید.</p>
        <Button onClick={openAuthModal} className="mt-6">
          ورود یا ثبت‌نام
        </Button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-65px)] overflow-hidden bg-background">
      <ChatLayout
        currentUser={userProfile}
        conversations={conversations}
        selectedConversation={activeConversation}
        onConversationSelect={handleConversationSelect}
        isLoading={isLoading}
        error={error}
        isWidget={false}
      />
    </div>
  );
}
