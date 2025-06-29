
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { auth, db } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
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

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          role: user.email === 'zibasazi.com@gmail.com' ? 'super-admin' : 'user',
          createdAt: serverTimestamp(),
        });
      }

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
    }
  };

  const handleComingSoon = () => {
    toast({
      title: "در حال توسعه",
      description: "ورود با ایمیل و شماره موبایل به زودی اضافه خواهد شد.",
    });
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

        <Tabs defaultValue="phone" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="phone">با شماره موبایل</TabsTrigger>
            <TabsTrigger value="email">با ایمیل</TabsTrigger>
          </TabsList>
          <TabsContent value="phone">
            <div className="space-y-4 py-4">
              <div className="space-y-2 text-right">
                <Label htmlFor="phone">شماره موبایل</Label>
                <Input id="phone" type="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" className="text-center" />
              </div>
              <Button type="submit" className="w-full h-11" onClick={handleComingSoon}>ارسال کد تایید</Button>
            </div>
          </TabsContent>
          <TabsContent value="email">
            <div className="space-y-4 py-4">
              <div className="space-y-2 text-right">
                <Label htmlFor="email">ایمیل</Label>
                <Input id="email" type="email" placeholder="email@example.com" dir="ltr" className="text-center" />
              </div>
              <Button type="submit" className="w-full h-11" onClick={handleComingSoon}>ادامه با ایمیل</Button>
            </div>
          </TabsContent>
        </Tabs>

        <div className="relative my-4">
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

        <Button variant="outline" className="w-full h-11" onClick={handleGoogleSignIn}>
          <GoogleIcon className="ml-2 h-5 w-5" />
          ورود با حساب گوگل
        </Button>
        
        <p className="px-8 text-center text-xs text-muted-foreground mt-6">
          با ورود و یا ثبت نام در نیازفایندر، شما{" "}
          <a href="#" className="underline underline-offset-4 hover:text-primary">
            شرایط و قوانین
          </a>{" "}
          و همچنین{" "}
          <a href="#" className="underline underline-offset-4 hover:text-primary">
            سیاست‌های حریم خصوصی
          </a>{" "}
          را می‌پذیرید.
        </p>
      </DialogContent>
    </Dialog>
  );
}
