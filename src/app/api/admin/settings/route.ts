import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { SettingsService } from '@/lib/admin/settings';

async function handler(req: NextRequest) {
  try {
    const { method } = req;
    const { searchParams } = new URL(req.url);

    if (method === 'GET') {
      const category = searchParams.get('category') || undefined;
      const settings = await SettingsService.getSettings(category);

      return NextResponse.json({
        success: true,
        data: settings
      });
    }

    if (method === 'PUT') {
      const body = await req.json();
      const { settings, updatedBy } = body;

      if (!settings || !Array.isArray(settings)) {
        return NextResponse.json(
          { success: false, message: 'فرمت تنظیمات نامعتبر' },
          { status: 400 }
        );
      }

      const result = await SettingsService.updateSettings(settings, updatedBy);

      return NextResponse.json({
        success: result.success,
        message: result.message,
        data: {
          updatedCount: result.updatedCount
        }
      });
    }

    return NextResponse.json(
      { success: false, message: 'متد غیرمجاز' },
      { status: 405 }
    );

  } catch (error) {
    console.error('Settings management error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در مدیریت تنظیمات' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.MANAGE_SETTINGS]);
export const PUT = withAdminAuth(handler, [Permission.MANAGE_SETTINGS]);
