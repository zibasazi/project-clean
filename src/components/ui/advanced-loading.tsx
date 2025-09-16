'use client';

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2, RefreshCw, RotateCcw } from 'lucide-react';

const loadingVariants = cva(
  'animate-spin',
  {
    variants: {
      size: {
        sm: 'w-4 h-4',
        default: 'w-6 h-6',
        lg: 'w-8 h-8',
        xl: 'w-12 h-12',
      },
      variant: {
        default: 'text-primary-500',
        secondary: 'text-gray-500',
        white: 'text-white',
        muted: 'text-gray-400',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
);

export interface AdvancedLoadingProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof loadingVariants> {
  text?: string;
  fullScreen?: boolean;
  overlay?: boolean;
  type?: 'spinner' | 'dots' | 'pulse' | 'bounce' | 'wave';
}

const AdvancedLoading: React.FC<AdvancedLoadingProps> = ({
  className,
  size,
  variant,
  text,
  fullScreen = false,
  overlay = false,
  type = 'spinner',
  ...props
}) => {
  const renderSpinner = () => {
    switch (type) {
      case 'dots':
        return (
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        );
      
      case 'pulse':
        return (
          <div className="w-full h-full bg-current rounded-full animate-pulse" />
        );
      
      case 'bounce':
        return (
          <div className="w-full h-full bg-current rounded-full animate-bounce" />
        );
      
      case 'wave':
        return (
          <div className="flex space-x-1">
            <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
            <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
            <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
            <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
          </div>
        );
      
      default:
        return <Loader2 className={loadingVariants({ size, variant })} />;
    }
  };

  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-2', className)} {...props}>
      {renderSpinner()}
      {text && (
        <p className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-900">
        {content}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
};

// Chat-specific loading components
export const ChatLoadingSpinner: React.FC<{ text?: string }> = ({ text = 'در حال بارگذاری...' }) => (
  <div className="flex flex-col items-center justify-center h-full gap-4">
    <div className="relative">
      <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 rounded-full animate-spin border-t-primary-500" />
      <div className="absolute inset-0 w-12 h-12 border-4 border-transparent rounded-full animate-ping border-t-primary-500" />
    </div>
    <p className="text-sm text-gray-500 dark:text-gray-400">{text}</p>
  </div>
);

export const MessageLoadingBubble: React.FC = () => (
  <div className="flex justify-start">
    <div className="max-w-xs bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2">
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  </div>
);

export const ConversationLoadingSkeleton: React.FC = () => (
  <div className="space-y-4 p-4">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="flex items-center space-x-3 animate-pulse">
        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </div>
        <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    ))}
  </div>
);

export { AdvancedLoading, loadingVariants };
