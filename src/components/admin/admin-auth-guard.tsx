'use client';

import { useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Shield, AlertTriangle } from 'lucide-react';

interface AdminAuthGuardProps {
  children: ReactNode;
  requiredPermissions?: string[];
}

export function AdminAuthGuard({ children, requiredPermissions = [] }: AdminAuthGuardProps) {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuthorization = async () => {
      try {
        const adminToken = localStorage.getItem('admin_token');
        const adminData = localStorage.getItem('admin_user');

        if (!adminToken || !adminData) {
          setIsAuthorized(false);
          setIsLoading(false);
          return;
        }

        const admin = JSON.parse(adminData);
        setAdminUser(admin);

        // Check if admin has required permissions
        if (requiredPermissions.length > 0) {
          const hasPermission = requiredPermissions.every(permission => 
            admin.permissions?.includes(permission) || admin.permissions?.includes('all')
          );

          if (!hasPermission) {
            setIsAuthorized(false);
            setIsLoading(false);
            return;
          }
        }

        // Verify token with server
        const response = await fetch('/api/admin/verify', {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });

        if (response.ok) {
          setIsAuthorized(true);
        } else {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
          setIsAuthorized(false);
        }
      } catch (error) {
        console.error('Authorization check failed:', error);
        setIsAuthorized(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthorization();
  }, [requiredPermissions]);

  const handleRedirectToLogin = () => {
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بررسی دسترسی...</p>
        </div>
      </div>
    );
  }

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {requiredPermissions.length > 0 
                ? 'شما دسترسی لازم برای مشاهده این صفحه را ندارید.'
                : 'برای دسترسی به این صفحه باید وارد شوید.'
              }
            </AlertDescription>
          </Alert>

          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              دسترسی غیرمجاز
            </h2>
            
            <p className="text-gray-600 mb-6">
              {requiredPermissions.length > 0 
                ? 'شما مجوزهای لازم برای دسترسی به این بخش را ندارید.'
                : 'لطفاً برای ادامه وارد حساب کاربری خود شوید.'
              }
            </p>

            {requiredPermissions.length > 0 && (
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">مجوزهای مورد نیاز:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {requiredPermissions.map((permission, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-red-100 text-red-800 text-xs rounded-full"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Button 
                onClick={handleRedirectToLogin}
                className="w-full"
              >
                ورود به سیستم
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => router.back()}
                className="w-full"
              >
                بازگشت
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
