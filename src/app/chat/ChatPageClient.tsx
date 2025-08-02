
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, MessageSquare } from 'lucide-react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Conversation, PopulatedConversation } from '@/lib/chat-types';
import { useChat } from '@/contexts/ChatContext';
import { ref, onValue, get, child, query as rtdbQuery, orderByChild, equalTo } from 'firebase/database';
import { rtdb, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '@/lib/mock-requests';

export default function ChatPageClient() {
  const { userProfile, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  const searchParams = useSearchParams();
  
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

  // Fetches the user's conversations from RTDB.
  React.useEffect(() => {
    if (authLoading || !userProfile) {
        setIsLoading(false);
        setConversations([]);
        return;
    }

    setIsLoading(true);
    const userConvRef = ref(rtdb, `userConversations/${userProfile.uid}`);
    
    const unsubscribe = onValue(userConvRef, async (snapshot) => {
        if (!snapshot.exists()) {
            setConversations([]);
            setIsLoading(false);
            return;
        }

        const conversationIds = Object.keys(snapshot.val());
        const conversationPromises = conversationIds.map(id => 
            get(child(ref(rtdb, 'conversations'), id))
        );
        
        try {
            const conversationSnapshots = await Promise.all(conversationPromises);
            const userConversations = conversationSnapshots
                .map(snap => ({ id: snap.key, ...snap.val() }))
                .filter(conv => conv.id); // Filter out any null/undefined conversations
            
            userConversations.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

            setConversations(userConversations as Conversation[]);
            setError(null);
        } catch (err: any) {
            console.error("Error fetching conversation details:", err);
            setError('خطا در بارگذاری جزئیات گفتگوها.');
        } finally {
            setIsLoading(false);
        }
    }, (err: any) => {
        console.error("Error fetching user conversation list:", err);
        setError('خطا در بارگذاری لیست گفتگوها. لطفاً قوانین امنیتی را بررسی کنید.');
        setIsLoading(false);
    });

    return () => unsubscribe();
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
        const userDoc = await getDoc(doc(db, 'users', companionId));
        if (userDoc.exists()) {
            const populatedConversation: PopulatedConversation = {
                ...conversation,
                companion: userDoc.data() as UserProfile,
            };
            setActiveConversation(populatedConversation);
        } else {
            throw new Error("پروفایل مخاطب یافت نشد.");
        }
    } catch (err: any) {
        console.error("Failed to populate companion info:", err);
        setError("خطا در بارگذاری اطلاعات مخاطب.");
        setActiveConversation(null);
    }
    
    router.replace('/chat', { scroll: false });
  }, [userProfile, setActiveConversation, setError, router]);

  React.useEffect(() => {
    const convIdFromUrl = searchParams.get('convId');
    if (convIdFromUrl && conversations.length > 0 && !activeConversation) {
        const convToSelect = conversations.find(c => c.id === convIdFromUrl);
        if (convToSelect) {
            handleConversationSelect(convToSelect);
        }
    }
  }, [searchParams, conversations, activeConversation, handleConversationSelect]);
  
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

    