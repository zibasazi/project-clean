
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, BarChart2, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminDashboardStats } from '@/app/actions';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

interface Stats {
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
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
      } catch (err) {
        setError("متاسفانه در بارگذاری آمار مشکلی پیش آمد. لطفاً دوباره تلاش کنید.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const renderStatCard = (title: string, value: number | undefined, description: string, icon: React.ReactNode, isLoading: boolean) => (
    <Card>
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
        {renderStatCard("کل درخواست‌ها", stats?.totalRequests, "تعداد کل آگهی‌های ثبت شده", <FileText className="h-4 w-4 text-muted-foreground" />, loading)}
        {renderStatCard("کل کاربران", stats?.totalUsers, "تعداد کل کاربران ثبت‌نام کرده", <Users className="h-4 w-4 text-muted-foreground" />, loading)}
        {renderStatCard("درخواست‌های فعال (ماه اخیر)", stats?.activeRequests, "تعداد آگهی‌های ثبت شده در ۳۰ روز گذشته", <BarChart2 className="h-4 w-4 text-muted-foreground" />, loading)}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
         <Card>
            <CardHeader>
                <CardTitle>فعالیت‌های اخیر</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">بخش فعالیت‌های اخیر به زودی اضافه خواهد شد...</p>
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
