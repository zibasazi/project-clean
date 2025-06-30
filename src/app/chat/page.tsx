
'use client';

import * as React from 'react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Chat, MockUser } from '@/lib/chat-types';
import { Toaster } from '@/components/ui/toaster';

const MOCK_CURRENT_USER: MockUser = {
  uid: 'user_1_niazfinder',
  name: 'کاربر شما',
  avatar: 'https://placehold.co/100x100/6495ED/FFFFFF.png?text=Me',
  status: 'online',
};

// This user will be the chat partner for the first chat in the list.
const MOCK_COMPANION_USER: MockUser = {
    uid: 'user_ghazal',
    name: 'غزل',
    avatar: 'https://placehold.co/100x100/f87171/FFFFFF.png?text=G',
    status: 'آنلاین',
};

// The ID is generated dynamically to ensure it's always correct.
const REAL_CHAT_ID = [MOCK_CURRENT_USER.uid, MOCK_COMPANION_USER.uid].sort().join('_');

const MOCK_CHATS: Chat[] = [
  {
    id: REAL_CHAT_ID,
    companion: MOCK_COMPANION_USER,
    lastMessage: { text: 'برای شروع گفتگو کلیک کنید...', time: 'همین الان' },
    isPinned: true,
  },
  {
    id: 'chat_2',
    companion: {
      uid: 'user_zibasazi',
      name: 'zibasazi',
      avatar: 'https://placehold.co/100x100/fb923c/FFFFFF.png?text=Z',
    },
    lastMessage: { text: 'img.png', time: '5/16/25', isPhoto: true },
    isPinned: true,
    status: 'read',
    sentByMe: true,
  },
    {
    id: 'chat_3',
    companion: {
      uid: 'user_start',
      name: 'Zibasazi',
      avatar: 'https://placehold.co/100x100/fb923c/FFFFFF.png?text=Z',
    },
    lastMessage: { text: '/start', time: '5/16/25'},
    isPinned: true,
    status: 'read',
    sentByMe: true,
  },
  {
    id: 'chat_4',
    companion: {
      uid: 'user_organic',
      name: 'بدلیجات اورجینال | تیزخرید',
      avatar: 'https://placehold.co/100x100/a3a3a3/FFFFFF.png',
    },
    lastMessage: { text: 'بدلیجات اورجینال | تیزخرید', time: '4/29/25' },
    isPinned: true,
  },
  {
    id: 'chat_5',
    companion: {
      uid: 'user_tandis',
      name: 'Tandis Jewelry - Mashhad',
      avatar: 'https://placehold.co/100x100/eab308/FFFFFF.png?text=T',
    },
    lastMessage: { text: 'Photo', time: '6/13/25', isPhoto: true },
  },
  {
    id: 'chat_6',
    companion: {
      uid: 'user_mehdi',
      name: 'مهدی زمانی | درآمد دلاری',
      avatar: 'https://placehold.co/100x100/38bdf8/FFFFFF.png?text=M',
    },
    lastMessage: { text: 'بریم بالا🚀', time: '9:36 PM' },
    unreadCount: 7
  },
   {
    id: 'chat_7',
    companion: {
      uid: 'user_lemofilm',
      name: 'لیمو فیلم | lemofilm',
      avatar: 'https://placehold.co/100x100/a3e635/172717.png?text=L',
    },
    lastMessage: { text: 'مای، فیک بزار با واقعی مو نمیزنه لامصب !!', time: '9:36 PM' },
    unreadCount: 3
  },
  {
    id: 'chat_8',
    companion: {
        uid: 'user_playlist',
        name: 'Playlist',
        avatar: 'https://placehold.co/100x100/78716c/FFFFFF.png?text=P'
    },
    lastMessage: {text: 'Khune - Sogand', time: '9:35 PM'},
    unreadCount: 373,
    isMuted: true,
  },
  {
    id: 'chat_9',
    companion: {
        uid: 'user_akhbar',
        name: 'اخبار مشهد',
        avatar: 'https://placehold.co/100x100/facc15/FFFFFF.png?text=A'
    },
    lastMessage: {text: '۸تاچیزی که رنگ ماشینتو ازبین میبره⚠️', time: '9:30 PM'},
    unreadCount: 60
  }
];

export default function ChatPage() {
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(MOCK_CHATS[0]);

  return (
    <main
      className="flex h-screen w-full items-center justify-center bg-muted/20 dark:bg-zinc-900"
      dir="rtl"
    >
      <Toaster />
      <ChatLayout
        currentUser={MOCK_CURRENT_USER}
        chats={MOCK_CHATS}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
      />
    </main>
  );
}
