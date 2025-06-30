
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { auth } from '@/lib/firebase';
import { 
  isSignInWithEmailLink, 
  sendSignInLinkToEmail, 
  signInWithEmailLink 
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MailCheck } from 'lucide-react';

const AdminLoginPage = () => {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [linkSent, setLinkSent] = React.useState(false);
  
  // 1. Redirect if already logged in as admin
  React.useEffect(() => {
    if (!authLoading && userProfile && (userProfile.role === 'admin' || userProfile.role === 'super-admin')) {
      router.replace('/admin/dashboard');
    }
  }, [userProfile, authLoading, router]);

  // 2. Handle the sign-in link when the component mounts
  React.useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let storedEmail = window.localStorage.getItem('emailForSignIn');
      if (!storedEmail) {
        toast({
          title: "خطا در ورود",
          description: "لطفاً لینک را در همان دستگاهی که درخواست دادید باز کنید.",
          variant: "destructive"
        });
        return;
      }

      setLoading(true);
      signInWithEmailLink(auth, storedEmail, window.location.href)
        .then((result) => {
          window.localStorage.removeItem('emailForSignIn');
          toast({ title: "ورود موفق", description: "شما با موفقیت وارد شدید." });
          // The onAuthStateChanged listener in AuthContext will handle the profile creation and redirect.
        })
        .catch((err) => {
          toast({
            title: "خطا در ورود",
            description: "لینک ورود نامعتبر یا منقضی شده است.",
            variant: "destructive"
          });
          setLoading(false);
        });
    }
  }, [toast, router]);
  
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const actionCodeSettings = {
      url: window.location.origin + '/admin/dashboard', // Redirect to dashboard after successful login from email
      handleCodeInApp: true,
    };
    
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email);
      setLinkSent(true);
      toast({
        title: "لینک ورود ارسال شد",
        description: `یک لینک ورود به ایمیل ${email} ارسال گردید. لطفاً ایمیل خود را بررسی کنید.`,
      });
    } catch (error: any) {
      toast({
        title: "خطا در ارسال لینک",
        description: "مشکلی در ارسال لینک ورود پیش آمد. لطفاً دوباره تلاش کنید.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || (userProfile && (userProfile.role === 'admin' || userProfile.role === 'super-admin'))) {
    return (
        <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/20" dir="rtl">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">ورود به پنل مدیریت</CardTitle>
          <CardDescription>
             {linkSent 
                ? "لینک ورود به ایمیل شما ارسال شد."
                : "برای ورود، ایمیل خود را وارد کنید."
             }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {linkSent ? (
            <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
              <MailCheck className="h-20 w-20 text-green-500" />
              <p className="text-lg font-semibold">ایمیل خود را بررسی کنید</p>
              <p className="text-muted-foreground text-sm">
                ما یک لینک جادویی برای ورود به ایمیل شما فرستادیم. روی آن کلیک کنید تا به پنل مدیریت دسترسی پیدا کنید.
              </p>
              <Button variant="link" onClick={() => setLinkSent(false)}>ارسال مجدد</Button>
            </div>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">آدرس ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                ارسال لینک ورود
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLoginPage;
