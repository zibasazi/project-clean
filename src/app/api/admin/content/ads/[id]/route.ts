import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { ContentManagementService } from '@/lib/admin/content-management';

async function handler(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { method } = req;

    if (method === 'GET') {
      const ad = await ContentManagementService.getAdById(id);
      
      if (!ad) {
        return NextResponse.json(
          { success: false, message: 'آگهی یافت نشد' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: ad
      });
    }

    if (method === 'PUT') {
      const body = await req.json();
      const { status, rejectionReason, notes } = body;

      if (status) {
        const result = await ContentManagementService.updateAdStatus(
          id,
          status,
          'current-admin-id', // In real app, get from auth context
          rejectionReason,
          notes
        );

        return NextResponse.json({
          success: result.success,
          message: result.message
        });
      }

      return NextResponse.json(
        { success: false, message: 'پارامترهای نامعتبر' },
        { status: 400 }
      );
    }

    if (method === 'DELETE') {
      const result = await ContentManagementService.updateAdStatus(
        id,
        'deleted',
        'current-admin-id'
      );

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
    console.error('Ad management error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در مدیریت آگهی' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_ADS]);
export const PUT = withAdminAuth(handler, [Permission.EDIT_ADS]);
export const DELETE = withAdminAuth(handler, [Permission.DELETE_ADS]);
