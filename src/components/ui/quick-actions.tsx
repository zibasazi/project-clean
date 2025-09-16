'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PlusCircle, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  TrendingUp,
  Star,
  Bell,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useResponsive } from '@/hooks/use-responsive';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  onClick?: () => void;
  badge?: string;
  color?: 'default' | 'primary' | 'secondary' | 'destructive';
  disabled?: boolean;
}

interface QuickActionsPanelProps {
  className?: string;
  showTitle?: boolean;
  maxItems?: number;
  orientation?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
}

export function QuickActionsPanel({
  className,
  showTitle = true,
  maxItems = 6,
  orientation = 'horizontal',
  size = 'md'
}: QuickActionsPanelProps) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { isMobile } = useResponsive();
  const [currentPage, setCurrentPage] = React.useState(0);

  const quickActions: QuickAction[] = React.useMemo(() => {
    const baseActions: QuickAction[] = [
      {
        id: 'add-request',
        label: 'افزودن درخواست',
        description: 'نیازمندی جدید ثبت کنید',
        icon: PlusCircle,
        onClick: () => {
          if (userProfile) {
            window.dispatchEvent(new Event('openAddRequest'));
          } else {
            openAuthModal();
          }
        },
        color: 'primary'
      },
      {
        id: 'search',
        label: 'جستجوی پیشرفته',
        description: 'جستجو با فیلترهای مختلف',
        icon: Search,
        onClick: () => {
          const searchButton = document.querySelector('[aria-label="جستجو"]') as HTMLButtonElement;
          searchButton?.click();
        }
      },
      {
        id: 'filters',
        label: 'فیلترها',
        description: 'فیلتر کردن نتایج',
        icon: Filter,
        onClick: () => {
          // Open filters panel
          console.log('Open filters');
        }
      },
      {
        id: 'location',
        label: 'تغییر مکان',
        description: 'انتخاب شهر یا منطقه',
        icon: MapPin,
        onClick: () => {
          // Open location selector
          console.log('Open location selector');
        }
      },
      {
        id: 'recent',
        label: 'جستجوهای اخیر',
        description: 'مشاهده جستجوهای قبلی',
        icon: Clock,
        onClick: () => {
          // Open recent searches
          console.log('Open recent searches');
        }
      },
      {
        id: 'trending',
        label: 'ترندها',
        description: 'محبوب‌ترین نیازمندی‌ها',
        icon: TrendingUp,
        onClick: () => {
          // Open trending page
          console.log('Open trending');
        }
      }
    ];

    // Add user-specific actions
    if (userProfile) {
      baseActions.push(
        {
          id: 'favorites',
          label: 'علاقه‌مندی‌ها',
          description: 'درخواست‌های ذخیره شده',
          icon: Star,
          href: '/favorites',
          badge: 'جدید'
        },
        {
          id: 'notifications',
          label: 'اعلان‌ها',
          description: 'پیام‌ها و اعلان‌ها',
          icon: Bell,
          href: '/notifications',
          badge: '3'
        }
      );

      // Add admin actions
      if (userProfile.role === 'admin' || userProfile.role === 'super-admin') {
        baseActions.push({
          id: 'admin',
          label: 'پنل مدیریت',
          description: 'مدیریت سیستم',
          icon: Settings,
          href: '/admin/dashboard',
          color: 'secondary'
        });
      }
    } else {
      baseActions.push({
        id: 'help',
        label: 'راهنما',
        description: 'راهنمای استفاده',
        icon: HelpCircle,
        href: '/help'
      });
    }

    return baseActions.slice(0, maxItems);
  }, [userProfile, openAuthModal, maxItems]);

  const itemsPerPage = isMobile ? 2 : orientation === 'horizontal' ? 4 : 6;
  const totalPages = Math.ceil(quickActions.length / itemsPerPage);
  const currentActions = quickActions.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePrevious = () => {
    setCurrentPage(prev => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage(prev => Math.min(totalPages - 1, prev + 1));
  };

  const sizeClasses = {
    sm: 'h-16 text-xs',
    md: 'h-20 text-sm',
    lg: 'h-24 text-base'
  };

  const iconSizes = {
    sm: 'h-5 w-5',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <Card className={cn('w-full', className)}>
      {showTitle && (
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">دسترسی سریع</CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-4">
        <div className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          isMobile && 'flex-wrap'
        )}>
          {currentActions.map((action) => {
            const Icon = action.icon;
            const content = (
              <div className={cn(
                'flex flex-col items-center justify-center gap-2 p-3 rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-all duration-200 cursor-pointer group',
                sizeClasses[size],
                action.disabled && 'opacity-50 cursor-not-allowed',
                action.color === 'primary' && 'border-primary/50 bg-primary/5',
                action.color === 'secondary' && 'border-secondary/50 bg-secondary/5'
              )}>
                <div className="relative">
                  <Icon className={cn(
                    iconSizes[size],
                    'text-muted-foreground group-hover:text-primary transition-colors',
                    action.color === 'primary' && 'text-primary',
                    action.color === 'secondary' && 'text-secondary'
                  )} />
                  {action.badge && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {action.badge}
                    </Badge>
                  )}
                </div>
                <div className="text-center">
                  <div className="font-medium group-hover:text-primary transition-colors">
                    {action.label}
                  </div>
                  <div className="text-xs text-muted-foreground hidden sm:block">
                    {action.description}
                  </div>
                </div>
              </div>
            );

            if (action.href) {
              return (
                <a
                  key={action.id}
                  href={action.href}
                  className="flex-1 min-w-0"
                >
                  {content}
                </a>
              );
            }

            return (
              <button
                key={action.id}
                onClick={action.onClick}
                disabled={action.disabled}
                className="flex-1 min-w-0"
              >
                {content}
              </button>
            );
          })}
        </div>

        {/* Pagination for mobile */}
        {isMobile && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevious}
              disabled={currentPage === 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {currentPage + 1} از {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={currentPage === totalPages - 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Compact version for header
export function QuickActionsCompact({ className }: { className?: string }) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();

  const compactActions: QuickAction[] = React.useMemo(() => [
    {
      id: 'add-request',
      label: 'افزودن',
      icon: PlusCircle,
      onClick: () => {
        if (userProfile) {
          window.dispatchEvent(new Event('openAddRequest'));
        } else {
          openAuthModal();
        }
      },
      color: 'primary'
    },
    {
      id: 'search',
      label: 'جستجو',
      icon: Search,
      onClick: () => {
        const searchButton = document.querySelector('[aria-label="جستجو"]') as HTMLButtonElement;
        searchButton?.click();
      }
    },
    {
      id: 'filters',
      label: 'فیلتر',
      icon: Filter,
      onClick: () => {
        console.log('Open filters');
      }
    }
  ], [userProfile, openAuthModal]);

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {compactActions.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            onClick={action.onClick}
            className={cn(
              'h-8 px-2',
              action.color === 'primary' && 'text-primary hover:text-primary'
            )}
          >
            <Icon className="h-4 w-4" />
            <span className="sr-only">{action.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
