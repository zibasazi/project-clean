'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { COMPONENTS, SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';

interface DesignSystemInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
}

export const DesignSystemInput: React.FC<DesignSystemInputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  size = 'md',
  variant = 'default',
  className,
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const baseStyles = {
    width: '100%',
    border: '1px solid #d1d5db',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#ffffff',
    transition: 'all 0.2s ease-in-out',
    fontFamily: typography.FONT_FAMILIES.sans,
    outline: 'none',
  };

  const sizeStyles = {
    sm: {
      height: `${COMPONENTS.input.height.sm}`,
      padding: COMPONENTS.input.padding.sm,
      fontSize: typography.TYPOGRAPHY_SCALE['body-sm'].fontSize,
    },
    md: {
      height: `${COMPONENTS.input.height.md}`,
      padding: COMPONENTS.input.padding.md,
      fontSize: typography.TYPOGRAPHY_SCALE['body-md'].fontSize,
    },
    lg: {
      height: `${COMPONENTS.input.height.lg}`,
      padding: COMPONENTS.input.padding.lg,
      fontSize: typography.TYPOGRAPHY_SCALE['body-lg'].fontSize,
    },
  };

  const variantStyles = {
    default: {
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    filled: {
      backgroundColor: '#f9fafb',
      borderColor: error ? '#ef4444' : 'transparent',
      '&:focus': {
        backgroundColor: '#ffffff',
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    outlined: {
      borderWidth: '2px',
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
  };

  const combinedStyles = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{
            ...typography.TYPOGRAPHY_SCALE['label-md'],
            marginBottom: `${SPACING.sm}px`,
          }}
        >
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
          id={inputId}
          className={cn(
            'w-full border rounded-md transition-all duration-200 ease-in-out',
            {
              'pl-10': leftIcon,
              'pr-10': rightIcon,
              'border-red-500': error,
              'border-gray-300': !error,
              'focus:border-blue-500 focus:ring-2 focus:ring-blue-200': !error,
              'focus:border-red-500 focus:ring-2 focus:ring-red-200': error,
            },
            className
          )}
          style={combinedStyles}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {rightIcon}
          </div>
        )}
      </div>
      
      {error && (
        <p
          className="mt-1 text-sm text-red-600"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
            color: '#ef4444',
          }}
        >
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p
          className="mt-1 text-sm text-gray-500"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
          }}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

// Textarea component
interface DesignSystemTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

export const DesignSystemTextarea: React.FC<DesignSystemTextareaProps> = ({
  label,
  error,
  helperText,
  size = 'md',
  variant = 'default',
  resize = 'vertical',
  className,
  id,
  ...props
}) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

  const baseStyles = {
    width: '100%',
    border: '1px solid #d1d5db',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#ffffff',
    transition: 'all 0.2s ease-in-out',
    fontFamily: typography.FONT_FAMILIES.sans,
    outline: 'none',
    resize,
  };

  const sizeStyles = {
    sm: {
      padding: `${SPACING.sm}px ${SPACING.base}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-sm'].fontSize,
      minHeight: '80px',
    },
    md: {
      padding: `${SPACING.base}px ${SPACING.lg}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-md'].fontSize,
      minHeight: '100px',
    },
    lg: {
      padding: `${SPACING.lg}px ${SPACING.xl}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-lg'].fontSize,
      minHeight: '120px',
    },
  };

  const variantStyles = {
    default: {
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    filled: {
      backgroundColor: '#f9fafb',
      borderColor: error ? '#ef4444' : 'transparent',
      '&:focus': {
        backgroundColor: '#ffffff',
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    outlined: {
      borderWidth: '2px',
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
  };

  const combinedStyles = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{
            ...typography.TYPOGRAPHY_SCALE['label-md'],
            marginBottom: `${SPACING.sm}px`,
          }}
        >
          {label}
        </label>
      )}
      
      <textarea
        id={textareaId}
        className={cn(
          'w-full border rounded-md transition-all duration-200 ease-in-out',
          {
            'border-red-500': error,
            'border-gray-300': !error,
            'focus:border-blue-500 focus:ring-2 focus:ring-blue-200': !error,
            'focus:border-red-500 focus:ring-2 focus:ring-red-200': error,
          },
          className
        )}
        style={combinedStyles}
        {...props}
      />
      
      {error && (
        <p
          className="mt-1 text-sm text-red-600"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
            color: '#ef4444',
          }}
        >
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p
          className="mt-1 text-sm text-gray-500"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
          }}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

// Select component
interface DesignSystemSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
}

export const DesignSystemSelect: React.FC<DesignSystemSelectProps> = ({
  label,
  error,
  helperText,
  options,
  placeholder,
  size = 'md',
  variant = 'default',
  className,
  id,
  ...props
}) => {
  const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

  const baseStyles = {
    width: '100%',
    border: '1px solid #d1d5db',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#ffffff',
    transition: 'all 0.2s ease-in-out',
    fontFamily: typography.FONT_FAMILIES.sans,
    outline: 'none',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
    backgroundPosition: 'right 12px center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '16px',
  };

  const sizeStyles = {
    sm: {
      height: `${COMPONENTS.input.height.sm}`,
      padding: `${SPACING.sm}px ${SPACING.base}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-sm'].fontSize,
    },
    md: {
      height: `${COMPONENTS.input.height.md}`,
      padding: `${SPACING.base}px ${SPACING.lg}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-md'].fontSize,
    },
    lg: {
      height: `${COMPONENTS.input.height.lg}`,
      padding: `${SPACING.lg}px ${SPACING.xl}px`,
      fontSize: typography.TYPOGRAPHY_SCALE['body-lg'].fontSize,
    },
  };

  const variantStyles = {
    default: {
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    filled: {
      backgroundColor: '#f9fafb',
      borderColor: error ? '#ef4444' : 'transparent',
      '&:focus': {
        backgroundColor: '#ffffff',
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
    outlined: {
      borderWidth: '2px',
      borderColor: error ? '#ef4444' : '#d1d5db',
      '&:focus': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        boxShadow: `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`,
      },
    },
  };

  const combinedStyles = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{
            ...typography.TYPOGRAPHY_SCALE['label-md'],
            marginBottom: `${SPACING.sm}px`,
          }}
        >
          {label}
        </label>
      )}
      
      <select
        id={selectId}
        className={cn(
          'w-full border rounded-md transition-all duration-200 ease-in-out',
          {
            'border-red-500': error,
            'border-gray-300': !error,
            'focus:border-blue-500 focus:ring-2 focus:ring-blue-200': !error,
            'focus:border-red-500 focus:ring-2 focus:ring-red-200': error,
          },
          className
        )}
        style={combinedStyles}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      
      {error && (
        <p
          className="mt-1 text-sm text-red-600"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
            color: '#ef4444',
          }}
        >
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p
          className="mt-1 text-sm text-gray-500"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
            marginTop: `${SPACING.sm}px`,
          }}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

// Form group component
interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spacing?: keyof typeof SPACING;
}

export const FormGroup: React.FC<FormGroupProps> = ({
  children,
  spacing = 'lg',
  className,
  ...props
}) => {
  return (
    <div
      className={cn('space-y-4', className)}
      style={{
        gap: `${SPACING[spacing]}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Form row component
interface FormRowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  spacing?: keyof typeof SPACING;
}

export const FormRow: React.FC<FormRowProps> = ({
  children,
  columns = 1,
  spacing = 'lg',
  className,
  ...props
}) => {
  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div
      className={cn(
        'grid gap-4',
        gridClasses[columns],
        className
      )}
      style={{
        gap: `${SPACING[spacing]}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Export all components
export {
};
