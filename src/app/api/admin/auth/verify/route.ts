import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/lib/admin/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { message: 'توکن یافت نشد' },
        { status: 401 }
      );
    }
    
    const payload = AdminAuthService.verifyToken(token);
    
    if (!payload) {
      return NextResponse.json(
        { message: 'توکن نامعتبر' },
        { status: 401 }
      );
    }
    
    return NextResponse.json({
      valid: true,
      user: {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        permissions: payload.permissions
      }
    });
    
  } catch (error) {
    console.error('Admin verify error:', error);
    return NextResponse.json(
      { message: 'خطا در تایید توکن' },
      { status: 500 }
    );
  }
}
