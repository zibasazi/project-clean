'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { useAdminNotification } from '@/contexts/AdminNotificationContext';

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

interface RecentActivity {
  id: string;
  type: 'ad_created' | 'ad_approved' | 'ad_rejected' | 'user_registered' | 'user_blocked';
  title: string;
  description: string;
  timestamp: string;
  user: string;
}

export default function AdminDashboard() {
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
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addNotification } = useAdminNotification();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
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

      setRecentActivities([
        {
          id: '1',
          type: 'ad_created',
          title: 'آگهی جدید',
          description: 'آگهی "نیاز به خرید لپ‌تاپ" ایجاد شد',
          timestamp: '5 دقیقه پیش',
          user: 'احمد محمدی'
        },
        {
          id: '2',
          type: 'ad_approved',
          title: 'آگهی تایید شد',
          description: 'آگهی "فروش آپارتمان در نیاوران" تایید شد',
          timestamp: '15 دقیقه پیش',
          user: 'ادمین'
        },
        {
          id: '3',
          type: 'user_registered',
          title: 'کاربر جدید',
          description: 'کاربر "فاطمه احمدی" ثبت نام کرد',
          timestamp: '30 دقیقه پیش',
          user: 'سیستم'
        },
        {
          id: '4',
          type: 'ad_rejected',
          title: 'آگهی رد شد',
          description: 'آگهی "خدمات تعمیرات" رد شد',
          timestamp: '1 ساعت پیش',
          user: 'ادمین'
        },
        {
          id: '5',
          type: 'user_blocked',
          title: 'کاربر مسدود شد',
          description: 'کاربر "علی رضایی" مسدود شد',
          timestamp: '2 ساعت پیش',
          user: 'ادمین'
        }
      ]);

    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در بارگذاری داده‌ها',
        message: 'مشکلی در دریافت اطلاعات داشبورد پیش آمد'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'ad_created':
        return FileText;
      case 'ad_approved':
        return CheckCircle;
      case 'ad_rejected':
        return XCircle;
      case 'user_registered':
        return Users;
      case 'user_blocked':
        return AlertTriangle;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'ad_created':
        return 'text-blue-600';
      case 'ad_approved':
        return 'text-green-600';
      case 'ad_rejected':
        return 'text-red-600';
      case 'user_registered':
        return 'text-purple-600';
      case 'user_blocked':
        return 'text-orange-600';
      default:
        return 'text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
          <Button variant="outline" disabled>
            <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
            در حال بارگذاری...
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
          <p className="text-gray-600 mt-1">نمای کلی از وضعیت سیستم</p>
        </div>
        <Button onClick={fetchDashboardData} variant="outline">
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

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 ml-2" />
            فعالیت‌های اخیر
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              
              return (
                <div key={activity.id} className="flex items-start space-x-3 space-x-reverse">
                  <div className={`p-2 rounded-full bg-gray-100 ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {activity.description}
                    </p>
                    <div className="flex items-center space-x-2 space-x-reverse mt-1">
                      <span className="text-xs text-gray-400">{activity.timestamp}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">{activity.user}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}