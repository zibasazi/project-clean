'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS, Z_INDEX } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { DesignSystemButton } from '@/components/ui/design-system-button';
import { Search, Bell, Menu, User, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  variant?: 'default' | 'minimal' | 'elevated' | 'transparent';
  height?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  variant = 'default',
  height = 'md',
  className,
  children,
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
    transparent: 'bg-transparent',
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full',
        heightStyles[height],
        variantStyles[variant],
        className
      )}
      style={{
        zIndex: Z_INDEX.sticky,
        boxShadow: variant === 'elevated' ? SHADOWS.sm : 'none',
      }}
    >
      <div
        className="flex items-center justify-between h-full px-4"
        style={{
          padding: `0 ${SPACING.lg}px`,
        }}
      >
        {children}
      </div>
    </header>
  );
};

interface HeaderBrandProps {
  logo?: React.ReactNode;
  title?: string;
  subtitle?: string;
  href?: string;
  className?: string;
}

export const HeaderBrand: React.FC<HeaderBrandProps> = ({
  logo,
  title = 'نیازفایندر',
  subtitle,
  href = '/',
  className,
}) => {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 hover:opacity-80 transition-opacity duration-200',
        className
      )}
    >
      {logo && (
        <div className="flex-shrink-0 w-8 h-8">
          {logo}
        </div>
      )}
      
      <div className="flex flex-col">
        <h1
          className="font-bold text-gray-900"
          style={{
            ...typography.TYPOGRAPHY_SCALE['heading-lg'],
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="text-sm text-gray-500"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-sm'],
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </Link>
  );
};

interface HeaderNavProps {
  items: Array<{
    label: string;
    href: string;
    active?: boolean;
    badge?: string | number;
  }>;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  items,
  orientation = 'horizontal',
  className,
}) => {
  return (
    <nav
      className={cn(
        'flex items-center',
        orientation === 'horizontal' ? 'space-x-1' : 'flex-col space-y-1',
        className
      )}
    >
      {items.map((item, index) => (
        <Link
          key={index}
          href={item.href}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200',
            item.active
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
          )}
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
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

interface HeaderSearchProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  className?: string;
}

export const HeaderSearch: React.FC<HeaderSearchProps> = ({
  placeholder = 'جستجو...',
  value = '',
  onChange,
  onSearch,
  className,
}) => {
  const [searchValue, setSearchValue] = React.useState(value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchValue);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchValue(newValue);
    onChange?.(newValue);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex items-center flex-1 max-w-md mx-4',
        className
      )}
    >
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-gray-400" />
        </div>
        
        <input
          type="text"
          value={searchValue}
          onChange={handleChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            borderRadius: BORDER_RADIUS.md,
          }}
        />
      </div>
    </form>
  );
};

interface HeaderActionsProps {
  items: Array<{
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    href?: string;
    badge?: string | number;
    variant?: 'default' | 'ghost' | 'outline';
  }>;
  className?: string;
}

export const HeaderActions: React.FC<HeaderActionsProps> = ({
  items,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2',
        className
      )}
    >
      {items.map((item, index) => (
        <div key={index} className="relative">
          {item.href ? (
            <Link
              href={item.href}
              className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title={item.label}
            >
              {item.icon}
            </Link>
          ) : (
            <button
              onClick={item.onClick}
              className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title={item.label}
            >
              {item.icon}
            </button>
          )}
          
          {item.badge && (
            <span
              className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full"
              style={{
                minWidth: '20px',
                height: '20px',
              }}
            >
              {item.badge}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

interface HeaderUserProps {
  user: {
    name: string;
    email?: string;
    avatar?: string;
    role?: string;
  };
  menuItems?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick?: () => void;
    href?: string;
    divider?: boolean;
  }>;
  className?: string;
}

export const HeaderUser: React.FC<HeaderUserProps> = ({
  user,
  menuItems = [],
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const defaultMenuItems = [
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
    {
      label: 'خروج',
      icon: <LogOut className="w-4 h-4" />,
      onClick: () => {
        // Handle logout
        console.log('Logout');
      },
      divider: true,
    },
  ];

  const allMenuItems = [...menuItems, ...defaultMenuItems];

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600" />
          </div>
        )}
        
        <div className="flex flex-col items-start">
          <span
            className="text-sm font-medium text-gray-900"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-sm'],
            }}
          >
            {user.name}
          </span>
          {user.role && (
            <span
              className="text-xs text-gray-500"
              style={{
                ...typography.TYPOGRAPHY_SCALE['body-xs'],
              }}
            >
              {user.role}
            </span>
          )}
        </div>
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-10"
          style={{
            boxShadow: SHADOWS.lg,
            zIndex: Z_INDEX.dropdown,
          }}
        >
          {allMenuItems.map((item, index) => (
            <div key={index}>
              {item.divider && index > 0 && (
                <div className="border-t border-gray-200 my-1" />
              )}
              
              {item.href ? (
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon && <span className="w-4 h-4">{item.icon}</span>}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <button
                  onClick={() => {
                    item.onClick?.();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                >
                  {item.icon && <span className="w-4 h-4">{item.icon}</span>}
                  <span>{item.label}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface HeaderMobileProps {
  onMenuClick?: () => void;
  className?: string;
}

export const HeaderMobile: React.FC<HeaderMobileProps> = ({
  onMenuClick,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between w-full',
        className
      )}
    >
      <button
        onClick={onMenuClick}
        className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
      >
        <Menu className="w-5 h-5" />
      </button>
    </div>
  );
};

// Export all components
export {
};
