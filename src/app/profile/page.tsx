
'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Package, Rocket, Shield, Edit, AtSign, Loader2, Bookmark, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { Request as RequestData, Business } from '@/lib/mock-requests';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { getUserRequests, getBookmarkedRequests, purchaseJump, getUserBusiness } from '@/app/actions';
import { EditProfileDialog } from '@/components/edit-profile-dialog';
import { Badge } from '@/components/ui/badge';
import { AddBusinessDialog } from '@/components/add-business-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const statusBadgeMap: Record<RequestData['status'], React.ReactNode> = {
    pending: <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 text-xs py-1">در انتظار</Badge>,
    approved: <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 text-xs py-1">تایید شده</Badge>,
    rejected: <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 text-xs py-1">رد شده</Badge>,
};


// Sub-component for a single request item in the list
function ProfileRequestItem({ request, onJumpSuccess }: { request: RequestData, onJumpSuccess: (requestId: string) => void }) {
    const { userProfile } = useAuth();
    const { toast } = useToast();
    const [isJumping, setIsJumping] = useState(false);

    const handleJumpClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!userProfile) return;

        setIsJumping(true);
        try {
            await purchaseJump(request.id, userProfile.uid);
            toast({ title: "موفق", description: "آگهی شما با موفقیت پرش داده شد!" });
            onJumpSuccess(request.id);
        } catch (err: any) {
            const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || "مشکلی در اعمال پرش پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setIsJumping(false);
        }
    };

    const isClickable = request.status === 'approved';
    const Wrapper = isClickable ? Link : 'div';
    const wrapperProps = isClickable ? { href: `/requests/${request.id}` } : {};

    return (
        <Wrapper {...wrapperProps} className="block w-full">
            <div className={`p-3 rounded-lg border border-border/30 flex justify-between items-center ${isClickable ? 'hover:bg-muted/50 transition-colors cursor-pointer' : 'opacity-70'}`}>
                <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{request.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground">{request.categoryPath || 'دسته‌بندی نشده'}</p>
                        {request.jumps > 0 && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-400 gap-1 text-xs">
                                <Rocket className="h-3 w-3" />
                                <span>{request.jumps} پرش</span>
                            </Badge>
                        )}
                    </div>
                </div>
                 <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    {statusBadgeMap[request.status] || null} 
                    {request.status === 'approved' && (
                         <Button
                            size="sm"
                            variant="outline"
                            onClick={handleJumpClick}
                            disabled={isJumping}
                            className="h-8 text-xs"
                         >
                             {isJumping ? <Loader2 className="h-4 w-4 animate-spin"/> : <Rocket className="h-4 w-4" />}
                             <span className="hidden sm:inline-block mr-1">پرش</span>
                         </Button>
                    )}
                </div>
            </div>
        </Wrapper>
    );
}

