
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ChatLayout from '@/components/chat/chat-layout';
import type { Conversation } from '@/lib/chat-types';

export default function ChatPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  // We need to manage the selected conversation on this page.
  const [selectedConversation, setSelectedConversation] = React.useState<Conversation | null>(null);

  React.useEffect(() => {
    if (!authLoading && !userProfile) {
      router.replace('/'); // Redirect to home if not logged in
    }
  }, [userProfile, authLoading, router]);

  if (authLoading || !userProfile) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // This new page is now responsible for rendering the full chat experience.
  // The ChatLayout component is designed to be reusable for both the widget and this full-page view.
  // The list of conversations will be fetched by the ChatList component internally via the ChatContext.
  return (
    <div className="container mx-auto max-w-7xl py-4 h-[calc(100vh-80px)]">
      <ChatLayout
        currentUser={userProfile}
        selectedConversation={selectedConversation}
        onConversationSelect={setSelectedConversation}
        isWidget={false}
      />
    </div>
  );
}
