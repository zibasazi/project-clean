
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileText, Users, BarChart2, AlertCircle, Hourglass, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminDashboardStats } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Stats {
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
  pendingRequests: number;
  recentPendingRequests: RequestData[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getAdminDashboardStats();
        setStats(result);
      } catch (err: any) {
        if (err.code === 'unavailable') {
          setError("اتصال به سرور برقرار نشد. لطفاً اینترنت خود را بررسی کرده و صفحه را مجدداً بارگذاری کنید.");
        } else {
          setError("متاسفانه در بارگذاری آمار مشکلی پیش آمد. لطفاً دوباره تلاش کنید.");
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const StatCard = ({ title, value, description, icon, isLoading, href, isPrimary = false }: {
    title: string,
    value: number | undefined,
    description: string,
    icon: React.ReactNode,
    isLoading: boolean,
    href?: string,
    isPrimary?: boolean
  }) => {
    const cardContent = (
      <Card className={isPrimary ? 'bg-primary/10 border-primary' : ''}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          {isLoading || value === undefined ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{value}</div>}
          <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    );

    return href ? <Link href={href}>{cardContent}</Link> : cardContent;
  };

  const RecentRequestItem = ({ request }: { request: RequestData }) => (
    <div className="flex items-center justify-between">
        <div className="flex flex-col">
            <span className="font-medium text-sm">{request.title}</span>
            <span className="text-xs text-muted-foreground">{request.userName}</span>
        </div>
        <div className="flex items-center gap-2">
            <Badge variant="outline">{request.categoryPath.split(' / ').slice(-1)[0]}</Badge>
            <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                <Link href={`/admin/requests`}><CheckCircle className="text-green-500" /></Link>
            </Button>
        </div>
    </div>
  );

  return (
    <div className="space-y-8" dir="rtl">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">داشبورد مدیریت</h1>
        <p className="text-muted-foreground">خلاصه وضعیت کلی سامانه نیازفایندر.</p>
      </header>
      
      {error && (
         <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>خطا</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard 
          title="درخواست‌های در انتظار" 
          value={stats?.pendingRequests} 
          description="نیاز به تایید مدیر" 
          icon={<Hourglass className="h-4 w-4 text-muted-foreground" />} 
          isLoading={loading}
          href="/admin/requests"
          isPrimary={true}
        />
        <StatCard 
          title="کل درخواست‌ها" 
          value={stats?.totalRequests} 
          description="تعداد کل آگهی‌های ثبت شده" 
          icon={<FileText className="h-4 w-4 text-muted-foreground" />} 
          isLoading={loading}
        />
        <StatCard 
          title="کل کاربران" 
          value={stats?.totalUsers} 
          description="تعداد کل کاربران ثبت‌نام کرده" 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
          isLoading={loading}
        />
        <StatCard 
          title="درخواست‌های فعال (ماه اخیر)" 
          value={stats?.activeRequests} 
          description="ثبت شده در ۳۰ روز گذشته" 
          icon={<BarChart2 className="h-4 w-4 text-muted-foreground" />} 
          isLoading={loading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
         <Card>
            <CardHeader>
                <CardTitle>درخواست‌های نیازمند بررسی</CardTitle>
                <CardDescription>۵ درخواست اخیری که در انتظار تایید شما هستند.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                    {!loading && stats?.recentPendingRequests.map(req => <RecentRequestItem key={req.id} request={req} />)}
                    {!loading && stats?.recentPendingRequests.length === 0 && (
                        <div className="text-center py-6 text-muted-foreground">
                            <p>هیچ درخواست در حال انتظاری وجود ندارد.</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>نمودار رشد کاربران</CardTitle>
            </CardHeader>
            <CardContent>
                 <p className="text-muted-foreground">بخش نمودارها به زودی اضافه خواهد شد...</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
