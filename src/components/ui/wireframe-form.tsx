/**
 * Wireframe Form Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive form system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState, forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Eye, 
  EyeOff, 
  Search, 
  X, 
  Check, 
  AlertCircle,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Lock,
  MapPin
} from 'lucide-react';

// Form Input Variants
type InputVariant = 'default' | 'filled' | 'outlined' | 'minimal';
type InputSize = 'sm' | 'md' | 'lg';

// Wireframe Form Props
interface WireframeFormProps extends WireframeProps {
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  className?: string;
}

// Wireframe Input Props
interface WireframeInputProps extends WireframeProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  variant?: InputVariant;
  size?: InputSize;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  error?: string;
  helperText?: string;
  label?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
}

// Wireframe Form Component
export const WireframeForm: React.FC<WireframeFormProps> = ({
  children,
  onSubmit,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const formClasses = cn(
    'w-full',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <form className={formClasses} onSubmit={onSubmit} {...props}>
      {children}
    </form>
  );
};

// Wireframe Input Component
export const WireframeInput = forwardRef<HTMLInputElement, WireframeInputProps>(({
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  variant = 'default',
  size = 'md',
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  error,
  helperText,
  label,
  icon,
  iconPosition = 'left',
  padding = 'md',
  margin = 'md',
  className,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputClasses = cn(
    'w-full transition-all duration-200',
    {
      'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900': variant === 'default',
      'border-0 bg-gray-100 dark:bg-gray-800': variant === 'filled',
      'border-2 border-gray-300 dark:border-gray-600 bg-transparent': variant === 'outlined',
      'border-0 bg-transparent': variant === 'minimal',
    },
    {
      'px-3 py-2 text-sm': size === 'sm',
      'px-4 py-3 text-base': size === 'md',
      'px-5 py-4 text-lg': size === 'lg',
    },
    `p-${padding}`,
    `m-${margin}`,
    'rounded-md',
    {
      'focus:ring-2 focus:ring-primary focus:border-primary': !error,
      'border-red-500 focus:ring-2 focus:ring-red-500': error,
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-default': isReadOnly,
    },
    className
  );

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500">
            {icon}
          </div>
        )}
        
        <input
          ref={ref}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={isDisabled}
          readOnly={isReadOnly}
          required={isRequired}
          className={cn(
            inputClasses,
            icon && iconPosition === 'left' && 'pl-10',
            icon && iconPosition === 'right' && 'pr-10',
            type === 'password' && 'pr-10'
          )}
          {...props}
        />
        
        {icon && iconPosition === 'right' && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500">
            {icon}
          </div>
        )}
        
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      
      {error && (
        <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
});

WireframeInput.displayName = 'WireframeInput';

// Wireframe Textarea Component
export const WireframeTextarea = forwardRef<HTMLTextAreaElement, WireframeInputProps & {
  rows?: number;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}>(({
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  variant = 'default',
  size = 'md',
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  error,
  helperText,
  label,
  rows = 4,
  resize = 'vertical',
  padding = 'md',
  margin = 'md',
  className,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const textareaClasses = cn(
    'w-full transition-all duration-200',
    {
      'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900': variant === 'default',
      'border-0 bg-gray-100 dark:bg-gray-800': variant === 'filled',
      'border-2 border-gray-300 dark:border-gray-600 bg-transparent': variant === 'outlined',
      'border-0 bg-transparent': variant === 'minimal',
    },
    {
      'px-3 py-2 text-sm': size === 'sm',
      'px-4 py-3 text-base': size === 'md',
      'px-5 py-4 text-lg': size === 'lg',
    },
    `p-${padding}`,
    `m-${margin}`,
    'rounded-md',
    `resize-${resize}`,
    {
      'focus:ring-2 focus:ring-primary focus:border-primary': !error,
      'border-red-500 focus:ring-2 focus:ring-red-500': error,
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-default': isReadOnly,
    },
    className
  );

  const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <textarea
        ref={ref}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={isDisabled}
        readOnly={isReadOnly}
        required={isRequired}
        rows={rows}
        className={textareaClasses}
        {...props}
      />
      
      {error && (
        <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
});

WireframeTextarea.displayName = 'WireframeTextarea';

// Wireframe Select Component
export const WireframeSelect = forwardRef<HTMLSelectElement, WireframeInputProps & {
  options: Array<{
    value: string;
    label: string;
    disabled?: boolean;
  }>;
  placeholder?: string;
}>(({
  options,
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  variant = 'default',
  size = 'md',
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  error,
  helperText,
  label,
  padding = 'md',
  margin = 'md',
  className,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const selectClasses = cn(
    'w-full transition-all duration-200',
    {
      'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900': variant === 'default',
      'border-0 bg-gray-100 dark:bg-gray-800': variant === 'filled',
      'border-2 border-gray-300 dark:border-gray-600 bg-transparent': variant === 'outlined',
      'border-0 bg-transparent': variant === 'minimal',
    },
    {
      'px-3 py-2 text-sm': size === 'sm',
      'px-4 py-3 text-base': size === 'md',
      'px-5 py-4 text-lg': size === 'lg',
    },
    `p-${padding}`,
    `m-${margin}`,
    'rounded-md',
    {
      'focus:ring-2 focus:ring-primary focus:border-primary': !error,
      'border-red-500 focus:ring-2 focus:ring-red-500': error,
      'opacity-50 cursor-not-allowed': isDisabled,
      'cursor-default': isReadOnly,
    },
    className
  );

  const handleFocus = (e: React.FocusEvent<HTMLSelectElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <select
        ref={ref}
        value={value}
        onChange={onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={isDisabled}
        required={isRequired}
        className={selectClasses}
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
        <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
});

WireframeSelect.displayName = 'WireframeSelect';

// Wireframe Checkbox Component
export const WireframeCheckbox: React.FC<{
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  isDisabled?: boolean;
  isRequired?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
}> = ({
  label,
  checked = false,
  onChange,
  isDisabled = false,
  isRequired = false,
  error,
  helperText,
  className
}) => {
  const checkboxClasses = cn(
    'w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2',
    {
      'opacity-50 cursor-not-allowed': isDisabled,
    },
    className
  );

  return (
    <div className="w-full">
      <label className="flex items-center space-x-2 rtl:space-x-reverse">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={isDisabled}
          required={isRequired}
          className={checkboxClasses}
        />
        {label && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            {isRequired && <span className="text-red-500 ml-1">*</span>}
          </span>
        )}
      </label>
      
      {error && (
        <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
};

// Wireframe Radio Component
export const WireframeRadio: React.FC<{
  name: string;
  label?: string;
  value: string;
  checked?: boolean;
  onChange?: (value: string) => void;
  isDisabled?: boolean;
  isRequired?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
}> = ({
  name,
  label,
  value,
  checked = false,
  onChange,
  isDisabled = false,
  isRequired = false,
  error,
  helperText,
  className
}) => {
  const radioClasses = cn(
    'w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary focus:ring-2',
    {
      'opacity-50 cursor-not-allowed': isDisabled,
    },
    className
  );

  return (
    <div className="w-full">
      <label className="flex items-center space-x-2 rtl:space-x-reverse">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={isDisabled}
          required={isRequired}
          className={radioClasses}
        />
        {label && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            {isRequired && <span className="text-red-500 ml-1">*</span>}
          </span>
        )}
      </label>
      
      {error && (
        <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
};

// Wireframe Form Group Component
export const WireframeFormGroup: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const groupClasses = cn(
    'w-full space-y-4',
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

// Wireframe Form Row Component
export const WireframeFormRow: React.FC<WireframeProps & {
  children: React.ReactNode;
  className?: string;
}> = ({ children, padding = 'lg', margin = 'md', className, ...props }) => {
  const rowClasses = cn(
    'w-full grid grid-cols-1 md:grid-cols-2 gap-4',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={rowClasses} {...props}>
      {children}
    </div>
  );
};

export default WireframeForm;
