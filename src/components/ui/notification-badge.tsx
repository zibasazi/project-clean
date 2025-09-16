'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, X, Check, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResponsive } from '@/hooks/use-responsive';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface NotificationBadgeProps {
  notifications?: Notification[];
  unreadCount?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
  maxCount?: number;
  onClick?: () => void;
}

export function NotificationBadge({
  notifications = [],
  unreadCount = 0,
  className,
  size = 'md',
  showCount = true,
  maxCount = 99,
  onClick
}: NotificationBadgeProps) {
  const { isMobile } = useResponsive();
  const [isVisible, setIsVisible] = React.useState(true);

  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const badgeSizes = {
    sm: 'h-4 w-4 text-xs',
    md: 'h-5 w-5 text-xs',
    lg: 'h-6 w-6 text-sm'
  };

  const displayCount = unreadCount > maxCount ? `${maxCount}+` : unreadCount.toString();

  if (!isVisible || unreadCount === 0) {
    return null;
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'relative',
          sizeClasses[size],
          className
        )}
        onClick={onClick}
        aria-label={`${unreadCount} اعلان خوانده نشده`}
      >
        <Bell className={iconSizes[size]} />
        {showCount && unreadCount > 0 && (
          <Badge
            variant="destructive"
            className={cn(
              'absolute -top-1 -right-1 flex items-center justify-center p-0 min-w-0',
              badgeSizes[size]
            )}
          >
            {displayCount}
          </Badge>
        )}
      </Button>
    </div>
  );
}

// Notification Dropdown Component
interface NotificationDropdownProps {
  notifications: Notification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  className?: string;
}

export function NotificationDropdown({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  className
}: NotificationDropdownProps) {
  const unreadCount = notifications.filter(n => !n.read).length;
  const [isOpen, setIsOpen] = React.useState(false);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <Bell className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <X className="h-4 w-4 text-red-600" />;
      default:
        return <Bell className="h-4 w-4 text-blue-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-l-green-500 bg-green-50 dark:bg-green-950';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'error':
        return 'border-l-red-500 bg-red-50 dark:bg-red-950';
      default:
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950';
    }
  };

  return (
    <div className="relative">
      <NotificationBadge
        unreadCount={unreadCount}
        onClick={() => setIsOpen(!isOpen)}
        className={className}
      />
      
      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-80 bg-background border rounded-lg shadow-lg z-50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">اعلان‌ها</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onMarkAllAsRead}
                    className="text-xs"
                  >
                    <CheckCheck className="h-3 w-3 me-1" />
                    همه را خوانده شده
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearAll}
                  className="text-xs text-destructive"
                >
                  پاک کردن همه
                </Button>
              </div>
            </div>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                هیچ اعلانی وجود ندارد
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'p-4 border-l-4 border-b hover:bg-muted/50 cursor-pointer transition-colors',
                    getNotificationColor(notification.type),
                    !notification.read && 'bg-muted/30'
                  )}
                  onClick={() => onMarkAsRead?.(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{notification.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {notification.timestamp.toLocaleDateString('fa-IR')}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0 mt-1" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Notification Bell with Dropdown
export function NotificationBell({ className }: { className?: string }) {
  const [notifications, setNotifications] = React.useState<Notification[]>([
    {
      id: '1',
      title: 'درخواست جدید',
      message: 'یک درخواست جدید در دسته‌بندی شما ثبت شده است',
      type: 'info',
      timestamp: new Date(),
      read: false
    },
    {
      id: '2',
      title: 'پاسخ دریافت شد',
      message: 'پاسخ شما به درخواست "طراحی وب‌سایت" دریافت شد',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false
    },
    {
      id: '3',
      title: 'یادآوری',
      message: 'درخواست شما در 2 ساعت آینده منقضی می‌شود',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: true
    }
  ]);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  return (
    <NotificationDropdown
      notifications={notifications}
      onMarkAsRead={handleMarkAsRead}
      onMarkAllAsRead={handleMarkAllAsRead}
      onClearAll={handleClearAll}
      className={className}
    />
  );
}
