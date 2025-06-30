
'use client';

import * as React from 'react';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { ChatList } from './chat-list';
import { ChatPanel } from './chat-panel';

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
  return (
    <div className="z-10 flex h-full w-full max-w-[1600px] text-sm lg:h-[calc(100vh-2rem)] lg:rounded-2xl lg:shadow-2xl overflow-hidden border dark:border-zinc-800">
      <div className="flex w-full">
        <ChatList
          chats={chats}
          selectedChatId={selectedChat?.id}
          onChatSelect={onChatSelect}
          currentUser={currentUser}
          isLoading={isLoading}
        />
        <div className="flex-1 bg-zinc-800">
          {selectedChat ? (
            <ChatPanel
              key={selectedChat.id}
              chat={selectedChat}
              currentUser={currentUser}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-zinc-800 text-zinc-400">
              {isLoading ? (
                <p>در حال بارگذاری گفتگوها...</p>
              ) : chats.length > 0 ? (
                <p>یک چت را برای شروع انتخاب کنید</p>
              ) : (
                <p>هنوز هیچ گفتگویی ندارید.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
