/**
 * Wireframe Breadcrumb Components with Golden Ratio Proportions
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  ChevronRight, 
  ChevronLeft, 
  Home, 
  ArrowRight, 
  ArrowLeft, 
  ArrowUp, 
  ArrowDown, 
  Maximize, 
  Minimize, 
  RotateCw, 
  Copy, 
  ExternalLink, 
  Download, 
  Upload, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  Map, 
  Calendar, 
  Clock, 
  Tag, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  Eye, 
  Edit, 
  Trash2, 
  MoreVertical, 
  ChevronDown, 
  ChevronUp, 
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

// Breadcrumb Variants
type BreadcrumbVariant = 'default' | 'compact' | 'extended' | 'minimal';
type BreadcrumbSize = 'sm' | 'md' | 'lg' | 'xl';
type BreadcrumbSeparator = 'chevron' | 'slash' | 'arrow' | 'dot' | 'pipe';

// Breadcrumb Item Interface
interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  icon?: React.ComponentType<any>;
  isActive?: boolean;
  isDisabled?: boolean;
  metadata?: {
    description?: string;
    category?: string;
    tags?: string[];
    timestamp?: number;
  };
}

// Wireframe Breadcrumb Props
interface WireframeBreadcrumbProps extends WireframeProps {
  items: BreadcrumbItem[];
  separator?: BreadcrumbSeparator;
  size?: BreadcrumbSize;
  showHome?: boolean;
  homeHref?: string;
  maxItems?: number;
  onItemClick?: (item: BreadcrumbItem) => void;
  className?: string;
}

// Wireframe Breadcrumb Component
export const WireframeBreadcrumb: React.FC<WireframeBreadcrumbProps> = ({
  items,
  separator = 'chevron',
  size = 'md',
  showHome = true,
  homeHref = '/',
  maxItems = 5,
  onItemClick,
  className,
  ...props
}) => {
  const breadcrumbClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse text-sm',
    className
  );

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
  };

  const getSeparator = () => {
    switch (separator) {
      case 'chevron':
        return <ChevronRight className="w-4 h-4 text-gray-400" />;
      case 'slash':
        return <span className="text-gray-400">/</span>;
      case 'arrow':
        return <ArrowRight className="w-4 h-4 text-gray-400" />;
      case 'dot':
        return <span className="text-gray-400">•</span>;
      case 'pipe':
        return <span className="text-gray-400">|</span>;
      default:
        return <ChevronRight className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleItemClick = (item: BreadcrumbItem) => {
    if (!item.isDisabled) {
      onItemClick?.(item);
    }
  };

  const renderItem = (item: BreadcrumbItem, index: number) => {
    const isLast = index === items.length - 1;
    
    return (
      <React.Fragment key={item.id}>
        <button
          onClick={() => handleItemClick(item)}
          disabled={item.isDisabled}
          className={cn(
            'flex items-center space-x-1 rtl:space-x-reverse transition-colors duration-200',
            sizeClasses[size],
            {
              'text-gray-900 dark:text-white font-medium': item.isActive || isLast,
              'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300': !item.isActive && !isLast && !item.isDisabled,
              'text-gray-300 dark:text-gray-600 cursor-not-allowed': item.isDisabled,
            }
          )}
        >
          {item.icon && <item.icon className="w-4 h-4" />}
          <span>{item.label}</span>
        </button>
        
        {!isLast && (
          <div className="flex-shrink-0">
            {getSeparator()}
          </div>
        )}
      </React.Fragment>
    );
  };

  const renderHomeItem = () => {
    if (!showHome) return null;
    
    return (
      <React.Fragment>
        <button
          onClick={() => handleItemClick({ id: 'home', label: 'خانه', href: homeHref })}
          className={cn(
            'flex items-center space-x-1 rtl:space-x-reverse transition-colors duration-200',
            sizeClasses[size],
            'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          )}
        >
          <Home className="w-4 h-4" />
          <span>خانه</span>
        </button>
        
        {items.length > 0 && (
          <div className="flex-shrink-0">
            {getSeparator()}
          </div>
        )}
      </React.Fragment>
    );
  };

  const visibleItems = maxItems ? items.slice(-maxItems) : items;

  return (
    <nav className={breadcrumbClasses} {...props}>
      {renderHomeItem()}
      {visibleItems.map((item, index) => renderItem(item, index))}
    </nav>
  );
};

// Wireframe Breadcrumb Card Component
export const WireframeBreadcrumbCard: React.FC<{
  items: BreadcrumbItem[];
  separator?: BreadcrumbSeparator;
  size?: BreadcrumbSize;
  showHome?: boolean;
  homeHref?: string;
  maxItems?: number;
  onItemClick?: (item: BreadcrumbItem) => void;
  className?: string;
}> = ({
  items,
  separator = 'chevron',
  size = 'md',
  showHome = true,
  homeHref = '/',
  maxItems = 5,
  onItemClick,
  className
}) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4',
    className
  );

  return (
    <div className={cardClasses}>
      <WireframeBreadcrumb
        items={items}
        separator={separator}
        size={size}
        showHome={showHome}
        homeHref={homeHref}
        maxItems={maxItems}
        onItemClick={onItemClick}
      />
    </div>
  );
};

// Wireframe Breadcrumb Navigation Component
export const WireframeBreadcrumbNavigation: React.FC<{
  items: BreadcrumbItem[];
  separator?: BreadcrumbSeparator;
  size?: BreadcrumbSize;
  showHome?: boolean;
  homeHref?: string;
  maxItems?: number;
  onItemClick?: (item: BreadcrumbItem) => void;
  onBack?: () => void;
  onForward?: () => void;
  onRefresh?: () => void;
  className?: string;
}> = ({
  items,
  separator = 'chevron',
  size = 'md',
  showHome = true,
  homeHref = '/',
  maxItems = 5,
  onItemClick,
  onBack,
  onForward,
  onRefresh,
  className
}) => {
  const navClasses = cn(
    'flex items-center justify-between bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3',
    className
  );

  return (
    <div className={navClasses}>
      <WireframeBreadcrumb
        items={items}
        separator={separator}
        size={size}
        showHome={showHome}
        homeHref={homeHref}
        maxItems={maxItems}
        onItemClick={onItemClick}
      />
      
      <div className="flex items-center space-x-2 rtl:space-x-reverse">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        
        {onForward && (
          <button
            onClick={onForward}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
        
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// Wireframe Breadcrumb Breadcrumb Component
export const WireframeBreadcrumbBreadcrumb: React.FC<{
  items: BreadcrumbItem[];
  separator?: BreadcrumbSeparator;
  size?: BreadcrumbSize;
  showHome?: boolean;
  homeHref?: string;
  maxItems?: number;
  onItemClick?: (item: BreadcrumbItem) => void;
  className?: string;
}> = ({
  items,
  separator = 'chevron',
  size = 'md',
  showHome = true,
  homeHref = '/',
  maxItems = 5,
  onItemClick,
  className
}) => {
  const breadcrumbClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse text-sm',
    className
  );

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
  };

  const getSeparator = () => {
    switch (separator) {
      case 'chevron':
        return <ChevronRight className="w-4 h-4 text-gray-400" />;
      case 'slash':
        return <span className="text-gray-400">/</span>;
      case 'arrow':
        return <ArrowRight className="w-4 h-4 text-gray-400" />;
      case 'dot':
        return <span className="text-gray-400">•</span>;
      case 'pipe':
        return <span className="text-gray-400">|</span>;
      default:
        return <ChevronRight className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleItemClick = (item: BreadcrumbItem) => {
    if (!item.isDisabled) {
      onItemClick?.(item);
    }
  };

  const renderItem = (item: BreadcrumbItem, index: number) => {
    const isLast = index === items.length - 1;
    
    return (
      <React.Fragment key={item.id}>
        <button
          onClick={() => handleItemClick(item)}
          disabled={item.isDisabled}
          className={cn(
            'flex items-center space-x-1 rtl:space-x-reverse transition-colors duration-200',
            sizeClasses[size],
            {
              'text-gray-900 dark:text-white font-medium': item.isActive || isLast,
              'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300': !item.isActive && !isLast && !item.isDisabled,
              'text-gray-300 dark:text-gray-600 cursor-not-allowed': item.isDisabled,
            }
          )}
        >
          {item.icon && <item.icon className="w-4 h-4" />}
          <span>{item.label}</span>
        </button>
        
        {!isLast && (
          <div className="flex-shrink-0">
            {getSeparator()}
          </div>
        )}
      </React.Fragment>
    );
  };

  const renderHomeItem = () => {
    if (!showHome) return null;
    
    return (
      <React.Fragment>
        <button
          onClick={() => handleItemClick({ id: 'home', label: 'خانه', href: homeHref })}
          className={cn(
            'flex items-center space-x-1 rtl:space-x-reverse transition-colors duration-200',
            sizeClasses[size],
            'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          )}
        >
          <Home className="w-4 h-4" />
          <span>خانه</span>
        </button>
        
        {items.length > 0 && (
          <div className="flex-shrink-0">
            {getSeparator()}
          </div>
        )}
      </React.Fragment>
    );
  };

  const visibleItems = maxItems ? items.slice(-maxItems) : items;

  return (
    <nav className={breadcrumbClasses}>
      {renderHomeItem()}
      {visibleItems.map((item, index) => renderItem(item, index))}
    </nav>
  );
};

export default WireframeBreadcrumb;
