
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin-sidebar';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isVerifying, setIsVerifying] = React.useState(true);

  React.useEffect(() => {
    // This is the core logic for handling the email sign-in link.
    // It runs inside the protected layout.
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = window.localStorage.getItem('emailForSignIn');
      if (!email) {
        toast({
          title: "خطا در ورود",
          description: "ایمیل شما برای تکمیل فرآیند یافت نشد. لطفاً از همان مرورگر استفاده کنید.",
          variant: "destructive"
        });
        router.replace('/admin');
        return;
      }
      
      signInWithEmailLink(auth, email, window.location.href)
        .then((result) => {
          // Success! onAuthStateChanged in AuthContext will now handle user profile creation/loading.
          // The user is now authenticated.
          toast({ title: "ورود موفق", description: "شما با موفقیت وارد شدید." });
          window.localStorage.removeItem('emailForSignIn');
          // Clean the URL
          window.history.replaceState(null, '', window.location.pathname);
          // Let the normal auth flow continue.
          setIsVerifying(false);
        })
        .catch((err) => {
          console.error("Sign in with email link error:", err);
          toast({
            title: "خطا در ورود",
            description: "لینک ورود نامعتبر یا منقضی شده است. لطفاً دوباره تلاش کنید.",
            variant: "destructive"
          });
          router.replace('/admin');
        });

    } else {
      // If it's not a sign-in link, just continue with the normal auth check.
      setIsVerifying(false);
    }
  }, [router, toast]);


  React.useEffect(() => {
    // This effect handles redirection for unauthorized users.
    // It only runs AFTER verification is complete and auth state is loaded.
    if (!isVerifying && !authLoading) {
      if (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'super-admin')) {
        router.replace('/admin');
      }
    }
  }, [isVerifying, userProfile, authLoading, router]);

  // Unified loading state
  const isLoading = isVerifying || authLoading || !userProfile;
  const isAuthorized = userProfile?.role === 'admin' || userProfile?.role === 'super-admin';
  
  if (isLoading || !isAuthorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
        <div className="flex flex-col items-center gap-4 text-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
          <h2 className="text-xl font-semibold">
            {isVerifying ? "در حال تأیید لینک ورود..." : "در حال بررسی دسترسی..."}
          </h2>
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
