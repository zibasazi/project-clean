'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { COMPONENTS, SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';

interface DesignSystemCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'filled' | 'flat';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  padding?: keyof typeof SPACING;
  interactive?: boolean;
  children: React.ReactNode;
}

export const DesignSystemCard: React.FC<DesignSystemCardProps> = ({
  variant = 'default',
  size = 'md',
  padding = 'lg',
  interactive = false,
  children,
  className,
  ...props
}) => {
  const baseStyles = {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    position: 'relative',
    transition: 'all 0.2s ease-in-out',
  };

  const variantStyles = {
    default: {
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      boxShadow: SHADOWS.sm,
    },
    elevated: {
      backgroundColor: '#ffffff',
      border: 'none',
      boxShadow: SHADOWS.lg,
    },
    outlined: {
      backgroundColor: '#ffffff',
      border: '2px solid #e5e7eb',
      boxShadow: 'none',
    },
    filled: {
      backgroundColor: '#f9fafb',
      border: 'none',
      boxShadow: 'none',
    },
    flat: {
      backgroundColor: '#ffffff',
      border: 'none',
      boxShadow: 'none',
    },
  };

  const sizeStyles = {
    sm: {
      padding: `${SPACING.base}px`,
    },
    md: {
      padding: `${SPACING.lg}px`,
    },
    lg: {
      padding: `${SPACING.xl}px`,
    },
    xl: {
      padding: `${SPACING['2xl']}px`,
    },
  };

  const interactiveStyles = interactive ? {
    cursor: 'pointer',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: SHADOWS.xl,
    },
    '&:active': {
      transform: 'translateY(0)',
    },
  } : {};

  const combinedStyles = {
    ...baseStyles,
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...interactiveStyles,
  };

  return (
    <div
      className={cn(
        'rounded-lg overflow-hidden relative transition-all duration-200 ease-in-out',
        {
          'cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-xl': interactive,
        },
        className
      )}
      style={combinedStyles}
      {...props}
    >
      {children}
    </div>
  );
};

// Card header component
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  padding?: keyof typeof SPACING;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  padding = 'lg',
  className,
  ...props
}) => {
  return (
    <div
      className={cn('border-b border-gray-200', className)}
      style={{
        padding: `${SPACING[padding]}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Card title component
interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export const CardTitle: React.FC<CardTitleProps> = ({
  children,
  level = 3,
  className,
  ...props
}) => {
  const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements;
  
  return (
    <HeadingTag
      className={cn(
        'font-semibold text-gray-900',
        className
      )}
      style={{
        ...typography.TYPOGRAPHY_SCALE['heading-md'],
        marginBottom: `${SPACING.sm}px`,
      }}
      {...props}
    >
      {children}
    </HeadingTag>
  );
};

// Card description component
interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export const CardDescription: React.FC<CardDescriptionProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <p
      className={cn('text-gray-600', className)}
      style={{
        ...typography.TYPOGRAPHY_SCALE['body-sm'],
        marginBottom: `${SPACING.base}px`,
      }}
      {...props}
    >
      {children}
    </p>
  );
};

// Card content component
interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  padding?: keyof typeof SPACING;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  padding = 'lg',
  className,
  ...props
}) => {
  return (
    <div
      className={cn('flex-1', className)}
      style={{
        padding: `${SPACING[padding]}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Card footer component
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  padding?: keyof typeof SPACING;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  padding = 'lg',
  className,
  ...props
}) => {
  return (
    <div
      className={cn('border-t border-gray-200 bg-gray-50', className)}
      style={{
        padding: `${SPACING[padding]}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Card image component
interface CardImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  aspectRatio?: 'square' | 'video' | 'golden' | 'portrait' | 'landscape';
}

export const CardImage: React.FC<CardImageProps> = ({
  src,
  alt,
  aspectRatio = 'video',
  className,
  ...props
}) => {
  const aspectRatioStyles = {
    square: { aspectRatio: '1 / 1' },
    video: { aspectRatio: '16 / 9' },
    golden: { aspectRatio: '1.618 / 1' },
    portrait: { aspectRatio: '3 / 4' },
    landscape: { aspectRatio: '4 / 3' },
  };

  return (
    <img
      src={src}
      alt={alt}
      className={cn('w-full object-cover', className)}
      style={{
        ...aspectRatioStyles[aspectRatio],
        height: 'auto',
      }}
      {...props}
    />
  );
};

// Card action component
interface CardActionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  position?: 'left' | 'center' | 'right' | 'between';
}

export const CardAction: React.FC<CardActionProps> = ({
  children,
  position = 'right',
  className,
  ...props
}) => {
  const positionClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2',
        positionClasses[position],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Card stats component
interface CardStatsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
}

export const CardStats: React.FC<CardStatsProps> = ({
  children,
  columns = 3,
  className,
  ...props
}) => {
  const gridClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };

  return (
    <div
      className={cn(
        'grid gap-4',
        gridClasses[columns],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Card stat item component
interface CardStatItemProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

export const CardStatItem: React.FC<CardStatItemProps> = ({
  label,
  value,
  icon,
  trend = 'neutral',
  className,
  ...props
}) => {
  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600',
  };

  return (
    <div
      className={cn('text-center', className)}
      {...props}
    >
      {icon && (
        <div className="flex justify-center mb-2">
          {icon}
        </div>
      )}
      <div
        className="text-2xl font-bold text-gray-900"
        style={typography.TYPOGRAPHY_SCALE['heading-lg']}
      >
        {value}
      </div>
      <div
        className={cn('text-sm', trendColors[trend])}
        style={typography.TYPOGRAPHY_SCALE['body-sm']}
      >
        {label}
      </div>
    </div>
  );
};

// Export all components
export {
};
