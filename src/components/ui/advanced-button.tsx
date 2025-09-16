'use client';

import React, { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95',
  {
    variants: {
      variant: {
        default: 'bg-primary-500 text-white hover:bg-primary-600 focus-visible:ring-primary-500 shadow-sm',
        destructive: 'bg-error-500 text-white hover:bg-error-600 focus-visible:ring-error-500 shadow-sm',
        outline: 'border border-gray-300 bg-transparent hover:bg-gray-50 focus-visible:ring-gray-500 dark:border-gray-600 dark:hover:bg-gray-800',
        secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 focus-visible:ring-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700',
        ghost: 'hover:bg-gray-100 focus-visible:ring-gray-500 dark:hover:bg-gray-800',
        link: 'text-primary-500 underline-offset-4 hover:underline focus-visible:ring-primary-500',
        chat: 'bg-chat-sent text-white hover:bg-chat-sentDark focus-visible:ring-chat-sent shadow-lg',
        chatSecondary: 'bg-chat-received text-gray-900 hover:bg-gray-200 focus-visible:ring-gray-500 dark:bg-chat-receivedDark dark:text-white dark:hover:bg-gray-600',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-12 rounded-lg px-8 text-base',
        xl: 'h-14 rounded-xl px-10 text-lg',
        icon: 'h-10 w-10',
        iconSm: 'h-8 w-8',
        iconLg: 'h-12 w-12',
      },
      animation: {
        none: '',
        pulse: 'animate-pulse',
        bounce: 'animate-bounce',
        ping: 'animate-ping',
        spin: 'animate-spin',
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      animation: 'none',
    },
  }
);

export interface AdvancedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  gradient?: boolean;
}

const AdvancedButton = forwardRef<HTMLButtonElement, AdvancedButtonProps>(
  ({
    className,
    variant,
    size,
    animation,
    loading = false,
    loadingText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    gradient = false,
    children,
    disabled,
    ...props
  }, ref) => {
    const isDisabled = disabled || loading;
    
    const buttonContent = loading ? (
      <>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        {loadingText || 'Loading...'}
      </>
    ) : (
      <>
        {leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="ml-2">{rightIcon}</span>}
      </>
    );

    return (
      <button
        className={cn(
          buttonVariants({ variant, size, animation, className }),
          fullWidth && 'w-full',
          gradient && 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700',
          isDisabled && 'cursor-not-allowed opacity-50',
        )}
        disabled={isDisabled}
        ref={ref}
        {...props}
      >
        {buttonContent}
      </button>
    );
  }
);

AdvancedButton.displayName = 'AdvancedButton';

export { AdvancedButton, buttonVariants };
