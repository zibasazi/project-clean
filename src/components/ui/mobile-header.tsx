'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Menu, 
  Search, 
  Bell, 
  User, 
  Settings, 
  Home,
  PlusCircle,
  MessageSquare,
  Briefcase,
  Star,
  History,
  HelpCircle,
  LogOut,
  ChevronRight,
  MapPin
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useResponsive } from '@/hooks/use-responsive';
import { NotificationBell } from './notification-badge';
import { UserMenu } from './user-menu';
import { ThemeToggle } from './theme-toggle';
import { LocationSelector } from '../location-selector';

interface MobileHeaderProps {
  className?: string;
  onSearchClick?: () => void;
  onAddRequestClick?: () => void;
}

export function MobileHeader({ 
  className, 
  onSearchClick,
  onAddRequestClick 
}: MobileHeaderProps) {
  const { userProfile, loading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  const { isMobile } = useResponsive();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleNavigation = (href: string) => {
    router.push(href);
    setIsMenuOpen(false);
  };

  const handleAction = (action: () => void) => {
    action();
    setIsMenuOpen(false);
  };

  if (!isMobile) {
    return null;
  }

  const menuItems = [
    {
      label: 'خانه',
      icon: Home,
      href: '/',
      description: 'صفحه اصلی'
    },
    {
      label: 'افزودن درخواست',
      icon: PlusCircle,
      onClick: () => {
        if (userProfile) {
          onAddRequestClick?.();
        } else {
          openAuthModal();
        }
      },
      description: 'ثبت نیازمندی جدید',
      color: 'text-primary'
    },
    {
      label: 'جستجو',
      icon: Search,
      onClick: () => {
        onSearchClick?.();
      },
      description: 'جستجوی پیشرفته'
    },
    {
      label: 'کسب‌وکارها',
      icon: Briefcase,
      href: '/businesses',
      description: 'مشاهده کسب‌وکارها'
    },
    {
      label: 'چت',
      icon: MessageSquare,
      href: '/chat',
      description: 'پیام‌ها و گفتگوها',
      badge: '5'
    },
    {
      label: 'علاقه‌مندی‌ها',
      icon: Star,
      href: '/favorites',
      description: 'درخواست‌های ذخیره شده',
      badge: 'جدید'
    },
    {
      label: 'تاریخچه',
      icon: History,
      href: '/history',
      description: 'فعالیت‌های اخیر'
    }
  ];

  const userMenuItems = userProfile ? [
    {
      label: 'پروفایل',
      icon: User,
      href: '/profile',
      description: 'مدیریت پروفایل'
    },
    {
      label: 'داشبورد',
      icon: Settings,
      href: userProfile.role === 'admin' || userProfile.role === 'super-admin' 
        ? '/admin/dashboard' 
        : '/dashboard',
      description: 'پنل کاربری'
    },
    {
      label: 'تنظیمات',
      icon: Settings,
      href: '/settings',
      description: 'تنظیمات حساب کاربری'
    }
  ] : [];

  const adminMenuItems = (userProfile?.role === 'admin' || userProfile?.role === 'super-admin') ? [
    {
      label: 'پنل مدیریت',
      icon: Settings,
      href: '/admin/dashboard',
      description: 'مدیریت سیستم',
      color: 'text-blue-600'
    }
  ] : [];

  return (
    <div className={cn('sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-md', className)} dir="rtl">
      <div className="flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-lg font-bold p-0 h-auto"
            onClick={() => router.push('/')}
            aria-label="برو به صفحه اصلی"
          >
            نیازفایندر
          </Button>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1">
          {/* Search */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onSearchClick}
            className="h-10 w-10 touch-manipulation"
            aria-label="جستجو در نیازمندی‌ها"
            title="جستجو"
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Location Selector */}
          <LocationSelector>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 touch-manipulation"
              aria-label="انتخاب مکان"
              title="انتخاب مکان"
            >
              <MapPin className="h-5 w-5" />
            </Button>
          </LocationSelector>

          {/* Notifications */}
          <NotificationBell className="h-10 w-10" />

          {/* User Menu or Login */}
          {loading ? (
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
          ) : userProfile ? (
            <UserMenu 
              showLabel={false} 
              size="sm" 
              className="h-10 w-10 p-0"
            />
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={openAuthModal}
              className="h-10 w-10 touch-manipulation"
              aria-label="ورود به حساب کاربری"
              title="ورود"
            >
              <User className="h-5 w-5" />
            </Button>
          )}

          {/* Main Menu */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 touch-manipulation"
                aria-label="باز کردن منوی اصلی"
                title="منو"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-0" dir="rtl">
              <SheetHeader className="p-4 border-b">
                <SheetTitle className="text-right">منوی اصلی</SheetTitle>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto">
                {/* Quick Actions */}
                <div className="p-4">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">
                    دسترسی سریع
                  </h3>
                  <div className="space-y-1">
                    {menuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Button
                          key={item.label}
                          variant="ghost"
                          className={cn(
                            'w-full justify-start h-auto p-4 text-right touch-manipulation',
                            item.color
                          )}
                          onClick={() => {
                            if (item.href) {
                              handleNavigation(item.href);
                            } else if (item.onClick) {
                              handleAction(item.onClick);
                            }
                          }}
                          aria-label={item.description}
                        >
                          <div className="flex items-center gap-3 w-full">
                            <Icon className="h-5 w-5 flex-shrink-0" />
                            <div className="flex-1 text-right">
                              <div className="font-medium">{item.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {item.description}
                              </div>
                            </div>
                            {item.badge && (
                              <Badge variant="secondary" className="text-xs">
                                {item.badge}
                              </Badge>
                            )}
                            {item.href && (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <Separator />

                {/* User Section */}
                {userProfile && (
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      حساب کاربری
                    </h3>
                    <div className="space-y-1">
                      {userMenuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Button
                            key={item.label}
                            variant="ghost"
                            className="w-full justify-start h-auto p-4 text-right touch-manipulation"
                            onClick={() => handleNavigation(item.href!)}
                            aria-label={item.description}
                          >
                            <div className="flex items-center gap-3 w-full">
                              <Icon className="h-5 w-5 flex-shrink-0" />
                              <div className="flex-1 text-right">
                                <div className="font-medium">{item.label}</div>
                                <div className="text-xs text-muted-foreground">
                                  {item.description}
                                </div>
                              </div>
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Admin Section */}
                {adminMenuItems.length > 0 && (
                  <>
                    <Separator />
                    <div className="p-4">
                      <h3 className="text-sm font-medium text-muted-foreground mb-3">
                        مدیریت
                      </h3>
                      <div className="space-y-1">
                        {adminMenuItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Button
                              key={item.label}
                              variant="ghost"
                              className={cn(
                                'w-full justify-start h-auto p-4 text-right touch-manipulation',
                                item.color
                              )}
                              onClick={() => handleNavigation(item.href!)}
                              aria-label={item.description}
                            >
                              <div className="flex items-center gap-3 w-full">
                                <Icon className="h-5 w-5 flex-shrink-0" />
                                <div className="flex-1 text-right">
                                  <div className="font-medium">{item.label}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {item.description}
                                  </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              </div>
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                {/* Settings */}
                <div className="p-4">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">
                    تنظیمات
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2">
                      <span className="text-sm">حالت نمایش</span>
                      <ThemeToggle />
                    </div>
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-auto p-4 text-right touch-manipulation"
                      onClick={() => handleNavigation('/help')}
                      aria-label="راهنمای استفاده از سایت"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <HelpCircle className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 text-right">
                          <div className="font-medium">راهنما</div>
                          <div className="text-xs text-muted-foreground">
                            راهنمای استفاده از سایت
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
