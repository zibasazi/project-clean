/**
 * Wireframe Button Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive button system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Loader2, 
  ChevronRight, 
  ChevronLeft, 
  ChevronDown, 
  ChevronUp,
  Plus,
  Minus,
  X,
  Check,
  ArrowRight,
  ArrowLeft,
  Download,
  Upload,
  Share2,
  Heart,
  Star,
  Bookmark,
  MoreVertical
} from 'lucide-react';

// Button Variants
type ButtonVariant = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'ghost' | 'outline' | 'link';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type ButtonShape = 'default' | 'rounded' | 'pill' | 'square';

// Wireframe Button Props
interface WireframeButtonProps extends WireframeProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  isDisabled?: boolean;
  isLoading?: boolean;
  isFullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

// Wireframe Button Component
export const WireframeButton = forwardRef<HTMLButtonElement, WireframeButtonProps>(({
  children,
  variant = 'default',
  size = 'md',
  shape = 'default',
  isDisabled = false,
  isLoading = false,
  isFullWidth = false,
  leftIcon,
  rightIcon,
  onClick,
  type = 'button',
  padding = 'md',
  margin = 'md',
  fontSize = 'base',
  className,
  ...props
}, ref) => {
  const buttonClasses = cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
    {
      // Variants
      'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'default',
      'bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary': variant === 'primary',
      'bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-secondary': variant === 'secondary',
      'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500': variant === 'success',
      'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500': variant === 'warning',
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'error',
      'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500': variant === 'ghost',
      'bg-transparent text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'outline',
      'bg-transparent text-primary hover:text-primary/80 underline focus:ring-primary': variant === 'link',
    },
    {
      // Sizes
      'px-2 py-1 text-xs': size === 'xs',
      'px-3 py-2 text-sm': size === 'sm',
      'px-4 py-3 text-base': size === 'md',
      'px-6 py-4 text-lg': size === 'lg',
      'px-8 py-5 text-xl': size === 'xl',
    },
    {
      // Shapes
      'rounded-md': shape === 'default',
      'rounded-lg': shape === 'rounded',
      'rounded-full': shape === 'pill',
      'rounded-none': shape === 'square',
    },
    `p-${padding}`,
    `m-${margin}`,
    `text-${fontSize}`,
    {
      'w-full': isFullWidth,
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-pointer': !isDisabled,
    },
    className
  );

  const handleClick = () => {
    if (!isDisabled && !isLoading) {
      onClick?.();
    }
  };

  return (
    <button
      ref={ref}
      type={type}
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={buttonClasses}
      {...props}
    >
      {isLoading && (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      )}
      
      {leftIcon && !isLoading && (
        <span className="mr-2">{leftIcon}</span>
      )}
      
      {children}
      
      {rightIcon && !isLoading && (
        <span className="ml-2">{rightIcon}</span>
      )}
    </button>
  );
});

WireframeButton.displayName = 'WireframeButton';

// Wireframe Icon Button Component
export const WireframeIconButton = forwardRef<HTMLButtonElement, Omit<WireframeButtonProps, 'children'> & {
  icon: React.ReactNode;
  'aria-label': string;
}>(({
  icon,
  variant = 'default',
  size = 'md',
  shape = 'default',
  isDisabled = false,
  isLoading = false,
  onClick,
  type = 'button',
  padding = 'md',
  margin = 'md',
  className,
  ...props
}, ref) => {
  const iconButtonClasses = cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
    {
      // Variants
      'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'default',
      'bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary': variant === 'primary',
      'bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-secondary': variant === 'secondary',
      'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500': variant === 'success',
      'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500': variant === 'warning',
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'error',
      'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500': variant === 'ghost',
      'bg-transparent text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'outline',
      'bg-transparent text-primary hover:text-primary/80 focus:ring-primary': variant === 'link',
    },
    {
      // Sizes
      'w-6 h-6': size === 'xs',
      'w-8 h-8': size === 'sm',
      'w-10 h-10': size === 'md',
      'w-12 h-12': size === 'lg',
      'w-14 h-14': size === 'xl',
    },
    {
      // Shapes
      'rounded-md': shape === 'default',
      'rounded-lg': shape === 'rounded',
      'rounded-full': shape === 'pill',
      'rounded-none': shape === 'square',
    },
    `p-${padding}`,
    `m-${margin}`,
    {
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-pointer': !isDisabled,
    },
    className
  );

  const handleClick = () => {
    if (!isDisabled && !isLoading) {
      onClick?.();
    }
  };

  return (
    <button
      ref={ref}
      type={type}
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={iconButtonClasses}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        icon
      )}
    </button>
  );
});

WireframeIconButton.displayName = 'WireframeIconButton';

// Wireframe Button Group Component
export const WireframeButtonGroup: React.FC<WireframeProps & {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}> = ({ children, orientation = 'horizontal', padding = 'md', margin = 'md', className, ...props }) => {
  const groupClasses = cn(
    'inline-flex',
    {
      'flex-row': orientation === 'horizontal',
      'flex-col': orientation === 'vertical',
    },
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={groupClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Toggle Button Component
export const WireframeToggleButton: React.FC<WireframeButtonProps & {
  isPressed?: boolean;
  onToggle?: (pressed: boolean) => void;
}> = ({
  children,
  isPressed = false,
  onToggle,
  variant = 'default',
  size = 'md',
  shape = 'default',
  isDisabled = false,
  isLoading = false,
  onClick,
  padding = 'md',
  margin = 'md',
  className,
  ...props
}) => {
  const toggleButtonClasses = cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
    {
      // Variants
      'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'default' && !isPressed,
      'bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary': variant === 'primary' || isPressed,
      'bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-secondary': variant === 'secondary',
      'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500': variant === 'success',
      'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500': variant === 'warning',
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'error',
      'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500': variant === 'ghost',
      'bg-transparent text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-500': variant === 'outline',
      'bg-transparent text-primary hover:text-primary/80 underline focus:ring-primary': variant === 'link',
    },
    {
      // Sizes
      'px-2 py-1 text-xs': size === 'xs',
      'px-3 py-2 text-sm': size === 'sm',
      'px-4 py-3 text-base': size === 'md',
      'px-6 py-4 text-lg': size === 'lg',
      'px-8 py-5 text-xl': size === 'xl',
    },
    {
      // Shapes
      'rounded-md': shape === 'default',
      'rounded-lg': shape === 'rounded',
      'rounded-full': shape === 'pill',
      'rounded-none': shape === 'square',
    },
    `p-${padding}`,
    `m-${margin}`,
    {
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-pointer': !isDisabled,
    },
    className
  );

  const handleClick = () => {
    if (!isDisabled && !isLoading) {
      onToggle?.(!isPressed);
      onClick?.();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={toggleButtonClasses}
      aria-pressed={isPressed}
      {...props}
    >
      {isLoading && (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      )}
      
      {children}
    </button>
  );
};

// Wireframe Floating Action Button Component
export const WireframeFloatingActionButton: React.FC<WireframeButtonProps & {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  isExtended?: boolean;
}> = ({
  children,
  position = 'bottom-right',
  isExtended = false,
  variant = 'primary',
  size = 'lg',
  shape = 'pill',
  isDisabled = false,
  isLoading = false,
  onClick,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const fabClasses = cn(
    'fixed z-50 inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-lg',
    {
      // Variants
      'bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary': variant === 'primary',
      'bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-secondary': variant === 'secondary',
      'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500': variant === 'success',
      'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500': variant === 'warning',
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'error',
    },
    {
      // Sizes
      'w-12 h-12': size === 'sm' && !isExtended,
      'w-14 h-14': size === 'md' && !isExtended,
      'w-16 h-16': size === 'lg' && !isExtended,
      'w-18 h-18': size === 'xl' && !isExtended,
      'px-6 py-4': isExtended,
    },
    {
      // Positions
      'bottom-4 right-4': position === 'bottom-right',
      'bottom-4 left-4': position === 'bottom-left',
      'top-4 right-4': position === 'top-right',
      'top-4 left-4': position === 'top-left',
    },
    {
      // Shapes
      'rounded-full': shape === 'pill',
      'rounded-lg': shape === 'rounded',
      'rounded-md': shape === 'default',
    },
    `p-${padding}`,
    `m-${margin}`,
    {
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-pointer': !isDisabled,
    },
    className
  );

  const handleClick = () => {
    if (!isDisabled && !isLoading) {
      onClick?.();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={fabClasses}
      {...props}
    >
      {isLoading && (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      )}
      
      {children}
    </button>
  );
};

// Wireframe Button Variants
export const WireframeButtonVariants = {
  // Primary Actions
  Primary: (props: WireframeButtonProps) => (
    <WireframeButton variant="primary" {...props} />
  ),
  
  // Secondary Actions
  Secondary: (props: WireframeButtonProps) => (
    <WireframeButton variant="secondary" {...props} />
  ),
  
  // Success Actions
  Success: (props: WireframeButtonProps) => (
    <WireframeButton variant="success" {...props} />
  ),
  
  // Warning Actions
  Warning: (props: WireframeButtonProps) => (
    <WireframeButton variant="warning" {...props} />
  ),
  
  // Error Actions
  Error: (props: WireframeButtonProps) => (
    <WireframeButton variant="error" {...props} />
  ),
  
  // Ghost Actions
  Ghost: (props: WireframeButtonProps) => (
    <WireframeButton variant="ghost" {...props} />
  ),
  
  // Outline Actions
  Outline: (props: WireframeButtonProps) => (
    <WireframeButton variant="outline" {...props} />
  ),
  
  // Link Actions
  Link: (props: WireframeButtonProps) => (
    <WireframeButton variant="link" {...props} />
  ),
};

// Wireframe Button Sizes
export const WireframeButtonSizes = {
  ExtraSmall: (props: WireframeButtonProps) => (
    <WireframeButton size="xs" {...props} />
  ),
  
  Small: (props: WireframeButtonProps) => (
    <WireframeButton size="sm" {...props} />
  ),
  
  Medium: (props: WireframeButtonProps) => (
    <WireframeButton size="md" {...props} />
  ),
  
  Large: (props: WireframeButtonProps) => (
    <WireframeButton size="lg" {...props} />
  ),
  
  ExtraLarge: (props: WireframeButtonProps) => (
    <WireframeButton size="xl" {...props} />
  ),
};

export default WireframeButton;
