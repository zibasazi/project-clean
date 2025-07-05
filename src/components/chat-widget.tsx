'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import type { Conversation } from '@/lib/chat-types';
import ChatLayout from '@/components/chat/chat-layout';
import { Button } from '@/components/ui/button';
import { getOrCreateConversation } from '@/app/actions';

export function ChatWidget() {
  const { userProfile } = useAuth();
  const { 
    isWidgetOpen, 
    openWidget, 
    closeWidget, 
    startConversationPayload, 
    setActiveConversationId,
    activeConversationId,
    conversations,
    setConversations,
    setIsLoading,
    setError,
    isLoading
  } = useChat();

  const [selectedConversation, setSelectedConversation] = React.useState<Conversation | null>(null);
  
  // Effect to listen for user's conversations in real-time
  React.useEffect(() => {
    if (!userProfile) {
      setConversations([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const q = query(
      collection(db, 'conversations'), 
      where('participants', 'array-contains', userProfile.uid)
      // orderBy('updatedAt', 'desc') // This query requires a composite index. Removing to prevent errors.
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
      console.error("Error fetching conversations for widget:", err);
      const errorMessage = err.message || 'خطا در بارگذاری گفتگوها. لطفاً اتصال اینترنت خود را بررسی کنید.';
      setError(errorMessage);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, setConversations, setIsLoading, setError]);
  
  // Effect to handle starting a new conversation
  React.useEffect(() => {
    const startNewConv = async () => {
        if (startConversationPayload && userProfile) {
            try {
                const conversationId = await getOrCreateConversation(
                    userProfile.uid, 
                    startConversationPayload.companionId, 
                    startConversationPayload.adContext
                );
                setActiveConversationId(conversationId);
            } catch (error) {
                console.error("Failed to start conversation:", error);
                setError('مشکلی در شروع گفتگوی جدید پیش آمد.');
            }
        }
    }
    startNewConv();
  }, [startConversationPayload, userProfile, setActiveConversationId, setError]);

  // Effect to set the selected conversation based on active ID from context
  React.useEffect(() => {
    if (activeConversationId && conversations.length > 0) {
      const chatToSelect = conversations.find(c => c.id === activeConversationId);
      setSelectedConversation(chatToSelect || null);
    } else {
      setSelectedConversation(null);
    }
  }, [activeConversationId, conversations]);

  // Sync local selected conversation with context when it changes
  const handleConversationSelect = (conversation: Conversation | null) => {
      setSelectedConversation(conversation);
      setActiveConversationId(conversation ? conversation.id : null);
  }

  
  if (!userProfile) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[99]">
        <AnimatePresence>
          {!isWidgetOpen && (
            <motion.div
              initial={{ scale: 0, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, y: 50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Button
                className="w-16 h-16 rounded-full shadow-2xl"
                onClick={() => openWidget({})}
                aria-label="Open chat"
              >
                <MessageSquare className="w-8 h-8" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: '0%' }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 z-[100] w-full h-full sm:w-[400px] sm:h-[calc(100vh-80px)] sm:max-h-[700px] flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-widget-title"
          >
            {isLoading ? (
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-card border">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <ChatLayout
                  currentUser={userProfile}
                  conversations={conversations}
                  selectedConversation={selectedConversation}
                  onConversationSelect={handleConversationSelect}
                  isLoading={isLoading}
                  error={error}
                  isWidget={true}
                  onClose={closeWidget}
                />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
