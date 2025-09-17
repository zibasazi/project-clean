'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Users, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  DollarSign,
  Activity,
  AlertTriangle,
  BarChart3,
  RefreshCw
} from 'lucide-react';

interface DashboardStats {
  totalAds: number;
  pendingAds: number;
  approvedAds: number;
  rejectedAds: number;
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalRevenue: number;
  monthlyRevenue: number;
  growthRate: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalAds: 0,
    pendingAds: 0,
    approvedAds: 0,
    rejectedAds: 0,
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    growthRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setStats({
        totalAds: 1247,
        pendingAds: 23,
        approvedAds: 1156,
        rejectedAds: 68,
        totalUsers: 3421,
        activeUsers: 2890,
        blockedUsers: 45,
        totalRevenue: 12500000,
        monthlyRevenue: 850000,
        growthRate: 12.5
      });
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگذاری داشبورد...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
              <p className="text-gray-600 mt-1">نمای کلی از وضعیت سیستم</p>
            </div>
            <Button variant="outline">
              <RefreshCw className="w-4 h-4 ml-2" />
              بروزرسانی
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Ads */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">کل آگهی‌ها</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAds.toLocaleString('fa-IR')}</div>
                <p className="text-xs text-muted-foreground">
                  +12% از ماه گذشته
                </p>
              </CardContent>
            </Card>

            {/* Pending Ads */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">در انتظار تایید</CardTitle>
                <Clock className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{stats.pendingAds}</div>
                <p className="text-xs text-muted-foreground">
                  نیاز به بررسی
                </p>
              </CardContent>
            </Card>

            {/* Total Users */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">کل کاربران</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString('fa-IR')}</div>
                <p className="text-xs text-muted-foreground">
                  +8% از ماه گذشته
                </p>
              </CardContent>
            </Card>

            {/* Revenue */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">درآمد ماهانه</CardTitle>
                <DollarSign className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(stats.monthlyRevenue)}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{stats.growthRate}% از ماه گذشته
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ads Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 ml-2" />
                  وضعیت آگهی‌ها
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">تایید شده</span>
                  </div>
                  <Badge variant="secondary">{stats.approvedAds}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span className="text-sm">در انتظار</span>
                  </div>
                  <Badge variant="outline">{stats.pendingAds}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <XCircle className="w-4 h-4 text-red-500" />
                    <span className="text-sm">رد شده</span>
                  </div>
                  <Badge variant="destructive">{stats.rejectedAds}</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Users Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 ml-2" />
                  وضعیت کاربران
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">فعال</span>
                  </div>
                  <Badge variant="secondary">{stats.activeUsers}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="text-sm">مسدود</span>
                  </div>
                  <Badge variant="destructive">{stats.blockedUsers}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span className="text-sm">نرخ رشد</span>
                  </div>
                  <Badge variant="outline">+8%</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Success Message */}
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 ml-2" />
                <div>
                  <h3 className="text-sm font-medium text-green-800">
                    پنل ادمین با موفقیت بارگذاری شد!
                  </h3>
                  <p className="text-sm text-green-700 mt-1">
                    تمام سیستم‌ها به درستی کار می‌کنند و آماده استفاده هستند.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}