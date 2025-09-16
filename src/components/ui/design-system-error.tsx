'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { DesignSystemButton } from '@/components/ui/design-system-button';
import { AlertTriangle, RefreshCw, Home, ArrowLeft, Bug, Wifi, WifiOff } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.props.onError?.(error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent
          error={this.state.error!}
          resetError={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

export const DefaultErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  resetError,
}) => {
  return (
    <ErrorPage
      title="خطایی رخ داده است"
      message="متأسفانه خطایی در سیستم رخ داده است. لطفاً صفحه را مجدداً بارگذاری کنید."
      error={error.message}
      actions={[
        {
          label: 'تلاش مجدد',
          onClick: resetError,
          variant: 'primary' as const,
        },
        {
          label: 'بازگشت به خانه',
          onClick: () => window.location.href = '/',
          variant: 'outline' as const,
        },
      ]}
    />
  );
};

interface ErrorPageProps {
  title: string;
  message: string;
  error?: string;
  icon?: React.ReactNode;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  }>;
  className?: string;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  title,
  message,
  error,
  icon = <AlertTriangle className="w-16 h-16 text-red-500" />,
  actions = [],
  className,
}) => {
  return (
    <div
      className={cn(
        'min-h-screen flex items-center justify-center bg-gray-50 px-4',
        className
      )}
    >
      <div
        className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center"
        style={{
          borderRadius: BORDER_RADIUS['2xl'],
          boxShadow: SHADOWS['2xl'],
        }}
      >
        <div className="flex justify-center mb-6">
          {icon}
        </div>
        
        <h1
          className="text-2xl font-bold text-gray-900 mb-4"
          style={{
            ...typography.TYPOGRAPHY_SCALE['heading-xl'],
          }}
        >
          {title}
        </h1>
        
        <p
          className="text-gray-600 mb-6"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-md'],
          }}
        >
          {message}
        </p>
        
        {error && (
          <details className="mb-6 text-left">
            <summary
              className="cursor-pointer text-sm text-gray-500 hover:text-gray-700"
              style={{
                ...typography.TYPOGRAPHY_SCALE['body-sm'],
              }}
            >
              جزئیات خطا
            </summary>
            <pre
              className="mt-2 p-3 bg-gray-100 rounded-md text-xs text-gray-700 overflow-auto"
              style={{
                borderRadius: BORDER_RADIUS.md,
                ...typography.TYPOGRAPHY_SCALE['body-xs'],
              }}
            >
              {error}
            </pre>
          </details>
        )}
        
        {actions.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {actions.map((action, index) => (
              <DesignSystemButton
                key={index}
                variant={action.variant || 'primary'}
                onClick={action.onClick}
                className="w-full sm:w-auto"
              >
                {action.label}
              </DesignSystemButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ErrorCardProps {
  title: string;
  message: string;
  error?: string;
  icon?: React.ReactNode;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  }>;
  className?: string;
}

export const ErrorCard: React.FC<ErrorCardProps> = ({
  title,
  message,
  error,
  icon = <AlertTriangle className="w-8 h-8 text-red-500" />,
  actions = [],
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-red-200 p-6',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
        boxShadow: SHADOWS.sm,
      }}
    >
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          {icon}
        </div>
        
        <div className="flex-1">
          <h3
            className="text-lg font-semibold text-gray-900 mb-2"
            style={{
              ...typography.TYPOGRAPHY_SCALE['heading-md'],
            }}
          >
            {title}
          </h3>
          
          <p
            className="text-gray-600 mb-4"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-md'],
            }}
          >
            {message}
          </p>
          
          {error && (
            <details className="mb-4">
              <summary
                className="cursor-pointer text-sm text-gray-500 hover:text-gray-700"
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                جزئیات خطا
              </summary>
              <pre
                className="mt-2 p-3 bg-gray-100 rounded-md text-xs text-gray-700 overflow-auto"
                style={{
                  borderRadius: BORDER_RADIUS.md,
                  ...typography.TYPOGRAPHY_SCALE['body-xs'],
                }}
              >
                {error}
              </pre>
            </details>
          )}
          
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action, index) => (
                <DesignSystemButton
                  key={index}
                  variant={action.variant || 'primary'}
                  size="sm"
                  onClick={action.onClick}
                >
                  {action.label}
                </DesignSystemButton>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface NetworkErrorProps {
  onRetry?: () => void;
  className?: string;
}

export const NetworkError: React.FC<NetworkErrorProps> = ({
  onRetry,
  className,
}) => {
  return (
    <ErrorPage
      title="خطای اتصال"
      message="اتصال به اینترنت برقرار نیست. لطفاً اتصال خود را بررسی کنید."
      icon={<WifiOff className="w-16 h-16 text-orange-500" />}
      actions={[
        {
          label: 'تلاش مجدد',
          onClick: onRetry || (() => window.location.reload()),
          variant: 'primary' as const,
        },
        {
          label: 'بازگشت به خانه',
          onClick: () => window.location.href = '/',
          variant: 'outline' as const,
        },
      ]}
      className={className}
    />
  );
};

interface NotFoundErrorProps {
  title?: string;
  message?: string;
  onGoHome?: () => void;
  onGoBack?: () => void;
  className?: string;
}

export const NotFoundError: React.FC<NotFoundErrorProps> = ({
  title = 'صفحه یافت نشد',
  message = 'صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.',
  onGoHome,
  onGoBack,
  className,
}) => {
  return (
    <ErrorPage
      title={title}
      message={message}
      icon={<Bug className="w-16 h-16 text-gray-500" />}
      actions={[
        ...(onGoBack ? [{
          label: 'بازگشت',
          onClick: onGoBack,
          variant: 'outline' as const,
        }] : []),
        {
          label: 'بازگشت به خانه',
          onClick: onGoHome || (() => window.location.href = '/'),
          variant: 'primary' as const,
        },
      ]}
      className={className}
    />
  );
};

interface ServerErrorProps {
  onRetry?: () => void;
  className?: string;
}

export const ServerError: React.FC<ServerErrorProps> = ({
  onRetry,
  className,
}) => {
  return (
    <ErrorPage
      title="خطای سرور"
      message="خطایی در سرور رخ داده است. لطفاً بعداً تلاش کنید."
      icon={<AlertTriangle className="w-16 h-16 text-red-500" />}
      actions={[
        {
          label: 'تلاش مجدد',
          onClick: onRetry || (() => window.location.reload()),
          variant: 'primary' as const,
        },
        {
          label: 'بازگشت به خانه',
          onClick: () => window.location.href = '/',
          variant: 'outline' as const,
        },
      ]}
      className={className}
    />
  );
};

interface ErrorToastProps {
  title: string;
  message: string;
  type?: 'error' | 'warning' | 'info';
  onClose?: () => void;
  className?: string;
}

export const ErrorToast: React.FC<ErrorToastProps> = ({
  title,
  message,
  type = 'error',
  onClose,
  className,
}) => {
  const typeStyles = {
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const typeIcons = {
    error: <AlertTriangle className="w-5 h-5 text-red-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    info: <AlertTriangle className="w-5 h-5 text-blue-500" />,
  };

  return (
    <div
      className={cn(
        'flex items-start space-x-3 p-4 rounded-lg border',
        typeStyles[type],
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
      }}
    >
      <div className="flex-shrink-0">
        {typeIcons[type]}
      </div>
      
      <div className="flex-1">
        <h4
          className="font-semibold mb-1"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
        >
          {title}
        </h4>
        
        <p
          className="text-sm"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
        >
          {message}
        </p>
      </div>
      
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors duration-200"
        >
          <span className="sr-only">بستن</span>
          ×
        </button>
      )}
    </div>
  );
};

// Export all components
export {
};
