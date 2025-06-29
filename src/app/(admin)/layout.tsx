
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

  if (loading || !userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'super-admin')) {
    return (
      <div className="flex h-screen items-center justify-center bg-background" dir="rtl">
        <div className="flex flex-col items-center gap-4">
            <ShieldCheck className="h-16 w-16 text-primary/50 animate-pulse" />
            <p className="text-muted-foreground">در حال بررسی دسترسی...</p>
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
