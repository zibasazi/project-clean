
'use client';

import * as React from 'react';
import ChatLayout from '@/components/chat/chat-layout';
import { getOrCreateChat } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { MockUser } from '@/lib/chat-types';
import { Toaster }from '@/components/ui/toaster';


// Simulate two users for the chat session
const MOCK_CURRENT_USER: MockUser = {
  uid: 'user_1_niazfinder',
  name: 'کاربر تستی ۱',
  avatar: 'https://placehold.co/100x100/6495ED/FFFFFF.png?text=U1'
};

const MOCK_COMPANION_USER: MockUser = {
  uid: 'user_2_niazfinder',
  name: 'کاربر تستی ۲',
  avatar: 'https://placehold.co/100x100/8A2BE2/FFFFFF.png?text=U2'
};

export default function ChatPage() {
  const [chatId, setChatId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const initChat = async () => {
      try {
        setLoading(true);
        setError(null);
        // Ensure you have enabled Firestore in your Firebase project
        // and set up security rules appropriately.
        const id = await getOrCreateChat(MOCK_CURRENT_USER.uid, MOCK_COMPANION_USER.uid);
        setChatId(id);
      } catch (e: any) {
        console.error(e);
        setError("امکان برقراری ارتباط با سرور چت وجود ندارد. لطفاً از فعال بودن Firestore در پروژه Firebase خود اطمینان حاصل کنید.");
      } finally {
        setLoading(false);
      }
    };
    initChat();
  }, []);

  if (loading) {
    return (
      <main className="flex h-screen flex-col items-center justify-center bg-muted/20 dark:bg-background" dir="rtl">
        <div className="flex flex-col items-center gap-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h2 className="text-xl font-semibold">در حال آماده‌سازی چت...</h2>
            <p className="text-sm text-muted-foreground">لطفاً کمی صبر کنید.</p>
        </div>
      </main>
    );
  }

  if (error || !chatId) {
     return (
      <main className="flex h-screen flex-col items-center justify-center bg-muted/20 dark:bg-background p-4" dir="rtl">
        <Card className="max-w-lg text-center">
            <CardHeader>
                <CardTitle>خطا در اتصال</CardTitle>
                <CardDescription>{error || "شناسه چت یافت نشد."}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm">
                    این خطا معمولاً به دلیل عدم فعال‌سازی سرویس Firestore در پروژه Firebase شما رخ می‌دهد. لطفاً به کنسول Firebase بروید و از فعال بودن آن اطمینان حاصل کنید.
                </p>
            </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main
      className="flex h-screen flex-col items-center justify-center bg-muted/20 dark:bg-background"
      dir="rtl"
    >
        <Toaster />
        <ChatLayout
            chatId={chatId}
            currentUser={MOCK_CURRENT_USER}
            companionUser={MOCK_COMPANION_USER}
        />
    </main>
  );
}
