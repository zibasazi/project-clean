'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBreadcrumbs } from '@/contexts/NavigationContext';

interface BreadcrumbItem {
  label: string;
  href: string;
  isActive: boolean;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  className?: string;
  showHome?: boolean;
  maxItems?: number;
  separator?: React.ReactNode;
}

export function Breadcrumb({
  items,
  className,
  showHome = true,
  maxItems = 5,
  separator = <ChevronLeft className="h-4 w-4" />
}: BreadcrumbProps) {
  const { breadcrumbs } = useBreadcrumbs();
  const breadcrumbItems = items || breadcrumbs;

  // Limit items if maxItems is specified
  const displayItems = React.useMemo(() => {
    if (breadcrumbItems.length <= maxItems) return breadcrumbItems;
    
    // Show first item, ellipsis, and last items
    const firstItem = breadcrumbItems[0];
    const lastItems = breadcrumbItems.slice(-(maxItems - 2));
    
    return [
      firstItem,
      { label: '...', href: '#', isActive: false },
      ...lastItems
    ];
  }, [breadcrumbItems, maxItems]);

  if (breadcrumbItems.length <= 1) return null;

  return (
    <nav
      aria-label="مسیر ناوبری"
      className={cn(
        'flex items-center space-x-1 space-x-reverse text-sm text-muted-foreground',
        className
      )}
      dir="rtl"
    >
      {showHome && (
        <>
          <Link
            href="/"
            className="flex items-center hover:text-foreground transition-colors"
            aria-label="خانه"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">خانه</span>
          </Link>
          {displayItems.length > 0 && (
            <span className="flex items-center text-muted-foreground/50">
              {separator}
            </span>
          )}
        </>
      )}
      
      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        
        return (
          <React.Fragment key={item.href}>
            {item.label === '...' ? (
              <span className="px-2 text-muted-foreground/50">...</span>
            ) : (
              <div className="flex items-center">
                {item.isActive || isLast ? (
                  <span
                    className={cn(
                      'font-medium',
                      item.isActive ? 'text-foreground' : 'text-muted-foreground'
                    )}
                    aria-current={item.isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            )}
            
            {!isLast && (
              <span className="flex items-center text-muted-foreground/50">
                {separator}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

// Compact breadcrumb for mobile
export function CompactBreadcrumb({
  items,
  className,
  maxItems = 3
}: Omit<BreadcrumbProps, 'showHome' | 'separator'>) {
  const { breadcrumbs } = useBreadcrumbs();
  const breadcrumbItems = items || breadcrumbs;

  const displayItems = React.useMemo(() => {
    if (breadcrumbItems.length <= maxItems) return breadcrumbItems;
    
    // Show first item, ellipsis, and last item
    const firstItem = breadcrumbItems[0];
    const lastItem = breadcrumbItems[breadcrumbItems.length - 1];
    
    return [
      firstItem,
      { label: '...', href: '#', isActive: false },
      lastItem
    ];
  }, [breadcrumbItems, maxItems]);

  if (breadcrumbItems.length <= 1) return null;

  return (
    <nav
      aria-label="مسیر ناوبری"
      className={cn(
        'flex items-center space-x-1 space-x-reverse text-xs text-muted-foreground',
        className
      )}
      dir="rtl"
    >
      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        
        return (
          <React.Fragment key={item.href}>
            {item.label === '...' ? (
              <span className="px-1 text-muted-foreground/50">...</span>
            ) : (
              <div className="flex items-center">
                {item.isActive || isLast ? (
                  <span
                    className={cn(
                      'font-medium truncate max-w-20',
                      item.isActive ? 'text-foreground' : 'text-muted-foreground'
                    )}
                    aria-current={item.isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="hover:text-foreground transition-colors truncate max-w-20"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            )}
            
            {!isLast && (
              <span className="flex items-center text-muted-foreground/50">
                <ChevronLeft className="h-3 w-3" />
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

// Breadcrumb with back button
export function BreadcrumbWithBack({
  items,
  className,
  onBack,
  showBack = true
}: BreadcrumbProps & {
  onBack?: () => void;
  showBack?: boolean;
}) {
  const { breadcrumbs, goBack, canGoBack } = useBreadcrumbs();
  const breadcrumbItems = items || breadcrumbs;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (canGoBack) {
      goBack();
    }
  };

  if (breadcrumbItems.length <= 1) return null;

  return (
    <div className={cn('flex items-center space-x-2 space-x-reverse', className)} dir="rtl">
      {showBack && canGoBack && (
        <button
          onClick={handleBack}
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-muted transition-colors"
          aria-label="بازگشت"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      
      <Breadcrumb items={breadcrumbItems} showHome={false} />
    </div>
  );
}

// Breadcrumb for specific pages
export function PageBreadcrumb({
  pageTitle,
  parentPages = [],
  className
}: {
  pageTitle: string;
  parentPages?: Array<{ label: string; href: string }>;
  className?: string;
}) {
  const items: BreadcrumbItem[] = [
    ...parentPages.map(page => ({ ...page, isActive: false })),
    { label: pageTitle, href: '#', isActive: true }
  ];

  return <Breadcrumb items={items} className={className} />;
}