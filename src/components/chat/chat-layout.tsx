
'use client';

import * as React from 'react';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { ChatList } from './chat-list';
import { ChatPanel } from './chat-panel';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface ChatLayoutProps {
  currentUser: UserProfile;
  chats: Chat[];
  selectedChat: Chat | null;
  onChatSelect: (chat: Chat | null) => void;
  isLoading: boolean;
}

export default function ChatLayout({
  currentUser,
  chats,
  selectedChat,
  onChatSelect,
  isLoading,
}: ChatLayoutProps) {
  const isMobile = useIsMobile();

  return (
    <div className="z-10 flex h-full w-full max-w-[1600px] text-sm lg:h-[calc(100vh-2rem)] lg:rounded-2xl lg:shadow-2xl overflow-hidden border dark:border-zinc-800">
      <div className="flex w-full">
        <aside className={cn(
          "h-full w-full md:w-full md:max-w-xs md:flex",
          isMobile && selectedChat ? "hidden" : "flex"
        )}>
          <ChatList
            chats={chats}
            selectedChatId={selectedChat?.id}
            onChatSelect={onChatSelect}
            currentUser={currentUser}
            isLoading={isLoading}
          />
        </aside>

        <div className={cn(
            "flex-1 bg-zinc-800",
             isMobile && !selectedChat ? "hidden" : "flex"
        )}>
          {selectedChat ? (
            <ChatPanel
              key={selectedChat.id}
              chat={selectedChat}
              currentUser={currentUser}
              onBack={() => onChatSelect(null)}
            />
          ) : (
            <div className="hidden h-full flex-col items-center justify-center bg-zinc-800 text-zinc-400 md:flex">
              <p className="text-lg font-semibold">یک گفتگو را انتخاب کنید</p>
              <p className="text-sm text-muted-foreground mt-1">برای شروع، روی یکی از چت‌های موجود در لیست کلیک کنید.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
