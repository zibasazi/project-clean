
'use client';

import * as React from 'react';
import { Loader2, AlertCircle, Search, Circle } from 'lucide-react';
import type { Conversation } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import { Badge } from '../ui/badge';

dayjs.extend(relativeTime);
dayjs.locale('fa');

interface ChatListProps {
  conversations: Conversation[];
  selectedConversationId?: string | null;
  onConversationSelect: (conversation: Conversation) => void;
  currentUser: UserProfile;
  isLoading: boolean;
  error: string | null;
}

const ChatListItem = ({
  conversation,
  isSelected,
  onSelect,
  currentUserId
}: {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: () => void;
  currentUserId: string;
}) => {
  const { companion, lastMessage, requestTitle, unreadCount } = conversation;
  
  if (!companion) return null;

  const lastMessageTime = lastMessage?.timestamp ? dayjs(lastMessage.timestamp).format('YYYY/MM/DD') : '';
  const currentUnreadCount = unreadCount?.[currentUserId] || 0;

  const displayMessage = lastMessage?.text 
    ? lastMessage.text
    : `گفتگو درباره: ${requestTitle || 'آگهی'}`;
  
  const finalDisplayMessage = lastMessage?.text.startsWith('🖼️') || lastMessage?.text.startsWith('📹') || lastMessage?.text.startsWith('🎤')
    ? lastMessage.text
    : displayMessage;


  return (
    <div
      onClick={onSelect}
      className={cn(
        'flex items-start gap-3 p-3 cursor-pointer transition-colors w-full text-right rounded-lg',
        isSelected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
      )}
    >
      <Avatar className="h-10 w-10 border">
        <AvatarImage src={companion.photoURL || undefined} alt={companion.displayName || 'User'} />
        <AvatarFallback>{companion.displayName?.charAt(0) || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden min-w-0">
        <div className="flex justify-between items-center">
          <h3 className={cn("font-semibold truncate", isSelected ? 'text-primary-foreground' : 'text-foreground')}>{companion.displayName}</h3>
          <p className={cn("text-xs shrink-0", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{lastMessageTime}</p>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className={cn("text-sm truncate", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground', currentUnreadCount > 0 && !isSelected && 'font-bold text-foreground')}>
            {finalDisplayMessage}
          </p>
          {currentUnreadCount > 0 && (
            <Badge className="w-5 h-5 p-0 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                {currentUnreadCount > 9 ? '+9' : currentUnreadCount}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};

export function ChatList({ conversations, selectedConversationId, onConversationSelect, currentUser, isLoading, error }: ChatListProps) {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredConversations = React.useMemo(() => {
    if (!searchTerm) return conversations;
    return conversations.filter(c => 
      c.companion.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.requestTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [conversations, searchTerm]);

  return (
    <div className="flex h-full w-full flex-col text-card-foreground">
      <div className="p-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="جستجو..." 
            className="rounded-full bg-background border-border placeholder:text-muted-foreground h-9 pr-10"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1 px-2">
        <div className="p-2 space-y-1">
            {isLoading && (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
            {error && (
                <div className="p-4">
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>خطا</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            )}
            {!isLoading && !error && conversations.length === 0 && (
              <div className="text-center text-muted-foreground p-4 text-sm mt-10">
                هیچ گفتگویی برای نمایش وجود ندارد.
              </div>
            )}
            {filteredConversations.map((conv) => (
              <ChatListItem
                key={conv.id}
                conversation={conv}
                isSelected={selectedConversationId === conv.id}
                onSelect={() => onConversationSelect(conv)}
                currentUserId={currentUser.uid}
              />
            ))}
        </div>
      </ScrollArea>
    </div>
  );
}
