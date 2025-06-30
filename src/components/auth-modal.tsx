
"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from '@/lib/firebase';
import { 
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

// Extend window type for reCAPTCHA
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { toast } = useToast();
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmationResult, setConfirmationResult] = React.useState<ConfirmationResult | null>(null);
  const [isOtpSent, setIsOtpSent] = React.useState(false);

  // This one effect handles setup, cleanup, and state reset for the modal.
  React.useEffect(() => {
    if (open) {
      // Initialize the verifier only if it doesn't exist.
      // This runs after the modal's content (including the container div) is mounted.
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          'size': 'invisible',
          'callback': () => {}, // Callback for v2, not used for invisible.
        });
      }
    } else {
      // Cleanup when modal is closed.
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        // Important: We don't nullify window.recaptchaVerifier,
        // because Firebase's internal state might still hold a reference.
        // `clear()` is the documented way to destroy the widget.
        // The instance will be re-used or a new one created by Firebase if needed.
      }
      // Reset form state
      setPhoneNumber('');
      setOtp('');
      setIsOtpSent(false);
      setConfirmationResult(null);
      setIsSubmitting(false);
    }
  }, [open]);


  const persianArabicMap: { [key: string]: string } = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    let normalizedValue = rawValue.replace(/[۰-۹٠-٩]/g, match => persianArabicMap[match]);
    normalizedValue = normalizedValue.replace(/\D/g, '');
    if (normalizedValue.startsWith('0')) {
        normalizedValue = normalizedValue.substring(1);
    }
    setPhoneNumber(normalizedValue);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (!/^9\d{9}$/.test(phoneNumber)) {
      toast({ title: "خطا", description: "شماره موبایل معتبر وارد کنید (مثال: 9123456789).", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    const fullPhoneNumber = `+98${phoneNumber}`;

    try {
      const verifier = window.recaptchaVerifier;
      if (!verifier) {
          throw new Error("Recaptcha verifier not initialized.");
      }
      const result = await signInWithPhoneNumber(auth, fullPhoneNumber, verifier);
      setConfirmationResult(result);
      setIsOtpSent(true);
      toast({ title: "موفق", description: "کد تایید به شماره شما ارسال شد." });
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      if (error.code === 'auth/operation-not-allowed') {
        toast({
            title: "خطا در تنظیمات Firebase",
            description: "ورود با شماره تلفن در پروژه شما فعال نیست. لطفاً از کنسول Firebase آن را فعال کنید.",
            variant: "destructive"
        });
      } else if (error.code === 'auth/app-check-token-is-invalid') {
         toast({
            title: "خطا در تنظیمات App Check",
            description: "reCAPTCHA v3 نیازمند فعال‌سازی App Check در Firebase است. لطفاً آن را تنظیم کنید.",
            variant: "destructive"
        });
      } else {
        toast({ title: "خطا", description: "مشکلی در ارسال کد پیش آمد. لطفا دوباره تلاش کنید.", variant: "destructive" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || otp.length !== 6) {
        toast({ title: "خطا", description: "کد تایید باید ۶ رقمی باشد.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    try {
      await confirmationResult.confirm(otp);
      toast({ title: "ورود موفق", description: "با موفقیت وارد حساب کاربری خود شدید." });
      onOpenChange(false); // Close modal on success
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast({ title: "خطا", description: "کد تایید وارد شده صحیح نیست.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-8" dir="rtl">
        {/* This container is required for the invisible reCAPTCHA. Moved here to ensure it's always in the DOM when modal is open. */}
        <div id="recaptcha-container" style={{ position: 'fixed', bottom: 0, right: 0, zIndex: -1, opacity: 0 }}></div>
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">ورود به حساب کاربری</DialogTitle>
        </DialogHeader>

        {!isOtpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-4 pt-4">
            <div className="space-y-2 text-right">
              <Label htmlFor="phone-number" className="font-semibold">شماره موبایل خود را وارد کنید</Label>
              <p className="text-sm text-muted-foreground">برای استفاده از امکانات، لطفاً شمارهٔ موبایل خود را وارد کنید. کد تأیید به این شماره پیامک خواهد شد.</p>
              <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring bg-background">
                <span className="px-3 text-muted-foreground">+98</span>
                <div className="h-6 w-px bg-border"></div>
                <Input 
                  id="phone-number" 
                  type="tel" 
                  placeholder="9123456789" 
                  dir="ltr" 
                  className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 flex-1 text-left"
                  value={phoneNumber} 
                  onChange={handlePhoneChange} 
                  required 
                  maxLength={10}
                />
              </div>
            </div>
            <p className="px-1 text-center text-xs text-muted-foreground">
              شرایط استفاده از خدمات و <a href="#" className="underline underline-offset-2 hover:text-primary">حریم خصوصی</a> را می‌پذیرم.
            </p>
            <Button type="submit" className="w-full h-11 bg-accent hover:bg-accent/90" disabled={isSubmitting}>
              {isSubmitting ? 'در حال ارسال...' : 'تأیید'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-4">
            <div className="space-y-2 text-right">
              <Label htmlFor="otp-code" className="font-semibold">کد تایید را وارد کنید</Label>
              <p className="text-sm text-muted-foreground">کد ۶ رقمی ارسال شده به شماره <span dir="ltr">{`+98${phoneNumber}`}</span> را وارد کنید.</p>
              <Input 
                id="otp-code" 
                type="text" 
                placeholder="------" 
                dir="ltr" 
                className="text-center tracking-[0.5em] font-mono text-lg"
                value={otp} 
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} 
                required 
                maxLength={6}
              />
            </div>
            <div className="flex items-center justify-between">
                <Button type="submit" className="h-11 flex-grow bg-accent hover:bg-accent/90" disabled={isSubmitting}>
                    {isSubmitting ? 'در حال بررسی...' : 'تایید و ورود'}
                </Button>
                <DialogClose asChild>
                   <Button type="button" variant="secondary" className="mr-2">بستن</Button>
                </DialogClose>
            </div>
            <div className="text-center">
              <Button variant="link" size="sm" onClick={() => setIsOtpSent(false)} className="text-xs">
                  ویرایش شماره موبایل
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
