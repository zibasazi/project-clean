
'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { collection, query, where, orderBy, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import ChatLayout from '@/components/chat/chat-layout';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { Toaster } from '@/components/ui/toaster';
import { Loader2 } from 'lucide-react';

export default function ChatPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [chats, setChats] = React.useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [loadingChats, setLoadingChats] = React.useState(true);

  React.useEffect(() => {
    if (authLoading) return;
    if (!userProfile) {
      router.replace('/login');
      return;
    }

    setLoadingChats(true);
    const q = query(
      collection(db, 'chats'),
      where('users', 'array-contains', userProfile.uid),
      orderBy('lastMessage.timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const chatsDataPromises = querySnapshot.docs.map(async (docSnap) => {
        const chatData = docSnap.data();
        const companionUid = chatData.users.find((uid: string) => uid !== userProfile.uid);
        if (!companionUid) return null;

        const userDocRef = doc(db, 'users', companionUid);
        const userSnap = await getDoc(userDocRef);
        if (!userSnap.exists()) return null;

        const companionProfile = {
          ...(userSnap.data()),
          uid: userSnap.id,
          createdAt: userSnap.data().createdAt?.toMillis() || Date.now(),
        } as UserProfile;

        const lastMessageData = chatData.lastMessage;
        
        return {
          id: docSnap.id,
          companion: companionProfile,
          lastMessage: lastMessageData ? {
            text: lastMessageData.text,
            senderId: lastMessageData.senderId,
            timestamp: lastMessageData.timestamp?.toDate() || new Date(),
          } : null,
        } as Chat;
      });

      const resolvedChats = (await Promise.all(chatsDataPromises)).filter(Boolean) as Chat[];
      setChats(resolvedChats);
      setLoadingChats(false);
    }, (error) => {
      console.error("Error fetching chats:", error);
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
      setSelectedChat(chats[0]);
    }
  }, [searchParams, chats, selectedChat]);


  if (authLoading || (loadingChats && chats.length === 0)) {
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
      />
    </main>
  );
}
