'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { collection, query, orderBy, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import ChatLayout from '@/components/chat/chat-layout';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Toaster } from '@/components/ui/toaster';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function ChatPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [chats, setChats] = React.useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [loadingChats, setLoadingChats] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (authLoading) return;
    if (!userProfile) {
      router.replace('/login');
      return;
    }

    setLoadingChats(true);
    setError(null);
    
    // Query the user's subcollection of chats, which is more scalable.
    const q = query(
      collection(db, `users/${userProfile.uid}/chats`)
    );

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const chatsDataPromises = querySnapshot.docs.map(async (docSnap) => {
        // Data is from the user's sub-collection now.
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

        // lastMessage is available directly on the sub-collection doc.
        const lastMessageData = chatSubDocData.lastMessage;
        
        return {
          id: docSnap.id, // The doc ID is the chatId
          companion: companionProfile,
          lastMessage: lastMessageData ? {
            text: lastMessageData.text,
            senderId: lastMessageData.senderId,
            // Handle null or missing timestamps gracefully for sorting
            timestamp: lastMessageData.timestamp?.toDate() || new Date(0),
          } : null,
        } as Chat;
      });

      const resolvedChats = (await Promise.all(chatsDataPromises)).filter(Boolean) as Chat[];
      
      // Sort on the client side to avoid complex indexing and show all chats
      resolvedChats.sort((a, b) => {
        const timeA = a.lastMessage?.timestamp.getTime() || 0;
        const timeB = b.lastMessage?.timestamp.getTime() || 0;
        return timeB - timeA;
      });

      setChats(resolvedChats);
      setLoadingChats(false);
    }, (error) => {
      console.error("Error fetching chats:", error);
      setError("متاسفانه در بارگذاری چت‌ها مشکلی پیش آمد. لطفاً اتصال اینترنت خود را بررسی کنید.");
      setLoadingChats(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, router]);

  React.useEffect(() => {
    const chatIdFromUrl = searchParams.get('id');
    if (chatIdFromUrl && chats.length > 0) {
      const chatToSelect = chats.find(c => c.id === chatIdFromUrl);
      if (chatToSelect) {
        setSelectedChat(chatToSelect);
      }
    } else if (!selectedChat && chats.length > 0 && !chatIdFromUrl) {
      // Auto-select first chat if none is selected and no URL param
      // For mobile, we don't want to auto-select, we want to show the list.
      if (window.innerWidth >= 768) {
          setSelectedChat(chats[0]);
      }
    }
  }, [searchParams, chats, selectedChat]);


  if (authLoading || (loadingChats && chats.length === 0 && !error)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-muted/20 dark:bg-zinc-900">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!userProfile) {
    return null; // or a login prompt
  }

  return (
    <main
      className="flex h-screen w-full items-center justify-center bg-muted/20 dark:bg-zinc-900"
      dir="rtl"
    >
      <Toaster />
      <ChatLayout
        currentUser={userProfile}
        chats={chats}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
        isLoading={loadingChats}
        error={error}
      />
    </main>
  );
}
