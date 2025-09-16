import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { UserManagementService } from '@/lib/admin/user-management';

async function handler(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { method } = req;

    if (method === 'GET') {
      const user = await UserManagementService.getUserById(id);
      
      if (!user) {
        return NextResponse.json(
          { success: false, message: 'کاربر یافت نشد' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: user
      });
    }

    if (method === 'PUT') {
      const body = await req.json();
      const { action, data } = body;

      if (action === 'updateStatus') {
        const { status, reason } = data;
        const result = await UserManagementService.updateUserStatus(
          id,
          status,
          reason
        );

        return NextResponse.json({
          success: result.success,
          message: result.message
        });
      }

      if (action === 'updateRole') {
        const { role, reason } = data;
        const result = await UserManagementService.updateUserRole(
          id,
          role,
          reason
        );

        return NextResponse.json({
          success: result.success,
          message: result.message
        });
      }

      return NextResponse.json(
        { success: false, message: 'عملیات نامعتبر' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'متد غیرمجاز' },
      { status: 405 }
    );

  } catch (error) {
    console.error('User management error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در مدیریت کاربر' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_USERS]);
export const PUT = withAdminAuth(handler, [Permission.EDIT_USERS]);
