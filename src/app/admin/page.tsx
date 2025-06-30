
'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const AdminPage = () => {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== 'admin')) {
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
          <CardTitle>پنل مدیریت</CardTitle>
          <CardDescription>خوش آمدید، ادمین!</CardDescription>
        </CardHeader>
        <CardContent>
          <p>اینجا پنل مدیریت شماست. می‌توانید کاربران و آگهی‌ها را مدیریت کنید.</p>
          <Button onClick={() => auth.signOut()} className="mt-4 w-full">خروج</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPage;
