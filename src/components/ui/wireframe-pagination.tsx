/**
 * Wireframe Pagination Components with Golden Ratio Proportions
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown, 
  ArrowLeft, 
  ArrowRight, 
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
  ChevronDown as ChevronDownIcon, 
  ChevronUp as ChevronUpIcon, 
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

// Pagination Variants
type PaginationVariant = 'default' | 'compact' | 'extended' | 'minimal';
type PaginationSize = 'sm' | 'md' | 'lg' | 'xl';
type PaginationAlignment = 'left' | 'center' | 'right' | 'justify';

// Pagination Interface
interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startItem: number;
  endItem: number;
}

// Wireframe Pagination Props
interface WireframePaginationProps extends WireframeProps {
  pagination: PaginationInfo;
  variant?: PaginationVariant;
  size?: PaginationSize;
  alignment?: PaginationAlignment;
  showInfo?: boolean;
  showPageSize?: boolean;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}

// Wireframe Pagination Component
export const WireframePagination: React.FC<WireframePaginationProps> = ({
  pagination,
  variant = 'default',
  size = 'md',
  alignment = 'center',
  showInfo = true,
  showPageSize = false,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  className,
  ...props
}) => {
  const paginationClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse',
    {
      'justify-start': alignment === 'left',
      'justify-center': alignment === 'center',
      'justify-end': alignment === 'right',
      'justify-between': alignment === 'justify',
    },
    className
  );

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
  };

  const buttonSizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
    xl: 'h-14 w-14',
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages && page !== pagination.currentPage) {
      onPageChange?.(page);
    }
  };

  const handlePageSizeChange = (pageSize: number) => {
    onPageSizeChange?.(pageSize);
  };

  const renderPageNumbers = () => {
    const pages = [];
    const { currentPage, totalPages } = pagination;
    
    if (variant === 'minimal') {
      return null;
    }
    
    if (variant === 'compact') {
      // Show only current page and adjacent pages
      const start = Math.max(1, currentPage - 1);
      const end = Math.min(totalPages, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={cn(
              'flex items-center justify-center rounded-md transition-colors duration-200',
              buttonSizeClasses[size],
              sizeClasses[size],
              {
                'bg-primary text-primary-foreground': i === currentPage,
                'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': i !== currentPage,
              }
            )}
          >
            {i}
          </button>
        );
      }
    } else {
      // Show all pages or ellipsis
      const maxVisible = 7;
      const halfVisible = Math.floor(maxVisible / 2);
      
      let start = Math.max(1, currentPage - halfVisible);
      let end = Math.min(totalPages, currentPage + halfVisible);
      
      if (end - start + 1 < maxVisible) {
        if (start === 1) {
          end = Math.min(totalPages, start + maxVisible - 1);
        } else {
          start = Math.max(1, end - maxVisible + 1);
        }
      }
      
      if (start > 1) {
        pages.push(
          <button
            key={1}
            onClick={() => handlePageChange(1)}
            className={cn(
              'flex items-center justify-center rounded-md transition-colors duration-200',
              buttonSizeClasses[size],
              sizeClasses[size],
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700'
            )}
          >
            1
          </button>
        );
        
        if (start > 2) {
          pages.push(
            <span key="ellipsis-start" className="flex items-center justify-center text-gray-400">
              ...
            </span>
          );
        }
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={cn(
              'flex items-center justify-center rounded-md transition-colors duration-200',
              buttonSizeClasses[size],
              sizeClasses[size],
              {
                'bg-primary text-primary-foreground': i === currentPage,
                'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': i !== currentPage,
              }
            )}
          >
            {i}
          </button>
        );
      }
      
      if (end < totalPages) {
        if (end < totalPages - 1) {
          pages.push(
            <span key="ellipsis-end" className="flex items-center justify-center text-gray-400">
              ...
            </span>
          );
        }
        
        pages.push(
          <button
            key={totalPages}
            onClick={() => handlePageChange(totalPages)}
            className={cn(
              'flex items-center justify-center rounded-md transition-colors duration-200',
              buttonSizeClasses[size],
              sizeClasses[size],
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700'
            )}
          >
            {totalPages}
          </button>
        );
      }
    }
    
    return pages;
  };

  return (
    <div className={paginationClasses} {...props}>
      {/* Page Info */}
      {showInfo && (
        <div className={cn('text-gray-500 dark:text-gray-400', sizeClasses[size])}>
          نمایش {pagination.startItem} تا {pagination.endItem} از {pagination.totalItems} مورد
        </div>
      )}

      {/* Page Size Selector */}
      {showPageSize && (
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <span className={cn('text-gray-500 dark:text-gray-400', sizeClasses[size])}>
            نمایش:
          </span>
          <select
            value={pagination.itemsPerPage}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className={cn(
              'border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300',
              sizeClasses[size]
            )}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center space-x-1 rtl:space-x-reverse">
        {/* First Page */}
        <button
          onClick={() => handlePageChange(1)}
          disabled={!pagination.hasPreviousPage}
          className={cn(
            'flex items-center justify-center rounded-md transition-colors duration-200',
            buttonSizeClasses[size],
            sizeClasses[size],
            {
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasPreviousPage,
              'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasPreviousPage,
            }
          )}
        >
          <ChevronLeft className="w-4 h-4" />
          <ChevronLeft className="w-4 h-4 -mr-2" />
        </button>

        {/* Previous Page */}
        <button
          onClick={() => handlePageChange(pagination.currentPage - 1)}
          disabled={!pagination.hasPreviousPage}
          className={cn(
            'flex items-center justify-center rounded-md transition-colors duration-200',
            buttonSizeClasses[size],
            sizeClasses[size],
            {
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasPreviousPage,
              'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasPreviousPage,
            }
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page Numbers */}
        {renderPageNumbers()}

        {/* Next Page */}
        <button
          onClick={() => handlePageChange(pagination.currentPage + 1)}
          disabled={!pagination.hasNextPage}
          className={cn(
            'flex items-center justify-center rounded-md transition-colors duration-200',
            buttonSizeClasses[size],
            sizeClasses[size],
            {
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasNextPage,
              'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasNextPage,
            }
          )}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Last Page */}
        <button
          onClick={() => handlePageChange(pagination.totalPages)}
          disabled={!pagination.hasNextPage}
          className={cn(
            'flex items-center justify-center rounded-md transition-colors duration-200',
            buttonSizeClasses[size],
            sizeClasses[size],
            {
              'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasNextPage,
              'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasNextPage,
            }
          )}
        >
          <ChevronRight className="w-4 h-4" />
          <ChevronRight className="w-4 h-4 -ml-2" />
        </button>
      </div>
    </div>
  );
};

