
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, BarChart2 } from 'lucide-react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { MOCK_USERS } from '@/lib/mock-users';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const [requestsSnapshot, requestsLoading] = useCollection(collection(db, 'requests'));
  const [usersSnapshot, usersLoading] = useCollection(collection(db, 'users')); // Assuming a 'users' collection

  const totalRequests = requestsSnapshot?.size ?? 0;
  // Using mock users length until a proper user collection is established in Firestore
  const totalUsers = MOCK_USERS.length; 
  const activeRequests = requestsSnapshot?.docs.filter(doc => {
    const timestamp = doc.data().timestamp?.toDate();
    if (!timestamp) return false;
    return timestamp > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }).length ?? 0;

  return (
    <div className="space-y-8" dir="rtl">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">داشبورد مدیریت</h1>
        <p className="text-muted-foreground">خلاصه وضعیت کلی سامانه نیازفایندر.</p>
      </header>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل درخواست‌ها</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {requestsLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{totalRequests}</div>}
            <p className="text-xs text-muted-foreground">تعداد کل آگهی‌های ثبت شده</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل کاربران</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {/* Using mock data for now */}
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">تعداد کل کاربران ثبت‌نام کرده</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">درخواست‌های فعال (ماه اخیر)</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {requestsLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{activeRequests}</div>}
            <p className="text-xs text-muted-foreground">تعداد آگهی‌های ثبت شده در ۳۰ روز گذشته</p>
          </CardContent>
        </Card>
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
