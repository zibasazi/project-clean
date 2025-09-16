'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  FileText, 
  Eye, 
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Activity,
  Target,
  Zap
} from 'lucide-react';

interface AnalyticsData {
  totalUsers: number;
  totalAds: number;
  totalViews: number;
  totalRevenue: number;
  monthlyGrowth: {
    users: number;
    ads: number;
    views: number;
    revenue: number;
  };
  topCategories: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  topLocations: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  dailyStats: Array<{
    date: string;
    users: number;
    ads: number;
    views: number;
    revenue: number;
  }>;
  userActivity: Array<{
    hour: number;
    activeUsers: number;
  }>;
  adPerformance: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('all');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockData: AnalyticsData = {
        totalUsers: 3421,
        totalAds: 1247,
        totalViews: 45678,
        totalRevenue: 12500000,
        monthlyGrowth: {
          users: 12.5,
          ads: 8.3,
          views: 15.2,
          revenue: 18.7
        },
        topCategories: [
          { name: 'املاک و مستغلات', count: 456, percentage: 36.6 },
          { name: 'موبایل و تکنولوژی', count: 234, percentage: 18.8 },
          { name: 'خودرو', count: 189, percentage: 15.2 },
          { name: 'خدمات', count: 156, percentage: 12.5 },
          { name: 'آموزش', count: 98, percentage: 7.9 },
          { name: 'سایر', count: 114, percentage: 9.1 }
        ],
        topLocations: [
          { name: 'تهران', count: 567, percentage: 45.5 },
          { name: 'اصفهان', count: 234, percentage: 18.8 },
          { name: 'مشهد', count: 189, percentage: 15.2 },
          { name: 'شیراز', count: 156, percentage: 12.5 },
          { name: 'سایر', count: 101, percentage: 8.1 }
        ],
        dailyStats: [
          { date: '2024-01-01', users: 45, ads: 12, views: 1234, revenue: 45000 },
          { date: '2024-01-02', users: 52, ads: 18, views: 1456, revenue: 52000 },
          { date: '2024-01-03', users: 38, ads: 15, views: 1123, revenue: 38000 },
          { date: '2024-01-04', users: 61, ads: 22, views: 1678, revenue: 61000 },
          { date: '2024-01-05', users: 47, ads: 16, views: 1345, revenue: 47000 },
          { date: '2024-01-06', users: 55, ads: 20, views: 1567, revenue: 55000 },
          { date: '2024-01-07', users: 43, ads: 14, views: 1289, revenue: 43000 }
        ],
        userActivity: [
          { hour: 0, activeUsers: 12 },
          { hour: 1, activeUsers: 8 },
          { hour: 2, activeUsers: 5 },
          { hour: 3, activeUsers: 3 },
          { hour: 4, activeUsers: 4 },
          { hour: 5, activeUsers: 7 },
          { hour: 6, activeUsers: 15 },
          { hour: 7, activeUsers: 28 },
          { hour: 8, activeUsers: 45 },
          { hour: 9, activeUsers: 67 },
          { hour: 10, activeUsers: 89 },
          { hour: 11, activeUsers: 95 },
          { hour: 12, activeUsers: 78 },
          { hour: 13, activeUsers: 82 },
          { hour: 14, activeUsers: 91 },
          { hour: 15, activeUsers: 88 },
          { hour: 16, activeUsers: 76 },
          { hour: 17, activeUsers: 69 },
          { hour: 18, activeUsers: 54 },
          { hour: 19, activeUsers: 42 },
          { hour: 20, activeUsers: 38 },
          { hour: 21, activeUsers: 35 },
          { hour: 22, activeUsers: 28 },
          { hour: 23, activeUsers: 18 }
        ],
        adPerformance: [
          { status: 'تایید شده', count: 1156, percentage: 92.7 },
          { status: 'در انتظار', count: 23, percentage: 1.8 },
          { status: 'رد شده', count: 68, percentage: 5.5 }
        ]
      };
      
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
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

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? TrendingUp : TrendingDown;
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">گزارش‌ها و آمار</h1>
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

