
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { auth } from '@/lib/firebase';
import { sendSignInLinkToEmail } from 'firebase/auth';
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

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
        toast({ title: "خطا", description: "لطفاً ایمیل خود را وارد کنید.", variant: "destructive" });
        return;
    }
    setLoading(true);

    // IMPORTANT: The URL must point to a page within the protected layout
    // so the sign-in link can be processed by the layout itself.
    const actionCodeSettings = {
      url: `${window.location.origin}/admin/dashboard`,
      handleCodeInApp: true,
    };

    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email); // Store email for retrieval on the destination page
      setLinkSent(true);
      toast({
        title: "لینک ورود ارسال شد",
        description: `یک لینک ورود به ایمیل ${email} ارسال گردید. لطفاً ایمیل خود را بررسی کنید.`,
      });
    } catch (error: any) {
      console.error("Error sending sign-in link:", error);
      toast({
        title: "خطا در ارسال لینک",
        description: "مشکلی در ارسال لینک ورود پیش آمد. لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Show a loading screen while checking auth status or if user is already an admin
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
              <Button variant="link" onClick={() => { setEmail(''); setLinkSent(false); }}>ارسال مجدد به ایمیل دیگر</Button>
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
