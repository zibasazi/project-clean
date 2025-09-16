'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  Shield, 
  X,
  ChevronDown,
  ChevronRight,
  Bell,
  Flag,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Activity,
  Database,
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
  UserPlus,
  Tag,
  MapPin,
  DollarSign
} from 'lucide-react';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    title: 'داشبورد',
    href: '/admin',
    icon: LayoutDashboard,
    badge: null
  },
  {
    title: 'مدیریت آگهی‌ها',
    icon: FileText,
    badge: '12',
    children: [
      { title: 'همه آگهی‌ها', href: '/admin/ads', icon: FileText },
      { title: 'آگهی‌های در انتظار', href: '/admin/ads/pending', icon: Clock, badge: '5' },
      { title: 'آگهی‌های تایید شده', href: '/admin/ads/approved', icon: CheckCircle },
      { title: 'آگهی‌های رد شده', href: '/admin/ads/rejected', icon: XCircle },
      { title: 'آگهی‌های حذف شده', href: '/admin/ads/deleted', icon: Trash2 }
    ]
  },
  {
    title: 'مدیریت کاربران',
    icon: Users,
    badge: '8',
    children: [
      { title: 'همه کاربران', href: '/admin/users', icon: Users },
      { title: 'کاربران فعال', href: '/admin/users/active', icon: UserCheck },
      { title: 'کاربران مسدود', href: '/admin/users/blocked', icon: UserX },
      { title: 'کاربران جدید', href: '/admin/users/new', icon: UserPlus, badge: '3' }
    ]
  },
  {
    title: 'گزارش‌ها و آمار',
    icon: BarChart3,
    children: [
      { title: 'آمار کلی', href: '/admin/analytics', icon: BarChart3 },
      { title: 'گزارش آگهی‌ها', href: '/admin/analytics/ads', icon: FileText },
      { title: 'گزارش کاربران', href: '/admin/analytics/users', icon: Users },
      { title: 'گزارش درآمد', href: '/admin/analytics/revenue', icon: DollarSign }
    ]
  },
  {
    title: 'مدیریت سیستم',
    icon: Settings,
    children: [
      { title: 'تنظیمات عمومی', href: '/admin/settings', icon: Settings },
      { title: 'دسته‌بندی‌ها', href: '/admin/settings/categories', icon: Tag },
      { title: 'مناطق جغرافیایی', href: '/admin/settings/locations', icon: MapPin },
      { title: 'قوانین و مقررات', href: '/admin/settings/rules', icon: Shield }
    ]
  },
  {
    title: 'لاگ و فعالیت‌ها',
    href: '/admin/logs',
    icon: Activity,
    badge: '25'
  },
  {
    title: 'پشتیبان‌گیری',
    href: '/admin/backup',
    icon: Database
  }
];

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev => 
      prev.includes(title) 
        ? prev.filter(item => item !== title)
        : [...prev, title]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/admin/login';
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">پنل مدیریت</h2>
                <p className="text-xs text-gray-500">سوپر ادمین</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <div key={item.title}>
                {item.children ? (
                  <div>
                    <button
                      onClick={() => toggleExpanded(item.title)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                        "hover:bg-gray-100 text-gray-700"
                      )}
                    >
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <item.icon className="w-5 h-5" />
                        <span>{item.title}</span>
                        {item.badge && (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {expandedItems.includes(item.title) ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    
                    {expandedItems.includes(item.title) && (
                      <div className="mr-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={cn(
                              "flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors",
                              pathname === child.href
                                ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )}
                          >
                            <div className="flex items-center space-x-3 space-x-reverse">
                              <child.icon className="w-4 h-4" />
                              <span>{child.title}</span>
                            </div>
                            {child.badge && (
                              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                {child.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.href!}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                      pathname === item.href
                        ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <item.icon className="w-5 h-5" />
                      <span>{item.title}</span>
                    </div>
                    {item.badge && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 space-x-reverse px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>خروج از سیستم</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