  if (!analyticsData) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">خطا در بارگذاری داده‌ها</h3>
        <p className="text-gray-500">مشکلی در دریافت اطلاعات آماری پیش آمد</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">گزارش‌ها و آمار</h1>
          <p className="text-gray-600 mt-1">تحلیل جامع عملکرد سیستم</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 روز گذشته</SelectItem>
              <SelectItem value="30d">30 روز گذشته</SelectItem>
              <SelectItem value="90d">90 روز گذشته</SelectItem>
              <SelectItem value="1y">1 سال گذشته</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={fetchAnalyticsData} variant="outline">
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            خروجی
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل کاربران</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData.totalUsers)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {(() => {
                const Icon = getGrowthIcon(analyticsData.monthlyGrowth.users);
                return <Icon className={`w-3 h-3 ml-1 ${getGrowthColor(analyticsData.monthlyGrowth.users)}`} />;
              })()}
              <span className={getGrowthColor(analyticsData.monthlyGrowth.users)}>
                {analyticsData.monthlyGrowth.users > 0 ? '+' : ''}{analyticsData.monthlyGrowth.users}%
              </span>
              <span className="mr-1">از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل آگهی‌ها</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData.totalAds)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {(() => {
                const Icon = getGrowthIcon(analyticsData.monthlyGrowth.ads);
                return <Icon className={`w-3 h-3 ml-1 ${getGrowthColor(analyticsData.monthlyGrowth.ads)}`} />;
              })()}
              <span className={getGrowthColor(analyticsData.monthlyGrowth.ads)}>
                {analyticsData.monthlyGrowth.ads > 0 ? '+' : ''}{analyticsData.monthlyGrowth.ads}%
              </span>
              <span className="mr-1">از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل بازدیدها</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData.totalViews)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {(() => {
                const Icon = getGrowthIcon(analyticsData.monthlyGrowth.views);
                return <Icon className={`w-3 h-3 ml-1 ${getGrowthColor(analyticsData.monthlyGrowth.views)}`} />;
              })()}
              <span className={getGrowthColor(analyticsData.monthlyGrowth.views)}>
                {analyticsData.monthlyGrowth.views > 0 ? '+' : ''}{analyticsData.monthlyGrowth.views}%
              </span>
              <span className="mr-1">از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل درآمد</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {(() => {
                const Icon = getGrowthIcon(analyticsData.monthlyGrowth.revenue);
                return <Icon className={`w-3 h-3 ml-1 ${getGrowthColor(analyticsData.monthlyGrowth.revenue)}`} />;
              })()}
              <span className={getGrowthColor(analyticsData.monthlyGrowth.revenue)}>
                {analyticsData.monthlyGrowth.revenue > 0 ? '+' : ''}{analyticsData.monthlyGrowth.revenue}%
              </span>
              <span className="mr-1">از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 ml-2" />
              دسته‌بندی‌های محبوب
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.topCategories.map((category, index) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <span className="text-sm font-medium text-gray-900">{category.name}</span>
                    <span className="text-xs text-gray-500">({category.count})</span>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${category.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-left">{category.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Locations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="w-5 h-5 ml-2" />
              مناطق فعال
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.topLocations.map((location, index) => (
                <div key={location.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <span className="text-sm font-medium text-gray-900">{location.name}</span>
                    <span className="text-xs text-gray-500">({location.count})</span>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${location.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-left">{location.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ad Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 ml-2" />
            عملکرد آگهی‌ها
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {analyticsData.adPerformance.map((status) => (
              <div key={status.status} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {formatNumber(status.count)}
                </div>
                <div className="text-sm text-gray-600 mb-1">{status.status}</div>
                <div className="text-xs text-gray-500">{status.percentage}% از کل</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Activity Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 ml-2" />
            فعالیت کاربران در طول روز
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-12 gap-1">
            {analyticsData.userActivity.map((activity) => (
              <div key={activity.hour} className="text-center">
                <div className="text-xs text-gray-500 mb-1">{activity.hour}</div>
                <div 
                  className="w-full h-8 rounded"
                  style={{
                    backgroundColor: `rgba(59, 130, 246, ${Math.min(activity.activeUsers / 100, 1)})`
                  }}
                ></div>
                <div className="text-xs text-gray-600 mt-1">{activity.activeUsers}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
