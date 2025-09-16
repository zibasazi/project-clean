import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin_secret_key_2024';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'توکن احراز هویت یافت نشد' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      return NextResponse.json({
        valid: true,
        admin: {
          id: decoded.adminId,
          username: decoded.username,
          role: decoded.role,
          permissions: decoded.permissions
        }
      });
    } catch (jwtError) {
      return NextResponse.json(
        { message: 'توکن نامعتبر یا منقضی شده' },
        { status: 401 }
      );
    }

  } catch (error) {
    console.error('Admin verification error:', error);
    return NextResponse.json(
      { message: 'خطا در تایید هویت' },
      { status: 500 }
    );
  }
}
