'use client';

import * as React from 'react';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { ChatList } from './chat-list';
import { ChatPanel } from './chat-panel';
import { cn } from '@/lib/utils';

interface ChatLayoutProps {
  currentUser: UserProfile;
  chats: Chat[];
  selectedChat: Chat | null;
  onChatSelect: (chat: Chat | null) => void;
  isLoading: boolean;
  error: string | null;
}

export default function ChatLayout({
  currentUser,
  chats,
  selectedChat,
  onChatSelect,
  isLoading,
  error,
}: ChatLayoutProps) {
  return (
    <div className="z-10 flex h-full w-full max-w-[1600px] text-sm lg:h-[calc(100vh-2rem)] lg:rounded-2xl lg:shadow-2xl overflow-hidden border dark:border-zinc-800">
      <aside
        className={cn(
          'h-full w-full flex-shrink-0 md:w-full md:max-w-xs md:flex',
          selectedChat ? 'hidden md:flex' : 'flex'
        )}
      >
        <ChatList
          chats={chats}
          selectedChatId={selectedChat?.id}
          onChatSelect={onChatSelect}
          currentUser={currentUser}
          isLoading={isLoading}
          error={error}
        />
      </aside>

      <section
        className={cn(
          'flex-1 bg-zinc-800',
          selectedChat ? 'flex flex-col' : 'hidden md:flex flex-col'
        )}
      >
        {selectedChat ? (
          <ChatPanel
            key={selectedChat.id}
            chat={selectedChat}
            currentUser={currentUser}
            onBack={() => onChatSelect(null)}
          />
        ) : (
          <div className="h-full flex-col items-center justify-center bg-zinc-800 text-zinc-400 flex">
            <p className="text-lg font-semibold">یک گفتگو را انتخاب کنید</p>
            <p className="text-sm text-muted-foreground mt-1">برای شروع، روی یکی از چت‌های موجود در لیست کلیک کنید.</p>
          </div>
        )}
      </section>
    </div>
  );
}
