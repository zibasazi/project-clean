/**
 * Wireframe Card Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive card system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Heart, 
  Share2, 
  Bookmark, 
  MoreVertical, 
  Star, 
  Eye, 
  MessageCircle,
  ThumbsUp,
  Download,
  ExternalLink
} from 'lucide-react';

// Card Variants
type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled' | 'minimal';
type CardSize = 'sm' | 'md' | 'lg' | 'xl';

// Wireframe Card Props
interface WireframeCardProps extends WireframeProps {
  children: React.ReactNode;
  variant?: CardVariant;
  size?: CardSize;
  isHoverable?: boolean;
  isClickable?: boolean;
  onClick?: () => void;
  className?: string;
}

// Wireframe Card Component
export const WireframeCard: React.FC<WireframeCardProps> = ({
  children,
  variant = 'default',
  size = 'md',
  isHoverable = false,
  isClickable = false,
  onClick,
  padding = 'lg',
  margin = 'md',
  shadow = 'md',
  borderRadius = 'lg',
  className,
  ...props
}) => {
  const cardClasses = cn(
    'w-full bg-white dark:bg-gray-900 transition-all duration-200',
    {
      'border border-gray-200 dark:border-gray-700': variant === 'default',
      'shadow-lg': variant === 'elevated',
      'border-2 border-gray-300 dark:border-gray-600': variant === 'outlined',
      'bg-gray-50 dark:bg-gray-800': variant === 'filled',
      'bg-transparent': variant === 'minimal',
    },
    {
      'p-3': size === 'sm',
      'p-4': size === 'md',
      'p-6': size === 'lg',
      'p-8': size === 'xl',
    },
    `p-${padding}`,
    `m-${margin}`,
    `shadow-${shadow}`,
    `rounded-${borderRadius}`,
    {
      'hover:shadow-lg hover:-translate-y-1': isHoverable,
      'cursor-pointer': isClickable,
      'hover:bg-gray-50 dark:hover:bg-gray-800': isClickable,
    },
    className
  );

  const CardComponent = isClickable ? 'button' : 'div';

  return (
    <CardComponent
      className={cardClasses}
      onClick={onClick}
      {...props}
    >
      {children}
    </CardComponent>
  );
};

// Wireframe Card Header Component
export const WireframeCardHeader: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const headerClasses = cn(
    'w-full',
    `p-${padding}`,
    `m-${margin}`,
    'border-b border-gray-200 dark:border-gray-700',
    className
  );

  return (
    <div className={headerClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Card Body Component
export const WireframeCardBody: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const bodyClasses = cn(
    'w-full flex-1',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={bodyClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Card Footer Component
export const WireframeCardFooter: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const footerClasses = cn(
    'w-full',
    `p-${padding}`,
    `m-${margin}`,
    'border-t border-gray-200 dark:border-gray-700',
    className
  );

  return (
    <div className={footerClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Card Title Component
export const WireframeCardTitle: React.FC<WireframeProps & {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}> = ({ children, level = 3, fontSize = 'xl', margin = 'md', className, ...props }) => {
  const titleClasses = cn(
    'font-semibold text-gray-900 dark:text-white',
    `text-${fontSize}`,
    `m-${margin}`,
    {
      'text-2xl': level === 1,
      'text-xl': level === 2,
      'text-lg': level === 3,
      'text-base': level === 4,
      'text-sm': level === 5,
      'text-xs': level === 6,
    },
    className
  );

  const Tag = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    <Tag className={titleClasses} {...props}>
      {children}
    </Tag>
  );
};

// Wireframe Card Description Component
export const WireframeCardDescription: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, fontSize = 'sm', margin = 'md', className, ...props }) => {
  const descriptionClasses = cn(
    'text-gray-600 dark:text-gray-400',
    `text-${fontSize}`,
    `m-${margin}`,
    className
  );

  return (
    <p className={descriptionClasses} {...props}>
      {children}
    </p>
  );
};

// Wireframe Card Image Component
export const WireframeCardImage: React.FC<WireframeProps & {
  src: string;
  alt: string;
  aspectRatio?: 'square' | 'video' | 'golden' | 'portrait' | 'landscape';
  className?: string;
}> = ({ 
  src, 
  alt, 
  aspectRatio = 'golden', 
  margin = 'md', 
  borderRadius = 'lg',
  className, 
  ...props 
}) => {
  const imageClasses = cn(
    'w-full object-cover',
    `m-${margin}`,
    `rounded-${borderRadius}`,
    {
      'aspect-square': aspectRatio === 'square',
      'aspect-video': aspectRatio === 'video',
      'aspect-[1.618/1]': aspectRatio === 'golden',
      'aspect-[3/4]': aspectRatio === 'portrait',
      'aspect-[4/3]': aspectRatio === 'landscape',
    },
    className
  );

  return (
    <img
      src={src}
      alt={alt}
      className={imageClasses}
      {...props}
    />
  );
};

// Wireframe Card Actions Component
export const WireframeCardActions: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const actionsClasses = cn(
    'w-full flex items-center justify-between',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={actionsClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Card Action Button Component
export const WireframeCardActionButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isActive?: boolean;
  className?: string;
}> = ({ 
  icon, 
  label, 
  onClick, 
  variant = 'default', 
  size = 'md',
  isActive = false,
  className 
}) => {
  const buttonClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse px-3 py-2 rounded-md transition-colors duration-200',
    {
      'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800': variant === 'default',
      'text-primary hover:bg-primary/10': variant === 'primary',
      'text-secondary hover:bg-secondary/10': variant === 'secondary',
      'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300': variant === 'ghost',
    },
    {
      'px-2 py-1 text-sm': size === 'sm',
      'px-3 py-2 text-base': size === 'md',
      'px-4 py-3 text-lg': size === 'lg',
    },
    {
      'bg-primary text-primary-foreground': isActive,
    },
    className
  );

  return (
    <button
      onClick={onClick}
      className={buttonClasses}
      aria-label={label}
    >
      <span className="flex-shrink-0">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

// Wireframe Card Stats Component
export const WireframeCardStats: React.FC<{
  stats: Array<{
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    trend?: 'up' | 'down' | 'neutral';
  }>;
  className?: string;
}> = ({ stats, className }) => {
  const statsClasses = cn(
    'grid grid-cols-2 md:grid-cols-4 gap-4',
    className
  );

  return (
    <div className={statsClasses}>
      {stats.map((stat, index) => (
        <div key={index} className="text-center">
          <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse mb-1">
            {stat.icon && (
              <span className="text-gray-500 dark:text-gray-400">
                {stat.icon}
              </span>
            )}
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {stat.value}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
};

// Wireframe Card Badge Component
export const WireframeCardBadge: React.FC<{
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

// Wireframe Card Grid Component
export const WireframeCardGrid: React.FC<{
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: keyof typeof SPACING_SCALE;
  className?: string;
}> = ({ children, columns = 3, gap = 'md', className }) => {
  const gridClasses = cn(
    'grid w-full',
    `grid-cols-${columns}`,
    `gap-${gap}`,
    'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    className
  );

  return (
    <div className={gridClasses}>
      {children}
    </div>
  );
};

// Wireframe Card List Component
export const WireframeCardList: React.FC<{
  children: React.ReactNode;
  gap?: keyof typeof SPACING_SCALE;
  className?: string;
}> = ({ children, gap = 'md', className }) => {
  const listClasses = cn(
    'flex flex-col w-full',
    `gap-${gap}`,
    className
  );

  return (
    <div className={listClasses}>
      {children}
    </div>
  );
};

export default WireframeCard;
