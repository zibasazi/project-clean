export interface DashboardMetrics {
  // User Metrics
  totalUsers: number;
  activeUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  userGrowthRate: number;
  
  // Content Metrics
  totalAds: number;
  pendingAds: number;
  approvedAds: number;
  rejectedAds: number;
  deletedAds: number;
  adsGrowthRate: number;
  
  // Engagement Metrics
  totalViews: number;
  totalClicks: number;
  totalShares: number;
  averageSessionDuration: number;
  bounceRate: number;
  
  // Revenue Metrics
  totalRevenue: number;
  monthlyRevenue: number;
  dailyRevenue: number;
  revenueGrowthRate: number;
  averageOrderValue: number;
  
  // System Metrics
  totalCategories: number;
  totalLocations: number;
  systemUptime: number;
  averageResponseTime: number;
  errorRate: number;
  
  // Performance Metrics
  pageLoadTime: number;
  apiResponseTime: number;
  databaseQueryTime: number;
  cacheHitRate: number;
}

export interface TimeSeriesData {
  date: string;
  users: number;
  ads: number;
  views: number;
  revenue: number;
  clicks: number;
}

export interface CategoryAnalytics {
  category: string;
  count: number;
  percentage: number;
  growth: number;
  revenue: number;
}

export interface LocationAnalytics {
  location: string;
  count: number;
  percentage: number;
  growth: number;
  revenue: number;
}

export interface UserActivityData {
  hour: number;
  activeUsers: number;
  newUsers: number;
  sessions: number;
}

export interface TopContent {
  id: string;
  title: string;
  views: number;
  clicks: number;
  shares: number;
  revenue: number;
  category: string;
  createdAt: string;
}

export interface ConversionFunnel {
  step: string;
  count: number;
  percentage: number;
  dropoffRate: number;
}

export class AdminAnalyticsService {
  static async getDashboardMetrics(): Promise<DashboardMetrics> {
    // Mock data - in real app, fetch from database
    return {
      // User Metrics
      totalUsers: 15420,
      activeUsers: 12890,
      newUsersToday: 45,
      newUsersThisWeek: 312,
      newUsersThisMonth: 1247,
      userGrowthRate: 12.5,
      
      // Content Metrics
      totalAds: 2847,
      pendingAds: 23,
      approvedAds: 2656,
      rejectedAds: 168,
      deletedAds: 12,
      adsGrowthRate: 8.3,
      
      // Engagement Metrics
      totalViews: 125678,
      totalClicks: 15678,
      totalShares: 2345,
      averageSessionDuration: 4.5,
      bounceRate: 35.2,
      
      // Revenue Metrics
      totalRevenue: 12500000,
      monthlyRevenue: 850000,
      dailyRevenue: 28500,
      revenueGrowthRate: 18.7,
      averageOrderValue: 125000,
      
      // System Metrics
      totalCategories: 15,
      totalLocations: 8,
      systemUptime: 99.9,
      averageResponseTime: 250,
      errorRate: 0.1,
      
      // Performance Metrics
      pageLoadTime: 1.2,
      apiResponseTime: 180,
      databaseQueryTime: 45,
      cacheHitRate: 87.5
    };
  }
  
