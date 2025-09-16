import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AdminUser, AdminRole, Permission, ROLE_PERMISSIONS } from './permissions';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin_secret_key_2024';
const JWT_EXPIRES_IN = '24h';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION = 30 * 60 * 1000; // 30 minutes

export interface LoginCredentials {
  username: string;
  password: string;
  twoFactorCode?: string;
  rememberMe?: boolean;
}

export interface AuthResult {
  success: boolean;
  user?: AdminUser;
  token?: string;
  refreshToken?: string;
  message: string;
  requiresTwoFactor?: boolean;
}

export interface RefreshTokenPayload {
  userId: string;
  type: 'refresh';
}

export interface AccessTokenPayload {
  userId: string;
  username: string;
  role: AdminRole;
  permissions: Permission[];
  type: 'access';
}

// Mock admin users database
const adminUsers: AdminUser[] = [
  {
    id: 'admin-001',
    username: 'superadmin',
    email: 'superadmin@example.com',
    role: AdminRole.SUPER_ADMIN,
    permissions: ROLE_PERMISSIONS[AdminRole.SUPER_ADMIN],
    isActive: true,
    lastLogin: new Date(),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date(),
    profile: {
      firstName: 'Super',
      lastName: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      phone: '+989123456789',
      department: 'IT'
    },
    security: {
      twoFactorEnabled: true,
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0
    }
  },
  {
    id: 'admin-002',
    username: 'admin',
    email: 'admin@example.com',
    role: AdminRole.ADMIN,
    permissions: ROLE_PERMISSIONS[AdminRole.ADMIN],
    isActive: true,
    lastLogin: new Date(),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date(),
    profile: {
      firstName: 'Admin',
      lastName: 'User',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      phone: '+989123456790',
      department: 'Management'
    },
    security: {
      twoFactorEnabled: false,
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0
    }
  }
];

// Password hashes (in real app, store in database)
const passwordHashes: Record<string, string> = {
  'superadmin': '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
  'admin': '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password
};

