import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { SettingsService } from '@/lib/admin/settings';

async function handler(req: NextRequest) {
  try {
    if (req.method !== 'GET') {
      return NextResponse.json(
        { success: false, message: 'متد غیرمجاز' },
        { status: 405 }
      );
    }

    const { searchParams } = new URL(req.url);
    const format = (searchParams.get('format') as 'json' | 'yaml' | 'env') || 'json';

    const result = await SettingsService.exportSettings(format);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 500 }
      );
    }

    const contentType = {
      json: 'application/json',
      yaml: 'text/yaml',
      env: 'text/plain'
    }[format];

    return new NextResponse(result.data, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="settings.${format}"`
      }
    });

  } catch (error) {
    console.error('Settings export error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در صادر کردن تنظیمات' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.MANAGE_SETTINGS]);
