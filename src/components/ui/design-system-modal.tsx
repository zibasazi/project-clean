'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS, Z_INDEX, ANIMATION } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'default' | 'centered' | 'bottom' | 'top';
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  size = 'md',
  variant = 'centered',
  closeOnOverlayClick = true,
  closeOnEscape = true,
  className,
}) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEscape) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, closeOnEscape, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && closeOnOverlayClick) {
      onClose();
    }
  };

  const sizeStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-4',
  };

  const variantStyles = {
    default: 'items-center justify-center',
    centered: 'items-center justify-center',
    bottom: 'items-end justify-center',
    top: 'items-start justify-center',
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex',
        variantStyles[variant]
      )}
      style={{
        zIndex: Z_INDEX.modal,
      }}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={handleOverlayClick}
        style={{
          animation: isVisible ? 'fadeIn 0.3s ease-out' : 'fadeOut 0.3s ease-out',
        }}
      />
      
      {/* Modal */}
      <div
        className={cn(
          'relative bg-white rounded-lg shadow-xl w-full mx-4',
          sizeStyles[size],
          className
        )}
        style={{
          borderRadius: BORDER_RADIUS['2xl'],
          boxShadow: SHADOWS['2xl'],
          animation: isVisible ? 'slideIn 0.3s ease-out' : 'slideOut 0.3s ease-out',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface ModalHeaderProps {
  children: React.ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
  className?: string;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({
  children,
  onClose,
  showCloseButton = true,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between px-6 py-4 border-b border-gray-200',
        className
      )}
      style={{
        padding: `${SPACING.xl}px ${SPACING['2xl']}px`,
        borderBottom: '1px solid #e5e7eb',
      }}
    >
      <div
        className="flex-1"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-lg'],
        }}
      >
        {children}
      </div>
      
      {showCloseButton && onClose && (
        <button
          onClick={onClose}
          className="flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 transition-colors duration-200"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

interface ModalContentProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalContent: React.FC<ModalContentProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'px-6 py-4',
        className
      )}
      style={{
        padding: `${SPACING.xl}px ${SPACING['2xl']}px`,
      }}
    >
      {children}
    </div>
  );
};

interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200',
        className
      )}
      style={{
        padding: `${SPACING.xl}px ${SPACING['2xl']}px`,
        borderTop: '1px solid #e5e7eb',
      }}
    >
      {children}
    </div>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger' | 'warning';
  loading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  loading = false,
}) => {
  const variantStyles = {
    default: {
      confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white',
      icon: 'text-blue-600',
    },
    danger: {
      confirmButton: 'bg-red-600 hover:bg-red-700 text-white',
      icon: 'text-red-600',
    },
    warning: {
      confirmButton: 'bg-yellow-600 hover:bg-yellow-700 text-white',
      icon: 'text-yellow-600',
    },
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      variant="centered"
    >
      <ModalHeader onClose={onClose}>
        {title}
      </ModalHeader>
      
      <ModalContent>
        <div className="flex items-start gap-4">
          <div
            className={cn(
              'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
              variantStyles[variant].icon
            )}
            style={{
              backgroundColor: variant === 'danger' ? '#fef2f2' : '#f0f9ff',
            }}
          >
            {variant === 'danger' && '⚠️'}
            {variant === 'warning' && '⚠️'}
            {variant === 'default' && 'ℹ️'}
          </div>
          
          <div className="flex-1">
            <p
              className="text-gray-700"
              style={{
                ...typography.TYPOGRAPHY_SCALE['body-md'],
              }}
            >
              {message}
            </p>
          </div>
        </div>
      </ModalContent>
      
      <ModalFooter>
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200"
          disabled={loading}
        >
          {cancelText}
        </button>
        
        <button
          onClick={onConfirm}
          className={cn(
            'px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200',
            variantStyles[variant].confirmButton,
            loading && 'opacity-50 cursor-not-allowed'
          )}
          disabled={loading}
        >
          {loading ? 'Loading...' : confirmText}
        </button>
      </ModalFooter>
    </Modal>
  );
};

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  buttonText?: string;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  buttonText = 'OK',
}) => {
  const typeStyles = {
    success: {
      icon: '✅',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    error: {
      icon: '❌',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    warning: {
      icon: '⚠️',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    info: {
      icon: 'ℹ️',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      variant="centered"
    >
      <ModalContent>
        <div className="text-center">
          <div
            className={cn(
              'mx-auto w-16 h-16 rounded-full flex items-center justify-center text-2xl mb-4',
              typeStyles[type].bgColor
            )}
          >
            {typeStyles[type].icon}
          </div>
          
          <h3
            className={cn(
              'text-lg font-semibold mb-2',
              typeStyles[type].color
            )}
            style={{
              ...typography.TYPOGRAPHY_SCALE['heading-lg'],
            }}
          >
            {title}
          </h3>
          
          <p
            className="text-gray-600 mb-6"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-md'],
            }}
          >
            {message}
          </p>
          
          <button
            onClick={onClose}
            className={cn(
              'px-6 py-2 text-sm font-medium text-white rounded-md transition-colors duration-200',
              typeStyles[type].color.replace('text-', 'bg-').replace('-600', '-600'),
              'hover:opacity-90'
            )}
          >
            {buttonText}
          </button>
        </div>
      </ModalContent>
    </Modal>
  );
};

// Export all components
export {
};
