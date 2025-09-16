import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/lib/admin/auth';
import { LoginCredentials } from '@/lib/admin/auth';

export async function POST(request: NextRequest) {
  try {
    const credentials: LoginCredentials = await request.json();
    
    // Validate required fields
    if (!credentials.username || !credentials.password) {
      return NextResponse.json(
        { message: 'نام کاربری و رمز عبور الزامی است' },
        { status: 400 }
      );
    }
    
    // Authenticate user
    const result = await AdminAuthService.authenticate(credentials);
    
    if (!result.success) {
      return NextResponse.json(
        { message: result.message },
        { status: 401 }
      );
    }
    
    // Set secure HTTP-only cookies
    const response = NextResponse.json({
      message: result.message,
      user: {
        id: result.user!.id,
        username: result.user!.username,
        email: result.user!.email,
        role: result.user!.role,
        permissions: result.user!.permissions,
        profile: result.user!.profile,
        requiresTwoFactor: result.requiresTwoFactor
      }
    });
    
    // Set access token cookie
    response.cookies.set('admin_token', result.token!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 // 24 hours
    });
    
    // Set refresh token cookie
    if (result.refreshToken) {
      response.cookies.set('admin_refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 // 7 days
      });
    }
    
    return response;
    
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { message: 'خطا در سرور' },
      { status: 500 }
    );
  }
}
