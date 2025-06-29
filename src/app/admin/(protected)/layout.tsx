
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin-sidebar';
import { useUserRole } from '@/hooks/useUserRole';
import { ShieldCheck } from 'lucide-react';

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userProfile, loading } = useUserRole();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'super-admin'))) {
      router.replace('/admin'); // Redirect to the login page if not authorized
    }
  }, [userProfile, loading, router]);

  if (loading || !userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'super-admin')) {
    return (
      <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
        <div className="flex flex-col items-center gap-4 text-center">
          <ShieldCheck className="h-16 w-16 animate-pulse text-primary/50" />
          <h2 className="text-xl font-semibold">در حال بررسی دسترسی...</h2>
          <p className="max-w-xs text-muted-foreground">
            لطفاً چند لحظه صبر کنید. اگر دسترسی لازم را ندارید، به صفحه ورود منتقل خواهید شد.
          </p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
