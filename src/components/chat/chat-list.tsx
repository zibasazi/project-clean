
'use client';

import * as React from 'react';
import { Search, FolderClock, VolumeX, Pin, CheckCheck } from 'lucide-react';
import type { Chat, MockUser } from '@/lib/chat-types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ChatListProps {
  chats: Chat[];
  selectedChatId?: string | null;
  onChatSelect: (chat: Chat) => void;
  currentUser: MockUser;
}

const ChatStatusIcon = ({ sentByMe, status }: { sentByMe?: boolean; status?: 'sent' | 'read' }) => {
    if (!sentByMe) return null;
    return <CheckCheck className={cn("h-4 w-4", status === 'read' ? 'text-sky-400' : 'text-zinc-500')} />;
};

const ChatListItem = ({
  chat,
  isSelected,
  onSelect,
  currentUser
}: {
  chat: Chat;
  isSelected: boolean;
  onSelect: () => void;
  currentUser: MockUser;
}) => {
  return (
    <div
      onClick={onSelect}
      className={cn(
        'flex items-center gap-3 p-3 cursor-pointer transition-colors w-full text-right',
        isSelected ? 'bg-blue-600' : 'hover:bg-zinc-800'
      )}
    >
      <Avatar>
        <AvatarImage src={chat.companion.avatar} alt={chat.companion.name} />
        <AvatarFallback>{chat.companion.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <h3 className={cn("font-semibold truncate", isSelected ? 'text-white' : 'text-zinc-100')}>{chat.companion.name}</h3>
          <p className={cn("text-xs shrink-0", isSelected ? 'text-blue-200' : 'text-zinc-400')}>{chat.lastMessage.time}</p>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className={cn("text-xs truncate", isSelected ? 'text-blue-200' : 'text-zinc-400')}>
            {chat.sentByMe && 'شما: '}{chat.lastMessage.text}
          </p>
          <div className="flex items-center gap-1 shrink-0">
             <ChatStatusIcon sentByMe={chat.sentByMe} status={chat.status} />
            {chat.isPinned && <Pin className={cn("h-3.5 w-3.5", isSelected ? 'text-blue-200' : 'text-zinc-500')} />}
            {chat.unreadCount && (
                <Badge className={cn(
                    "rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center",
                    isSelected || chat.isMuted ? 'bg-zinc-500' : 'bg-blue-600',
                    isSelected && 'text-white'
                )}>
                    {chat.isMuted && <VolumeX className="h-3 w-3 me-1" />}
                    {chat.unreadCount}
                </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export function ChatList({ chats, selectedChatId, onChatSelect, currentUser }: ChatListProps) {
  return (
    <div className="hidden md:flex h-full w-full max-w-xs flex-col border-l border-zinc-700 bg-zinc-900 text-white">
      <div className="p-3">
        <div className="relative">
          <Input placeholder="جستجو..." className="rounded-full bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-400 h-9" />
           <Button variant="ghost" size="icon" className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8 text-zinc-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>
            </Button>
        </div>
      </div>
      <div className="p-3 pt-0 flex items-center gap-3 text-sm cursor-pointer hover:bg-zinc-800 text-zinc-300">
        <FolderClock className="h-5 w-5" />
        <span>چت‌های بایگانی شده</span>
      </div>
      <ScrollArea className="flex-1">
        {chats.map((chat) => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            isSelected={selectedChatId === chat.id}
            onSelect={() => onChatSelect(chat)}
            currentUser={currentUser}
          />
        ))}
      </ScrollArea>
    </div>
  );
}
