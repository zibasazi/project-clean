
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const DashboardPageContent = () => {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !userProfile) {
      router.replace('/login');
    }
  }, [userProfile, loading, router]);

  const handleUpgradeToBusiness = async () => {
    if (!user) {
      toast({ title: "خطا", description: "ابتدا باید وارد شوید.", variant: "destructive" });
      return;
    }
    // For testing purposes, we'll just show a message
    toast({ title: "اطلاع", description: "در نسخه تست، این قابلیت در دسترس نیست." });
  };


  if (loading || !userProfile) {
    return <div className="flex h-screen items-center justify-center">در حال بارگذاری...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/20" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>داشبورد کاربری</CardTitle>
          <CardDescription>
            خوش آمدید، {userProfile.displayName}!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>اطلاعات شما:</p>
          <ul className="list-disc list-inside text-sm bg-muted p-3 rounded-md">
            <li>
                {userProfile.email ? `ایمیل: ${userProfile.email}` : userProfile.phoneNumber ? `شماره موبایل: ${userProfile.phoneNumber}` : "اطلاعات تماس ثبت نشده"}
            </li>
            <li>نقش: {userProfile.role}</li>
            <li>تاریخ عضویت: {new Date(userProfile.createdAt).toLocaleDateString('fa-IR')}</li>
          </ul>
          
          {userProfile.role === 'user' && (
            <Button onClick={handleUpgradeToBusiness} className="w-full">
              ثبت‌نام به‌عنوان کسب‌وکار
            </Button>
          )}

          <Button variant="outline" onClick={() => window.location.href = '/'} className="w-full">بازگشت به خانه</Button>
        </CardContent>
      </Card>
    </div>
  );
};

const DashboardPage = () => {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">در حال بارگذاری...</div>
    }>
      <DashboardPageContent />
    </Suspense>
  );
};

export default DashboardPage;
