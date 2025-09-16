'use client';

import React, { forwardRef, useState, useRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Search, X, AlertCircle, CheckCircle } from 'lucide-react';

const inputVariants = cva(
  'flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:ring-offset-gray-900 dark:placeholder:text-gray-400 dark:focus-visible:ring-primary-400 transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'border-gray-300 focus:border-primary-500',
        error: 'border-error-500 focus:border-error-500 focus:ring-error-500',
        success: 'border-success-500 focus:border-success-500 focus:ring-success-500',
        warning: 'border-warning-500 focus:border-warning-500 focus:ring-warning-500',
        chat: 'border-gray-200 bg-gray-50 focus:border-primary-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:focus:bg-gray-700',
      },
      size: {
        default: 'h-10 px-3 py-2',
        sm: 'h-8 px-2 py-1 text-xs',
        lg: 'h-12 px-4 py-3 text-base',
        xl: 'h-14 px-5 py-4 text-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface AdvancedInputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {
  label?: string;
  error?: string;
  success?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  loading?: boolean;
  fullWidth?: boolean;
  messageInput?: boolean;
  onSend?: () => void;
}

const AdvancedInput = forwardRef<HTMLInputElement, AdvancedInputProps>(
  ({
    className,
    variant,
    size,
    type = 'text',
    label,
    error,
    success,
    helperText,
    leftIcon,
    rightIcon,
    clearable = false,
    onClear,
    loading = false,
    fullWidth = false,
    messageInput = false,
    onSend,
    value,
    onChange,
    ...props
  }, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
    
    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;
    const hasValue = value && String(value).length > 0;
    const canClear = clearable && hasValue && !props.disabled;
    
    const handleClear = () => {
      if (onClear) {
        onClear();
      }
    };
    
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (messageInput && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (onSend) {
          onSend();
        }
      }
    };

    const getStatusIcon = () => {
      if (loading) {
        return <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-primary-500" />;
      }
      if (error) {
        return <AlertCircle className="h-4 w-4 text-error-500" />;
      }
      if (success) {
        return <CheckCircle className="h-4 w-4 text-success-500" />;
      }
      return null;
    };

    const getRightIcon = () => {
      if (getStatusIcon()) {
        return getStatusIcon();
      }
      if (isPassword) {
        return (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        );
      }
      if (canClear) {
        return (
          <button
            type="button"
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            <X className="h-4 w-4" />
          </button>
        );
      }
      if (rightIcon) {
        return rightIcon;
      }
      return null;
    };

    return (
      <div className={cn('space-y-1', fullWidth && 'w-full')}>
        {label && (
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}
          
          <input
            type={inputType}
            className={cn(
              inputVariants({ variant, size, className }),
              leftIcon && 'pl-10',
              (getRightIcon() || rightIcon) && 'pr-10',
              messageInput && 'pr-16',
              isFocused && 'ring-2 ring-primary-500',
            )}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyPress={handleKeyPress}
            ref={ref}
            {...props}
          />
          
          {(getRightIcon() || rightIcon) && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              {getRightIcon()}
            </div>
          )}
          
          {messageInput && onSend && (
            <button
              type="button"
              onClick={onSend}
              disabled={!hasValue || loading}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-full bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          )}
        </div>
        
        {(error || success || helperText) && (
          <div className="text-xs">
            {error && (
              <p className="text-error-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {error}
              </p>
            )}
            {success && (
              <p className="text-success-500 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                {success}
              </p>
            )}
            {helperText && !error && !success && (
              <p className="text-gray-500 dark:text-gray-400">{helperText}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

AdvancedInput.displayName = 'AdvancedInput';

export { AdvancedInput, inputVariants };