  static async getTimeSeriesData(days: number = 30): Promise<TimeSeriesData[]> {
    const data: TimeSeriesData[] = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toISOString().split('T')[0],
        users: Math.floor(Math.random() * 50) + 20,
        ads: Math.floor(Math.random() * 30) + 10,
        views: Math.floor(Math.random() * 2000) + 500,
        revenue: Math.floor(Math.random() * 100000) + 20000,
        clicks: Math.floor(Math.random() * 200) + 50
      });
    }
    
    return data;
  }
  
  static async getCategoryAnalytics(): Promise<CategoryAnalytics[]> {
    return [
      {
        category: 'املاک و مستغلات',
        count: 856,
        percentage: 36.6,
        growth: 12.5,
        revenue: 4500000
      },
      {
        category: 'موبایل و تکنولوژی',
        count: 434,
        percentage: 18.8,
        growth: 8.3,
        revenue: 2100000
      },
      {
        category: 'خودرو',
        count: 389,
        percentage: 15.2,
        growth: 15.7,
        revenue: 3200000
      },
      {
        category: 'خدمات',
        count: 256,
        percentage: 12.5,
        growth: 6.2,
        revenue: 1800000
      },
      {
        category: 'آموزش',
        count: 198,
        percentage: 7.9,
        growth: 22.1,
        revenue: 900000
      },
      {
        category: 'سایر',
        count: 214,
        percentage: 9.1,
        growth: 4.8,
        revenue: 1200000
      }
    ];
  }
  
  static async getLocationAnalytics(): Promise<LocationAnalytics[]> {
    return [
      {
        location: 'تهران',
        count: 967,
        percentage: 45.5,
        growth: 10.2,
        revenue: 5200000
      },
      {
        location: 'اصفهان',
        count: 434,
        percentage: 18.8,
        growth: 8.7,
        revenue: 2100000
      },
      {
        location: 'مشهد',
        count: 389,
        percentage: 15.2,
        growth: 12.3,
        revenue: 1900000
      },
      {
        location: 'شیراز',
        count: 256,
        percentage: 12.5,
        growth: 6.8,
        revenue: 1200000
      },
      {
        location: 'سایر',
        count: 201,
        percentage: 8.1,
        growth: 4.2,
        revenue: 800000
      }
    ];
  }
  
  static async getUserActivityData(): Promise<UserActivityData[]> {
    const data: UserActivityData[] = [];
    
    for (let hour = 0; hour < 24; hour++) {
      data.push({
        hour,
        activeUsers: Math.floor(Math.random() * 100) + 20,
        newUsers: Math.floor(Math.random() * 20) + 2,
        sessions: Math.floor(Math.random() * 150) + 30
      });
    }
    
    return data;
  }
  
  static async getTopContent(limit: number = 10): Promise<TopContent[]> {
    return [
      {
        id: '1',
        title: 'آپارتمان 120 متری در نیاوران',
        views: 1234,
        clicks: 156,
        shares: 23,
        revenue: 8500000,
        category: 'املاک و مستغلات',
        createdAt: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        title: 'لپ‌تاپ اپل مک‌بوک پرو',
        views: 987,
        clicks: 134,
        shares: 18,
        revenue: 4500000,
        category: 'موبایل و تکنولوژی',
        createdAt: '2024-01-14T15:20:00Z'
      },
      {
        id: '3',
        title: 'خودرو پژو 206 مدل 1400',
        views: 856,
        clicks: 98,
        shares: 15,
        revenue: 3200000,
        category: 'خودرو',
        createdAt: '2024-01-13T09:15:00Z'
      }
    ];
  }
  
  static async getConversionFunnel(): Promise<ConversionFunnel[]> {
    return [
      {
        step: 'بازدید صفحه',
        count: 10000,
        percentage: 100,
        dropoffRate: 0
      },
      {
        step: 'مشاهده آگهی',
        count: 7500,
        percentage: 75,
        dropoffRate: 25
      },
      {
        step: 'کلیک روی آگهی',
        count: 2500,
        percentage: 25,
        dropoffRate: 66.7
      },
      {
        step: 'تماس با فروشنده',
        count: 800,
        percentage: 8,
        dropoffRate: 68
      },
      {
        step: 'خرید/فروش',
        count: 200,
        percentage: 2,
        dropoffRate: 75
      }
    ];
  }
  
  static async getRealTimeMetrics(): Promise<Partial<DashboardMetrics>> {
    // Simulate real-time data
    return {
      activeUsers: Math.floor(Math.random() * 100) + 50,
      totalViews: Math.floor(Math.random() * 1000) + 500,
      dailyRevenue: Math.floor(Math.random() * 50000) + 20000,
      averageResponseTime: Math.floor(Math.random() * 100) + 150
    };
  }
}
