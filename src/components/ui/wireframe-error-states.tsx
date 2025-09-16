/**
 * Wireframe Error States Components with Golden Ratio Proportions
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  AlertCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  XCircle2, 
  AlertCircle2, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle,
  RefreshCw,
  Home,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Wifi,
  WifiOff,
  Signal,
  Battery,
  Clock,
  Check,
  X,
  Plus,
  Minus,
  Equal,
  Divide,
  Percent,
  Hash,
  AtSign,
  DollarSign,
  Euro,
  Pound,
  Yen,
  Rupee,
  Bitcoin,
  CreditCard,
  Banknote,
  Coins,
  Wallet,
  ShoppingCart,
  ShoppingBag,
  Package,
  Truck,
  Building,
  Store,
  Factory,
  Warehouse,
  Office,
  School,
  Hospital,
  Church,
  Mosque,
  Temple,
  Synagogue,
  Library,
  Museum,
  Theater,
  Cinema,
  Stadium,
  Park,
  Garden,
  Tree,
  Flower,
  Leaf,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Thermometer,
  Droplets,
  Umbrella,
  SunIcon,
  MoonIcon,
  CloudIcon,
  CloudRainIcon,
  CloudSnowIcon,
  CloudLightningIcon,
  WindIcon,
  ThermometerIcon,
  DropletsIcon,
  UmbrellaIcon
} from 'lucide-react';

// Error State Variants
type ErrorVariant = 'default' | 'compact' | 'extended' | 'minimal';
type ErrorType = 'error' | 'warning' | 'info' | 'success' | 'network' | 'notFound' | 'unauthorized' | 'forbidden' | 'server' | 'timeout';
type ErrorSize = 'sm' | 'md' | 'lg' | 'xl';

// Wireframe Error States Props
interface WireframeErrorStatesProps extends WireframeProps {
  type: ErrorType;
  size?: ErrorSize;
  title?: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  className?: string;
}

// Wireframe Error State Component
export const WireframeErrorState: React.FC<WireframeErrorStatesProps> = ({
  type = 'error',
  size = 'md',
  title,
  message,
  action,
  onRetry,
  onGoHome,
  onGoBack,
  className,
  ...props
}) => {
  const errorClasses = cn(
    'flex flex-col items-center justify-center space-y-4 text-center',
    className
  );

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
  };

  const getErrorIcon = () => {
    switch (type) {
      case 'error':
        return <XCircle className={cn('text-red-500', sizeClasses[size])} />;
      case 'warning':
        return <AlertTriangle className={cn('text-yellow-500', sizeClasses[size])} />;
      case 'info':
        return <Info className={cn('text-blue-500', sizeClasses[size])} />;
      case 'success':
        return <CheckCircle className={cn('text-green-500', sizeClasses[size])} />;
      case 'network':
        return <WifiOff className={cn('text-red-500', sizeClasses[size])} />;
      case 'notFound':
        return <AlertCircle className={cn('text-gray-500', sizeClasses[size])} />;
      case 'unauthorized':
        return <Lock className={cn('text-red-500', sizeClasses[size])} />;
      case 'forbidden':
        return <Shield className={cn('text-red-500', sizeClasses[size])} />;
      case 'server':
        return <Server className={cn('text-red-500', sizeClasses[size])} />;
      case 'timeout':
        return <Clock className={cn('text-yellow-500', sizeClasses[size])} />;
      default:
        return <AlertCircle className={cn('text-red-500', sizeClasses[size])} />;
    }
  };

  const getDefaultTitle = () => {
    switch (type) {
      case 'error':
        return 'خطا';
      case 'warning':
        return 'هشدار';
      case 'info':
        return 'اطلاعات';
      case 'success':
        return 'موفقیت';
      case 'network':
        return 'خطای شبکه';
      case 'notFound':
        return 'صفحه یافت نشد';
      case 'unauthorized':
        return 'عدم دسترسی';
      case 'forbidden':
        return 'دسترسی ممنوع';
      case 'server':
        return 'خطای سرور';
      case 'timeout':
        return 'زمان انقضا';
      default:
        return 'خطا';
    }
  };

  const getDefaultMessage = () => {
    switch (type) {
      case 'error':
        return 'متأسفانه خطایی رخ داده است. لطفاً دوباره تلاش کنید.';
      case 'warning':
        return 'هشدار: این عمل ممکن است عواقبی داشته باشد.';
      case 'info':
        return 'اطلاعات مهمی وجود دارد که باید بدانید.';
      case 'success':
        return 'عملیات با موفقیت انجام شد.';
      case 'network':
        return 'اتصال به اینترنت برقرار نیست. لطفاً اتصال خود را بررسی کنید.';
      case 'notFound':
        return 'صفحه مورد نظر یافت نشد. ممکن است حذف شده یا آدرس تغییر کرده باشد.';
      case 'unauthorized':
        return 'شما مجاز به دسترسی به این بخش نیستید.';
      case 'forbidden':
        return 'دسترسی به این بخش ممنوع است.';
      case 'server':
        return 'خطای داخلی سرور. لطفاً بعداً تلاش کنید.';
      case 'timeout':
        return 'زمان درخواست به پایان رسید. لطفاً دوباره تلاش کنید.';
      default:
        return 'خطایی رخ داده است.';
    }
  };

  return (
    <div className={errorClasses} {...props}>
      {getErrorIcon()}
      
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title || getDefaultTitle()}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
          {message || getDefaultMessage()}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {action && (
          <button
            onClick={action.onClick}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors duration-200"
          >
            {action.label}
          </button>
        )}
        
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            تلاش مجدد
          </button>
        )}
        
        {onGoHome && (
          <button
            onClick={onGoHome}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            صفحه اصلی
          </button>
        )}
        
        {onGoBack && (
          <button
            onClick={onGoBack}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            بازگشت
          </button>
        )}
      </div>
    </div>
  );
};

// Wireframe Error Page Component
export const WireframeErrorPage: React.FC<{
  type?: ErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  className?: string;
}> = ({
  type = 'error',
  title,
  message,
  onRetry,
  onGoHome,
  onGoBack,
  className
}) => {
  const pageClasses = cn(
    'min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4',
    className
  );

  return (
    <div className={pageClasses}>
      <WireframeErrorState
        type={type}
        size="xl"
        title={title}
        message={message}
        onRetry={onRetry}
        onGoHome={onGoHome}
        onGoBack={onGoBack}
      />
    </div>
  );
};

// Wireframe Error Card Component
export const WireframeErrorCard: React.FC<{
  type?: ErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}> = ({
  type = 'error',
  title,
  message,
  onRetry,
  className
}) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6',
    className
  );

  return (
    <div className={cardClasses}>
      <WireframeErrorState
        type={type}
        size="md"
        title={title}
        message={message}
        onRetry={onRetry}
      />
    </div>
  );
};

// Wireframe Error Toast Component
export const WireframeErrorToast: React.FC<{
  type?: ErrorType;
  title?: string;
  message?: string;
  onDismiss?: () => void;
  className?: string;
}> = ({
  type = 'error',
  title,
  message,
  onDismiss,
  className
}) => {
  const toastClasses = cn(
    'fixed top-4 right-4 z-50 max-w-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4',
    className
  );

  const getErrorIcon = () => {
    switch (type) {
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  return (
    <div className={toastClasses}>
      <div className="flex items-start space-x-3 rtl:space-x-reverse">
        {getErrorIcon()}
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              {title}
            </h4>
          )}
          {message && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {message}
            </p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default WireframeErrorState;
