import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock admin data - در پروژه واقعی از دیتابیس استفاده کنید
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
  secretKey: 'admin_secret_2024',
  role: 'super_admin',
  permissions: ['all']
};

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin_secret_key_2024';

export async function POST(request: NextRequest) {
  try {
    const { username, password, secretKey } = await request.json();

    // Validate required fields
    if (!username || !password || !secretKey) {
      return NextResponse.json(
        { message: 'تمام فیلدها الزامی است' },
        { status: 400 }
      );
    }

    // Check admin credentials
    if (username !== ADMIN_CREDENTIALS.username) {
      return NextResponse.json(
        { message: 'نام کاربری یا رمز عبور اشتباه است' },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, ADMIN_CREDENTIALS.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'نام کاربری یا رمز عبور اشتباه است' },
        { status: 401 }
      );
    }

    // Verify secret key
    if (secretKey !== ADMIN_CREDENTIALS.secretKey) {
      return NextResponse.json(
        { message: 'کلید امنیتی اشتباه است' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        adminId: 'admin_001',
        username: ADMIN_CREDENTIALS.username,
        role: ADMIN_CREDENTIALS.role,
        permissions: ADMIN_CREDENTIALS.permissions
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return success response
    return NextResponse.json({
      message: 'ورود موفق',
      token,
      admin: {
        id: 'admin_001',
        username: ADMIN_CREDENTIALS.username,
        role: ADMIN_CREDENTIALS.role,
        permissions: ADMIN_CREDENTIALS.permissions,
        loginTime: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { message: 'خطا در سرور' },
      { status: 500 }
    );
  }
}
