import { NextRequest, NextResponse } from 'next/server';

// Mock analytics data
const analyticsData = {
  overview: {
    totalUsers: 1250,
    totalBusinesses: 89,
    totalAds: 2456,
    totalViews: 15678,
    totalRevenue: 2500000,
    growthRate: 12.5
  },
  users: {
    newUsers: 45,
    activeUsers: 890,
    returningUsers: 234,
    userGrowth: 8.2,
    userRetention: 78.5
  },
  businesses: {
    newBusinesses: 12,
    activeBusinesses: 67,
    verifiedBusinesses: 45,
    businessGrowth: 15.3,
    verificationRate: 67.2
  },
  ads: {
    newAds: 156,
    activeAds: 1890,
    expiredAds: 234,
    featuredAds: 89,
    adGrowth: 22.1,
    conversionRate: 3.2
  },
  revenue: {
    monthlyRevenue: 2500000,
    dailyRevenue: 85000,
    commissionRevenue: 125000,
    subscriptionRevenue: 1800000,
    featuredAdRevenue: 445000,
    revenueGrowth: 18.7
  },
  topCategories: [
    { name: 'املاک', count: 456, percentage: 18.6 },
    { name: 'خودرو', count: 389, percentage: 15.8 },
    { name: 'استخدام', count: 234, percentage: 9.5 },
    { name: 'لوازم خانگی', count: 198, percentage: 8.1 },
    { name: 'خدمات', count: 156, percentage: 6.4 }
  ],
  topCities: [
    { name: 'تهران', count: 1234, percentage: 50.2 },
    { name: 'اصفهان', count: 234, percentage: 9.5 },
    { name: 'شیراز', count: 189, percentage: 7.7 },
    { name: 'مشهد', count: 156, percentage: 6.4 },
    { name: 'کرج', count: 123, percentage: 5.0 }
  ],
  recentActivity: [
    {
      id: '1',
      type: 'user_registration',
      message: 'کاربر جدید ثبت‌نام کرد',
      user: 'احمد محمدی',
      timestamp: '2024-01-20T14:30:00Z',
      status: 'success'
    },
    {
      id: '2',
      type: 'business_verification',
      message: 'کسب‌وکار تایید شد',
      user: 'فروشگاه احمدی',
      timestamp: '2024-01-20T13:45:00Z',
      status: 'success'
    },
    {
      id: '3',
      type: 'ad_creation',
      message: 'آگهی جدید ایجاد شد',
      user: 'سارا احمدی',
      timestamp: '2024-01-20T12:20:00Z',
      status: 'success'
    },
    {
      id: '4',
      type: 'payment_received',
      message: 'پرداخت دریافت شد',
      user: 'علی رضایی',
      amount: 50000,
      timestamp: '2024-01-20T11:15:00Z',
      status: 'success'
    },
    {
      id: '5',
      type: 'ad_rejection',
      message: 'آگهی رد شد',
      user: 'محمد کریمی',
      timestamp: '2024-01-20T10:30:00Z',
      status: 'warning'
    }
  ],
  performance: {
    pageLoadTime: 1.2,
    apiResponseTime: 0.3,
    uptime: 99.9,
    errorRate: 0.1,
    serverLoad: 45.2
  }
};

// GET - دریافت آمار و تحلیل‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const period = searchParams.get('period') || '30d';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // فیلتر بر اساس نوع درخواست
    let responseData = analyticsData;

    if (type) {
      switch (type) {
        case 'overview':
          responseData = { overview: analyticsData.overview };
          break;
        case 'users':
          responseData = { users: analyticsData.users };
          break;
        case 'businesses':
          responseData = { businesses: analyticsData.businesses };
          break;
        case 'ads':
          responseData = { ads: analyticsData.ads };
          break;
        case 'revenue':
          responseData = { revenue: analyticsData.revenue };
          break;
        case 'categories':
          responseData = { topCategories: analyticsData.topCategories };
          break;
        case 'cities':
          responseData = { topCities: analyticsData.topCities };
          break;
        case 'activity':
          responseData = { recentActivity: analyticsData.recentActivity };
          break;
        case 'performance':
          responseData = { performance: analyticsData.performance };
          break;
        default:
          responseData = analyticsData;
      }
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      period,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت آمار' },
      { status: 500 }
    );
  }
}

// POST - ایجاد گزارش سفارشی
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      name, 
      description, 
      metrics, 
      filters, 
      chartType, 
      period 
    } = body;

    // ایجاد گزارش سفارشی
    const customReport = {
      id: Date.now().toString(),
      name,
      description,
      metrics,
      filters,
      chartType,
      period,
      createdAt: new Date().toISOString(),
      data: generateCustomReportData(metrics, filters, period)
    };

    return NextResponse.json({
      success: true,
      data: customReport,
      message: 'گزارش سفارشی با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating custom report:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد گزارش سفارشی' },
      { status: 500 }
    );
  }
}

// تابع کمکی برای تولید داده‌های گزارش سفارشی
function generateCustomReportData(metrics: string[], filters: any, period: string) {
  // این تابع بر اساس معیارهای درخواستی داده‌های مناسب را تولید می‌کند
  const data: any = {};
  
  metrics.forEach(metric => {
    switch (metric) {
      case 'users':
        data.users = analyticsData.users;
        break;
      case 'businesses':
        data.businesses = analyticsData.businesses;
        break;
      case 'ads':
        data.ads = analyticsData.ads;
        break;
      case 'revenue':
        data.revenue = analyticsData.revenue;
        break;
      case 'categories':
        data.categories = analyticsData.topCategories;
        break;
      case 'cities':
        data.cities = analyticsData.topCities;
        break;
    }
  });

  return data;
}
