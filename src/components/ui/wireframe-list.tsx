/**
 * Wireframe List Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive list system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  ChevronRight, 
  ChevronDown, 
  MoreVertical, 
  Star, 
  Heart, 
  Bookmark, 
  Share2,
  Download,
  Edit,
  Trash2,
  Eye,
  Check,
  X,
  AlertCircle,
  Info,
  CheckCircle,
  XCircle
} from 'lucide-react';

// List Variants
type ListVariant = 'default' | 'bordered' | 'striped' | 'hover' | 'minimal';
type ListSize = 'sm' | 'md' | 'lg';

// List Item Props
interface ListItemProps extends WireframeProps {
  children: React.ReactNode;
  isActive?: boolean;
  isDisabled?: boolean;
  isClickable?: boolean;
  onClick?: () => void;
  className?: string;
}

// Wireframe List Props
interface WireframeListProps extends WireframeProps {
  children: React.ReactNode;
  variant?: ListVariant;
  size?: ListSize;
  className?: string;
}

// Wireframe List Component
export const WireframeList: React.FC<WireframeListProps> = ({
  children,
  variant = 'default',
  size = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const listClasses = cn(
    'w-full',
    {
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'default',
      'border border-gray-200 dark:border-gray-700 rounded-lg': variant === 'bordered',
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'striped',
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'hover',
      'space-y-1': variant === 'minimal',
    },
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <ul className={listClasses} {...props}>
      {children}
    </ul>
  );
};

// Wireframe List Item Component
export const WireframeListItem: React.FC<ListItemProps> = ({
  children,
  isActive = false,
  isDisabled = false,
  isClickable = false,
  onClick,
  padding = 'md',
  margin = 'md',
  className,
  ...props
}) => {
  const itemClasses = cn(
    'w-full',
    {
      'px-3 py-2': size === 'sm',
      'px-4 py-3': size === 'md',
      'px-6 py-4': size === 'lg',
    },
    `p-${padding}`,
    `m-${margin}`,
    {
      'bg-primary text-primary-foreground': isActive,
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800': isClickable && !isDisabled,
    },
    className
  );

  const ItemComponent = isClickable ? 'button' : 'li';

  return (
    <ItemComponent
      className={itemClasses}
      onClick={onClick}
      disabled={isDisabled}
      {...props}
    >
      {children}
    </ItemComponent>
  );
};

// Wireframe List Item Content Component
export const WireframeListItemContent: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'md', margin = 'md', className, ...props }) => {
  const contentClasses = cn(
    'flex items-center justify-between w-full',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={contentClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe List Item Avatar Component
export const WireframeListItemAvatar: React.FC<{
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ src, alt, fallback, size = 'md', className }) => {
  const avatarClasses = cn(
    'flex-shrink-0 rounded-full bg-gray-200 dark:bg-gray-700',
    {
      'w-8 h-8': size === 'sm',
      'w-10 h-10': size === 'md',
      'w-12 h-12': size === 'lg',
    },
    className
  );

  return (
    <div className={avatarClasses}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
          {fallback || '?'}
        </div>
      )}
    </div>
  );
};

// Wireframe List Item Text Component
export const WireframeListItemText: React.FC<WireframeProps & {
  primary: string;
  secondary?: string;
  tertiary?: string;
  className?: string;
}> = ({ primary, secondary, tertiary, padding = 'md', margin = 'md', className, ...props }) => {
  const textClasses = cn(
    'flex-1 min-w-0',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={textClasses} {...props}>
      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
        {primary}
      </p>
      {secondary && (
        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
          {secondary}
        </p>
      )}
      {tertiary && (
        <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
          {tertiary}
        </p>
      )}
    </div>
  );
};

// Wireframe List Item Actions Component
export const WireframeListItemActions: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const actionsClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse flex-shrink-0',
    className
  );

  return (
    <div className={actionsClasses}>
      {children}
    </div>
  );
};

// Wireframe List Item Action Button Component
export const WireframeListItemActionButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  isDisabled?: boolean;
  className?: string;
}> = ({ icon, label, onClick, variant = 'default', size = 'md', isDisabled = false, className }) => {
  const buttonClasses = cn(
    'p-2 rounded-md transition-colors duration-200',
    {
      'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800': variant === 'default',
      'text-primary hover:text-primary/80 hover:bg-primary/10': variant === 'primary',
      'text-secondary hover:text-secondary/80 hover:bg-secondary/10': variant === 'secondary',
      'text-green-600 hover:text-green-700 hover:bg-green-50': variant === 'success',
      'text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50': variant === 'warning',
      'text-red-600 hover:text-red-700 hover:bg-red-50': variant === 'error',
      'opacity-50 cursor-not-allowed': isDisabled,
    },
    {
      'w-6 h-6': size === 'sm',
      'w-8 h-8': size === 'md',
      'w-10 h-10': size === 'lg',
    },
    className
  );

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={buttonClasses}
      title={label}
    >
      {icon}
    </button>
  );
};

// Wireframe List Item Badge Component
export const WireframeListItemBadge: React.FC<{
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ children, variant = 'default', size = 'md', className }) => {
  const badgeClasses = cn(
    'inline-flex items-center font-medium rounded-full',
    {
      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200': variant === 'default',
      'bg-primary text-primary-foreground': variant === 'primary',
      'bg-secondary text-secondary-foreground': variant === 'secondary',
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200': variant === 'success',
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200': variant === 'warning',
      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200': variant === 'error',
    },
    {
      'px-2 py-1 text-xs': size === 'sm',
      'px-3 py-1 text-sm': size === 'md',
      'px-4 py-2 text-base': size === 'lg',
    },
    className
  );

  return (
    <span className={badgeClasses}>
      {children}
    </span>
  );
};

// Wireframe List Item Icon Component
export const WireframeListItemIcon: React.FC<{
  icon: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ icon, variant = 'default', size = 'md', className }) => {
  const iconClasses = cn(
    'flex-shrink-0',
    {
      'text-gray-500 dark:text-gray-400': variant === 'default',
      'text-primary': variant === 'primary',
      'text-secondary': variant === 'secondary',
      'text-green-600': variant === 'success',
      'text-yellow-600': variant === 'warning',
      'text-red-600': variant === 'error',
    },
    {
      'w-4 h-4': size === 'sm',
      'w-5 h-5': size === 'md',
      'w-6 h-6': size === 'lg',
    },
    className
  );

  return (
    <div className={iconClasses}>
      {icon}
    </div>
  );
};

// Wireframe List Item Divider Component
export const WireframeListItemDivider: React.FC<{
  className?: string;
}> = ({ className }) => {
  const dividerClasses = cn(
    'border-t border-gray-200 dark:border-gray-700',
    className
  );

  return <hr className={dividerClasses} />;
};

// Wireframe List Item Group Component
export const WireframeListItemGroup: React.FC<{
  title: string;
  children: React.ReactNode;
  isCollapsible?: boolean;
  isCollapsed?: boolean;
  onToggle?: () => void;
  className?: string;
}> = ({ title, children, isCollapsible = false, isCollapsed = false, onToggle, className }) => {
  const groupClasses = cn(
    'w-full',
    className
  );

  return (
    <div className={groupClasses}>
      <div
        className={cn(
          'flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700',
          {
            'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700': isCollapsible,
          }
        )}
        onClick={isCollapsible ? onToggle : undefined}
      >
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {title}
        </h3>
        {isCollapsible && (
          <div className="flex-shrink-0">
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </div>
        )}
      </div>
      
      {!isCollapsed && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {children}
        </div>
      )}
    </div>
  );
};

// Wireframe List Item Status Component
export const WireframeListItemStatus: React.FC<{
  status: 'online' | 'offline' | 'away' | 'busy' | 'success' | 'warning' | 'error' | 'info';
  label?: string;
  className?: string;
}> = ({ status, label, className }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-gray-400';
      case 'away':
        return 'bg-yellow-500';
      case 'busy':
        return 'bg-red-500';
      case 'success':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      case 'info':
        return 'bg-blue-500';
      default:
        return 'bg-gray-400';
    }
  };

  const statusClasses = cn(
    'w-2 h-2 rounded-full',
    getStatusStyles(),
    className
  );

  return (
    <div className="flex items-center space-x-2 rtl:space-x-reverse">
      <div className={statusClasses} />
      {label && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {label}
        </span>
      )}
    </div>
  );
};

// Wireframe List Item Progress Component
export const WireframeListItemProgress: React.FC<{
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  showLabel?: boolean;
  className?: string;
}> = ({ value, max = 100, size = 'md', variant = 'default', showLabel = false, className }) => {
  const percentage = (value / max) * 100;

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary';
      case 'secondary':
        return 'bg-secondary';
      case 'success':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const progressClasses = cn(
    'w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden',
    {
      'h-1': size === 'sm',
      'h-2': size === 'md',
      'h-3': size === 'lg',
    },
    className
  );

  const barClasses = cn(
    'h-full transition-all duration-300',
    getVariantStyles()
  );

  return (
    <div className="w-full">
      <div className={progressClasses}>
        <div
          className={barClasses}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>{value}</span>
          <span>{max}</span>
        </div>
      )}
    </div>
  );
};

export default WireframeList;
