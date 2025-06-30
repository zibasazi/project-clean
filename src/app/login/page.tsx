
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.86 2.25-5.02 2.25-4.42 0-8.01-3.6-8.01-8.01s3.59-8.01 8.01-8.01c2.34 0 4.21.88 5.76 2.34l2.64-2.58C18.04 1.86 15.48 1 12.48 1 5.88 1 1 5.99 1 12.5s4.88 11.5 11.48 11.5c6.33 0 11.04-4.46 11.04-11.25 0-.76-.07-1.49-.2-2.25H12.48z" />
    </svg>
);

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userProfile, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && userProfile) {
      switch (userProfile.role) {
        case 'admin':
          router.replace('/admin');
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
    }
  }, [userProfile, loading, router]);

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    setIsSubmitting(true);
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "ورود موفق", description: "با موفقیت وارد شدید." });
    } catch (error) {
      console.error(error);
      toast({ title: "خطا", description: "مشکلی در ورود با گوگل پیش آمد.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "خطا", description: "ایمیل و رمز عبور را وارد کنید.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "ورود موفق" });
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
          toast({ title: "ثبت‌نام موفق", description: "حساب کاربری شما ایجاد شد." });
        } catch (creationError) {
          console.error(creationError);
          toast({ title: "خطا در ثبت‌نام", variant: "destructive" });
        }
      } else {
        console.error(error);
        toast({ title: "خطا در ورود", description: "ایمیل یا رمز عبور اشتباه است.", variant: "destructive" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || userProfile) {
      return <div className="flex h-screen items-center justify-center">در حال بارگذاری یا انتقال به پنل کاربری...</div>
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20" dir="rtl">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">ورود یا ثبت‌نام</CardTitle>
          <CardDescription>برای دسترسی به پنل کاربری وارد شوید.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">ایمیل</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required dir="ltr" />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'در حال بررسی...' : 'ورود / ثبت‌نام با ایمیل'}
            </Button>
          </form>
          <div className="relative my-4">
            <Separator />
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">یا</span>
            </div>
          </div>
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSubmitting}>
            <GoogleIcon className="me-2 h-5 w-5" />
            ادامه با گوگل
          </Button>
        </CardContent>
         <CardFooter>
            <p className="px-8 text-center text-xs text-muted-foreground">
                با ورود یا ثبت‌نام، شما با شرایط و قوانین ما موافقت می‌کنید.
            </p>
         </CardFooter>
      </Card>
    </div>
  );
}
