
'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const BusinessPanelPageContent = () => {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Admins can also access the business panel
    const allowedRoles = ['business', 'admin'];
    if (!loading && (!userProfile || !allowedRoles.includes(userProfile.role))) {
      router.replace('/login');
    }
  }, [userProfile, loading, router]);

  if (loading || !userProfile) {
    return <div className="flex h-screen items-center justify-center">در حال بارگذاری و بررسی دسترسی...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/20" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>پنل کسب‌وکار</CardTitle>
          <CardDescription>
            خوش آمدید، {userProfile.displayName}!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>اینجا پنل کسب‌وکار شماست. می‌توانید آگهی‌های خود را مدیریت کنید.</p>
          <Button onClick={() => auth.signOut()} className="mt-4 w-full">خروج</Button>
        </CardContent>
      </Card>
    </div>
  );
};

const BusinessPanelPage = () => {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">در حال بارگذاری...</div>
    }>
      <BusinessPanelPageContent />
    </Suspense>
  );
};

export default BusinessPanelPage;
