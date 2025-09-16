import { NextRequest, NextResponse } from 'next/server';
import { AdminAnalyticsService } from '@/lib/admin/analytics';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';

async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'all';

    let data;

    switch (type) {
      case 'metrics':
        data = await AdminAnalyticsService.getDashboardMetrics();
        break;
      case 'timeseries':
        const days = parseInt(searchParams.get('days') || '30');
        data = await AdminAnalyticsService.getTimeSeriesData(days);
        break;
      case 'categories':
        data = await AdminAnalyticsService.getCategoryAnalytics();
        break;
      case 'locations':
        data = await AdminAnalyticsService.getLocationAnalytics();
        break;
      case 'user_activity':
        data = await AdminAnalyticsService.getUserActivityData();
        break;
      case 'top_content':
        const limit = parseInt(searchParams.get('limit') || '10');
        data = await AdminAnalyticsService.getTopContent(limit);
        break;
      case 'conversion_funnel':
        data = await AdminAnalyticsService.getConversionFunnel();
        break;
      case 'realtime':
        data = await AdminAnalyticsService.getRealTimeMetrics();
        break;
      default:
        data = await AdminAnalyticsService.getDashboardMetrics();
    }

    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Dashboard metrics error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در دریافت آمار داشبورد' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_ANALYTICS]);
