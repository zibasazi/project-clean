import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { ContentManagementService, BulkAction } from '@/lib/admin/content-management';

async function handler(req: NextRequest) {
  try {
    if (req.method !== 'POST') {
      return NextResponse.json(
        { success: false, message: 'متد غیرمجاز' },
        { status: 405 }
      );
    }

    const body = await req.json();
    const { action, ids, data } = body;

    if (!action || !ids || !Array.isArray(ids)) {
      return NextResponse.json(
        { success: false, message: 'پارامترهای نامعتبر' },
        { status: 400 }
      );
    }

    // Check permissions based on action
    let requiredPermission: Permission;
    switch (action) {
      case 'approve':
        requiredPermission = Permission.APPROVE_ADS;
        break;
      case 'reject':
        requiredPermission = Permission.REJECT_ADS;
        break;
      case 'delete':
        requiredPermission = Permission.DELETE_ADS;
        break;
      case 'feature':
      case 'unfeature':
        requiredPermission = Permission.EDIT_ADS;
        break;
      case 'priority':
      case 'category':
        requiredPermission = Permission.EDIT_ADS;
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'عملیات نامعتبر' },
          { status: 400 }
        );
    }

    const bulkAction: BulkAction = {
      action,
      ids,
      data
    };

    const result = await ContentManagementService.bulkUpdateAds(bulkAction);

    return NextResponse.json({
      success: result.success,
      message: result.message,
      updatedCount: result.updatedCount
    });

  } catch (error) {
    console.error('Bulk action error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در انجام عملیات گروهی' 
      },
      { status: 500 }
    );
  }
}

export const POST = withAdminAuth(handler, [Permission.EDIT_ADS]);
