import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/lib/admin/auth';
import { PermissionManager } from '@/lib/admin/permissions';
import { Permission } from '@/lib/admin/permissions';

export interface AdminRequest extends NextRequest {
  admin?: {
    userId: string;
    username: string;
    role: string;
    permissions: Permission[];
  };
}

export function withAdminAuth(
  handler: (req: AdminRequest) => Promise<NextResponse>,
  requiredPermissions: Permission[] = []
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      const authHeader = req.headers.get('authorization');
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          { message: 'توکن احراز هویت یافت نشد' },
          { status: 401 }
        );
      }
      
      const token = authHeader.substring(7);
      const payload = AdminAuthService.verifyToken(token);
      
      if (!payload) {
        return NextResponse.json(
          { message: 'توکن نامعتبر یا منقضی شده' },
          { status: 401 }
        );
      }
      
      // Check permissions
      if (requiredPermissions.length > 0) {
        const mockUser = {
          id: payload.userId,
          username: payload.username,
          role: payload.role,
          permissions: payload.permissions,
          isActive: true,
          security: {
            twoFactorEnabled: false,
            lastPasswordChange: new Date(),
            failedLoginAttempts: 0
          }
        } as any;
        
        if (!PermissionManager.hasAllPermissions(mockUser, requiredPermissions)) {
          return NextResponse.json(
            { message: 'دسترسی غیرمجاز' },
            { status: 403 }
          );
        }
      }
      
      // Add admin info to request
      (req as AdminRequest).admin = {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        permissions: payload.permissions
      };
      
      return await handler(req as AdminRequest);
      
    } catch (error) {
      console.error('Admin auth middleware error:', error);
      return NextResponse.json(
        { message: 'خطا در احراز هویت' },
        { status: 500 }
      );
    }
  };
}

export function createAdminAuthMiddleware(requiredPermissions: Permission[] = []) {
  return (handler: (req: AdminRequest) => Promise<NextResponse>) => {
    return withAdminAuth(handler, requiredPermissions);
  };
}
