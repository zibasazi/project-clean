
'use client';

import { RequestFeed } from '@/components/request-feed';

export default function Home() {
  return (
    <main className="flex h-screen flex-col items-center justify-center bg-muted/20 dark:bg-background" dir="rtl">
        <RequestFeed />
    </main>
  );
}
