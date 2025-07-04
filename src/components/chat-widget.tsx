'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X } from 'lucide-react';
import { collection, onSnapshot, query, getDoc, doc } from 'firebase/firestore';

import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import ChatLayout from '@/components/chat/chat-layout';
import { Button } from '@/components/ui/button';

export function ChatWidget() {
  const { userProfile } = useAuth();
  const { isWidgetOpen, openWidget, closeWidget, selectedChatId } = useChat();

  const [chats, setChats] = React.useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  
  // Fetch user's chats when they are logged in
  React.useEffect(() => {
    if (!userProfile) {
      setChats([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(collection(db, `users/${userProfile.uid}/chats`));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const chatsDataPromises = querySnapshot.docs.map(async (docSnap) => {
        const chatSubDocData = docSnap.data();
        const companionUid = chatSubDocData.companionId;
        
        if (!companionUid) return null;

        const userDocRef = doc(db, 'users', companionUid);
        const userSnap = await getDoc(userDocRef);
        if (!userSnap.exists()) return null;

        const companionProfile = {
          ...(userSnap.data()),
          uid: userSnap.id,
          createdAt: userSnap.data().createdAt?.toMillis() || Date.now(),
        } as UserProfile;

        const lastMessageData = chatSubDocData.lastMessage;
        
        return {
          id: docSnap.id,
          companion: companionProfile,
          requestId: chatSubDocData.requestId,
          requestTitle: chatSubDocData.requestTitle,
          lastMessage: lastMessageData ? {
            text: lastMessageData.text,
            senderId: lastMessageData.senderId,
            timestamp: lastMessageData.timestamp?.toDate() || new Date(0),
          } : null,
        } as Chat;
      });

      const resolvedChats = (await Promise.all(chatsDataPromises)).filter(Boolean) as Chat[];
      
      resolvedChats.sort((a, b) => {
        const timeA = a.lastMessage?.timestamp.getTime() || 0;
        const timeB = b.lastMessage?.timestamp.getTime() || 0;
        return timeB - timeA;
      });

      setChats(resolvedChats);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching chats for widget:", err);
      setError("خطا در بارگذاری چت‌ها.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile]);

  // Handle chat selection when context's selectedChatId changes
  React.useEffect(() => {
    if (selectedChatId && chats.length > 0) {
      const chatToSelect = chats.find(c => c.id === selectedChatId);
      if (chatToSelect) {
        setSelectedChat(chatToSelect);
      }
    } else if (selectedChatId === null) {
      setSelectedChat(null);
    }
  }, [selectedChatId, chats]);
  
  // Don't render anything if user is not logged in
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
                onClick={() => openWidget()}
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
            <ChatLayout
              currentUser={userProfile}
              chats={chats}
              selectedChat={selectedChat}
              onChatSelect={setSelectedChat}
              isLoading={loading}
              error={error}
              isWidget={true}
              onClose={closeWidget}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
