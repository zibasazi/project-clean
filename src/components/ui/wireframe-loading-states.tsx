/**
 * Wireframe Loading States Components with Golden Ratio Proportions
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Loader2, 
  RefreshCw, 
  RotateCw, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  XCircle2, 
  AlertTriangle, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle
} from 'lucide-react';

// Loading State Variants
type LoadingVariant = 'default' | 'compact' | 'extended' | 'minimal';
type LoadingType = 'spinner' | 'skeleton' | 'progress' | 'pulse' | 'wave' | 'dots' | 'bars' | 'ring';
type LoadingSize = 'sm' | 'md' | 'lg' | 'xl';

// Wireframe Loading States Props
interface WireframeLoadingStatesProps extends WireframeProps {
  type: LoadingType;
  size?: LoadingSize;
  message?: string;
  progress?: number;
  showPercentage?: boolean;
  className?: string;
}

// Wireframe Loading Spinner Component
export const WireframeLoadingSpinner: React.FC<WireframeLoadingStatesProps> = ({
  type = 'spinner',
  size = 'md',
  message,
  className,
  ...props
}) => {
  const spinnerClasses = cn(
    'flex flex-col items-center justify-center space-y-4',
    className
  );

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const getSpinnerIcon = () => {
    switch (type) {
      case 'spinner':
        return <Loader2 className={cn('animate-spin', sizeClasses[size])} />;
      case 'pulse':
        return <RefreshCw className={cn('animate-pulse', sizeClasses[size])} />;
      case 'wave':
        return <RotateCw className={cn('animate-bounce', sizeClasses[size])} />;
      case 'dots':
        return (
          <div className="flex space-x-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={cn(
                  'bg-primary rounded-full animate-pulse',
                  size === 'sm' ? 'w-1 h-1' : size === 'md' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-4 h-4'
                )}
                style={{
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: '1s',
                }}
              />
            ))}
          </div>
        );
      case 'bars':
        return (
          <div className="flex space-x-1">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  'bg-primary rounded-sm animate-pulse',
                  size === 'sm' ? 'w-1 h-4' : size === 'md' ? 'w-2 h-6' : size === 'lg' ? 'w-3 h-8' : 'w-4 h-10'
                )}
                style={{
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.8s',
                }}
              />
            ))}
          </div>
        );
      case 'ring':
        return (
          <div className={cn(
            'border-2 border-primary border-t-transparent rounded-full animate-spin',
            sizeClasses[size]
          )} />
        );
      default:
        return <Loader2 className={cn('animate-spin', sizeClasses[size])} />;
    }
  };

  return (
    <div className={spinnerClasses} {...props}>
      {getSpinnerIcon()}
      {message && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {message}
        </p>
      )}
    </div>
  );
};

// Wireframe Loading Skeleton Component
export const WireframeLoadingSkeleton: React.FC<{
  variant?: 'text' | 'rectangular' | 'circular' | 'card' | 'list' | 'table';
  width?: string | number;
  height?: string | number;
  className?: string;
}> = ({
  variant = 'text',
  width,
  height,
  className
}) => {
  const skeletonClasses = cn(
    'bg-gray-200 dark:bg-gray-700 animate-pulse rounded',
    {
      'h-4': variant === 'text' && !height,
      'h-32': variant === 'rectangular' && !height,
      'h-12 w-12 rounded-full': variant === 'circular' && !width && !height,
      'h-48': variant === 'card' && !height,
      'h-16': variant === 'list' && !height,
      'h-8': variant === 'table' && !height,
    },
    className
  );

  const style = {
    width: width || '100%',
    height: height || undefined,
  };

  return <div className={skeletonClasses} style={style} />;
};

// Wireframe Loading Progress Component
export const WireframeLoadingProgress: React.FC<{
  progress: number;
  showPercentage?: boolean;
  message?: string;
  className?: string;
}> = ({
  progress,
  showPercentage = true,
  message,
  className
}) => {
  const progressClasses = cn(
    'w-full space-y-2',
    className
  );

  return (
    <div className={progressClasses}>
      {message && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {message}
        </p>
      )}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
      {showPercentage && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {Math.round(progress)}%
        </p>
      )}
    </div>
  );
};

// Wireframe Loading Card Component
export const WireframeLoadingCard: React.FC<{
  className?: string;
}> = ({ className }) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-4',
    className
  );

  return (
    <div className={cardClasses}>
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        <WireframeLoadingSkeleton variant="circular" width={40} height={40} />
        <div className="flex-1 space-y-2">
          <WireframeLoadingSkeleton variant="text" width="60%" />
          <WireframeLoadingSkeleton variant="text" width="40%" />
        </div>
      </div>
      <WireframeLoadingSkeleton variant="rectangular" height={120} />
      <div className="space-y-2">
        <WireframeLoadingSkeleton variant="text" width="100%" />
        <WireframeLoadingSkeleton variant="text" width="80%" />
        <WireframeLoadingSkeleton variant="text" width="60%" />
      </div>
    </div>
  );
};

// Wireframe Loading List Component
export const WireframeLoadingList: React.FC<{
  items?: number;
  className?: string;
}> = ({ items = 5, className }) => {
  const listClasses = cn(
    'space-y-4',
    className
  );

  return (
    <div className={listClasses}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="flex items-center space-x-3 rtl:space-x-reverse">
          <WireframeLoadingSkeleton variant="circular" width={40} height={40} />
          <div className="flex-1 space-y-2">
            <WireframeLoadingSkeleton variant="text" width="70%" />
            <WireframeLoadingSkeleton variant="text" width="50%" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Wireframe Loading Table Component
export const WireframeLoadingTable: React.FC<{
  rows?: number;
  columns?: number;
  className?: string;
}> = ({ rows = 5, columns = 4, className }) => {
  const tableClasses = cn(
    'w-full',
    className
  );

  return (
    <div className={tableClasses}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index} className="px-4 py-3 text-right">
                  <WireframeLoadingSkeleton variant="text" width="80%" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex} className="border-b border-gray-200 dark:border-gray-700">
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <td key={colIndex} className="px-4 py-3">
                    <WireframeLoadingSkeleton variant="text" width="90%" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Wireframe Loading Page Component
export const WireframeLoadingPage: React.FC<{
  message?: string;
  className?: string;
}> = ({ message = 'در حال بارگذاری...', className }) => {
  const pageClasses = cn(
    'min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900',
    className
  );

  return (
    <div className={pageClasses}>
      <div className="text-center space-y-4">
        <WireframeLoadingSpinner type="spinner" size="lg" />
        <p className="text-lg text-gray-600 dark:text-gray-400">
          {message}
        </p>
      </div>
    </div>
  );
};

export default WireframeLoadingSpinner;
