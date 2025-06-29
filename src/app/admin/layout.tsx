
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin-sidebar';
import { useUserRole } from '@/hooks/useUserRole';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldCheck } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userProfile, loading } = useUserRole();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'super-admin'))) {
      router.replace('/');
    }
  }, [userProfile, loading, router]);

  const isAuthorized = !loading && userProfile && (userProfile.role === 'admin' || userProfile.role === 'super-admin');

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        {isAuthorized ? (
          children
        ) : (
          <div className="flex h-full w-full items-center justify-center p-8" dir="rtl">
            <div className="flex flex-col items-center gap-4 text-center">
              <ShieldCheck className="h-16 w-16 animate-pulse text-primary/50" />
              <h2 className="text-xl font-semibold">در حال بررسی دسترسی...</h2>
              <p className="max-w-xs text-muted-foreground">
                لطفاً چند لحظه صبر کنید. اگر دسترسی لازم را ندارید، به صفحه اصلی منتقل خواهید شد.
              </p>
            </div>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
