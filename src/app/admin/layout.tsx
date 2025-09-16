'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard';
import { AdminNotificationProvider } from '@/contexts/AdminNotificationContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check admin authentication
    const checkAdminAuth = async () => {
      try {
        const adminToken = localStorage.getItem('admin_token');
        if (!adminToken) {
          router.push('/admin/login');
          return;
        }
        
        // Verify admin token
        const response = await fetch('/api/admin/verify', {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        
        if (!response.ok) {
          localStorage.removeItem('admin_token');
          router.push('/admin/login');
          return;
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Admin auth check failed:', error);
        localStorage.removeItem('admin_token');
        router.push('/admin/login');
      }
    };

    checkAdminAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگذاری داشبورد...</p>
        </div>
      </div>
    );
  }

  return (
    <AdminNotificationProvider>
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className="lg:pl-64">
          <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
          
          <main className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <AdminBreadcrumb />
              <AdminAuthGuard>
                {children}
              </AdminAuthGuard>
            </div>
          </main>
        </div>
      </div>
    </AdminNotificationProvider>
  );
}