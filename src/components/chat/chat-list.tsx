
'use client';

import * as React from 'react';
import { FolderClock, Pin, CheckCheck, Loader2, AlertCircle } from 'lucide-react';
import type { Chat } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';

dayjs.extend(relativeTime);
dayjs.locale('fa');

interface ChatListProps {
  chats: Chat[];
  selectedChatId?: string | null;
  onChatSelect: (chat: Chat) => void;
  currentUser: UserProfile;
  isLoading: boolean;
  error: string | null;
}

const ChatStatusIcon = ({ sentByMe, status }: { sentByMe?: boolean; status?: 'sent' | 'read' }) => {
    if (!sentByMe) return null;
    return <CheckCheck className={cn("h-4 w-4", status === 'read' ? 'text-primary' : 'text-muted-foreground/70')} />;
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
  currentUser: UserProfile;
}) => {
  const lastMessageTime = chat.lastMessage?.timestamp ? dayjs(chat.lastMessage.timestamp).fromNow(true) : '';
  const sentByMe = chat.lastMessage?.senderId === currentUser.uid;

  const displayMessage = chat.lastMessage?.text 
    ? (sentByMe ? 'شما: ' : '') + chat.lastMessage.text
    : `درباره: ${chat.requestTitle || 'آگهی'}`;

  return (
    <div
      onClick={onSelect}
      className={cn(
        'flex items-center gap-3 p-3 cursor-pointer transition-colors w-full text-right',
        isSelected ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
      )}
    >
      <Avatar>
        <AvatarImage src={chat.companion.photoURL || undefined} alt={chat.companion.displayName || 'User'} />
        <AvatarFallback>{chat.companion.displayName?.charAt(0) || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <h3 className={cn("font-semibold truncate", isSelected ? 'text-primary-foreground' : 'text-foreground')}>{chat.companion.displayName}</h3>
          <p className={cn("text-xs shrink-0", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{lastMessageTime}</p>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className={cn("text-xs truncate", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
            {displayMessage}
          </p>
          <div className="flex items-center gap-1 shrink-0">
             <ChatStatusIcon sentByMe={sentByMe} status={'read'} />
          </div>
        </div>
      </div>
    </div>
  );
};

export function ChatList({ chats, selectedChatId, onChatSelect, currentUser, isLoading, error }: ChatListProps) {
  return (
    <div className="flex h-full w-full flex-col border-l bg-card text-card-foreground">
      <div className="p-3">
        <div className="relative">
          <Input placeholder="جستجو..." className="rounded-full bg-background border-border placeholder:text-muted-foreground h-9" />
           <Button variant="ghost" size="icon" className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8 text-muted-foreground">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>
            </Button>
        </div>
      </div>
      <div className="p-3 pt-0 flex items-center gap-3 text-sm cursor-pointer hover:bg-accent text-muted-foreground">
        <FolderClock className="h-5 w-5" />
        <span>چت‌های بایگانی شده</span>
      </div>
      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="flex justify-center items-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
        {error && (
            <div className="p-4">
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>خطا در اتصال</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            </div>
        )}
        {!isLoading && !error && chats.length === 0 && (
          <div className="text-center text-muted-foreground p-4 text-sm">
            هیچ گفتگویی برای نمایش وجود ندارد.
          </div>
        )}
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
