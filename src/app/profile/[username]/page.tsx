
import { getUserProfileByUsername, getUserRequests } from '@/app/actions';
import { notFound } from 'next/navigation';
import type { Metadata, ResolvingMetadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, User, Package, AtSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Badge } from '@/components/ui/badge';

type PageProps = {
  params: {
    username: string;
  };
};

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const userProfile = await getUserProfileByUsername(params.username);

  if (!userProfile) {
    return {
      title: 'پروفایل یافت نشد',
    };
  }

  const title = `پروفایل ${userProfile.displayName || params.username} | نیازفایندر`;
  const description = userProfile.bio || `مشاهده آگهی‌ها و اطلاعات کاربر ${userProfile.displayName} در سایت نیازفایندر.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      username: userProfile.username,
      images: userProfile.photoURL ? [userProfile.photoURL] : [],
    },
  };
}

const statusBadgeMap: Record<RequestData['status'], React.ReactNode> = {
    pending: <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 text-xs py-1">در انتظار</Badge>,
    approved: <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 text-xs py-1">تایید شده</Badge>,
    rejected: <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 text-xs py-1">رد شده</Badge>,
};

function ProfileRequestItem({ request }: { request: RequestData }) {
    return (
        <Link href={`/requests/${request.id}`} className="block w-full">
            <div className="p-3 rounded-lg border border-border/30 flex justify-between items-center hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{request.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{request.categoryPath || 'دسته‌بندی نشده'}</p>
                </div>
                 <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    {request.jumps && request.jumps > 0 && (
                         <div className="flex items-center text-xs text-amber-600 dark:text-amber-400 gap-1">
                            {/* <Rocket className="h-4 w-4" /> */}
                            <span>{request.jumps}</span>
                        </div>
                    )}
                    {statusBadgeMap[request.status] || null} 
                </div>
            </div>
        </Link>
    );
}

function RequestList({ requests }: { requests: RequestData[] }) {
    return (
        <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
            <CardHeader className="p-5 sm:p-6">
                <CardTitle className="flex items-center text-lg sm:text-xl font-semibold text-foreground">
                    <Package className="w-5 h-5 me-3 text-primary" />
                    آگهی‌های ثبت شده
                </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 pt-0">
                <Separator className="mb-4 bg-border/50" />
                {requests.length > 0 ? (
                    <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1">
                        {requests.map(req => <ProfileRequestItem key={req.id} request={req} />)}
                    </div>
                ) : (
                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                        <p>این کاربر هنوز آگهی فعالی ثبت نکرده است.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default async function PublicProfilePage({ params }: PageProps) {
    const userProfile = await getUserProfileByUsername(params.username);

    if (!userProfile) {
        notFound();
    }

    const userRequests = await getUserRequests(userProfile.uid);
    // Only show approved requests on public profile
    const approvedRequests = userRequests.filter(req => req.status === 'approved');

    return (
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

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b text-center relative">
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
                           اطلاعات عمومی
                        </h3>
                        <Separator className="my-2 bg-border/50" />
                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2 pt-2">
                            <li>عضو از: {new Date(userProfile.createdAt).toLocaleDateString('fa-IR')}</li>
                            {/* Add other public info here in the future, e.g. average rating */}
                        </ul>
                    </CardContent>
                </Card>
                
                <RequestList requests={approvedRequests} />

            </div>
        </div>
    );
}

// Revalidate data every 5 minutes
export const revalidate = 300;
