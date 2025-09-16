'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS, Z_INDEX } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import Link from 'next/link';

interface NavItemProps {
  href: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  badge?: string | number;
  children?: React.ReactNode;
}

export const NavItem: React.FC<NavItemProps> = ({
  href,
  label,
  icon,
  active = false,
  disabled = false,
  badge,
  children,
}) => {
  return (
    <li className="relative">
      <Link
        href={href}
        className={cn(
          'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ease-in-out',
          {
            'bg-blue-50 text-blue-700 font-medium': active,
            'text-gray-700 hover:bg-gray-50 hover:text-gray-900': !active && !disabled,
            'text-gray-400 cursor-not-allowed': disabled,
          }
        )}
        style={{
          ...typography.TYPOGRAPHY_SCALE['body-md'],
          borderRadius: BORDER_RADIUS.lg,
        }}
      >
        {icon && (
          <span className="flex-shrink-0 w-5 h-5">
            {icon}
          </span>
        )}
        
        <span className="flex-1">{label}</span>
        
        {badge && (
          <span
            className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium text-white bg-blue-600 rounded-full"
            style={{
              minWidth: '20px',
              height: '20px',
            }}
          >
            {badge}
          </span>
        )}
      </Link>
      
      {children && (
        <ul
          className="absolute left-0 top-full mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10"
          style={{
            boxShadow: SHADOWS.lg,
            zIndex: Z_INDEX.dropdown,
          }}
        >
          {children}
        </ul>
      )}
    </li>
  );
};

interface NavGroupProps {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export const NavGroup: React.FC<NavGroupProps> = ({
  title,
  children,
  collapsible = false,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className="space-y-2">
      <button
        className={cn(
          'flex items-center justify-between w-full px-4 py-2 text-sm font-medium text-gray-500 uppercase tracking-wider',
          collapsible && 'cursor-pointer hover:text-gray-700'
        )}
        onClick={() => collapsible && setIsOpen(!isOpen)}
        style={{
          ...typography.TYPOGRAPHY_SCALE['label-sm'],
          letterSpacing: '0.05em',
        }}
      >
        <span>{title}</span>
        {collapsible && (
          <span
            className={cn(
              'transform transition-transform duration-200',
              isOpen ? 'rotate-180' : 'rotate-0'
            )}
          >
            ▼
          </span>
        )}
      </button>
      
      {isOpen && (
        <ul className="space-y-1">
          {children}
        </ul>
      )}
    </div>
  );
};

interface NavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const NavHeader: React.FC<NavHeaderProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'px-4 py-6 border-b border-gray-200',
        className
      )}
      style={{
        padding: `${SPACING.xl}px ${SPACING.lg}px`,
        borderBottom: '1px solid #e5e7eb',
      }}
    >
      {children}
    </div>
  );
};

interface NavContentProps {
  children: React.ReactNode;
  className?: string;
}

export const NavContent: React.FC<NavContentProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex-1 overflow-y-auto',
        className
      )}
      style={{
        padding: `${SPACING.lg}px`,
      }}
    >
      {children}
    </div>
  );
};

interface NavFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const NavFooter: React.FC<NavFooterProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'px-4 py-4 border-t border-gray-200',
        className
      )}
      style={{
        padding: `${SPACING.lg}px`,
        borderTop: '1px solid #e5e7eb',
      }}
    >
      {children}
    </div>
  );
};

interface SidebarProps {
  children: React.ReactNode;
  width?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'compact';
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  width = 'md',
  variant = 'default',
  className,
}) => {
  const widthStyles = {
    sm: 'w-64',
    md: 'w-80',
    lg: 'w-96',
  };

  const variantStyles = {
    default: 'bg-white border-r border-gray-200',
    minimal: 'bg-gray-50',
    compact: 'bg-white border-r border-gray-200',
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full',
        widthStyles[width],
        variantStyles[variant],
        className
      )}
      style={{
        boxShadow: variant === 'default' ? SHADOWS.sm : 'none',
      }}
    >
      {children}
    </aside>
  );
};

interface TopNavProps {
  children: React.ReactNode;
  height?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'elevated';
  className?: string;
}

export const TopNav: React.FC<TopNavProps> = ({
  children,
  height = 'md',
  variant = 'default',
  className,
}) => {
  const heightStyles = {
    sm: 'h-14',
    md: 'h-16',
    lg: 'h-20',
  };

  const variantStyles = {
    default: 'bg-white border-b border-gray-200',
    minimal: 'bg-transparent',
    elevated: 'bg-white border-b border-gray-200 shadow-sm',
  };

  return (
    <nav
      className={cn(
        'flex items-center justify-between px-4',
        heightStyles[height],
        variantStyles[variant],
        className
      )}
      style={{
        padding: `0 ${SPACING.lg}px`,
        boxShadow: variant === 'elevated' ? SHADOWS.sm : 'none',
      }}
    >
      {children}
    </nav>
  );
};

interface BreadcrumbProps {
  items: Array<{
    label: string;
    href?: string;
    active?: boolean;
  }>;
  separator?: React.ReactNode;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  separator = '›',
  className,
}) => {
  return (
    <nav
      className={cn('flex items-center space-x-2', className)}
      aria-label="Breadcrumb"
    >
      <ol className="flex items-center space-x-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && (
              <span
                className="mx-2 text-gray-400"
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                {separator}
              </span>
            )}
            
            {item.href && !item.active ? (
              <Link
                href={item.href}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  'text-sm',
                  item.active ? 'text-gray-900 font-medium' : 'text-gray-500'
                )}
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

interface TabNavProps {
  items: Array<{
    id: string;
    label: string;
    href?: string;
    active?: boolean;
    disabled?: boolean;
    badge?: string | number;
  }>;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TabNav: React.FC<TabNavProps> = ({
  items,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const sizeStyles = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-6 py-4 text-lg',
  };

  const variantStyles = {
    default: 'border-b border-gray-200',
    pills: 'bg-gray-100 rounded-lg p-1',
    underline: 'border-b border-gray-200',
  };

  return (
    <nav
      className={cn(
        'flex space-x-1',
        variantStyles[variant],
        className
      )}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href || '#'}
          className={cn(
            'flex items-center gap-2 font-medium transition-all duration-200 ease-in-out',
            sizeStyles[size],
            {
              'text-blue-600 border-b-2 border-blue-600': item.active && variant === 'underline',
              'bg-white text-blue-600 shadow-sm': item.active && variant === 'pills',
              'text-gray-500 hover:text-gray-700': !item.active && !item.disabled,
              'text-gray-400 cursor-not-allowed': item.disabled,
            }
          )}
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-md'],
          }}
        >
          <span>{item.label}</span>
          {item.badge && (
            <span
              className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium text-white bg-blue-600 rounded-full"
              style={{
                minWidth: '20px',
                height: '20px',
              }}
            >
              {item.badge}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
};

// Export all components
export {
  NavItem,
  NavGroup,
  NavHeader,
  NavContent,
  NavFooter,
  Sidebar,
  TopNav,
  Breadcrumb,
  TabNav,
};
