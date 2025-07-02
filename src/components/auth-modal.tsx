
"use client";

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { auth } from '@/lib/firebase';
import { 
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Button } from '@/components/ui/button';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Google</title>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.98-4.48 1.98-3.52 0-6.42-2.82-6.42-6.3s2.9-6.3 6.42-6.3c1.93 0 3.3.79 4.12 1.5l2.74-2.73C18.7.79 15.96 0 12.48 0 5.88 0 .04 5.82.04 12.9s5.84 12.9 12.44 12.9c3.27 0 5.7-1.12 7.58-3.01 1.98-1.98 2.6-4.93 2.6-7.23 0-.82-.1-1.46-.25-2.05H12.48z"/>
    </svg>
);


export function AuthModal() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { isAuthModalOpen, closeAuthModal } = useAuthModal();
  
  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({
        title: "ورود موفق",
        description: "با موفقیت وارد حساب کاربری خود شدید.",
      });
      closeAuthModal(); // Close modal on success
    } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user') {
            console.log("Sign-in popup closed by user.");
            // This is an intentional action by the user, so no error toast is needed.
        } else {
            console.error("Google Sign-In Error: ", error);
            toast({
                title: "خطا در ورود",
                description: "مشکلی در فرآیند ورود با گوگل پیش آمد. لطفاً دوباره تلاش کنید.",
                variant: "destructive",
            });
        }
    } finally {
        setIsSubmitting(false);
    }
  };

  const onOpenChange = (open: boolean) => {
    if (!open) {
      closeAuthModal();
    }
  };

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-8" dir="rtl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">ورود یا ثبت‌نام</DialogTitle>
          <DialogDescription className="pt-2">
            برای ثبت آگهی یا ارسال پیشنهاد، لطفاً وارد حساب کاربری خود شوید.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Button 
                onClick={handleGoogleSignIn} 
                size="lg"
                className="w-full" 
                disabled={isSubmitting}
            >
                <GoogleIcon className="h-5 w-5" />
                {isSubmitting ? 'در حال ورود...' : 'ورود با گوگل'}
            </Button>
        </div>
         <p className="px-1 text-center text-xs text-muted-foreground">
            با ورود، <a href="#" className="underline underline-offset-2 hover:text-primary">شرایط استفاده از خدمات و حریم خصوصی</a> را می‌پذیرید.
        </p>
      </DialogContent>
    </Dialog>
  );
}
