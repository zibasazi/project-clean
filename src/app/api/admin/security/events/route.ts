import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { SecurityService } from '@/lib/admin/security';

async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Parse filter parameters
    const filter = {
      type: searchParams.get('type')?.split(','),
      severity: searchParams.get('severity')?.split(','),
      userId: searchParams.get('userId') || undefined,
      resolved: searchParams.get('resolved') === 'true' ? true : searchParams.get('resolved') === 'false' ? false : undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20')
    };

    const result = await SecurityService.getSecurityEvents(filter);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get security events error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در دریافت رویدادهای امنیتی' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_AUDIT_LOGS]);
