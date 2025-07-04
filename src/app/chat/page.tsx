'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/hooks/useAuth';

export default function ChatRedirectPage() {
  const router = useRouter();
  const { openWidget } = useChat();
  const { userProfile, loading } = useAuth();
  
  useEffect(() => {
    // Wait for auth to resolve
    if (loading) return;
    
    // If user is logged in, open widget and go home.
    // If not, the auth context will eventually redirect them or they'll see the homepage without chat.
    if(userProfile) {
        openWidget({}); // Open widget to the list of conversations
    }
    router.replace('/');

  }, [loading, userProfile, openWidget, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <h2 className="text-xl font-semibold">
          در حال انتقال به بخش گفتگو...
        </h2>
      </div>
    </div>
  );
}
