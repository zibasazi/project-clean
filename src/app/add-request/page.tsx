// This page is deprecated. The add request flow is now handled by a dialog on the main page.
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function DeprecatedAddRequestPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return (
    <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <h2 className="text-xl font-semibold">
          در حال انتقال...
        </h2>
        <p className="text-muted-foreground">
          قابلیت افزودن آگهی به پاپ‌آپ منتقل شده است.
        </p>
      </div>
    </div>
  );
}
