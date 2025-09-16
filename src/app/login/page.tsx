
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (userProfile) {
      // User is logged in, redirect them based on role
      switch (userProfile.role) {
        case 'admin':
        case 'super-admin':
          router.replace('/admin/dashboard');
          break;
        case 'business':
          router.replace('/business-panel');
          break;
        case 'user':
          router.replace('/dashboard');
          break;
        default:
          router.replace('/');
      }
    } else {
      // If user is not logged in and somehow lands on /login, redirect to home
      // The login flow is now handled by the AuthModal
      router.replace('/');
    }
  }, [userProfile, loading, router]);

  // Display a loading message while checks are in progress
  return (
    <div className="flex h-screen items-center justify-center">
      در حال بارگذاری یا انتقال به صفحه اصلی...
    </div>
  );
}
