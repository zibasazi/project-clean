
'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';

export default function Home() {
  const { user, userProfile, loading } = useAuth();

  const handleLogout = async () => {
    await auth.signOut();
  };

  const getDashboardLink = () => {
    if (!userProfile) return "/login";
    switch (userProfile.role) {
      case 'admin':
        return '/admin';
      case 'business':
        return '/business-panel';
      case 'user':
        return '/dashboard';
      default:
        return '/login';
    }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <p>در حال بارگذاری...</p>
        </div>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-24" dir="rtl">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">به سایت نیازمندی ما خوش آمدید</h1>
        {user ? (
          <div className="space-y-4">
            <p>سلام، {userProfile?.displayName || user.email}!</p>
            <div className="flex justify-center gap-4">
               <Button asChild>
                  <Link href={getDashboardLink()}>ورود به پنل کاربری</Link>
               </Button>
               <Button variant="outline" onClick={handleLogout}>
                خروج
               </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p>برای شروع، لطفاً وارد حساب کاربری خود شوید.</p>
            <Button asChild>
              <Link href="/login">ورود / ثبت‌نام</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
