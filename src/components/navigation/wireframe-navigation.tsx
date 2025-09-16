/**
 * Wireframe Navigation Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive navigation system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Menu, 
  X, 
  ChevronDown, 
  ChevronRight, 
  Home, 
  Search, 
  User, 
  Settings, 
  Bell,
  MessageCircle,
  Phone,
  Video,
  MoreVertical
} from 'lucide-react';

// Navigation Item Interface
interface NavigationItem {
  id: string;
  label: string;
  href?: string;
  icon?: React.ReactNode;
  children?: NavigationItem[];
  badge?: string | number;
  isActive?: boolean;
  isDisabled?: boolean;
}

// Wireframe Navigation Props
interface WireframeNavigationProps extends WireframeProps {
  items: NavigationItem[];
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'minimal' | 'sidebar' | 'mobile';
  onItemClick?: (item: NavigationItem) => void;
  className?: string;
}

// Wireframe Navigation Component
export const WireframeNavigation: React.FC<WireframeNavigationProps> = ({
  items,
  orientation = 'horizontal',
  variant = 'default',
  padding = 'lg',
  margin = 'md',
  onItemClick,
  className,
  ...props
}) => {
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleItemClick = (item: NavigationItem) => {
    if (item.isDisabled) return;
    
    setActiveItem(item.id);
    onItemClick?.(item);
  };

  const navigationClasses = cn(
    'w-full',
    orientation === 'horizontal' ? 'flex-row' : 'flex-col',
    `p-${padding}`,
    `m-${margin}`,
    {
      'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700': variant === 'default',
      'bg-transparent': variant === 'minimal',
      'bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700': variant === 'sidebar',
      'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700': variant === 'mobile',
    },
    className
  );

  return (
    <nav className={navigationClasses} {...props}>
      {/* Mobile Menu Button */}
      {variant === 'mobile' && (
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      )}

      {/* Navigation Items */}
      <div className={cn(
        'flex',
        orientation === 'horizontal' ? 'flex-row space-x-1' : 'flex-col space-y-1',
        {
          'hidden lg:flex': variant === 'mobile',
          'flex': variant !== 'mobile',
        }
      )}>
        {items.map((item) => (
          <WireframeNavigationItem
            key={item.id}
            item={item}
            orientation={orientation}
            variant={variant}
            isActive={activeItem === item.id}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>

      {/* Mobile Menu Overlay */}
      {variant === 'mobile' && isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">منو</h2>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex flex-col space-y-2">
                {items.map((item) => (
                  <WireframeNavigationItem
                    key={item.id}
                    item={item}
                    orientation="vertical"
                    variant="mobile"
                    isActive={activeItem === item.id}
                    onClick={() => {
                      handleItemClick(item);
                      setIsMobileMenuOpen(false);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

// Wireframe Navigation Item Component
export const WireframeNavigationItem: React.FC<{
  item: NavigationItem;
  orientation: 'horizontal' | 'vertical';
  variant: 'default' | 'minimal' | 'sidebar' | 'mobile';
  isActive: boolean;
  onClick: () => void;
}> = ({ item, orientation, variant, isActive, onClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const itemClasses = cn(
    'flex items-center justify-between px-3 py-2 rounded-md transition-colors duration-200',
    {
      'bg-primary text-primary-foreground': isActive,
      'hover:bg-gray-100 dark:hover:bg-gray-800': !isActive && !item.isDisabled,
      'opacity-50 cursor-not-allowed': item.isDisabled,
      'w-full': orientation === 'vertical',
      'whitespace-nowrap': orientation === 'horizontal',
    }
  );

  const handleClick = () => {
    if (item.children && item.children.length > 0) {
      setIsExpanded(!isExpanded);
    }
    onClick();
  };

  return (
    <div className="w-full">
      <button
        onClick={handleClick}
        className={itemClasses}
        disabled={item.isDisabled}
      >
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          {item.icon && (
            <span className="flex-shrink-0">
              {item.icon}
            </span>
          )}
          <span className="text-sm font-medium">{item.label}</span>
          {item.badge && (
            <span className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded-full">
              {item.badge}
            </span>
          )}
        </div>
        {item.children && item.children.length > 0 && (
          <span className="flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        )}
      </button>

      {/* Submenu */}
      {item.children && item.children.length > 0 && isExpanded && (
        <div className={cn(
          'mt-1 space-y-1',
          orientation === 'horizontal' ? 'absolute top-full left-0 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 min-w-48' : 'ml-4'
        )}>
          {item.children.map((child) => (
            <WireframeNavigationItem
              key={child.id}
              item={child}
              orientation={orientation}
              variant={variant}
              isActive={false}
              onClick={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Wireframe Breadcrumb Component
export const WireframeBreadcrumb: React.FC<{
  items: Array<{
    label: string;
    href?: string;
    isActive?: boolean;
  }>;
  separator?: React.ReactNode;
  className?: string;
}> = ({ items, separator = '/', className }) => {
  const breadcrumbClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400',
    className
  );

  return (
    <nav className={breadcrumbClasses} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <span className="flex-shrink-0">
              {separator}
            </span>
          )}
          {item.href && !item.isActive ? (
            <a
              href={item.href}
              className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
            >
              {item.label}
            </a>
          ) : (
            <span className={cn(
              'font-medium',
              item.isActive ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
            )}>
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

// Wireframe Tab Navigation Component
export const WireframeTabNavigation: React.FC<{
  tabs: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    badge?: string | number;
    isDisabled?: boolean;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
}> = ({ tabs, activeTab, onTabChange, variant = 'default', className }) => {
  const tabClasses = cn(
    'flex space-x-1 rtl:space-x-reverse',
    {
      'border-b border-gray-200 dark:border-gray-700': variant === 'underline',
      'bg-gray-100 dark:bg-gray-800 p-1 rounded-lg': variant === 'pills',
    },
    className
  );

  return (
    <div className={tabClasses}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          disabled={tab.isDisabled}
          className={cn(
            'flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 rounded-md transition-colors duration-200',
            {
              'bg-primary text-primary-foreground': activeTab === tab.id && variant === 'pills',
              'border-b-2 border-primary text-primary': activeTab === tab.id && variant === 'underline',
              'hover:bg-gray-100 dark:hover:bg-gray-800': activeTab !== tab.id && variant === 'default',
              'opacity-50 cursor-not-allowed': tab.isDisabled,
            }
          )}
        >
          {tab.icon && (
            <span className="flex-shrink-0">
              {tab.icon}
            </span>
          )}
          <span className="text-sm font-medium">{tab.label}</span>
          {tab.badge && (
            <span className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded-full">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

// Wireframe Pagination Component
export const WireframePagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  maxVisiblePages?: number;
  className?: string;
}> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  showPrevNext = true,
  maxVisiblePages = 5,
  className
}) => {
  const paginationClasses = cn(
    'flex items-center justify-center space-x-1 rtl:space-x-reverse',
    className
  );

  const getVisiblePages = () => {
    const pages: number[] = [];
    const half = Math.floor(maxVisiblePages / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxVisiblePages - 1);

    if (end - start + 1 < maxVisiblePages) {
      start = Math.max(1, end - maxVisiblePages + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <nav className={paginationClasses} aria-label="Pagination">
      {showFirstLast && currentPage > 1 && (
        <button
          onClick={() => onPageChange(1)}
          className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
        >
          اولین
        </button>
      )}

      {showPrevNext && currentPage > 1 && (
        <button
          onClick={() => onPageChange(currentPage - 1)}
          className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
        >
          قبلی
        </button>
      )}

      {visiblePages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={cn(
            'px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200',
            page === currentPage
              ? 'bg-primary text-primary-foreground'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          )}
        >
          {page}
        </button>
      ))}

      {showPrevNext && currentPage < totalPages && (
        <button
          onClick={() => onPageChange(currentPage + 1)}
          className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
        >
          بعدی
        </button>
      )}

      {showFirstLast && currentPage < totalPages && (
        <button
          onClick={() => onPageChange(totalPages)}
          className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
        >
          آخرین
        </button>
      )}
    </nav>
  );
};

export default WireframeNavigation;
