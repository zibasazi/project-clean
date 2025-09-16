/**
 * Wireframe Responsive Typography Components with Golden Ratio Proportions
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Type, 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify, 
  List, 
  ListOrdered, 
  Quote, 
  Code, 
  Link, 
  Image, 
  Table, 
  Columns, 
  Rows, 
  Grid, 
  Layout, 
  Palette, 
  Paintbrush, 
  Highlighter, 
  Eraser, 
  Undo, 
  Redo, 
  Copy, 
  Cut, 
  Paste, 
  Save, 
  Download, 
  Upload, 
  Print, 
  Share, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Settings, 
  MoreVertical, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeft, 
  ArrowRight, 
  ArrowUp, 
  ArrowDown, 
  Maximize, 
  Minimize, 
  RotateCw, 
  ExternalLink, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Calendar, 
  Clock, 
  Tag, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  Edit, 
  Trash2, 
  X, 
  Check, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle, 
  Minus, 
  Plus, 
  Equal, 
  Divide, 
  Percent, 
  Hash, 
  AtSign, 
  DollarSign, 
  Euro, 
  Pound, 
  Yen, 
  Rupee, 
  Bitcoin, 
  CreditCard, 
  Banknote, 
  Coins, 
  Wallet, 
  ShoppingCart, 
  ShoppingBag, 
  Package, 
  Truck, 
  Building, 
  Store, 
  Factory, 
  Warehouse, 
  Office, 
  School, 
  Hospital, 
  Church, 
  Mosque, 
  Temple, 
  Synagogue, 
  Library, 
  Museum, 
  Theater, 
  Cinema, 
  Stadium, 
  Park, 
  Garden, 
  Tree, 
  Flower, 
  Leaf, 
  Sun, 
  Moon, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Wind, 
  Thermometer, 
  Droplets, 
  Umbrella, 
  SunIcon, 
  MoonIcon, 
  CloudIcon, 
  CloudRainIcon, 
  CloudSnowIcon, 
  CloudLightningIcon, 
  WindIcon, 
  ThermometerIcon, 
  DropletsIcon, 
  UmbrellaIcon
} from 'lucide-react';

// Typography Variants
type TypographyVariant = 'default' | 'compact' | 'extended' | 'minimal';
type TypographySize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
type TypographyWeight = 'thin' | 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
type TypographyAlign = 'left' | 'center' | 'right' | 'justify';
type TypographyTransform = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
type TypographyDecoration = 'none' | 'underline' | 'line-through' | 'overline';

// Wireframe Responsive Typography Props
interface WireframeResponsiveTypographyProps extends WireframeProps {
  variant?: TypographyVariant;
  size?: TypographySize;
  weight?: TypographyWeight;
  align?: TypographyAlign;
  transform?: TypographyTransform;
  decoration?: TypographyDecoration;
  color?: string;
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  letterSpacing?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  className?: string;
}

// Wireframe Responsive Typography Component
export const WireframeResponsiveTypography: React.FC<WireframeResponsiveTypographyProps> = ({
  variant = 'default',
  size = 'md',
  weight = 'normal',
  align = 'left',
  transform = 'none',
  decoration = 'none',
  color,
  lineHeight = 'normal',
  className,
  children,
  ...props
}) => {
  const typographyClasses = cn(
    // Size classes with golden ratio proportions
    {
      'text-xs': size === 'xs',
      'text-sm': size === 'sm',
      'text-base': size === 'md',
      'text-lg': size === 'lg',
      'text-xl': size === 'xl',
      'text-2xl': size === '2xl',
      'text-3xl': size === '3xl',
      'text-4xl': size === '4xl',
      'text-5xl': size === '5xl',
      'text-6xl': size === '6xl',
    },
    // Weight classes
    {
      'font-thin': weight === 'thin',
      'font-light': weight === 'light',
      'font-normal': weight === 'normal',
      'font-medium': weight === 'medium',
      'font-semibold': weight === 'semibold',
      'font-bold': weight === 'bold',
      'font-extrabold': weight === 'extrabold',
      'font-black': weight === 'black',
    },
    // Alignment classes
    {
      'text-left': align === 'left',
      'text-center': align === 'center',
      'text-right': align === 'right',
      'text-justify': align === 'justify',
    },
    // Transform classes
    {
      'normal-case': transform === 'none',
      'uppercase': transform === 'uppercase',
      'lowercase': transform === 'lowercase',
      'capitalize': transform === 'capitalize',
    },
    // Decoration classes
    {
      'no-underline': decoration === 'none',
      'underline': decoration === 'underline',
      'line-through': decoration === 'line-through',
      'overline': decoration === 'overline',
    },
    // Line height classes
    {
      'leading-tight': lineHeight === 'tight',
      'leading-snug': lineHeight === 'snug',
      'leading-normal': lineHeight === 'normal',
      'leading-relaxed': lineHeight === 'relaxed',
      'leading-loose': lineHeight === 'loose',
    },
    // Color classes
    {
      'text-gray-900 dark:text-white': !color,
      'text-gray-800 dark:text-gray-200': color === 'gray-800',
      'text-gray-700 dark:text-gray-300': color === 'gray-700',
      'text-gray-600 dark:text-gray-400': color === 'gray-600',
      'text-gray-500 dark:text-gray-500': color === 'gray-500',
      'text-gray-400 dark:text-gray-600': color === 'gray-400',
      'text-gray-300 dark:text-gray-700': color === 'gray-300',
      'text-gray-200 dark:text-gray-800': color === 'gray-200',
      'text-gray-100 dark:text-gray-900': color === 'gray-100',
      'text-primary': color === 'primary',
      'text-secondary': color === 'secondary',
      'text-accent': color === 'accent',
      'text-success': color === 'success',
      'text-warning': color === 'warning',
      'text-error': color === 'error',
      'text-info': color === 'info',
    },
    className
  );

  return (
    <span className={typographyClasses} {...props}>
      {children}
    </span>
  );
};

// Wireframe Typography Heading Component
export const WireframeTypographyHeading: React.FC<{
  level: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  align?: TypographyAlign;
  transform?: TypographyTransform;
  decoration?: TypographyDecoration;
  color?: string;
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  letterSpacing?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  className?: string;
  children: React.ReactNode;
}> = ({
  level,
  variant = 'default',
  weight = 'bold',
  align = 'left',
  transform = 'none',
  decoration = 'none',
  color,
  lineHeight = 'tight',
  letterSpacing = 'tight',
  className,
  children
}) => {
  const headingClasses = cn(
    // Level-specific size classes with golden ratio proportions
    {
      'text-4xl md:text-5xl lg:text-6xl': level === 1,
      'text-3xl md:text-4xl lg:text-5xl': level === 2,
      'text-2xl md:text-3xl lg:text-4xl': level === 3,
      'text-xl md:text-2xl lg:text-3xl': level === 4,
      'text-lg md:text-xl lg:text-2xl': level === 5,
      'text-base md:text-lg lg:text-xl': level === 6,
    },
    // Weight classes
    {
      'font-thin': weight === 'thin',
      'font-light': weight === 'light',
      'font-normal': weight === 'normal',
      'font-medium': weight === 'medium',
      'font-semibold': weight === 'semibold',
      'font-bold': weight === 'bold',
      'font-extrabold': weight === 'extrabold',
      'font-black': weight === 'black',
    },
    // Alignment classes
    {
      'text-left': align === 'left',
      'text-center': align === 'center',
      'text-right': align === 'right',
      'text-justify': align === 'justify',
    },
    // Transform classes
    {
      'normal-case': transform === 'none',
      'uppercase': transform === 'uppercase',
      'lowercase': transform === 'lowercase',
      'capitalize': transform === 'capitalize',
    },
    // Decoration classes
    {
      'no-underline': decoration === 'none',
      'underline': decoration === 'underline',
      'line-through': decoration === 'line-through',
      'overline': decoration === 'overline',
    },
    // Line height classes
    {
      'leading-tight': lineHeight === 'tight',
      'leading-snug': lineHeight === 'snug',
      'leading-normal': lineHeight === 'normal',
      'leading-relaxed': lineHeight === 'relaxed',
      'leading-loose': lineHeight === 'loose',
    },
    // Letter spacing classes
    {
      'tracking-tighter': letterSpacing === 'tighter',
      'tracking-tight': letterSpacing === 'tight',
      'tracking-normal': letterSpacing === 'normal',
      'tracking-wide': letterSpacing === 'wide',
      'tracking-wider': letterSpacing === 'wider',
      'tracking-widest': letterSpacing === 'widest',
    },
    // Color classes
    {
      'text-gray-900 dark:text-white': !color,
      'text-gray-800 dark:text-gray-200': color === 'gray-800',
      'text-gray-700 dark:text-gray-300': color === 'gray-700',
      'text-gray-600 dark:text-gray-400': color === 'gray-600',
      'text-gray-500 dark:text-gray-500': color === 'gray-500',
      'text-gray-400 dark:text-gray-600': color === 'gray-400',
      'text-gray-300 dark:text-gray-700': color === 'gray-300',
      'text-gray-200 dark:text-gray-800': color === 'gray-200',
      'text-gray-100 dark:text-gray-900': color === 'gray-100',
      'text-primary': color === 'primary',
      'text-secondary': color === 'secondary',
      'text-accent': color === 'accent',
      'text-success': color === 'success',
      'text-warning': color === 'warning',
      'text-error': color === 'error',
      'text-info': color === 'info',
    },
    className
  );

  const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    <HeadingTag className={headingClasses}>
      {children}
    </HeadingTag>
  );
};

// Wireframe Typography Paragraph Component
export const WireframeTypographyParagraph: React.FC<{
  variant?: TypographyVariant;
  size?: TypographySize;
  weight?: TypographyWeight;
  align?: TypographyAlign;
  transform?: TypographyTransform;
  decoration?: TypographyDecoration;
  color?: string;
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  letterSpacing?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  className?: string;
  children: React.ReactNode;
}> = ({
  variant = 'default',
  size = 'md',
  weight = 'normal',
  align = 'left',
  transform = 'none',
  decoration = 'none',
  color,
  lineHeight = 'relaxed',
  letterSpacing = 'normal',
  className,
  children
}) => {
  const paragraphClasses = cn(
    // Size classes with golden ratio proportions
    {
      'text-xs': size === 'xs',
      'text-sm': size === 'sm',
      'text-base': size === 'md',
      'text-lg': size === 'lg',
      'text-xl': size === 'xl',
      'text-2xl': size === '2xl',
      'text-3xl': size === '3xl',
      'text-4xl': size === '4xl',
      'text-5xl': size === '5xl',
      'text-6xl': size === '6xl',
    },
    // Weight classes
    {
      'font-thin': weight === 'thin',
      'font-light': weight === 'light',
      'font-normal': weight === 'normal',
      'font-medium': weight === 'medium',
      'font-semibold': weight === 'semibold',
      'font-bold': weight === 'bold',
      'font-extrabold': weight === 'extrabold',
      'font-black': weight === 'black',
    },
    // Alignment classes
    {
      'text-left': align === 'left',
      'text-center': align === 'center',
      'text-right': align === 'right',
      'text-justify': align === 'justify',
    },
    // Transform classes
    {
      'normal-case': transform === 'none',
      'uppercase': transform === 'uppercase',
      'lowercase': transform === 'lowercase',
      'capitalize': transform === 'capitalize',
    },
    // Decoration classes
    {
      'no-underline': decoration === 'none',
      'underline': decoration === 'underline',
      'line-through': decoration === 'line-through',
      'overline': decoration === 'overline',
    },
    // Line height classes
    {
      'leading-tight': lineHeight === 'tight',
      'leading-snug': lineHeight === 'snug',
      'leading-normal': lineHeight === 'normal',
      'leading-relaxed': lineHeight === 'relaxed',
      'leading-loose': lineHeight === 'loose',
    },
    // Letter spacing classes
    {
      'tracking-tighter': letterSpacing === 'tighter',
      'tracking-tight': letterSpacing === 'tight',
      'tracking-normal': letterSpacing === 'normal',
      'tracking-wide': letterSpacing === 'wide',
      'tracking-wider': letterSpacing === 'wider',
      'tracking-widest': letterSpacing === 'widest',
    },
    // Color classes
    {
      'text-gray-700 dark:text-gray-300': !color,
      'text-gray-800 dark:text-gray-200': color === 'gray-800',
      'text-gray-700 dark:text-gray-300': color === 'gray-700',
      'text-gray-600 dark:text-gray-400': color === 'gray-600',
      'text-gray-500 dark:text-gray-500': color === 'gray-500',
      'text-gray-400 dark:text-gray-600': color === 'gray-400',
      'text-gray-300 dark:text-gray-700': color === 'gray-300',
      'text-gray-200 dark:text-gray-800': color === 'gray-200',
      'text-gray-100 dark:text-gray-900': color === 'gray-100',
      'text-primary': color === 'primary',
      'text-secondary': color === 'secondary',
      'text-accent': color === 'accent',
      'text-success': color === 'success',
      'text-warning': color === 'warning',
      'text-error': color === 'error',
      'text-info': color === 'info',
    },
    className
  );

  return (
    <p className={paragraphClasses}>
      {children}
    </p>
  );
};

// Wireframe Typography List Component
export const WireframeTypographyList: React.FC<{
  variant?: 'ordered' | 'unordered';
  size?: TypographySize;
  weight?: TypographyWeight;
  align?: TypographyAlign;
  transform?: TypographyTransform;
  decoration?: TypographyDecoration;
  color?: string;
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  letterSpacing?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  className?: string;
  children: React.ReactNode;
}> = ({
  variant = 'unordered',
  size = 'md',
  weight = 'normal',
  align = 'left',
  transform = 'none',
  decoration = 'none',
  color,
  lineHeight = 'relaxed',
  letterSpacing = 'normal',
  className,
  children
}) => {
  const listClasses = cn(
    // Size classes with golden ratio proportions
    {
      'text-xs': size === 'xs',
      'text-sm': size === 'sm',
      'text-base': size === 'md',
      'text-lg': size === 'lg',
      'text-xl': size === 'xl',
      'text-2xl': size === '2xl',
      'text-3xl': size === '3xl',
      'text-4xl': size === '4xl',
      'text-5xl': size === '5xl',
      'text-6xl': size === '6xl',
    },
    // Weight classes
    {
      'font-thin': weight === 'thin',
      'font-light': weight === 'light',
      'font-normal': weight === 'normal',
      'font-medium': weight === 'medium',
      'font-semibold': weight === 'semibold',
      'font-bold': weight === 'bold',
      'font-extrabold': weight === 'extrabold',
      'font-black': weight === 'black',
    },
    // Alignment classes
    {
      'text-left': align === 'left',
      'text-center': align === 'center',
      'text-right': align === 'right',
      'text-justify': align === 'justify',
    },
    // Transform classes
    {
      'normal-case': transform === 'none',
      'uppercase': transform === 'uppercase',
      'lowercase': transform === 'lowercase',
      'capitalize': transform === 'capitalize',
    },
    // Decoration classes
    {
      'no-underline': decoration === 'none',
      'underline': decoration === 'underline',
      'line-through': decoration === 'line-through',
      'overline': decoration === 'overline',
    },
    // Line height classes
    {
      'leading-tight': lineHeight === 'tight',
      'leading-snug': lineHeight === 'snug',
      'leading-normal': lineHeight === 'normal',
      'leading-relaxed': lineHeight === 'relaxed',
      'leading-loose': lineHeight === 'loose',
    },
    // Letter spacing classes
    {
      'tracking-tighter': letterSpacing === 'tighter',
      'tracking-tight': letterSpacing === 'tight',
      'tracking-normal': letterSpacing === 'normal',
      'tracking-wide': letterSpacing === 'wide',
      'tracking-wider': letterSpacing === 'wider',
      'tracking-widest': letterSpacing === 'widest',
    },
    // Color classes
    {
      'text-gray-700 dark:text-gray-300': !color,
      'text-gray-800 dark:text-gray-200': color === 'gray-800',
      'text-gray-700 dark:text-gray-300': color === 'gray-700',
      'text-gray-600 dark:text-gray-400': color === 'gray-600',
      'text-gray-500 dark:text-gray-500': color === 'gray-500',
      'text-gray-400 dark:text-gray-600': color === 'gray-400',
      'text-gray-300 dark:text-gray-700': color === 'gray-300',
      'text-gray-200 dark:text-gray-800': color === 'gray-200',
      'text-gray-100 dark:text-gray-900': color === 'gray-100',
      'text-primary': color === 'primary',
      'text-secondary': color === 'secondary',
      'text-accent': color === 'accent',
      'text-success': color === 'success',
      'text-warning': color === 'warning',
      'text-error': color === 'error',
      'text-info': color === 'info',
    },
    className
  );

  const ListTag = variant === 'ordered' ? 'ol' : 'ul';

  return (
    <ListTag className={listClasses}>
      {children}
    </ListTag>
  );
};

// Wireframe Typography Blockquote Component
export const WireframeTypographyBlockquote: React.FC<{
  variant?: TypographyVariant;
  size?: TypographySize;
  weight?: TypographyWeight;
  align?: TypographyAlign;
  transform?: TypographyTransform;
  decoration?: TypographyDecoration;
  color?: string;
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  letterSpacing?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  className?: string;
  children: React.ReactNode;
}> = ({
  variant = 'default',
  size = 'lg',
  weight = 'normal',
  align = 'left',
  transform = 'none',
  decoration = 'none',
  color,
  lineHeight = 'relaxed',
  letterSpacing = 'normal',
  className,
  children
}) => {
  const blockquoteClasses = cn(
    'border-l-4 border-primary pl-4 py-2 italic',
    // Size classes with golden ratio proportions
    {
      'text-xs': size === 'xs',
      'text-sm': size === 'sm',
      'text-base': size === 'md',
      'text-lg': size === 'lg',
      'text-xl': size === 'xl',
      'text-2xl': size === '2xl',
      'text-3xl': size === '3xl',
      'text-4xl': size === '4xl',
      'text-5xl': size === '5xl',
      'text-6xl': size === '6xl',
    },
    // Weight classes
    {
      'font-thin': weight === 'thin',
      'font-light': weight === 'light',
      'font-normal': weight === 'normal',
      'font-medium': weight === 'medium',
      'font-semibold': weight === 'semibold',
      'font-bold': weight === 'bold',
      'font-extrabold': weight === 'extrabold',
      'font-black': weight === 'black',
    },
    // Alignment classes
    {
      'text-left': align === 'left',
      'text-center': align === 'center',
      'text-right': align === 'right',
      'text-justify': align === 'justify',
    },
    // Transform classes
    {
      'normal-case': transform === 'none',
      'uppercase': transform === 'uppercase',
      'lowercase': transform === 'lowercase',
      'capitalize': transform === 'capitalize',
    },
    // Decoration classes
    {
      'no-underline': decoration === 'none',
      'underline': decoration === 'underline',
      'line-through': decoration === 'line-through',
      'overline': decoration === 'overline',
    },
    // Line height classes
    {
      'leading-tight': lineHeight === 'tight',
      'leading-snug': lineHeight === 'snug',
      'leading-normal': lineHeight === 'normal',
      'leading-relaxed': lineHeight === 'relaxed',
      'leading-loose': lineHeight === 'loose',
    },
    // Letter spacing classes
    {
      'tracking-tighter': letterSpacing === 'tighter',
      'tracking-tight': letterSpacing === 'tight',
      'tracking-normal': letterSpacing === 'normal',
      'tracking-wide': letterSpacing === 'wide',
      'tracking-wider': letterSpacing === 'wider',
      'tracking-widest': letterSpacing === 'widest',
    },
    // Color classes
    {
      'text-gray-700 dark:text-gray-300': !color,
      'text-gray-800 dark:text-gray-200': color === 'gray-800',
      'text-gray-700 dark:text-gray-300': color === 'gray-700',
      'text-gray-600 dark:text-gray-400': color === 'gray-600',
      'text-gray-500 dark:text-gray-500': color === 'gray-500',
      'text-gray-400 dark:text-gray-600': color === 'gray-400',
      'text-gray-300 dark:text-gray-700': color === 'gray-300',
      'text-gray-200 dark:text-gray-800': color === 'gray-200',
      'text-gray-100 dark:text-gray-900': color === 'gray-100',
      'text-primary': color === 'primary',
      'text-secondary': color === 'secondary',
      'text-accent': color === 'accent',
      'text-success': color === 'success',
      'text-warning': color === 'warning',
      'text-error': color === 'error',
      'text-info': color === 'info',
    },
    className
  );

  return (
    <blockquote className={blockquoteClasses}>
      {children}
    </blockquote>
  );
};

export default WireframeResponsiveTypography;
