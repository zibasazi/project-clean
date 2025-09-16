'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';

interface TableProps {
  children: React.ReactNode;
  variant?: 'default' | 'bordered' | 'striped' | 'hover';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Table: React.FC<TableProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const variantStyles = {
    default: 'bg-white',
    bordered: 'bg-white border border-gray-200 rounded-lg',
    striped: 'bg-white',
    hover: 'bg-white',
  };

  return (
    <div
      className={cn(
        'overflow-hidden',
        variant === 'bordered' ? 'rounded-lg' : '',
        className
      )}
      style={{
        borderRadius: variant === 'bordered' ? BORDER_RADIUS.lg : 'none',
        boxShadow: variant === 'bordered' ? SHADOWS.sm : 'none',
      }}
    >
      <table
        className={cn(
          'w-full',
          sizeStyles[size],
          variantStyles[variant]
        )}
      >
        {children}
      </table>
    </div>
  );
};

interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const TableHeader: React.FC<TableHeaderProps> = ({
  children,
  className,
}) => {
  return (
    <thead
      className={cn(
        'bg-gray-50 border-b border-gray-200',
        className
      )}
    >
      {children}
    </thead>
  );
};

interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const TableBody: React.FC<TableBodyProps> = ({
  children,
  className,
}) => {
  return (
    <tbody
      className={cn(
        'divide-y divide-gray-200',
        className
      )}
    >
      {children}
    </tbody>
  );
};

interface TableFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const TableFooter: React.FC<TableFooterProps> = ({
  children,
  className,
}) => {
  return (
    <tfoot
      className={cn(
        'bg-gray-50 border-t border-gray-200',
        className
      )}
    >
      {children}
    </tfoot>
  );
};

interface TableRowProps {
  children: React.ReactNode;
  variant?: 'default' | 'hover' | 'selected' | 'disabled';
  className?: string;
  onClick?: () => void;
}

export const TableRow: React.FC<TableRowProps> = ({
  children,
  variant = 'default',
  className,
  onClick,
}) => {
  const variantStyles = {
    default: 'text-gray-900',
    hover: 'text-gray-900 hover:bg-gray-50 cursor-pointer transition-colors duration-200',
    selected: 'text-gray-900 bg-blue-50',
    disabled: 'text-gray-400 cursor-not-allowed',
  };

  return (
    <tr
      className={cn(
        variantStyles[variant],
        className
      )}
      onClick={onClick}
    >
      {children}
    </tr>
  );
};

interface TableHeadProps {
  children: React.ReactNode;
  sortable?: boolean;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: () => void;
  className?: string;
}

export const TableHead: React.FC<TableHeadProps> = ({
  children,
  sortable = false,
  sortDirection = null,
  onSort,
  className,
}) => {
  return (
    <th
      className={cn(
        'px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider',
        sortable && 'cursor-pointer hover:bg-gray-100 transition-colors duration-200',
        className
      )}
      onClick={sortable ? onSort : undefined}
      style={{
        ...typography.TYPOGRAPHY_SCALE['label-sm'],
        padding: `${SPACING.base}px ${SPACING.lg}px`,
      }}
    >
      <div className="flex items-center gap-2">
        <span>{children}</span>
        {sortable && (
          <div className="flex flex-col">
            <ChevronUp
              className={cn(
                'w-3 h-3',
                sortDirection === 'asc' ? 'text-gray-900' : 'text-gray-400'
              )}
            />
            <ChevronDown
              className={cn(
                'w-3 h-3 -mt-1',
                sortDirection === 'desc' ? 'text-gray-900' : 'text-gray-400'
              )}
            />
          </div>
        )}
      </div>
    </th>
  );
};

interface TableCellProps {
  children: React.ReactNode;
  variant?: 'default' | 'numeric' | 'center' | 'right';
  className?: string;
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  variant = 'default',
  className,
}) => {
  const variantStyles = {
    default: 'text-left',
    numeric: 'text-right',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <td
      className={cn(
        'px-4 py-3 whitespace-nowrap',
        variantStyles[variant],
        className
      )}
      style={{
        padding: `${SPACING.base}px ${SPACING.lg}px`,
      }}
    >
      {children}
    </td>
  );
};

interface TableActionProps {
  children: React.ReactNode;
  className?: string;
}

export const TableAction: React.FC<TableActionProps> = ({
  children,
  className,
}) => {
  return (
    <td
      className={cn(
        'px-4 py-3 text-right whitespace-nowrap',
        className
      )}
      style={{
        padding: `${SPACING.base}px ${SPACING.lg}px`,
      }}
    >
      <div className="flex items-center justify-end gap-2">
        {children}
      </div>
    </td>
  );
};

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage?: number;
  totalItems?: number;
  className?: string;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage = 10,
  totalItems = 0,
  className,
}) => {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between px-4 py-3 border-t border-gray-200',
        className
      )}
    >
      <div
        className="text-sm text-gray-700"
        style={{
          ...typography.TYPOGRAPHY_SCALE['body-sm'],
        }}
      >
        Showing {startItem} to {endItem} of {totalItems} results
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          Previous
        </button>
        
        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === 'number' && onPageChange(page)}
              disabled={page === '...'}
              className={cn(
                'px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                page === currentPage
                  ? 'bg-blue-600 text-white'
                  : page === '...'
                  ? 'text-gray-500 cursor-default'
                  : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
              )}
            >
              {page}
            </button>
          ))}
        </div>
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          Next
        </button>
      </div>
    </div>
  );
};

interface TableEmptyProps {
  message: string;
  icon?: React.ReactNode;
  className?: string;
}

export const TableEmpty: React.FC<TableEmptyProps> = ({
  message,
  icon,
  className,
}) => {
  return (
    <tr>
      <td
        colSpan={100}
        className={cn(
          'px-4 py-12 text-center',
          className
        )}
      >
        <div className="flex flex-col items-center gap-4">
          {icon && (
            <div className="w-12 h-12 text-gray-400">
              {icon}
            </div>
          )}
          <p
            className="text-gray-500"
            style={{
              ...typography.TYPOGRAPHY_SCALE['body-md'],
            }}
          >
            {message}
          </p>
        </div>
      </td>
    </tr>
  );
};

interface TableLoadingProps {
  columns: number;
  rows?: number;
  className?: string;
}

export const TableLoading: React.FC<TableLoadingProps> = ({
  columns,
  rows = 5,
  className,
}) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <td
              key={colIndex}
              className={cn(
                'px-4 py-3',
                className
              )}
            >
              <div className="h-4 bg-gray-200 rounded animate-pulse" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

// Export all components
export {
};
