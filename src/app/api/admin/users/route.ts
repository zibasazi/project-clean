import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { UserManagementService } from '@/lib/admin/user-management';

async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Parse filter parameters
    const filter = {
      role: searchParams.get('role')?.split(','),
      isActive: searchParams.get('isActive') === 'true' ? true : searchParams.get('isActive') === 'false' ? false : undefined,
      isVerified: searchParams.get('isVerified') === 'true' ? true : searchParams.get('isVerified') === 'false' ? false : undefined,
      isBlocked: searchParams.get('isBlocked') === 'true' ? true : searchParams.get('isBlocked') === 'false' ? false : undefined,
      subscription: searchParams.get('subscription')?.split(','),
      location: searchParams.get('location')?.split(','),
      search: searchParams.get('search') || undefined,
      sortBy: searchParams.get('sortBy') as any,
      sortOrder: searchParams.get('sortOrder') as 'asc' | 'desc',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20')
    };

    const result = await UserManagementService.getUsers(filter);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در دریافت کاربران' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_USERS]);