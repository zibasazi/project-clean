
'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { auth, db } from '@/lib/firebase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const DashboardPage = () => {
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
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        role: 'business'
      });
      toast({ title: "موفق", description: "حساب شما با موفقیت به کسب‌وکار ارتقا یافت." });
      // The context will automatically pick up the role change and redirect
    } catch (err: any) {
      console.error("Error upgrading to business:", err);
      const description = err.code === 'unavailable'
          ? "اتصال به سرور برقرار نشد."
          : "مشکلی در ارتقای حساب شما پیش آمد.";
      toast({ title: "خطا", description, variant: "destructive" });
    }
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

          <Button variant="outline" onClick={() => auth.signOut()} className="w-full">خروج</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
