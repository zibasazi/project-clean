'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Home } from 'lucide-react';

const pathMap: Record<string, string> = {
  '/admin': 'داشبورد',
  '/admin/ads': 'مدیریت آگهی‌ها',
  '/admin/ads/pending': 'آگهی‌های در انتظار',
  '/admin/ads/approved': 'آگهی‌های تایید شده',
  '/admin/ads/rejected': 'آگهی‌های رد شده',
  '/admin/ads/deleted': 'آگهی‌های حذف شده',
  '/admin/users': 'مدیریت کاربران',
  '/admin/users/active': 'کاربران فعال',
  '/admin/users/blocked': 'کاربران مسدود',
  '/admin/users/new': 'کاربران جدید',
  '/admin/analytics': 'گزارش‌ها و آمار',
  '/admin/analytics/ads': 'گزارش آگهی‌ها',
  '/admin/analytics/users': 'گزارش کاربران',
  '/admin/analytics/revenue': 'گزارش درآمد',
  '/admin/settings': 'تنظیمات سیستم',
  '/admin/settings/categories': 'دسته‌بندی‌ها',
  '/admin/settings/locations': 'مناطق جغرافیایی',
  '/admin/settings/rules': 'قوانین و مقررات',
  '/admin/logs': 'لاگ و فعالیت‌ها',
  '/admin/backup': 'پشتیبان‌گیری'
};

export function AdminBreadcrumb() {
  const pathname = usePathname();
  
  const generateBreadcrumbs = () => {
    const pathSegments = pathname.split('/').filter(Boolean);
    const breadcrumbs = [
      { href: '/admin', label: 'داشبورد', icon: Home }
    ];

    let currentPath = '';
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      const label = pathMap[currentPath];
      
      if (label && index > 0) { // Skip the first segment (admin)
        breadcrumbs.push({
          href: currentPath,
          label,
          icon: null
        });
      }
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <nav className="flex items-center space-x-2 space-x-reverse mb-6" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2 space-x-reverse">
        {breadcrumbs.map((breadcrumb, index) => (
          <li key={breadcrumb.href} className="flex items-center">
            {index > 0 && (
              <ChevronLeft className="w-4 h-4 text-gray-400 mx-2" />
            )}
            
            {index === breadcrumbs.length - 1 ? (
              <span className="text-sm font-medium text-gray-900 flex items-center">
                {breadcrumb.icon && <breadcrumb.icon className="w-4 h-4 ml-2" />}
                {breadcrumb.label}
              </span>
            ) : (
              <Link
                href={breadcrumb.href}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center transition-colors"
              >
                {breadcrumb.icon && <breadcrumb.icon className="w-4 h-4 ml-2" />}
                {breadcrumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
