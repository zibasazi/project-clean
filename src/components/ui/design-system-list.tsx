'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';

interface ListProps {
  children: React.ReactNode;
  variant?: 'default' | 'bordered' | 'divided' | 'striped';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const List: React.FC<ListProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const sizeStyles = {
    sm: 'space-y-1',
    md: 'space-y-2',
    lg: 'space-y-4',
  };

  const variantStyles = {
    default: 'bg-white',
    bordered: 'bg-white border border-gray-200 rounded-lg',
    divided: 'bg-white divide-y divide-gray-200',
    striped: 'bg-white',
  };

  return (
    <ul
      className={cn(
        'w-full',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      style={{
        borderRadius: variant === 'bordered' ? BORDER_RADIUS.lg : 'none',
        boxShadow: variant === 'bordered' ? SHADOWS.sm : 'none',
      }}
    >
      {children}
    </ul>
  );
};

interface ListItemProps {
  children: React.ReactNode;
  variant?: 'default' | 'interactive' | 'disabled';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const ListItem: React.FC<ListItemProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
  onClick,
}) => {
  const sizeStyles = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const variantStyles = {
    default: 'text-gray-900',
    interactive: 'text-gray-900 hover:bg-gray-50 cursor-pointer transition-colors duration-200',
    disabled: 'text-gray-400 cursor-not-allowed',
  };

  return (
    <li
      className={cn(
        'flex items-center',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      onClick={onClick}
    >
      {children}
    </li>
  );
};

interface ListItemContentProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemContent: React.FC<ListItemContentProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn('flex-1 min-w-0', className)}>
      {children}
    </div>
  );
};

interface ListItemTitleProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemTitle: React.FC<ListItemTitleProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'font-medium text-gray-900 truncate',
        className
      )}
      style={{
        ...typography.TYPOGRAPHY_SCALE['body-md'],
        fontWeight: typography.FONT_WEIGHTS.semibold,
      }}
    >
      {children}
    </div>
  );
};

interface ListItemSubtitleProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemSubtitle: React.FC<ListItemSubtitleProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'text-sm text-gray-500 truncate',
        className
      )}
      style={{
        ...typography.TYPOGRAPHY_SCALE['body-sm'],
      }}
    >
      {children}
    </div>
  );
};

interface ListItemDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemDescription: React.FC<ListItemDescriptionProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'text-sm text-gray-600',
        className
      )}
      style={{
        ...typography.TYPOGRAPHY_SCALE['body-sm'],
        marginTop: `${SPACING.sm}px`,
      }}
    >
      {children}
    </div>
  );
};

interface ListItemIconProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemIcon: React.FC<ListItemIconProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex-shrink-0 w-10 h-10 flex items-center justify-center text-gray-400',
        className
      )}
    >
      {children}
    </div>
  );
};

interface ListItemAvatarProps {
  src: string;
  alt: string;
  className?: string;
}

export const ListItemAvatar: React.FC<ListItemAvatarProps> = ({
  src,
  alt,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex-shrink-0 w-10 h-10 rounded-full overflow-hidden',
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

interface ListItemActionProps {
  children: React.ReactNode;
  className?: string;
}

export const ListItemAction: React.FC<ListItemActionProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex-shrink-0 flex items-center gap-2',
        className
      )}
    >
      {children}
    </div>
  );
};

interface ListItemBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ListItemBadge: React.FC<ListItemBadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  className,
}) => {
  const variantStyles = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
  };

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {children}
    </span>
  );
};

interface ListItemCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export const ListItemCheckbox: React.FC<ListItemCheckboxProps> = ({
  checked,
  onChange,
  disabled = false,
  className,
}) => {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
      className={cn(
        'w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    />
  );
};

interface ListItemRadioProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  name: string;
  value: string;
  className?: string;
}

export const ListItemRadio: React.FC<ListItemRadioProps> = ({
  checked,
  onChange,
  disabled = false,
  name,
  value,
  className,
}) => {
  return (
    <input
      type="radio"
      name={name}
      value={value}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
      className={cn(
        'w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    />
  );
};

interface ListItemSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export const ListItemSwitch: React.FC<ListItemSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  className,
}) => {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-blue-600' : 'bg-gray-200',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  );
};

interface ListItemDividerProps {
  className?: string;
}

export const ListItemDivider: React.FC<ListItemDividerProps> = ({
  className,
}) => {
  return (
    <li
      className={cn(
        'border-t border-gray-200',
        className
      )}
    />
  );
};

interface ListItemSkeletonProps {
  className?: string;
}

export const ListItemSkeleton: React.FC<ListItemSkeletonProps> = ({
  className,
}) => {
  return (
    <li
      className={cn(
        'flex items-center space-x-4 px-4 py-3',
        className
      )}
    >
      <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse" />
      </div>
    </li>
  );
};

// Export all components
export {
};
