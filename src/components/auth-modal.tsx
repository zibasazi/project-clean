
"use client";

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from '@/hooks/use-toast';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function AuthModal() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { isAuthModalOpen, closeAuthModal } = useAuthModal();
  const { login } = useAuth();
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast({
        title: "خطا",
        description: "لطفاً نام کاربری و رمز عبور را وارد کنید.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await login(username, password);
      if (success) {
        toast({
          title: "ورود موفق",
          description: "با موفقیت وارد حساب کاربری خود شدید.",
        });
        closeAuthModal();
        setUsername('');
        setPassword('');
      } else {
        toast({
          title: "خطا در ورود",
          description: "نام کاربری یا رمز عبور اشتباه است.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "خطا",
        description: "مشکلی در فرآیند ورود پیش آمد.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onOpenChange = (open: boolean) => {
    if (!open) {
      closeAuthModal();
      setUsername('');
      setPassword('');
    }
  };

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-8" dir="rtl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">ورود به سیستم</DialogTitle>
          <DialogDescription className="pt-2">
            برای تست سیستم، از اطلاعات زیر استفاده کنید:
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">نام کاربری</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin یا user"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin یا user"
                disabled={isSubmitting}
              />
            </div>
            <Button 
              type="submit"
              size="lg"
              className="w-full" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'در حال ورود...' : 'ورود'}
            </Button>
          </form>
        </div>
        <div className="text-center text-sm text-muted-foreground space-y-1">
          <p><strong>مدیر:</strong> admin / admin</p>
          <p><strong>کاربر:</strong> user / user</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
