'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { COMPONENTS, SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';

interface DesignSystemButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

export const DesignSystemButton: React.FC<DesignSystemButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  ...props
}) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: `${SPACING.sm}px`,
    borderRadius: BORDER_RADIUS.md,
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
    fontFamily: typography.FONT_FAMILIES.sans,
    fontWeight: typography.FONT_WEIGHTS.medium,
    letterSpacing: typography.LETTER_SPACING.wide,
    textDecoration: 'none',
    outline: 'none',
    position: 'relative',
    overflow: 'hidden',
  };

  const sizeStyles = {
    sm: {
      height: `${COMPONENTS.button.height.sm}`,
      padding: COMPONENTS.button.padding.sm,
      fontSize: typography.TYPOGRAPHY_SCALE['label-md'].fontSize,
      lineHeight: typography.TYPOGRAPHY_SCALE['label-md'].lineHeight,
    },
    md: {
      height: `${COMPONENTS.button.height.md}`,
      padding: COMPONENTS.button.padding.md,
      fontSize: typography.TYPOGRAPHY_SCALE['label-lg'].fontSize,
      lineHeight: typography.TYPOGRAPHY_SCALE['label-lg'].lineHeight,
    },
    lg: {
      height: `${COMPONENTS.button.height.lg}`,
      padding: COMPONENTS.button.padding.lg,
      fontSize: typography.TYPOGRAPHY_SCALE['heading-sm'].fontSize,
      lineHeight: typography.TYPOGRAPHY_SCALE['heading-sm'].lineHeight,
    },
    xl: {
      height: `${COMPONENTS.button.height.xl}`,
      padding: COMPONENTS.button.padding.xl,
      fontSize: typography.TYPOGRAPHY_SCALE['heading-md'].fontSize,
      lineHeight: typography.TYPOGRAPHY_SCALE['heading-md'].lineHeight,
    },
  };

  const variantStyles = {
    primary: {
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      boxShadow: SHADOWS.sm,
      '&:hover': {
        backgroundColor: '#2563eb',
        boxShadow: SHADOWS.md,
        transform: 'translateY(-1px)',
      },
      '&:active': {
        backgroundColor: '#1d4ed8',
        transform: 'translateY(0)',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.5)',
      },
    },
    secondary: {
      backgroundColor: '#f3f4f6',
      color: '#374151',
      boxShadow: SHADOWS.sm,
      '&:hover': {
        backgroundColor: '#e5e7eb',
        boxShadow: SHADOWS.md,
        transform: 'translateY(-1px)',
      },
      '&:active': {
        backgroundColor: '#d1d5db',
        transform: 'translateY(0)',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(156, 163, 175, 0.5)',
      },
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#3b82f6',
      border: '1px solid #3b82f6',
      '&:hover': {
        backgroundColor: '#3b82f6',
        color: '#ffffff',
        transform: 'translateY(-1px)',
      },
      '&:active': {
        backgroundColor: '#2563eb',
        transform: 'translateY(0)',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.5)',
      },
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      '&:hover': {
        backgroundColor: '#f3f4f6',
        color: '#374151',
      },
      '&:active': {
        backgroundColor: '#e5e7eb',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(156, 163, 175, 0.5)',
      },
    },
    destructive: {
      backgroundColor: '#ef4444',
      color: '#ffffff',
      boxShadow: SHADOWS.sm,
      '&:hover': {
        backgroundColor: '#dc2626',
        boxShadow: SHADOWS.md,
        transform: 'translateY(-1px)',
      },
      '&:active': {
        backgroundColor: '#b91c1c',
        transform: 'translateY(0)',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.5)',
      },
    },
    link: {
      backgroundColor: 'transparent',
      color: '#3b82f6',
      textDecoration: 'underline',
      '&:hover': {
        color: '#2563eb',
        textDecoration: 'none',
      },
      '&:active': {
        color: '#1d4ed8',
      },
      '&:focus': {
        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.5)',
      },
    },
  };

  const disabledStyles = {
    opacity: 0.5,
    cursor: 'not-allowed',
    '&:hover': {
      transform: 'none',
      boxShadow: 'none',
    },
  };

  const loadingStyles = {
    '&::after': {
      content: '""',
      position: 'absolute',
      width: '16px',
      height: '16px',
      margin: 'auto',
      border: '2px solid transparent',
      borderTopColor: 'currentColor',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
  };

  const combinedStyles = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...(disabled && disabledStyles),
    ...(loading && loadingStyles),
    ...(fullWidth && { width: '100%' }),
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md border-none cursor-pointer transition-all duration-200 ease-in-out font-medium outline-none relative overflow-hidden',
        {
          'w-full': fullWidth,
          'opacity-50 cursor-not-allowed': disabled || loading,
          'hover:transform hover:-translate-y-0.5': !disabled && !loading,
        },
        className
      )}
      style={combinedStyles}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-transparent border-t-current rounded-full animate-spin" />
        </div>
      )}
      
      <div className={cn('flex items-center gap-2', { 'opacity-0': loading })}>
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </div>
    </button>
  );
};

// Button group component
interface ButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  spacing?: keyof typeof SPACING;
  className?: string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  spacing = 'sm',
  className,
}) => {
  return (
    <div
      className={cn(
        'flex',
        orientation === 'vertical' ? 'flex-col' : 'flex-row',
        className
      )}
      style={{
        gap: `${SPACING[spacing]}px`,
      }}
    >
      {children}
    </div>
  );
};

// Icon button component
interface IconButtonProps extends Omit<DesignSystemButtonProps, 'children'> {
  icon: React.ReactNode;
  'aria-label': string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  size = 'md',
  variant = 'ghost',
  ...props
}) => {
  return (
    <DesignSystemButton
      size={size}
      variant={variant}
      {...props}
    >
      {icon}
    </DesignSystemButton>
  );
};

export default DesignSystemButton;
