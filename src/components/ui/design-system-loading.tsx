'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'white' | 'gray';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'primary',
  className,
}) => {
  const sizeStyles = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  const colorStyles = {
    primary: 'text-blue-600',
    secondary: 'text-gray-600',
    white: 'text-white',
    gray: 'text-gray-400',
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeStyles[size],
        colorStyles[color],
        className
      )}
    />
  );
};

interface LoadingDotsProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white' | 'gray';
  className?: string;
}

export const LoadingDots: React.FC<LoadingDotsProps> = ({
  size = 'md',
  color = 'primary',
  className,
}) => {
  const sizeStyles = {
    sm: 'w-1 h-1',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
  };

  const colorStyles = {
    primary: 'bg-blue-600',
    secondary: 'bg-gray-600',
    white: 'bg-white',
    gray: 'bg-gray-400',
  };

  return (
    <div
      className={cn(
        'flex items-center space-x-1',
        className
      )}
    >
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={cn(
            'rounded-full animate-pulse',
            sizeStyles[size],
            colorStyles[color]
          )}
          style={{
            animationDelay: `${index * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
};

interface LoadingSkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  width = '100%',
  height = '1rem',
  className,
}) => {
  return (
    <div
      className={cn(
        'animate-pulse bg-gray-200 rounded',
        className
      )}
      style={{
        width,
        height,
      }}
    />
  );
};

interface LoadingCardProps {
  className?: string;
}

export const LoadingCard: React.FC<LoadingCardProps> = ({
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
      }}
    >
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <LoadingSkeleton width={40} height={40} className="rounded-full" />
          <div className="space-y-2 flex-1">
            <LoadingSkeleton width="60%" height={16} />
            <LoadingSkeleton width="40%" height={14} />
          </div>
        </div>
        
        <div className="space-y-2">
          <LoadingSkeleton width="100%" height={16} />
          <LoadingSkeleton width="80%" height={16} />
          <LoadingSkeleton width="90%" height={16} />
        </div>
        
        <div className="flex space-x-2">
          <LoadingSkeleton width={80} height={32} />
          <LoadingSkeleton width={80} height={32} />
        </div>
      </div>
    </div>
  );
};

interface LoadingTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const LoadingTable: React.FC<LoadingTableProps> = ({
  rows = 5,
  columns = 4,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
      }}
    >
      {/* Header */}
      <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
        <div className="flex space-x-4">
          {Array.from({ length: columns }).map((_, index) => (
            <LoadingSkeleton key={index} width={120} height={16} />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4">
            <div className="flex space-x-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <LoadingSkeleton key={colIndex} width={100} height={16} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface LoadingListProps {
  items?: number;
  className?: string;
}

export const LoadingList: React.FC<LoadingListProps> = ({
  items = 5,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200',
        className
      )}
      style={{
        borderRadius: BORDER_RADIUS.lg,
      }}
    >
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="px-6 py-4">
          <div className="flex items-center space-x-4">
            <LoadingSkeleton width={40} height={40} className="rounded-full" />
            <div className="flex-1 space-y-2">
              <LoadingSkeleton width="60%" height={16} />
              <LoadingSkeleton width="40%" height={14} />
            </div>
            <LoadingSkeleton width={80} height={32} />
          </div>
        </div>
      ))}
    </div>
  );
};

interface LoadingButtonProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({
  size = 'md',
  className,
}) => {
  const sizeStyles = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
  };

  return (
    <div
      className={cn(
        'bg-gray-200 rounded-md animate-pulse',
        sizeStyles[size],
        className
      )}
    />
  );
};

interface LoadingTextProps {
  lines?: number;
  className?: string;
}

export const LoadingText: React.FC<LoadingTextProps> = ({
  lines = 3,
  className,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <LoadingSkeleton
          key={index}
          width={index === lines - 1 ? '60%' : '100%'}
          height={16}
        />
      ))}
    </div>
  );
};

interface LoadingOverlayProps {
  children: React.ReactNode;
  loading: boolean;
  text?: string;
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  children,
  loading,
  text = 'در حال بارگذاری...',
  className,
}) => {
  if (!loading) return <>{children}</>;

  return (
    <div className={cn('relative', className)}>
      {children}
      
      <div
        className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10"
        style={{
          borderRadius: BORDER_RADIUS.lg,
        }}
      >
        <div className="flex flex-col items-center space-y-4">
          <LoadingSpinner size="lg" />
          {text && (
            <p
              className="text-gray-600"
              style={{
                ...typography.TYPOGRAPHY_SCALE['body-sm'],
              }}
            >
              {text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface LoadingPageProps {
  text?: string;
  className?: string;
}

export const LoadingPage: React.FC<LoadingPageProps> = ({
  text = 'در حال بارگذاری...',
  className,
}) => {
  return (
    <div
      className={cn(
        'min-h-screen flex items-center justify-center bg-gray-50',
        className
      )}
    >
      <div className="flex flex-col items-center space-y-4">
        <LoadingSpinner size="xl" />
        {text && (
          <p
            className="text-gray-600"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-md'],
            }}
          >
            {text}
          </p>
        )}
      </div>
    </div>
  );
};

// Export all components
export {
};
