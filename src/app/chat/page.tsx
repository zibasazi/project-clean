
import * as React from 'react';
import ChatPageClient from './ChatPageClient';
import { Loader2 } from 'lucide-react';

export default function ChatPage() {
  return (
    <React.Suspense fallback={
        <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    }>
      <ChatPageClient />
    </React.Suspense>
  );
}