// Wireframe Pagination Card Component
export const WireframePaginationCard: React.FC<{
  pagination: PaginationInfo;
  variant?: PaginationVariant;
  size?: PaginationSize;
  alignment?: PaginationAlignment;
  showInfo?: boolean;
  showPageSize?: boolean;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}> = ({
  pagination,
  variant = 'default',
  size = 'md',
  alignment = 'center',
  showInfo = true,
  showPageSize = false,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  className
}) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4',
    className
  );

  return (
    <div className={cardClasses}>
      <WireframePagination
        pagination={pagination}
        variant={variant}
        size={size}
        alignment={alignment}
        showInfo={showInfo}
        showPageSize={showPageSize}
        pageSizeOptions={pageSizeOptions}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
};

// Wireframe Pagination Simple Component
export const WireframePaginationSimple: React.FC<{
  pagination: PaginationInfo;
  size?: PaginationSize;
  onPageChange?: (page: number) => void;
  className?: string;
}> = ({
  pagination,
  size = 'md',
  onPageChange,
  className
}) => {
  const paginationClasses = cn(
    'flex items-center justify-center space-x-2 rtl:space-x-reverse',
    className
  );

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
  };

  const buttonSizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
    xl: 'h-14 w-14',
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages && page !== pagination.currentPage) {
      onPageChange?.(page);
    }
  };

  return (
    <div className={paginationClasses}>
      <button
        onClick={() => handlePageChange(pagination.currentPage - 1)}
        disabled={!pagination.hasPreviousPage}
        className={cn(
          'flex items-center justify-center rounded-md transition-colors duration-200',
          buttonSizeClasses[size],
          sizeClasses[size],
          {
            'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasPreviousPage,
            'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasPreviousPage,
          }
        )}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <span className={cn('text-gray-700 dark:text-gray-300', sizeClasses[size])}>
        صفحه {pagination.currentPage} از {pagination.totalPages}
      </span>

      <button
        onClick={() => handlePageChange(pagination.currentPage + 1)}
        disabled={!pagination.hasNextPage}
        className={cn(
          'flex items-center justify-center rounded-md transition-colors duration-200',
          buttonSizeClasses[size],
          sizeClasses[size],
          {
            'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700': pagination.hasNextPage,
            'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed': !pagination.hasNextPage,
          }
        )}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default WireframePagination;
