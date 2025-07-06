
'use client';

import * as React from 'react';
import type { Conversation } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { ChatList } from './chat-list';
import { ChatPanel } from './chat-panel';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { X, MessageSquare } from 'lucide-react';
import { markConversationAsRead } from '@/app/actions';

interface ChatLayoutProps {
  currentUser: UserProfile;
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  onConversationSelect: (conversation: Conversation | null) => void;
  isLoading: boolean;
  error: string | null;
  isWidget?: boolean;
  onClose?: () => void;
}

export default function ChatLayout({
  currentUser,
  conversations,
  selectedConversation,
  onConversationSelect,
  isLoading,
  error,
  isWidget = false,
  onClose
}: ChatLayoutProps) {

  const handleSelectAndMarkRead = (conversation: Conversation | null) => {
    if (conversation && conversation.unreadCount && conversation.unreadCount[currentUser.uid] > 0) {
      markConversationAsRead(conversation.id, currentUser.uid);
    }
    onConversationSelect(conversation);
  };
  
  const WidgetHeader = () => (
    <div className="flex items-center justify-between p-3 bg-card border-b rounded-t-2xl">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-primary"/>
        <h2 id="chat-widget-title" className="text-lg font-semibold">گفتگوها</h2>
      </div>
      <Button variant="ghost" size="icon" onClick={onClose}>
        <X className="w-5 h-5"/>
      </Button>
    </div>
  );

  return (
    <div dir="rtl" className={cn(
        "z-10 flex h-full w-full text-sm overflow-hidden", 
        isWidget 
            ? "rounded-2xl shadow-2xl border flex-col" 
            : "bg-background"
    )}>
      {isWidget && !selectedConversation && <WidgetHeader />}
      
      <div className={cn("flex flex-1 relative overflow-hidden", isWidget ? "" : "h-full")}>
        <aside
          className={cn(
            'absolute inset-0 z-10 w-full flex-shrink-0 flex-col bg-muted/30 transition-transform duration-300 ease-in-out md:static md:z-auto md:h-full md:w-[340px] md:translate-x-0 md:border-l flex',
            selectedConversation ? '-translate-x-full md:hidden' : 'translate-x-0 md:flex'
          )}
        >
          <ChatList
            conversations={conversations}
            selectedConversationId={selectedConversation?.id}
            onConversationSelect={handleSelectAndMarkRead}
            currentUser={currentUser}
            isLoading={isLoading}
            error={error}
          />
        </aside>

        <section
          className={cn(
            'absolute inset-0 z-20 w-full flex-1 flex-col bg-card transition-transform duration-300 ease-in-out md:static md:z-auto md:translate-x-0',
            selectedConversation ? 'translate-x-0' : 'translate-x-full md:flex'
          )}
        >
          {selectedConversation ? (
            <ChatPanel
              key={selectedConversation.id}
              conversation={selectedConversation}
              currentUser={currentUser}
              onBack={() => onConversationSelect(null)}
            />
          ) : (
            isWidget ? null : (
              <div className="h-full flex-col items-center justify-center bg-card text-muted-foreground hidden md:flex">
                <MessageSquare className="w-16 h-16 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold">یک گفتگو را انتخاب کنید</p>
                <p className="text-sm mt-1">برای شروع، روی یکی از چت‌های موجود کلیک کنید.</p>
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
}
