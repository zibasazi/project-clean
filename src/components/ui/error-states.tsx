'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  RefreshCw, 
  Home, 
  Search, 
  PlusCircle,
  Wifi,
  WifiOff,
  Server,
  FileX,
  Users,
  MessageSquare,
  Settings,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  variant?: 'error' | 'warning' | 'info';
}

export function ErrorState({ 
  title = 'خطایی رخ داده است',
  description = 'متأسفانه مشکلی در بارگذاری اطلاعات پیش آمده است.',
  action,
  className,
  variant = 'error'
}: ErrorStateProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-200';
      case 'info':
        return 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200';
      default:
        return 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200';
    }
  };

  const getIcon = () => {
    switch (variant) {
      case 'warning':
        return AlertTriangle;
      case 'info':
        return HelpCircle;
      default:
        return AlertTriangle;
    }
  };

  const Icon = getIcon();

  return (
    <Card className={cn('w-full max-w-md mx-auto', className)}>
      <CardContent className="p-8 text-center">
        <div className="mb-4">
          <Icon className={cn('h-16 w-16 mx-auto', getVariantStyles())} />
        </div>
        <CardTitle className="text-xl font-semibold mb-2">
          {title}
        </CardTitle>
        <p className="text-muted-foreground mb-6">
          {description}
        </p>
        {action && (
          <Button onClick={action.onClick} className="w-full">
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// Network Error
export function NetworkErrorState({ 
  onRetry, 
  className 
}: { 
  onRetry: () => void; 
  className?: string; 
}) {
  return (
    <ErrorState
      title="مشکل اتصال"
      description="لطفاً اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید."
      action={{
        label: 'تلاش مجدد',
        onClick: onRetry
      }}
      variant="warning"
      className={className}
    />
  );
}

// Server Error
export function ServerErrorState({ 
  onRetry, 
  className 
}: { 
  onRetry: () => void; 
  className?: string; 
}) {
  return (
    <ErrorState
      title="خطای سرور"
      description="مشکلی در سرور رخ داده است. لطفاً بعداً تلاش کنید."
      action={{
        label: 'تلاش مجدد',
        onClick: onRetry
      }}
      variant="error"
      className={className}
    />
  );
}

// Not Found Error
export function NotFoundErrorState({ 
  className 
}: { 
  className?: string; 
}) {
  const router = useRouter();

  return (
    <ErrorState
      title="صفحه یافت نشد"
      description="صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است."
      action={{
        label: 'بازگشت به خانه',
        onClick: () => router.push('/')
      }}
      variant="info"
      className={className}
    />
  );
}

// Empty State Components
interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ 
  title,
  description,
  icon: Icon = FileX,
  action,
  className
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center p-8 text-center', className)}>
      <div className="mb-4">
        <Icon className="h-16 w-16 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md">{description}</p>
      {action && (
        <Button onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

// No Requests Empty State
export function NoRequestsEmptyState({ 
  onAddRequest, 
  className 
}: { 
  onAddRequest: () => void; 
  className?: string; 
}) {
  return (
    <EmptyState
      title="هیچ درخواستی یافت نشد"
      description="هنوز هیچ درخواستی ثبت نشده است. اولین درخواست خود را ثبت کنید."
      icon={PlusCircle}
      action={{
        label: 'افزودن درخواست',
        onClick: onAddRequest
      }}
      className={className}
    />
  );
}

// No Search Results Empty State
export function NoSearchResultsEmptyState({ 
  onClearFilters, 
  className 
}: { 
  onClearFilters: () => void; 
  className?: string; 
}) {
  return (
    <EmptyState
      title="نتیجه‌ای یافت نشد"
      description="با فیلترهای انتخاب شده، هیچ نتیجه‌ای یافت نشد. فیلترها را تغییر دهید یا پاک کنید."
      icon={Search}
      action={{
        label: 'پاک کردن فیلترها',
        onClick: onClearFilters
      }}
      className={className}
    />
  );
}

// No Messages Empty State
export function NoMessagesEmptyState({ 
  className 
}: { 
  className?: string; 
}) {
  return (
    <EmptyState
      title="هیچ پیامی وجود ندارد"
      description="هنوز هیچ پیامی دریافت نکرده‌اید."
      icon={MessageSquare}
      className={className}
    />
  );
}

// No Users Empty State
export function NoUsersEmptyState({ 
  className 
}: { 
  className?: string; 
}) {
  return (
    <EmptyState
      title="هیچ کاربری یافت نشد"
      description="در حال حاضر هیچ کاربری در سیستم ثبت نشده است."
      icon={Users}
      className={className}
    />
  );
}

// Retry Mechanism Component
interface RetryMechanismProps {
  onRetry: () => void;
  isLoading?: boolean;
  maxRetries?: number;
  currentRetry?: number;
  className?: string;
}

export function RetryMechanism({ 
  onRetry, 
  isLoading = false,
  maxRetries = 3,
  currentRetry = 0,
  className
}: RetryMechanismProps) {
  const [retryCount, setRetryCount] = React.useState(currentRetry);
  const [isRetrying, setIsRetrying] = React.useState(false);

  const handleRetry = async () => {
    if (retryCount >= maxRetries) return;
    
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  const canRetry = retryCount < maxRetries && !isRetrying && !isLoading;

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">
          {retryCount >= maxRetries ? 'تعداد تلاش‌ها تمام شد' : 'خطا در بارگذاری'}
        </h3>
        <p className="text-muted-foreground">
          {retryCount >= maxRetries 
            ? 'لطفاً بعداً تلاش کنید یا با پشتیبانی تماس بگیرید.'
            : `تلاش ${retryCount + 1} از ${maxRetries}`
          }
        </p>
      </div>
      
      {canRetry && (
        <Button 
          onClick={handleRetry}
          disabled={isRetrying || isLoading}
          className="gap-2"
        >
          <RefreshCw className={cn('h-4 w-4', (isRetrying || isLoading) && 'animate-spin')} />
          {isRetrying || isLoading ? 'در حال تلاش...' : 'تلاش مجدد'}
        </Button>
      )}
    </div>
  );
}

// Error Alert Component
interface ErrorAlertProps {
  error: Error | string;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorAlert({ 
  error, 
  onDismiss, 
  className 
}: ErrorAlertProps) {
  const errorMessage = typeof error === 'string' ? error : error.message;

  return (
    <Alert variant="destructive" className={cn('mb-4', className)}>
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>{errorMessage}</span>
        {onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="h-auto p-1 text-destructive hover:text-destructive"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
