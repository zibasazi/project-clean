'use client';

import { useState, useEffect, useCallback } from 'react';

export interface AnalyticsData {
  overview: {
    totalUsers: number;
    totalBusinesses: number;
    totalAds: number;
    totalViews: number;
    totalRevenue: number;
    growthRate: number;
  };
  users: {
    newUsers: number;
    activeUsers: number;
    returningUsers: number;
    userGrowth: number;
    userRetention: number;
  };
  businesses: {
    newBusinesses: number;
    activeBusinesses: number;
    verifiedBusinesses: number;
    businessGrowth: number;
    verificationRate: number;
  };
  ads: {
    newAds: number;
    activeAds: number;
    expiredAds: number;
    featuredAds: number;
    adGrowth: number;
    conversionRate: number;
  };
  revenue: {
    monthlyRevenue: number;
    dailyRevenue: number;
    commissionRevenue: number;
    subscriptionRevenue: number;
    featuredAdRevenue: number;
    revenueGrowth: number;
  };
  topCategories: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  topCities: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    message: string;
    user: string;
    timestamp: string;
    status: string;
    amount?: number;
  }>;
  performance: {
    pageLoadTime: number;
    apiResponseTime: number;
    uptime: number;
    errorRate: number;
    serverLoad: number;
  };
}

export interface AnalyticsFilters {
  type?: string;
  period?: string;
  startDate?: string;
  endDate?: string;
}

export function useAdminAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // دریافت آمار و تحلیل‌ها
  const fetchAnalytics = useCallback(async (filters: AnalyticsFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/analytics?${params}`);
      const data = await response.json();

      if (data.success) {
        setAnalytics(data.data);
      } else {
        setError('خطا در دریافت آمار');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // دریافت آمار کلی
  const fetchOverview = useCallback(async () => {
    return fetchAnalytics({ type: 'overview' });
  }, [fetchAnalytics]);

  // دریافت آمار کاربران
  const fetchUsersAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'users' });
  }, [fetchAnalytics]);

  // دریافت آمار کسب‌وکارها
  const fetchBusinessesAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'businesses' });
  }, [fetchAnalytics]);

  // دریافت آمار آگهی‌ها
  const fetchAdsAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'ads' });
  }, [fetchAnalytics]);

  // دریافت آمار درآمد
  const fetchRevenueAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'revenue' });
  }, [fetchAnalytics]);

  // دریافت آمار دسته‌بندی‌ها
  const fetchCategoriesAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'categories' });
  }, [fetchAnalytics]);

  // دریافت آمار شهرها
  const fetchCitiesAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'cities' });
  }, [fetchAnalytics]);

  // دریافت فعالیت‌های اخیر
  const fetchRecentActivity = useCallback(async () => {
    return fetchAnalytics({ type: 'activity' });
  }, [fetchAnalytics]);

  // دریافت آمار عملکرد
  const fetchPerformanceAnalytics = useCallback(async () => {
    return fetchAnalytics({ type: 'performance' });
  }, [fetchAnalytics]);

  // ایجاد گزارش سفارشی
  const createCustomReport = useCallback(async (reportData: {
    name: string;
    description: string;
    metrics: string[];
    filters: any;
    chartType: string;
    period: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData),
      });

      const data = await response.json();

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد گزارش سفارشی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating custom report:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // دریافت آمار کلی
  const getOverviewStats = useCallback(() => {
    return analytics?.overview || null;
  }, [analytics]);

  // دریافت آمار کاربران
  const getUsersStats = useCallback(() => {
    return analytics?.users || null;
  }, [analytics]);

  // دریافت آمار کسب‌وکارها
  const getBusinessesStats = useCallback(() => {
    return analytics?.businesses || null;
  }, [analytics]);

  // دریافت آمار آگهی‌ها
  const getAdsStats = useCallback(() => {
    return analytics?.ads || null;
  }, [analytics]);

  // دریافت آمار درآمد
  const getRevenueStats = useCallback(() => {
    return analytics?.revenue || null;
  }, [analytics]);

  // دریافت دسته‌بندی‌های برتر
  const getTopCategories = useCallback(() => {
    return analytics?.topCategories || [];
  }, [analytics]);

  // دریافت شهرهای برتر
  const getTopCities = useCallback(() => {
    return analytics?.topCities || [];
  }, [analytics]);

  // دریافت فعالیت‌های اخیر
  const getRecentActivity = useCallback(() => {
    return analytics?.recentActivity || [];
  }, [analytics]);

  // دریافت آمار عملکرد
  const getPerformanceStats = useCallback(() => {
    return analytics?.performance || null;
  }, [analytics]);

  // محاسبه رشد
  const calculateGrowth = useCallback((current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }, []);

  // فرمت کردن اعداد
  const formatNumber = useCallback((num: number, type: 'currency' | 'number' | 'percentage' = 'number') => {
    switch (type) {
      case 'currency':
        return new Intl.NumberFormat('fa-IR', {
          style: 'currency',
          currency: 'IRR',
          minimumFractionDigits: 0
        }).format(num);
      case 'percentage':
        return `${num.toFixed(1)}%`;
      default:
        return new Intl.NumberFormat('fa-IR').format(num);
    }
  }, []);

  // فرمت کردن تاریخ
  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  return {
    analytics,
    loading,
    error,
    fetchAnalytics,
    fetchOverview,
    fetchUsersAnalytics,
    fetchBusinessesAnalytics,
    fetchAdsAnalytics,
    fetchRevenueAnalytics,
    fetchCategoriesAnalytics,
    fetchCitiesAnalytics,
    fetchRecentActivity,
    fetchPerformanceAnalytics,
    createCustomReport,
    getOverviewStats,
    getUsersStats,
    getBusinessesStats,
    getAdsStats,
    getRevenueStats,
    getTopCategories,
    getTopCities,
    getRecentActivity,
    getPerformanceStats,
    calculateGrowth,
    formatNumber,
    formatDate
  };
}
