'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS, Z_INDEX } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { Sidebar, NavItem, NavGroup, NavHeader, NavContent, NavFooter } from '@/components/navigation/design-system-nav';
import { Header, HeaderBrand, HeaderUser, HeaderActions } from '@/components/layout/design-system-header';
import { Footer } from '@/components/layout/design-system-footer';
import { Bell, Settings, User, BarChart3, Home, Users, Package, FileText, HelpCircle } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  sidebar?: {
    collapsed?: boolean;
    onToggle?: () => void;
  };
  header?: {
    show?: boolean;
    user?: {
      name: string;
      email?: string;
      avatar?: string;
      role?: string;
    };
  };
  footer?: {
    show?: boolean;
  };
  className?: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  sidebar = { collapsed: false },
  header = { show: true },
  footer = { show: false },
  className,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(sidebar.collapsed);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
    sidebar.onToggle?.();
  };

  const sidebarItems = [
    {
      href: '/dashboard',
      label: 'داشبورد',
      icon: <Home className="w-5 h-5" />,
      active: true,
    },
    {
      href: '/dashboard/analytics',
      label: 'تحلیل‌ها',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      href: '/dashboard/users',
      label: 'کاربران',
      icon: <Users className="w-5 h-5" />,
      badge: '12',
    },
    {
      href: '/dashboard/products',
      label: 'محصولات',
      icon: <Package className="w-5 h-5" />,
    },
    {
      href: '/dashboard/reports',
      label: 'گزارش‌ها',
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  const headerActions = [
    {
      icon: <Bell className="w-5 h-5" />,
      label: 'اعلان‌ها',
      badge: '3',
    },
    {
      icon: <Settings className="w-5 h-5" />,
      label: 'تنظیمات',
    },
  ];

  return (
    <div className={cn('min-h-screen bg-gray-50', className)}>
      {/* Sidebar */}
      <Sidebar
        width={sidebarCollapsed ? 'sm' : 'md'}
        variant="default"
        className={cn(
          'fixed left-0 top-0 h-full z-40 transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <NavHeader>
          <HeaderBrand
            title={sidebarCollapsed ? 'NF' : 'نیازفایندر'}
            subtitle={sidebarCollapsed ? '' : 'داشبورد'}
          />
        </NavHeader>
        
        <NavContent>
          <NavGroup title="اصلی" defaultOpen>
            {sidebarItems.map((item, index) => (
              <NavItem
                key={index}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={item.active}
                badge={item.badge}
              />
            ))}
          </NavGroup>
          
          <NavGroup title="پشتیبانی" defaultOpen>
            <NavItem
              href="/dashboard/help"
              label="راهنمایی"
              icon={<HelpCircle className="w-5 h-5" />}
            />
          </NavGroup>
        </NavContent>
        
        <NavFooter>
          <button
            onClick={handleSidebarToggle}
            className="w-full flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
          >
            <span className="text-sm">
              {sidebarCollapsed ? '→' : '←'}
            </span>
          </button>
        </NavFooter>
      </Sidebar>

      {/* Main Content */}
      <div
        className={cn(
          'transition-all duration-300',
          sidebarCollapsed ? 'mr-16' : 'mr-64'
        )}
      >
        {/* Header */}
        {header.show && (
          <Header
            variant="elevated"
            height="md"
            className="sticky top-0 z-30"
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleSidebarToggle}
                  className="lg:hidden flex items-center justify-center w-10 h-10 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                >
                  <span className="text-sm">☰</span>
                </button>
                
                <HeaderBrand
                  title="داشبورد"
                  subtitle="مدیریت سیستم"
                />
              </div>
              
              <div className="flex items-center gap-4">
                <HeaderActions items={headerActions} />
                
                {header.user && (
                  <HeaderUser
                    user={header.user}
                    menuItems={[
                      {
                        label: 'پروفایل',
                        icon: <User className="w-4 h-4" />,
                        href: '/profile',
                      },
                      {
                        label: 'تنظیمات',
                        icon: <Settings className="w-4 h-4" />,
                        href: '/settings',
                      },
                    ]}
                  />
                )}
              </div>
            </div>
          </Header>
        )}

        {/* Content */}
        <main
          className="min-h-screen"
          style={{
            padding: `${SPACING.xl}px`,
          }}
        >
          {children}
        </main>

        {/* Footer */}
        {footer.show && (
          <Footer
            variant="minimal"
            height="sm"
          >
            <div className="text-center text-gray-500">
              <p
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                © 2024 نیازفایندر. تمامی حقوق محفوظ است.
              </p>
            </div>
          </Footer>
        )}
      </div>
    </div>
  );
};

interface DashboardCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
  };
  icon?: React.ReactNode;
  className?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  change,
  icon,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
        boxShadow: SHADOWS.sm,
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p
            className="text-sm font-medium text-gray-600"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-sm'],
            }}
          >
            {title}
          </p>
          <p
            className="text-2xl font-bold text-gray-900"
            style={{
              ...typography.TYPOGRAPHY_SCALE['heading-xl'],
            }}
          >
            {value}
          </p>
        </div>
        
        {icon && (
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            {icon}
          </div>
        )}
      </div>
      
      {change && (
        <div className="mt-4 flex items-center">
          <span
            className={cn(
              'text-sm font-medium',
              change.type === 'increase' ? 'text-green-600' : 'text-red-600'
            )}
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-sm'],
            }}
          >
            {change.type === 'increase' ? '+' : '-'}{change.value}%
          </span>
          <span
            className="text-sm text-gray-500 mr-2"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-sm'],
            }}
          >
            نسبت به ماه قبل
          </span>
        </div>
      )}
    </div>
  );
};

interface DashboardChartProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const DashboardChart: React.FC<DashboardChartProps> = ({
  title,
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
        boxShadow: SHADOWS.sm,
      }}
    >
      <h3
        className="text-lg font-semibold text-gray-900 mb-4"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-md'],
        }}
      >
        {title}
      </h3>
      
      <div className="h-64">
        {children}
      </div>
    </div>
  );
};

interface DashboardTableProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const DashboardTable: React.FC<DashboardTableProps> = ({
  title,
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
        boxShadow: SHADOWS.sm,
      }}
    >
      <h3
        className="text-lg font-semibold text-gray-900 mb-4"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-md'],
        }}
      >
        {title}
      </h3>
      
      <div className="overflow-x-auto">
        {children}
      </div>
    </div>
  );
};

// Export all components
export {
  DashboardLayout,
  DashboardCard,
  DashboardChart,
  DashboardTable,
};
