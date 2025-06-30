
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LogIn, Shield } from 'lucide-react';

const SUPER_ADMIN_EMAIL = 'zibasazi.com@gmail.com';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const router = useRouter();
    const { userProfile, loading } = useUserRole();

    useEffect(() => {
        // If user is already an admin, redirect them to the dashboard
        if (!loading && userProfile && (userProfile.role === 'admin' || userProfile.role === 'super-admin')) {
            router.replace('/admin/dashboard');
        }
    }, [userProfile, loading, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast({ title: "خطا", description: "لطفا ایمیل و رمز عبور را وارد کنید.", variant: "destructive" });
            return;
        }
        setIsSubmitting(true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            const userDocRef = doc(db, 'users', user.uid);
            const userDocSnap = await getDoc(userDocRef);

            if (userDocSnap.exists()) {
                const userProfileData = userDocSnap.data();
                if (userProfileData.role === 'admin' || userProfileData.role === 'super-admin') {
                    toast({ title: "ورود موفق", description: "خوش آمدید! در حال انتقال به داشبورد..." });
                } else {
                    await auth.signOut();
                    toast({ title: "دسترسی غیرمجاز", description: "شما اجازه ورود به این بخش را ندارید.", variant: "destructive" });
                }
            } else {
                 // This case should ideally not happen for regular admins, but it is the
                 // entry point for the super-admin's first-ever login.
                if (user.email === SUPER_ADMIN_EMAIL) {
                    await setDoc(doc(db, "users", user.uid), {
                        uid: user.uid,
                        email: user.email,
                        displayName: 'Super Admin',
                        photoURL: null,
                        role: 'super-admin',
                        createdAt: serverTimestamp(),
                    });
                     toast({ title: "ورود موفق", description: "پروفایل ادمین شما ایجاد شد." });
                } else {
                    // An admin user who is authenticated but has no user document.
                    await auth.signOut();
                    toast({ title: "خطا", description: "پروفایل کاربری شما یافت نشد.", variant: "destructive" });
                }
            }
        } catch (error: any) {
            // This is where we handle the "sign-in or sign-up" logic for the super-admin
            if (error.code === 'auth/user-not-found' && email === SUPER_ADMIN_EMAIL) {
                // Try to create the super-admin account for the first time
                try {
                    const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
                    const newUser = newUserCredential.user;
                    await setDoc(doc(db, "users", newUser.uid), {
                        uid: newUser.uid,
                        email: newUser.email,
                        displayName: 'Super Admin',
                        photoURL: null,
                        role: 'super-admin',
                        createdAt: serverTimestamp(),
                    });
                    toast({ title: "حساب مدیر اصلی ایجاد شد", description: "خوش آمدید! در حال انتقال به داشبورد..." });
                } catch (creationError: any) {
                     toast({ title: "خطا در ایجاد حساب", description: "مشکلی در ایجاد حساب مدیر پیش آمد.", variant: "destructive" });
                }
            } else {
                toast({ title: "خطا در ورود", description: "ایمیل یا رمز عبور اشتباه است یا دسترسی ندارید.", variant: "destructive" });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // While checking auth or if user is an admin, show a loading screen.
    if (loading || (userProfile && (userProfile.role === 'admin' || userProfile.role === 'super-admin'))) {
        return (
            <div className="flex h-screen w-full items-center justify-center p-8 bg-background">
                <div className="flex flex-col items-center gap-4 text-center">
                    <Shield className="h-16 w-16 animate-pulse text-primary/50" />
                    <h2 className="text-xl font-semibold">در حال بارگذاری...</h2>
                </div>
            </div>
        );
    }

    // If not loading and not an admin, show the login form.
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/20 p-4" dir="rtl">
             <Card className="w-full max-w-sm border-border/50 shadow-xl">
                <CardHeader className="text-center space-y-3">
                    <Shield className="mx-auto h-10 w-10 text-primary" />
                    <CardTitle className="text-2xl font-bold">ورود به پنل مدیریت</CardTitle>
                    <CardDescription>برای دسترسی، با حساب کاربری ادمین وارد شوید.</CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">ایمیل</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@example.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                dir="ltr"
                                className="h-11 text-center"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">رمز عبور</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                dir="ltr"
                                className="h-11 text-center"
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <Button type="submit" className="w-full h-11 text-base" disabled={isSubmitting}>
                            {isSubmitting ? 'در حال بررسی...' : 'ورود'}
                            <LogIn className="ms-2 h-4 w-4" />
                        </Button>
                        <Button variant="link" asChild className="text-xs">
                            <Link href="/">بازگشت به صفحه اصلی</Link>
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
