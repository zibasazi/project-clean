import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { AdminAnalyticsService } from '@/lib/admin/analytics';

async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get('format') || 'csv';
    const type = searchParams.get('type') || 'metrics';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let data;
    let filename;

    switch (type) {
      case 'metrics':
        data = await AdminAnalyticsService.getDashboardMetrics();
        filename = `dashboard-metrics-${new Date().toISOString().split('T')[0]}`;
        break;
      case 'timeseries':
        const days = parseInt(searchParams.get('days') || '30');
        data = await AdminAnalyticsService.getTimeSeriesData(days);
        filename = `timeseries-data-${days}-days`;
        break;
      case 'categories':
        data = await AdminAnalyticsService.getCategoryAnalytics();
        filename = `category-analytics-${new Date().toISOString().split('T')[0]}`;
        break;
      case 'locations':
        data = await AdminAnalyticsService.getLocationAnalytics();
        filename = `location-analytics-${new Date().toISOString().split('T')[0]}`;
        break;
      case 'top_content':
        const limit = parseInt(searchParams.get('limit') || '100');
        data = await AdminAnalyticsService.getTopContent(limit);
        filename = `top-content-${limit}-items`;
        break;
      default:
        data = await AdminAnalyticsService.getDashboardMetrics();
        filename = `dashboard-export-${new Date().toISOString().split('T')[0]}`;
    }

    if (format === 'csv') {
      const csv = convertToCSV(data);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}.csv"`,
        },
      });
    } else if (format === 'json') {
      return new NextResponse(JSON.stringify(data, null, 2), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}.json"`,
        },
      });
    } else if (format === 'xlsx') {
      // In a real app, you would use a library like 'xlsx' to create Excel files
      const csv = convertToCSV(data);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}.xlsx"`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data,
      filename: `${filename}.${format}`
    });

  } catch (error) {
    console.error('Dashboard export error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در خروجی گرفتن از داده‌ها' 
      },
      { status: 500 }
    );
  }
}

function convertToCSV(data: any): string {
  if (Array.isArray(data)) {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    );
    
    return [csvHeaders, ...csvRows].join('\n');
  } else {
    // For single objects, convert to key-value pairs
    const rows = Object.entries(data).map(([key, value]) => `${key},${value}`);
    return ['Key,Value', ...rows].join('\n');
  }
}

export const GET = withAdminAuth(handler, [Permission.EXPORT_DATA]);
