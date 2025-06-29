
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { ArrowLeft, User, Camera, Edit2, Save, X, Package, Rocket, Shield, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { MOCK_REQUESTS, type MockRequest } from '@/lib/mock-requests';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

function ProfileRequestItem({ request }: { request: MockRequest }) {
    const title = request.description.split('\n')[0];
    const truncatedTitle = title.length > 50 ? `${title.substring(0, 50)}...` : title;

    return (
        <Link href={`/requests/${request.id}`} className="block w-full">
            <div className="p-3 rounded-lg hover:bg-muted/50 transition-colors border border-border/30 flex justify-between items-center">
                <div>
                    <p className="font-semibold text-sm text-foreground truncate">{truncatedTitle}</p>
                    <p className="text-xs text-muted-foreground mt-1">{request.category}</p>
                </div>
                {request.jumps && request.jumps > 0 && (
                     <div className="flex items-center text-xs text-amber-600 dark:text-amber-400 gap-1 flex-shrink-0 ml-2">
                        <Rocket className="h-4 w-4" />
                        <span>{request.jumps}</span>
                    </div>
                )}
            </div>
        </Link>
    );
}

export default function ProfilePage() {
    const [user, loading] = useAuthState(auth);
    const router = useRouter();
    const { toast } = useToast();
    
    const [myRequests, setMyRequests] = useState<MockRequest[]>([]);
    const [selectedRequestId, setSelectedRequestId] = useState<string>('');
    const [selectedJumpPackage, setSelectedJumpPackage] = useState<'10' | '100'>('10');

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        }
    }, [user, loading, router]);

    useEffect(() => {
        // This part remains mock until we connect requests to the database
        const userRequests = MOCK_REQUESTS.filter(req => req.isOwnRequest).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setMyRequests(userRequests);
        if (userRequests.length > 0) {
            setSelectedRequestId(userRequests[0].id);
        }
    }, []);

    const handlePurchaseJumps = () => {
        if (!selectedRequestId) {
            toast({
                title: "خطا",
                description: "لطفاً ابتدا یک آگهی را برای خرید پرش انتخاب کنید.",
                variant: "destructive",
            });
            return;
        }

        const jumpsToAdd = parseInt(selectedJumpPackage, 10);
        
        // This part remains mock
        setMyRequests(prevRequests => {
            return prevRequests.map(req => {
                if (req.id === selectedRequestId) {
                    return { ...req, jumps: (req.jumps || 0) + jumpsToAdd };
                }
                return req;
            });
        });

        const requestToUpdate = MOCK_REQUESTS.find(req => req.id === selectedRequestId);
        if (requestToUpdate) {
            requestToUpdate.jumps = (requestToUpdate.jumps || 0) + jumpsToAdd;
        }
        
        toast({
            title: "خرید موفق!",
            description: `${jumpsToAdd} پرش به آگهی شما اضافه شد.`,
        });
    };

    const handleSignOut = async () => {
        await auth.signOut();
        toast({
            title: "با موفقیت خارج شدید",
            description: "شما از حساب کاربری خود خارج شدید.",
        });
        router.push('/');
    };

    const getTruncatedTitle = (description: string) => {
      const title = description.split('\n')[0];
      return title.length > 40 ? `${title.substring(0, 40)}...` : title;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center" dir="rtl">
                <div className="w-full max-w-2xl space-y-6">
                    <Skeleton className="h-8 w-48" />
                    <Card className="w-full">
                        <CardHeader className="text-center p-6">
                            <Skeleton className="w-32 h-32 rounded-full mx-auto" />
                            <Skeleton className="h-8 w-40 mt-4 mx-auto" />
                            <Skeleton className="h-4 w-56 mt-2 mx-auto" />
                        </CardHeader>
                        <CardContent className="p-6">
                            <Skeleton className="h-10 w-full mb-4" />
                            <Skeleton className="h-24 w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
    
    if (!user) return null;

    return (
        <div className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center" dir="rtl">
            <div className="w-full max-w-2xl space-y-6">
                 <div className="flex justify-between items-center mb-2">
                    <Link href="/" className="inline-flex items-center text-sm text-primary hover:text-primary/80 transition-colors">
                        <ArrowLeft className="h-4 w-4 me-2" />
                        بازگشت به صفحه اصلی
                    </Link>
                    <Button variant="outline" size="sm" onClick={handleSignOut}>
                        <LogOut className="h-4 w-4 me-2" />
                        خروج
                    </Button>
                </div>

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b text-center">
                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto">
                            <Avatar className="w-full h-full border-4 border-background shadow-lg">
                                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} data-ai-hint="person portrait" />
                                <AvatarFallback>
                                    {user.displayName?.charAt(0) || <User className="h-1/2 w-1/2" />}
                                </AvatarFallback>
                            </Avatar>
                            {/* Avatar change functionality can be added later with Firebase Storage */}
                        </div>

                        <div className="mt-4">
                            <CardTitle className="text-xl sm:text-2xl font-bold text-foreground">
                                {user.displayName}
                            </CardTitle>
                            <CardDescription className="mt-1 text-sm">{user.email}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-5 sm:p-6">
                        <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center">
                           <Package className="h-5 w-5 me-3 text-primary" />
                           درخواست‌های من
                        </h3>
                        <Separator className="mb-4 bg-border/50" />
                        {myRequests.length > 0 ? (
                            <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1">
                                {myRequests.map(req => (
                                    <ProfileRequestItem key={req.id} request={req} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                                <p>شما هنوز درخواستی ثبت نکرده‌اید.</p>
                                <Button asChild variant="link" className="mt-2">
                                    <Link href="/">ثبت اولین درخواست</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader className="p-5 sm:p-6">
                        <CardTitle className="flex items-center text-lg sm:text-xl font-semibold text-foreground">
                            <Rocket className="w-5 h-5 me-3 text-primary" />
                            خرید پرش برای آگهی
                        </CardTitle>
                        <CardDescription>با خرید پرش، آگهی خود را در صدر لیست نمایش دهید.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-5 sm:p-6 pt-0 space-y-6">
                        <div className="space-y-2">
                           <Label htmlFor="request-select">انتخاب آگهی</Label>
                           <Select dir="rtl" value={selectedRequestId} onValueChange={setSelectedRequestId}>
                                <SelectTrigger id="request-select">
                                    <SelectValue placeholder="یک آگهی را انتخاب کنید..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {myRequests.length > 0 ? myRequests.map(req => (
                                        <SelectItem key={req.id} value={req.id}>
                                            {getTruncatedTitle(req.description)}
                                        </SelectItem>
                                    )) : (
                                        <SelectItem value="none" disabled>شما درخواستی برای انتخاب ندارید.</SelectItem>
                                    )}
                                </SelectContent>
                           </Select>
                        </div>

                        <div className="space-y-3">
                           <Label>انتخاب بسته پرش</Label>
                           <RadioGroup 
                                defaultValue="10" 
                                value={selectedJumpPackage}
                                onValueChange={(value: '10' | '100') => setSelectedJumpPackage(value)} 
                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                            >
                                <Label htmlFor="jumps-10" className="flex items-center space-x-2 rtl:space-x-reverse border rounded-md p-4 hover:bg-muted/50 has-[:checked]:bg-primary/10 has-[:checked]:border-primary cursor-pointer transition-colors">
                                    <RadioGroupItem value="10" id="jumps-10" />
                                    <div className="flex flex-col">
                                        <span className="font-semibold">۱۰ پرش</span>
                                        <span className="text-xs text-muted-foreground">۱۰,۰۰۰ تومان</span>
                                    </div>
                                </Label>
                                <Label htmlFor="jumps-100" className="flex items-center space-x-2 rtl:space-x-reverse border rounded-md p-4 hover:bg-muted/50 has-[:checked]:bg-primary/10 has-[:checked]:border-primary cursor-pointer transition-colors">
                                    <RadioGroupItem value="100" id="jumps-100" />
                                    <div className="flex flex-col">
                                        <span className="font-semibold">۱۰۰ پرش</span>
                                        <span className="text-xs text-muted-foreground">۹۰,۰۰۰ تومان (۱۰٪ تخفیف)</span>
                                    </div>
                                </Label>
                           </RadioGroup>
                        </div>

                        <Button 
                            className="w-full h-11 text-base" 
                            onClick={handlePurchaseJumps}
                            disabled={!selectedRequestId || myRequests.length === 0}
                        >
                            خرید و فعال‌سازی پرش
                        </Button>
                    </CardContent>
                </Card>

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader>
                        <CardTitle className="flex items-center text-lg sm:text-xl font-semibold text-foreground">
                            <Shield className="w-5 h-5 me-3 text-primary" />
                            پنل مدیریت
                        </CardTitle>
                        <CardDescription>دسترسی به بخش مدیریت سامانه.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href="/admin">
                                ورود به پنل مدیریت
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
