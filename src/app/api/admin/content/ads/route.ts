import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { ContentManagementService } from '@/lib/admin/content-management';

async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Parse filter parameters
    const filter = {
      status: searchParams.get('status')?.split(','),
      category: searchParams.get('category')?.split(','),
      location: searchParams.get('location')?.split(','),
      priority: searchParams.get('priority')?.split(','),
      featured: searchParams.get('featured') === 'true' ? true : undefined,
      premium: searchParams.get('premium') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
      sortBy: searchParams.get('sortBy') as any,
      sortOrder: searchParams.get('sortOrder') as 'asc' | 'desc',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20')
    };

    const result = await ContentManagementService.getAds(filter);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get ads error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در دریافت آگهی‌ها' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.VIEW_ADS]);
