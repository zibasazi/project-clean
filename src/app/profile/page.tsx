'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Package, Rocket, Shield, Edit, AtSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { Request as RequestData } from '@/lib/mock-requests';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { getUserRequests } from '@/app/actions';
import { EditProfileDialog } from '@/components/edit-profile-dialog';

// Sub-component for a single request item in the list
function ProfileRequestItem({ request }: { request: RequestData }) {
    return (
        <Link href={`/requests/${request.id}`} className="block w-full">
            <div className="p-3 rounded-lg hover:bg-muted/50 transition-colors border border-border/30 flex justify-between items-center">
                <div>
                    <p className="font-semibold text-sm text-foreground truncate">{request.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{request.categoryPath || 'دسته‌بندی نشده'}</p>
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

// Main component for the entire profile page
export default function ProfilePage() {
    const { toast } = useToast();
    const router = useRouter();
    const { userProfile, loading: authLoading } = useAuth();

    const [myRequests, setMyRequests] = React.useState<RequestData[]>([]);
    const [loadingRequests, setLoadingRequests] = React.useState(true);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    
    useEffect(() => {
        if (!authLoading && !userProfile) {
            router.replace('/');
        }
    }, [userProfile, authLoading, router]);

    useEffect(() => {
        if (userProfile) {
            setLoadingRequests(true);
            getUserRequests(userProfile.uid)
                .then(setMyRequests)
                .catch(() => toast({ title: "خطا", description: "مشکلی در بارگذاری درخواست‌های شما پیش آمد.", variant: "destructive" }))
                .finally(() => setLoadingRequests(false));
        }
    }, [userProfile, toast]);

    const handlePurchaseJumps = () => {
       toast({
           title: "در حال توسعه",
           description: "قابلیت خرید پرش به زودی فعال خواهد شد."
       });
    };

    if (authLoading || !userProfile) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-muted/20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    // Main component render
    return (
        <>
        <div className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center" dir="rtl">
            <div className="w-full max-w-2xl space-y-6">
                 <div className="flex justify-between items-center mb-2">
                    <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                        <Link href="/">
                            <ArrowLeft className="h-4 w-4 me-2" />
                            بازگشت به صفحه اصلی
                        </Link>
                    </Button>
                </div>

                {/* Profile Card */}
                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b text-center relative">
                         <Button variant="ghost" size="icon" className="absolute top-4 right-4" onClick={() => setIsEditDialogOpen(true)}>
                            <Edit className="h-4 w-4" />
                         </Button>
                        <Avatar className="w-24 h-24 sm:w-32 sm:h-32 mx-auto border-4 border-background shadow-lg">
                            <AvatarImage src={userProfile.photoURL || undefined} alt={userProfile.displayName || 'User'} data-ai-hint="person portrait" />
                            <AvatarFallback>
                                {userProfile.displayName?.charAt(0) || <User className="h-1/2 w-1/2" />}
                            </AvatarFallback>
                        </Avatar>
                        <div className="mt-4">
                            <CardTitle className="text-xl sm:text-2xl font-bold text-foreground">
                                {userProfile.displayName}
                            </CardTitle>
                            <CardDescription className="mt-1 text-sm font-mono text-primary flex items-center justify-center gap-1" dir="ltr">
                                <AtSign className="w-4 h-4" />
                                {userProfile.username}
                            </CardDescription>
                            {userProfile.bio && (
                                <p className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">{userProfile.bio}</p>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="p-5 sm:p-6">
                        <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center">
                           <Package className="h-5 w-5 me-3 text-primary" />
                           درخواست‌های من
                        </h3>
                        <Separator className="mb-4 bg-border/50" />
                        {loadingRequests ? (
                            <div className="flex justify-center items-center py-8">
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            </div>
                        ) : myRequests.length > 0 ? (
                            <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1">
                                {myRequests.map(req => <ProfileRequestItem key={req.id} request={req} />)}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                                <p>شما هنوز درخواستی ثبت نکرده‌اید.</p>
                                <Button asChild variant="link" className="mt-2" onClick={() => router.push('/')}>
                                    <Link href="/">ثبت اولین درخواست</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Jumps Purchase Card */}
                {userProfile.role === 'user' && (
                    <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                        <CardHeader className="p-5 sm:p-6">
                            <CardTitle className="flex items-center text-lg sm:text-xl font-semibold text-foreground">
                                <Rocket className="w-5 h-5 me-3 text-primary" />
                                ارتقا به کسب‌وکار
                            </CardTitle>
                            <CardDescription>با ارتقای حساب خود، از امکانات ویژه کسب‌وکارها بهره‌مند شوید.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-5 sm:p-6 pt-0">
                            <Button className="w-full" onClick={handlePurchaseJumps}>ارتقا حساب</Button>
                        </CardContent>
                    </Card>
                )}


                {/* Admin Panel Card */}
                {(userProfile.role === 'admin' || userProfile.role === 'super-admin') && (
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
                              <Link href="/admin/dashboard">
                                  ورود به پنل مدیریت
                              </Link>
                          </Button>
                      </CardContent>
                  </Card>
                )}
            </div>
        </div>
        <EditProfileDialog 
            userProfile={userProfile}
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            onSuccess={() => {
                // The AuthContext will automatically refetch the user profile,
                // so we don't need to do anything extra here.
            }}
        />
        </>
    );
}
