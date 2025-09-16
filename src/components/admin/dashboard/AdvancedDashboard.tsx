'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  FileText, 
  Eye, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Download,
  Settings,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';
import { AdminAnalyticsService, DashboardMetrics, TimeSeriesData, CategoryAnalytics } from '@/lib/admin/analytics';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface MetricCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ComponentType<any>;
  color: string;
  format?: 'number' | 'currency' | 'percentage';
}

function MetricCard({ title, value, change, icon: Icon, color, format = 'number' }: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (format === 'currency') {
      return new Intl.NumberFormat('fa-IR', {
        style: 'currency',
        currency: 'IRR',
        minimumFractionDigits: 0
      }).format(Number(val));
    }
    if (format === 'percentage') {
      return `${val}%`;
    }
    return new Intl.NumberFormat('fa-IR').format(Number(val));
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{formatValue(value)}</p>
            <div className="flex items-center mt-2">
              {change >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-500 ml-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 ml-1" />
              )}
              <span className={`text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change >= 0 ? '+' : ''}{change}%
              </span>
              <span className="text-sm text-gray-500 mr-1">از ماه گذشته</span>
            </div>
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  icon?: React.ComponentType<any>;
}

function ChartCard({ title, children, icon: Icon }: ChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          {Icon && <Icon className="w-5 h-5 ml-2" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

export default function AdvancedDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryAnalytics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const { user } = useAdminAuth();

  useEffect(() => {
    loadDashboardData();
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadRealTimeData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [metricsData, timeData, categoryData] = await Promise.all([
        AdminAnalyticsService.getDashboardMetrics(),
        AdminAnalyticsService.getTimeSeriesData(30),
        AdminAnalyticsService.getCategoryAnalytics()
      ]);
      
      setMetrics(metricsData);
      setTimeSeriesData(timeData);
      setCategoryData(categoryData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRealTimeData = async () => {
    try {
      const realTimeMetrics = await AdminAnalyticsService.getRealTimeMetrics();
      if (metrics) {
        setMetrics({ ...metrics, ...realTimeMetrics });
      }
    } catch (error) {
      console.error('Error loading real-time data:', error);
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

  if (!metrics) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">خطا در بارگذاری داده‌ها</h3>
        <p className="text-gray-500">مشکلی در دریافت اطلاعات داشبورد پیش آمد</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
          <p className="text-gray-600 mt-1">
            خوش آمدید، {user?.profile.firstName} {user?.profile.lastName}
          </p>
          <p className="text-sm text-gray-500">
            آخرین بروزرسانی: {lastUpdated.toLocaleTimeString('fa-IR')}
          </p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button onClick={loadDashboardData} variant="outline">
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            خروجی
          </Button>
          <Button variant="outline">
            <Settings className="w-4 h-4 ml-2" />
            تنظیمات
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="کل کاربران"
          value={metrics.totalUsers}
          change={metrics.userGrowthRate}
          icon={Users}
          color="bg-blue-500"
          format="number"
        />
        <MetricCard
          title="کل آگهی‌ها"
          value={metrics.totalAds}
          change={metrics.adsGrowthRate}
          icon={FileText}
          color="bg-green-500"
          format="number"
        />
        <MetricCard
          title="کل بازدیدها"
          value={metrics.totalViews}
          change={15.2}
          icon={Eye}
          color="bg-purple-500"
          format="number"
        />
        <MetricCard
          title="کل درآمد"
          value={metrics.totalRevenue}
          change={metrics.revenueGrowthRate}
          icon={DollarSign}
          color="bg-yellow-500"
          format="currency"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="کاربران فعال"
          value={metrics.activeUsers}
          change={8.5}
          icon={Activity}
          color="bg-green-500"
          format="number"
        />
        <MetricCard
          title="آگهی‌های در انتظار"
          value={metrics.pendingAds}
          change={-12.3}
          icon={Clock}
          color="bg-orange-500"
          format="number"
        />
        <MetricCard
          title="نرخ خطا"
          value={metrics.errorRate}
          change={-5.2}
          icon={AlertTriangle}
          color="bg-red-500"
          format="percentage"
        />
        <MetricCard
          title="زمان پاسخ"
          value={metrics.averageResponseTime}
          change={-8.7}
          icon={CheckCircle}
          color="bg-blue-500"
          format="number"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Series Chart */}
        <ChartCard title="روند فعالیت (30 روز گذشته)" icon={LineChart}>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">نمودار خطی</p>
              <p className="text-sm text-gray-400">
                {timeSeriesData.length} نقطه داده
              </p>
            </div>
          </div>
        </ChartCard>

        {/* Category Distribution */}
        <ChartCard title="توزیع دسته‌بندی‌ها" icon={PieChart}>
          <div className="space-y-4">
            {categoryData.map((category, index) => (
              <div key={category.category} className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ 
                      backgroundColor: `hsl(${index * 60}, 70%, 50%)` 
                    }}
                  ></div>
                  <span className="text-sm font-medium text-gray-900">
                    {category.category}
                  </span>
                  <Badge variant="outline">{category.count}</Badge>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full"
                      style={{ 
                        width: `${category.percentage}%`,
                        backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-left">
                    {category.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 ml-2" />
            وضعیت سیستم
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {metrics.systemUptime}%
              </div>
              <div className="text-sm text-gray-600">آپتایم سیستم</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {metrics.cacheHitRate}%
              </div>
              <div className="text-sm text-gray-600">نرخ کش</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {metrics.averageResponseTime}ms
              </div>
              <div className="text-sm text-gray-600">زمان پاسخ متوسط</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
