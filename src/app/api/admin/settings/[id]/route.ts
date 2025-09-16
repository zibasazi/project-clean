import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { SettingsService } from '@/lib/admin/settings';

async function handler(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { method } = req;

    if (method === 'GET') {
      const settings = await SettingsService.getSettings();
      const setting = settings.find(s => s.id === id);
      
      if (!setting) {
        return NextResponse.json(
          { success: false, message: 'تنظیمات یافت نشد' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: setting
      });
    }

    if (method === 'PUT') {
      const body = await req.json();
      const { value, updatedBy } = body;

      if (value === undefined) {
        return NextResponse.json(
          { success: false, message: 'مقدار تنظیمات الزامی است' },
          { status: 400 }
        );
      }

      // Validate setting first
      const validation = await SettingsService.validateSetting(id, value);
      if (!validation.isValid) {
        return NextResponse.json(
          { 
            success: false, 
            message: 'مقدار تنظیمات نامعتبر است',
            errors: validation.errors
          },
          { status: 400 }
        );
      }

      const result = await SettingsService.updateSetting(id, value, updatedBy);

      return NextResponse.json({
        success: result.success,
        message: result.message
      });
    }

    return NextResponse.json(
      { success: false, message: 'متد غیرمجاز' },
      { status: 405 }
    );

  } catch (error) {
    console.error('Setting management error:', error);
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
