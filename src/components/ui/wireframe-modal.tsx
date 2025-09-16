/**
 * Wireframe Modal Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive modal system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle,
  Loader2
} from 'lucide-react';

// Modal Variants
type ModalVariant = 'default' | 'centered' | 'fullscreen' | 'sidebar' | 'drawer';
type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';

// Wireframe Modal Props
interface WireframeModalProps extends WireframeProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  variant?: ModalVariant;
  size?: ModalSize;
  isClosable?: boolean;
  isBackdropClosable?: boolean;
  showCloseButton?: boolean;
  className?: string;
}

// Wireframe Modal Component
export const WireframeModal: React.FC<WireframeModalProps> = ({
  isOpen,
  onClose,
  children,
  variant = 'default',
  size = 'md',
  isClosable = true,
  isBackdropClosable = true,
  showCloseButton = true,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isClosable) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isClosable, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && isBackdropClosable) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalClasses = cn(
    'fixed inset-0 z-50 flex items-center justify-center p-4',
    {
      'items-center justify-center': variant === 'default' || variant === 'centered',
      'items-start justify-center pt-16': variant === 'fullscreen',
      'items-center justify-end': variant === 'sidebar',
      'items-end justify-center': variant === 'drawer',
    },
    className
  );

  const contentClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg shadow-xl',
    {
      // Sizes
      'max-w-xs': size === 'xs',
      'max-w-sm': size === 'sm',
      'max-w-md': size === 'md',
      'max-w-lg': size === 'lg',
      'max-w-xl': size === 'xl',
      'max-w-2xl': size === '2xl',
      'max-w-3xl': size === '3xl',
      'max-w-4xl': size === '4xl',
    },
    {
      // Variants
      'w-full h-full max-w-none max-h-none rounded-none': variant === 'fullscreen',
      'w-80 h-full max-w-none max-h-none rounded-none': variant === 'sidebar',
      'w-full max-w-none max-h-96 rounded-t-lg': variant === 'drawer',
    },
    `p-${padding}`,
    `m-${margin}`,
    'relative'
  );

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-200"
        onClick={handleBackdropClick}
      />
      
      {/* Modal */}
      <div className={modalClasses}>
        <div className={contentClasses} ref={modalRef} {...props}>
          {showCloseButton && isClosable && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          
          {children}
        </div>
      </div>
    </div>
  );
};

// Wireframe Modal Header Component
export const WireframeModalHeader: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const headerClasses = cn(
    'w-full border-b border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={headerClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Modal Body Component
export const WireframeModalBody: React.FC<WireframeProps & {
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

// Wireframe Modal Footer Component
export const WireframeModalFooter: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const footerClasses = cn(
    'w-full border-t border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={footerClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Modal Title Component
export const WireframeModalTitle: React.FC<WireframeProps & {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}> = ({ children, level = 2, fontSize = 'xl', margin = 'md', className, ...props }) => {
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

// Wireframe Modal Description Component
export const WireframeModalDescription: React.FC<WireframeProps & {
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

// Wireframe Confirm Modal Component
export const WireframeConfirmModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'warning' | 'error' | 'success';
  isLoading?: boolean;
  className?: string;
}> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'تأیید',
  cancelText = 'لغو',
  variant = 'default',
  isLoading = false,
  className
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'warning':
        return {
          icon: <AlertCircle className="w-6 h-6 text-yellow-500" />,
          confirmButton: 'bg-yellow-600 hover:bg-yellow-700 text-white',
        };
      case 'error':
        return {
          icon: <XCircle className="w-6 h-6 text-red-500" />,
          confirmButton: 'bg-red-600 hover:bg-red-700 text-white',
        };
      case 'success':
        return {
          icon: <CheckCircle className="w-6 h-6 text-green-500" />,
          confirmButton: 'bg-green-600 hover:bg-green-700 text-white',
        };
      default:
        return {
          icon: <Info className="w-6 h-6 text-blue-500" />,
          confirmButton: 'bg-primary hover:bg-primary/90 text-primary-foreground',
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <WireframeModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      className={className}
    >
      <div className="flex items-start space-x-3 rtl:space-x-reverse">
        <div className="flex-shrink-0">
          {variantStyles.icon}
        </div>
        
        <div className="flex-1">
          <WireframeModalTitle level={3} className="mb-2">
            {title}
          </WireframeModalTitle>
          
          {description && (
            <WireframeModalDescription className="mb-4">
              {description}
            </WireframeModalDescription>
          )}
          
          <div className="flex justify-end space-x-2 rtl:space-x-reverse">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
            >
              {cancelText}
            </button>
            
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50',
                variantStyles.confirmButton
              )}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </WireframeModal>
  );
};

// Wireframe Alert Modal Component
export const WireframeAlertModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  buttonText?: string;
  variant?: 'info' | 'success' | 'warning' | 'error';
  className?: string;
}> = ({
  isOpen,
  onClose,
  title,
  description,
  buttonText = 'باشه',
  variant = 'info',
  className
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return {
          icon: <CheckCircle className="w-6 h-6 text-green-500" />,
          button: 'bg-green-600 hover:bg-green-700 text-white',
        };
      case 'warning':
        return {
          icon: <AlertCircle className="w-6 h-6 text-yellow-500" />,
          button: 'bg-yellow-600 hover:bg-yellow-700 text-white',
        };
      case 'error':
        return {
          icon: <XCircle className="w-6 h-6 text-red-500" />,
          button: 'bg-red-600 hover:bg-red-700 text-white',
        };
      default:
        return {
          icon: <Info className="w-6 h-6 text-blue-500" />,
          button: 'bg-primary hover:bg-primary/90 text-primary-foreground',
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <WireframeModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      className={className}
    >
      <div className="flex items-start space-x-3 rtl:space-x-reverse">
        <div className="flex-shrink-0">
          {variantStyles.icon}
        </div>
        
        <div className="flex-1">
          <WireframeModalTitle level={3} className="mb-2">
            {title}
          </WireframeModalTitle>
          
          {description && (
            <WireframeModalDescription className="mb-4">
              {description}
            </WireframeModalDescription>
          )}
          
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2',
                variantStyles.button
              )}
            >
              {buttonText}
            </button>
          </div>
        </div>
      </div>
    </WireframeModal>
  );
};

// Wireframe Loading Modal Component
export const WireframeLoadingModal: React.FC<{
  isOpen: boolean;
  title?: string;
  description?: string;
  className?: string;
}> = ({
  isOpen,
  title = 'در حال بارگذاری...',
  description,
  className
}) => {
  return (
    <WireframeModal
      isOpen={isOpen}
      onClose={() => {}}
      size="sm"
      isClosable={false}
      isBackdropClosable={false}
      showCloseButton={false}
      className={className}
    >
      <div className="flex flex-col items-center justify-center space-y-4 py-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        
        <WireframeModalTitle level={3} className="text-center">
          {title}
        </WireframeModalTitle>
        
        {description && (
          <WireframeModalDescription className="text-center">
            {description}
          </WireframeModalDescription>
        )}
      </div>
    </WireframeModal>
  );
};

// Wireframe Modal Hook
export const useWireframeModal = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);
  const toggleModal = () => setIsOpen(!isOpen);

  return {
    isOpen,
    openModal,
    closeModal,
    toggleModal,
  };
};

export default WireframeModal;