// Sub-component for rendering a list of requests (either user's own or bookmarked)
function RequestList({ title, icon: Icon, requests, loading, emptyMessage, ctaText, ctaLink, onMutate }: {
    title: string;
    icon: React.ElementType;
    requests: RequestData[];
    loading: boolean;
    emptyMessage: string;
    ctaText: string;
    ctaLink: string;
    onMutate?: (requestId: string) => void;
}) {
    return (
        <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1">
            {loading ? (
                <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
            ) : requests.length > 0 ? (
                requests.map(req => <ProfileRequestItem key={req.id} request={req} onJumpSuccess={onMutate!} />)
            ) : (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                    <p>{emptyMessage}</p>
                    <Button asChild variant="link" className="mt-2">
                       <Link href={ctaLink}>{ctaText}</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}


// Main component for the entire profile page
function ProfilePageContent() {
    const { toast } = useToast();
    const router = useRouter();
    const { userProfile, loading: authLoading } = useAuth();

    const [myRequests, setMyRequests] = React.useState<RequestData[]>([]);
    const [bookmarkedRequests, setBookmarkedRequests] = React.useState<RequestData[]>([]);
    const [myBusiness, setMyBusiness] = React.useState<Business | null>(null);
    const [loadingRequests, setLoadingRequests] = React.useState(true);
    const [loadingBookmarks, setLoadingBookmarks] = React.useState(true);
    const [loadingBusiness, setLoadingBusiness] = React.useState(true);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isBusinessDialogOpen, setIsBusinessDialogOpen] = useState(false);
    
    useEffect(() => {
        if (!authLoading && !userProfile) {
            router.replace('/');
        }
    }, [userProfile, authLoading, router]);

    const fetchAllUserData = useCallback(() => {
        if (userProfile) {
            setLoadingRequests(true);
            getUserRequests(userProfile.uid)
                .then(setMyRequests)
                .catch((err) => toast({ title: "خطا", description: err.message, variant: "destructive" }))
                .finally(() => setLoadingRequests(false));

            setLoadingBookmarks(true);
            getBookmarkedRequests(userProfile.uid)
                .then(setBookmarkedRequests)
                .catch((err) => toast({ title: "خطا", description: err.message, variant: "destructive" }))
                .finally(() => setLoadingBookmarks(false));
            
            setLoadingBusiness(true);
            getUserBusiness(userProfile.uid)
                .then(setMyBusiness)
                .catch((err) => toast({ title: "خطا", description: err.message, variant: "destructive" }))
                .finally(() => setLoadingBusiness(false));
        }
    }, [userProfile, toast]);

    useEffect(() => {
        fetchAllUserData();
    }, [fetchAllUserData]);

    const handleJumpSuccess = (requestId: string) => {
        setMyRequests(prev => prev.map(req => 
            req.id === requestId 
                ? { ...req, jumps: (req.jumps || 0) + 1 }
                : req
        ));
    };

    if (authLoading || !userProfile) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-muted/20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    const BusinessStatusBadge = ({ status }: { status: Business['status']}) => {
        const statusConfig = {
            pending: { text: 'در انتظار تایید', className: 'bg-yellow-100 text-yellow-800' },
            approved: { text: 'تایید شده', className: 'bg-green-100 text-green-800' },
            rejected: { text: 'رد شده', className: 'bg-red-100 text-red-800' },
        };
        return <Badge className={statusConfig[status].className}>{statusConfig[status].text}</Badge>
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
                        <h3 className="text-lg font-semibold text-foreground flex items-center">
                           اطلاعات حساب
                        </h3>
                        <Separator className="my-2 bg-border/50" />
                         <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2 pt-2">
                            <li>ایمیل: {userProfile.email || 'ثبت نشده'}</li>
                            <li>نقش: {userProfile.role}</li>
                        </ul>
                    </CardContent>
                </Card>

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <Tabs defaultValue="my-requests" className="w-full">
                        <CardHeader>
                             <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="my-requests"><Package className="ms-2 h-4 w-4" />درخواست‌های من</TabsTrigger>
                                <TabsTrigger value="bookmarks"><Bookmark className="ms-2 h-4 w-4" />ذخیره شده‌ها</TabsTrigger>
                                <TabsTrigger value="my-business"><Briefcase className="ms-2 h-4 w-4" />کسب‌وکار من</TabsTrigger>
                            </TabsList>
                        </CardHeader>
                        <CardContent className="p-5 sm:p-6 pt-0">
                            <Separator className="mb-4 bg-border/50" />
                            <TabsContent value="my-requests">
                                <RequestList
                                    title="درخواست‌های من"
                                    icon={Package}
                                    requests={myRequests}
                                    loading={loadingRequests}
                                    emptyMessage="شما هنوز درخواستی ثبت نکرده‌اید."
                                    ctaText="ثبت اولین درخواست"
                                    ctaLink="/"
                                    onMutate={handleJumpSuccess}
                                />
                            </TabsContent>
                            <TabsContent value="bookmarks">
                                <RequestList
                                    title="آگهی‌های ذخیره شده"
                                    icon={Bookmark}
                                    requests={bookmarkedRequests}
                                    loading={loadingBookmarks}
                                    emptyMessage="شما هنوز هیچ آگهی را ذخیره نکرده‌اید."
                                    ctaText="مرور آگهی‌ها"
                                    ctaLink="/"
                                    onMutate={() => {}}
                                />
                            </TabsContent>
                            <TabsContent value="my-business">
                                {loadingBusiness ? (
                                    <div className="flex justify-center items-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                                ) : myBusiness ? (
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <h4 className="font-semibold">{myBusiness.businessName}</h4>
                                            <BusinessStatusBadge status={myBusiness.status} />
                                        </div>
                                        <p className="text-sm text-muted-foreground">{myBusiness.description}</p>
                                        <Separator />
                                        <div className="text-xs text-muted-foreground">
                                            <p>دسته‌بندی: {myBusiness.categoryPath}</p>
                                            <p>موقعیت: {myBusiness.city}, {myBusiness.province}</p>
                                        </div>
                                        <Button asChild className="w-full mt-4">
                                            <Link href={`/business-panel/${myBusiness.id}/edit`}>
                                                <Edit className="w-4 h-4 ml-2"/>
                                                ویرایش پنل کسب‌وکار
                                            </Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                                        <p>هنوز کسب‌وکاری ثبت نکرده‌اید.</p>
                                        <Button className="mt-4" onClick={() => setIsBusinessDialogOpen(true)}>ثبت کسب‌وکار جدید</Button>
                                    </div>
                                )}
                            </TabsContent>
                        </CardContent>
                    </Tabs>
                </Card>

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
            onSuccess={fetchAllUserData}
        />
        <AddBusinessDialog
            open={isBusinessDialogOpen}
            onOpenChange={setIsBusinessDialogOpen}
            onSuccess={fetchAllUserData}
        />
        </>
    );
}

// Wrapper component with Suspense
export default function ProfilePage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen w-full items-center justify-center bg-muted/20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        }>
            <ProfilePageContent />
        </Suspense>
    );
}
