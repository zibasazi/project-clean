
'use client';

import * as React from 'react';
import { Loader2, AlertCircle, Search } from 'lucide-react';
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
// Firebase imports removed - using local backend only
import { USE_LOCAL_BACKEND } from '@/lib/runtime-config';
import { Skeleton } from '../ui/skeleton';

dayjs.extend(relativeTime);
dayjs.locale('fa');

interface ChatListItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: () => void;
  currentUserId: string;
}

const ChatListItem = ({
  conversation,
  isSelected,
  onSelect,
  currentUserId
}: ChatListItemProps) => {
  const { lastMessage, requestTitle, unreadCount } = conversation;
  const companionId = Object.keys(conversation.participantIds).find(p => p !== currentUserId);
  const [companion, setCompanion] = React.useState<Partial<UserProfile> | null>(null);

  React.useEffect(() => {
    if (companionId) {
      // Always use local backend mode - create a mock companion profile
      setCompanion({
        uid: companionId,
        userName: `User ${companionId.slice(0, 8)}`,
        email: `${companionId}@example.com`,
        avatarImage: undefined,
        avatarFallback: companionId.slice(0, 2).toUpperCase(),
        username: companionId,
        displayName: `User ${companionId.slice(0, 8)}`,
      });
    }
  }, [companionId]);

  if (!companion) {
    return (
      <div className="flex items-start gap-3 p-3 w-full">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
    )
  }

  const lastMessageTime = lastMessage?.timestamp ? dayjs(lastMessage.timestamp).format('HH:mm') : '';
  const currentUnreadCount = unreadCount?.[currentUserId] || 0;

  let displayMessage = `گفتگو درباره: ${requestTitle || 'آگهی'}`;
  if (lastMessage) {
    const prefix = lastMessage.senderId === currentUserId ? "شما: " : "";
    displayMessage = prefix + lastMessage.text;
  }

  return (
    <div
      onClick={onSelect}
      className={cn(
        'flex items-start gap-3 p-3 cursor-pointer transition-colors w-full text-right rounded-lg',
        isSelected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
      )}
    >
      <Avatar className="h-10 w-10 border">
        <AvatarImage src={companion.photoURL || undefined} alt={companion.displayName || 'User'} data-ai-hint="person avatar" />
        <AvatarFallback>{companion.displayName?.charAt(0) || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden min-w-0">
        <div className="flex justify-between items-center">
          <h3 className={cn("font-semibold truncate", isSelected ? 'text-primary-foreground' : 'text-foreground')}>{companion.displayName}</h3>
          <p className={cn("text-xs shrink-0", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{lastMessageTime}</p>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className={cn("text-sm truncate", isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground', currentUnreadCount > 0 && !isSelected && 'font-bold text-foreground')}>
            {displayMessage}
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

export function ChatList({ conversations, selectedConversationId, onConversationSelect, currentUser, isLoading, error }: {
    conversations: Conversation[],
    selectedConversationId?: string | null,
    onConversationSelect: (conversation: Conversation) => void,
    currentUser: UserProfile,
    isLoading: boolean,
    error: string | null
}) {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredConversations = React.useMemo(() => {
    if (!searchTerm) return conversations;
    return conversations.filter(c => 
      c.requestTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [conversations, searchTerm]);

  return (
    <div className="flex h-full w-full flex-col text-card-foreground">
      <div className="p-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="جستجو در گفتگوها..." 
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
