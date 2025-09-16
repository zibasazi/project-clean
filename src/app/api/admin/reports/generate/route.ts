import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { ReportingService } from '@/lib/admin/reporting';

async function handler(req: NextRequest) {
  try {
    if (req.method !== 'POST') {
      return NextResponse.json(
        { success: false, message: 'متد غیرمجاز' },
        { status: 405 }
      );
    }

    const body = await req.json();
    const { type, startDate, endDate, format = 'pdf' } = body;

    if (!type || !startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: 'پارامترهای الزامی ارسال نشده' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    let report;
    switch (type) {
      case 'analytics':
        report = await ReportingService.generateAnalyticsReport(start, end);
        break;
      case 'financial':
        report = await ReportingService.generateFinancialReport(start, end);
        break;
      case 'user_activity':
        report = await ReportingService.generateUserActivityReport(start, end);
        break;
      case 'content':
        report = await ReportingService.generateContentReport(start, end);
        break;
      case 'security':
        report = await ReportingService.generateSecurityReport(start, end);
        break;
      case 'system':
        report = await ReportingService.generateSystemReport(start, end);
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'نوع گزارش نامعتبر' },
          { status: 400 }
        );
    }

    // In real app, save report and return download URL
    const reportId = `report-${Date.now()}`;

    return NextResponse.json({
      success: true,
      message: 'گزارش با موفقیت تولید شد',
      data: {
        reportId,
        type,
        period: { start, end },
        format,
        downloadUrl: `/api/admin/reports/${reportId}/download`
      }
    });

  } catch (error) {
    console.error('Generate report error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در تولید گزارش' 
      },
      { status: 500 }
    );
  }
}

export const POST = withAdminAuth(handler, [Permission.EXPORT_DATA]);
