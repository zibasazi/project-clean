
"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { auth, db } from '@/lib/firebase';
import { 
  GoogleAuthProvider, 
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.86 2.25-5.02 2.25-4.42 0-8.01-3.6-8.01-8.01s3.59-8.01 8.01-8.01c2.34 0 4.21.88 5.76 2.34l2.64-2.58C18.04 1.86 15.48 1 12.48 1 5.88 1 1 5.99 1 12.5s4.88 11.5 11.48 11.5c6.33 0 11.04-4.46 11.04-11.25 0-.76-.07-1.49-.2-2.25H12.48z" />
  </svg>
);

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const createUserDocument = async (user: FirebaseUser) => {
    const userDocRef = doc(db, 'users', user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      await setDoc(userDocRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'کاربر'),
        photoURL: user.photoURL || null,
        role: 'user', // All users from this modal are regular users
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    setIsSubmitting(true);
    try {
      const result = await signInWithPopup(auth, provider);
      await createUserDocument(result.user);
      onOpenChange(false);
      toast({
        title: "ورود موفق",
        description: "شما با موفقیت وارد حساب کاربری خود شدید.",
      });
    } catch (error) {
      console.error("Error during Google sign-in:", error);
      toast({
        title: "خطا در ورود",
        description: "متاسفانه مشکلی در هنگام ورود با گوگل پیش آمد.",
        variant: "destructive",
      });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "خطا", description: "لطفا ایمیل و رمز عبور را وارد کنید.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    try {
      // First, assume the user is trying to log in.
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await createUserDocument(userCredential.user);
      onOpenChange(false);
      toast({ title: "ورود موفق", description: "خوش آمدید!" });

    } catch (error: any) {
      // If login fails, check the reason.
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        // User does not exist, so let's try to create a new account.
        try {
          const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
          await createUserDocument(newUserCredential.user);
          onOpenChange(false);
          toast({ title: "ثبت‌نام موفق", description: "حساب کاربری شما با موفقیت ایجاد شد." });
        } catch (creationError: any) {
          // If account creation fails...
          if (creationError.code === 'auth/email-already-in-use') {
            // This is the key case: user exists, but not with email/password. Most likely Google.
            toast({
              title: "حساب کاربری موجود است",
              description: "این ایمیل قبلاً از طریق گوگل ثبت شده. لطفاً با گوگل وارد شوید.",
              variant: "destructive",
              duration: 8000
            });
          } else if (creationError.code === 'auth/weak-password') {
            toast({ title: "خطا", description: "رمز عبور باید حداقل ۶ کاراکتر باشد.", variant: "destructive" });
          } else {
            console.error("Creation Error:", creationError);
            toast({ title: "خطا در ثبت‌نام", description: "مشکلی در ایجاد حساب کاربری پیش آمد.", variant: "destructive" });
          }
        }
      } else if (error.code === 'auth/wrong-password') {
        toast({ title: "خطا در ورود", description: "ایمیل یا رمز عبور وارد شده اشتباه است.", variant: "destructive" });
      } else {
        console.error("Auth Error:", error);
        toast({ title: "خطای ناشناخته", description: "مشکلی در فرآیند ورود یا ثبت‌نام پیش آمد.", variant: "destructive" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-8" dir="rtl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">ورود یا ثبت‌نام</DialogTitle>
          <DialogDescription>
            برای ثبت و پیگیری درخواست‌ها وارد حساب کاربری خود شوید.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleEmailAuth} className="space-y-4">
            <div className="space-y-2 text-right">
                <Label htmlFor="email">ایمیل</Label>
                <Input id="email" type="email" placeholder="email@example.com" dir="ltr" className="text-center" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="password">رمز عبور</Label>
                <Input id="password" type="password" placeholder="••••••••" dir="ltr" className="text-center" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="w-full h-11" disabled={isSubmitting}>
                {isSubmitting ? 'در حال بررسی...' : 'ورود / ثبت‌نام با ایمیل'}
              </Button>
            </div>
        </form>

        <div className="relative my-2">
          <Separator />
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              یا
            </span>
          </div>
        </div>

        <Button variant="outline" className="w-full h-11" onClick={handleGoogleSignIn} disabled={isSubmitting}>
          <GoogleIcon className="ms-2 h-5 w-5" />
          ورود با حساب گوگل
        </Button>
        
        <p className="px-8 text-center text-xs text-muted-foreground mt-4">
          با ورود و یا ثبت نام در نیازفایندر، شما{" "}
          <a href="#" className="underline underline-offset-4 hover:text-primary">
            شرایط و قوانین
          </a>{" "}
          را می‌پذیرید.
        </p>
      </DialogContent>
    </Dialog>
  );
}