export class AdminAuthService {
  static async authenticate(credentials: LoginCredentials): Promise<AuthResult> {
    try {
      const user = adminUsers.find(u => u.username === credentials.username);
      
      if (!user) {
        return {
          success: false,
          message: 'نام کاربری یا رمز عبور اشتباه است'
        };
      }
      
      if (!user.isActive) {
        return {
          success: false,
          message: 'حساب کاربری غیرفعال است'
        };
      }
      
      // Check if account is locked
      if (user.security.lockedUntil && user.security.lockedUntil > new Date()) {
        const remainingTime = Math.ceil((user.security.lockedUntil.getTime() - new Date().getTime()) / 60000);
        return {
          success: false,
          message: `حساب کاربری تا ${remainingTime} دقیقه دیگر قفل است`
        };
      }
      
      // Verify password
      const passwordHash = passwordHashes[user.username];
      const isPasswordValid = await bcrypt.compare(credentials.password, passwordHash);
      
      if (!isPasswordValid) {
        // Increment failed attempts
        user.security.failedLoginAttempts++;
        if (user.security.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
          user.security.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION);
        }
        
        return {
          success: false,
          message: 'نام کاربری یا رمز عبور اشتباه است'
        };
      }
      
      // Check if 2FA is required
      if (user.security.twoFactorEnabled && !credentials.twoFactorCode) {
        return {
          success: false,
          message: 'کد تایید دو مرحله‌ای الزامی است',
          requiresTwoFactor: true
        };
      }
      
      // Verify 2FA code (mock implementation)
      if (user.security.twoFactorEnabled && credentials.twoFactorCode) {
        if (credentials.twoFactorCode !== '123456') {
          return {
            success: false,
            message: 'کد تایید دو مرحله‌ای اشتباه است'
          };
        }
      }
      
      // Reset failed attempts on successful login
      user.security.failedLoginAttempts = 0;
      user.security.lockedUntil = undefined;
      user.lastLogin = new Date();
      
      // Generate tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);
      
      return {
        success: true,
        user,
        token: accessToken,
        refreshToken,
        message: 'ورود موفق'
      };
      
    } catch (error) {
      console.error('Authentication error:', error);
      return {
        success: false,
        message: 'خطا در احراز هویت'
      };
    }
  }
  
  static generateAccessToken(user: AdminUser): string {
    const payload: AccessTokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
      type: 'access'
    };
    
    return jwt.sign(payload, JWT_SECRET, { 
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'admin-panel'
    });
  }
  
  static generateRefreshToken(user: AdminUser): string {
    const payload: RefreshTokenPayload = {
      userId: user.id,
      type: 'refresh'
    };
    
    return jwt.sign(payload, JWT_SECRET, { 
      expiresIn: '7d',
      issuer: 'admin-panel'
    });
  }
  
  static verifyToken(token: string): AccessTokenPayload | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as AccessTokenPayload;
      return decoded.type === 'access' ? decoded : null;
    } catch (error) {
      return null;
    }
  }
  
  static verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as RefreshTokenPayload;
      return decoded.type === 'refresh' ? decoded : null;
    } catch (error) {
      return null;
    }
  }
  
  static async refreshAccessToken(refreshToken: string): Promise<AuthResult> {
    try {
      const payload = this.verifyRefreshToken(refreshToken);
      if (!payload) {
        return {
          success: false,
          message: 'توکن نامعتبر است'
        };
      }
      
      const user = adminUsers.find(u => u.id === payload.userId);
      if (!user || !user.isActive) {
        return {
          success: false,
          message: 'کاربر یافت نشد'
        };
      }
      
      const newAccessToken = this.generateAccessToken(user);
      
      return {
        success: true,
        user,
        token: newAccessToken,
        message: 'توکن بروزرسانی شد'
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی توکن'
      };
    }
  }
  
  static async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<AuthResult> {
    try {
      const user = adminUsers.find(u => u.id === userId);
      if (!user) {
        return {
          success: false,
          message: 'کاربر یافت نشد'
        };
      }
      
      // Verify old password
      const oldPasswordHash = passwordHashes[user.username];
      const isOldPasswordValid = await bcrypt.compare(oldPassword, oldPasswordHash);
      
      if (!isOldPasswordValid) {
        return {
          success: false,
          message: 'رمز عبور فعلی اشتباه است'
        };
      }
      
      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, 10);
      passwordHashes[user.username] = newPasswordHash;
      
      // Update user
      user.security.lastPasswordChange = new Date();
      user.updatedAt = new Date();
      
      return {
        success: true,
        message: 'رمز عبور با موفقیت تغییر کرد'
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'خطا در تغییر رمز عبور'
      };
    }
  }
  
  static async enableTwoFactor(userId: string): Promise<{ secret: string; qrCode: string }> {
    // Mock implementation - in real app, generate actual 2FA secret
    return {
      secret: 'JBSWY3DPEHPK3PXP',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    };
  }
  
  static async verifyTwoFactor(userId: string, code: string): Promise<AuthResult> {
    try {
      const user = adminUsers.find(u => u.id === userId);
      if (!user) {
        return {
          success: false,
          message: 'کاربر یافت نشد'
        };
      }
      
      // Mock 2FA verification - in real app, use actual TOTP verification
      if (code === '123456') {
        user.security.twoFactorEnabled = true;
        user.updatedAt = new Date();
        
        return {
          success: true,
          message: 'تایید دو مرحله‌ای فعال شد'
        };
      } else {
        return {
          success: false,
          message: 'کد تایید اشتباه است'
        };
      }
      
    } catch (error) {
      return {
        success: false,
        message: 'خطا در فعال‌سازی تایید دو مرحله‌ای'
      };
    }
  }
}

// Helper function for token verification
export function verifyAdminToken(token: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AccessTokenPayload;
    if (decoded.type !== 'access') {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
}
