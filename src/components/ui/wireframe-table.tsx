/**
 * Wireframe Table Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive table system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Download,
  Share2,
  Filter,
  Search,
  SortAsc,
  SortDesc
} from 'lucide-react';

// Table Variants
type TableVariant = 'default' | 'striped' | 'bordered' | 'hover' | 'minimal';
type TableSize = 'sm' | 'md' | 'lg';

// Sort Direction
type SortDirection = 'asc' | 'desc' | null;

// Table Column
interface TableColumn<T = any> {
  key: string;
  title: string;
  dataIndex?: keyof T;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
  fixed?: 'left' | 'right';
  className?: string;
}

// Table Action
interface TableAction<T = any> {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onClick: (record: T, index: number) => void;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  isDisabled?: (record: T) => boolean;
}

// Wireframe Table Props
interface WireframeTableProps<T = any> extends WireframeProps {
  data: T[];
  columns: TableColumn<T>[];
  variant?: TableVariant;
  size?: TableSize;
  loading?: boolean;
  emptyText?: string;
  className?: string;
}

// Wireframe Table Component
export const WireframeTable = <T extends Record<string, any>>({
  data,
  columns,
  variant = 'default',
  size = 'md',
  loading = false,
  emptyText = 'داده‌ای موجود نیست',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}: WireframeTableProps<T>) => {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleSort = (column: TableColumn<T>) => {
    if (!column.sortable) return;

    if (sortColumn === column.key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column.key);
      setSortDirection('asc');
    }
  };

  const getSortedData = () => {
    if (!sortColumn || !sortDirection) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortColumn as keyof T];
      const bValue = b[sortColumn as keyof T];

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const tableClasses = cn(
    'w-full',
    {
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'default',
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'striped',
      'border border-gray-200 dark:border-gray-700': variant === 'bordered',
      'divide-y divide-gray-200 dark:divide-gray-700': variant === 'hover',
      'divide-y divide-gray-100 dark:divide-gray-800': variant === 'minimal',
    },
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const theadClasses = cn(
    'bg-gray-50 dark:bg-gray-800',
    {
      'bg-white dark:bg-gray-900': variant === 'minimal',
    }
  );

  const tbodyClasses = cn(
    'bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700',
    {
      'divide-y divide-gray-100 dark:divide-gray-800': variant === 'minimal',
    }
  );

  const thClasses = cn(
    'px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider',
    {
      'px-3 py-2 text-xs': size === 'sm',
      'px-6 py-3 text-sm': size === 'md',
      'px-8 py-4 text-base': size === 'lg',
    }
  );

  const tdClasses = cn(
    'px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white',
    {
      'px-3 py-2 text-xs': size === 'sm',
      'px-6 py-4 text-sm': size === 'md',
      'px-8 py-5 text-base': size === 'lg',
    }
  );

  const sortedData = getSortedData();

  if (loading) {
    return (
      <div className={tableClasses} {...props}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className={tableClasses} {...props}>
        <thead className={theadClasses}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  thClasses,
                  {
                    'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700': column.sortable,
                    'text-left': column.align === 'left',
                    'text-center': column.align === 'center',
                    'text-right': column.align === 'right',
                  },
                  column.className
                )}
                onClick={() => handleSort(column)}
                style={{ width: column.width }}
              >
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  <span>{column.title}</span>
                  {column.sortable && (
                    <div className="flex flex-col">
                      <ChevronUp
                        className={cn(
                          'w-3 h-3',
                          sortColumn === column.key && sortDirection === 'asc'
                            ? 'text-primary'
                            : 'text-gray-400'
                        )}
                      />
                      <ChevronDown
                        className={cn(
                          'w-3 h-3 -mt-1',
                          sortColumn === column.key && sortDirection === 'desc'
                            ? 'text-primary'
                            : 'text-gray-400'
                        )}
                      />
                    </div>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={tbodyClasses}>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            sortedData.map((record, index) => (
              <tr
                key={index}
                className={cn(
                  'hover:bg-gray-50 dark:hover:bg-gray-800',
                  {
                    'bg-gray-50 dark:bg-gray-800': variant === 'striped' && index % 2 === 1,
                    'hover:bg-gray-100 dark:hover:bg-gray-700': variant === 'hover',
                  }
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      tdClasses,
                      {
                        'text-left': column.align === 'left',
                        'text-center': column.align === 'center',
                        'text-right': column.align === 'right',
                      },
                      column.className
                    )}
                  >
                    {column.render
                      ? column.render(record[column.dataIndex as keyof T], record, index)
                      : record[column.dataIndex as keyof T]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

// Wireframe Table Actions Component
export const WireframeTableActions = <T extends Record<string, any>>({
  record,
  index,
  actions,
  className
}: {
  record: T;
  index: number;
  actions: TableAction<T>[];
  className?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const actionClasses = cn(
    'flex items-center space-x-2 rtl:space-x-reverse',
    className
  );

  return (
    <div className={actionClasses}>
      {actions.slice(0, 3).map((action) => (
        <button
          key={action.key}
          onClick={() => action.onClick(record, index)}
          disabled={action.isDisabled?.(record)}
          className={cn(
            'p-2 rounded-md transition-colors duration-200',
            {
              'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300': action.variant === 'default',
              'text-primary hover:text-primary/80': action.variant === 'primary',
              'text-secondary hover:text-secondary/80': action.variant === 'secondary',
              'text-green-600 hover:text-green-700': action.variant === 'success',
              'text-yellow-600 hover:text-yellow-700': action.variant === 'warning',
              'text-red-600 hover:text-red-700': action.variant === 'error',
              'opacity-50 cursor-not-allowed': action.isDisabled?.(record),
            }
          )}
          title={action.label}
        >
          {action.icon}
        </button>
      ))}
      
      {actions.length > 3 && (
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          
          {isOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10">
              {actions.slice(3).map((action) => (
                <button
                  key={action.key}
                  onClick={() => {
                    action.onClick(record, index);
                    setIsOpen(false);
                  }}
                  disabled={action.isDisabled?.(record)}
                  className={cn(
                    'w-full px-4 py-2 text-left text-sm transition-colors duration-200',
                    {
                      'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700': action.variant === 'default',
                      'text-primary hover:bg-primary/10': action.variant === 'primary',
                      'text-secondary hover:bg-secondary/10': action.variant === 'secondary',
                      'text-green-600 hover:bg-green-50': action.variant === 'success',
                      'text-yellow-600 hover:bg-yellow-50': action.variant === 'warning',
                      'text-red-600 hover:bg-red-50': action.variant === 'error',
                      'opacity-50 cursor-not-allowed': action.isDisabled?.(record),
                    }
                  )}
                >
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    {action.icon && <span>{action.icon}</span>}
                    <span>{action.label}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Wireframe Table Pagination Component
export const WireframeTablePagination = ({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  totalItems,
  onPageSizeChange,
  showSizeChanger = true,
  showQuickJumper = true,
  className
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  totalItems: number;
  onPageSizeChange: (size: number) => void;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  className?: string;
}) => {
  const [jumpPage, setJumpPage] = useState('');

  const paginationClasses = cn(
    'flex items-center justify-between px-6 py-3 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700',
    className
  );

  const handleJumpPage = () => {
    const page = parseInt(jumpPage);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
      setJumpPage('');
    }
  };

  return (
    <div className={paginationClasses}>
      <div className="flex items-center space-x-4 rtl:space-x-reverse">
        {showSizeChanger && (
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="text-sm text-gray-700 dark:text-gray-300">تعداد در صفحه:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(parseInt(e.target.value))}
              className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        )}
        
        <span className="text-sm text-gray-700 dark:text-gray-300">
          نمایش {((currentPage - 1) * pageSize) + 1} تا {Math.min(currentPage * pageSize, totalItems)} از {totalItems} مورد
        </span>
      </div>
      
      <div className="flex items-center space-x-2 rtl:space-x-reverse">
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          اولین
        </button>
        
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        
        {showQuickJumper && (
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="text-sm text-gray-700 dark:text-gray-300">برو به:</span>
            <input
              type="number"
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleJumpPage()}
              className="w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
              min="1"
              max={totalPages}
            />
            <button
              onClick={handleJumpPage}
              className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              برو
            </button>
          </div>
        )}
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          آخرین
        </button>
      </div>
    </div>
  );
};

// Wireframe Table Filter Component
export const WireframeTableFilter = ({
  filters,
  onFilterChange,
  onClearFilters,
  className
}: {
  filters: Record<string, any>;
  onFilterChange: (key: string, value: any) => void;
  onClearFilters: () => void;
  className?: string;
}) => {
  const filterClasses = cn(
    'flex items-center space-x-4 rtl:space-x-reverse p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700',
    className
  );

  return (
    <div className={filterClasses}>
      <div className="flex items-center space-x-2 rtl:space-x-reverse">
        <Filter className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">فیلترها:</span>
      </div>
      
      <div className="flex items-center space-x-4 rtl:space-x-reverse">
        {Object.entries(filters).map(([key, value]) => (
          <div key={key} className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="text-sm text-gray-600 dark:text-gray-400">{key}:</span>
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onFilterChange(key, e.target.value)}
              placeholder={`فیلتر ${key}...`}
              className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
            />
          </div>
        ))}
      </div>
      
      <button
        onClick={onClearFilters}
        className="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-300 rounded-md hover:bg-red-50"
      >
        پاک کردن فیلترها
      </button>
    </div>
  );
};

export default WireframeTable;
