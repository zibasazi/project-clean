/**
 * Wireframe Filter Components with Golden Ratio Proportions
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Filter, 
  Search, 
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
  ChevronLeft, 
  ChevronRight, 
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

// Filter Variants
type FilterVariant = 'default' | 'compact' | 'extended' | 'minimal';
type FilterType = 'text' | 'select' | 'multiselect' | 'range' | 'date' | 'checkbox' | 'radio' | 'toggle' | 'search';
type FilterSize = 'sm' | 'md' | 'lg' | 'xl';

// Filter Option Interface
interface FilterOption {
  id: string;
  label: string;
  value: any;
  isSelected?: boolean;
  isDisabled?: boolean;
  metadata?: {
    description?: string;
    category?: string;
    tags?: string[];
    count?: number;
  };
}

// Filter Interface
interface Filter {
  id: string;
  label: string;
  type: FilterType;
  options?: FilterOption[];
  value?: any;
  placeholder?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  metadata?: {
    description?: string;
    category?: string;
    tags?: string[];
    validation?: {
      min?: number;
      max?: number;
      pattern?: string;
      message?: string;
    };
  };
}

// Wireframe Filter Props
interface WireframeFilterProps extends WireframeProps {
  filters: Filter[];
  onFilterChange?: (filterId: string, value: any) => void;
  onApplyFilters?: (filters: Record<string, any>) => void;
  onResetFilters?: () => void;
  onClearFilters?: () => void;
  className?: string;
}

// Wireframe Filter Component
export const WireframeFilter: React.FC<WireframeFilterProps> = ({
  filters,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  onClearFilters,
  className,
  ...props
}) => {
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  const filterClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4',
    className
  );

  const handleFilterChange = (filterId: string, value: any) => {
    setFilterValues(prev => ({
      ...prev,
      [filterId]: value
    }));
    onFilterChange?.(filterId, value);
  };

  const handleApplyFilters = () => {
    onApplyFilters?.(filterValues);
  };

  const handleResetFilters = () => {
    setFilterValues({});
    onResetFilters?.();
  };

  const handleClearFilters = () => {
    setFilterValues({});
    onClearFilters?.();
  };

  const renderFilter = (filter: Filter) => {
    switch (filter.type) {
      case 'text':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <input
              type="text"
              value={filterValues[filter.id] || ''}
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
              placeholder={filter.placeholder}
              disabled={filter.isDisabled}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        );

      case 'select':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <select
              value={filterValues[filter.id] || ''}
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
              disabled={filter.isDisabled}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">انتخاب کنید</option>
              {filter.options?.map((option) => (
                <option key={option.id} value={option.value} disabled={option.isDisabled}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      case 'multiselect':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <div className="space-y-2">
              {filter.options?.map((option) => (
                <label key={option.id} className="flex items-center space-x-2 rtl:space-x-reverse">
                  <input
                    type="checkbox"
                    checked={filterValues[filter.id]?.includes(option.value) || false}
                    onChange={(e) => {
                      const currentValues = filterValues[filter.id] || [];
                      const newValues = e.target.checked
                        ? [...currentValues, option.value]
                        : currentValues.filter((v: any) => v !== option.value);
                      handleFilterChange(filter.id, newValues);
                    }}
                    disabled={filter.isDisabled || option.isDisabled}
                    className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {option.label}
                    {option.metadata?.count && (
                      <span className="text-gray-500 dark:text-gray-400 mr-1">
                        ({option.metadata.count})
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'range':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <div className="space-y-2">
              <input
                type="range"
                min={filter.metadata?.validation?.min || 0}
                max={filter.metadata?.validation?.max || 100}
                value={filterValues[filter.id] || 0}
                onChange={(e) => handleFilterChange(filter.id, Number(e.target.value))}
                disabled={filter.isDisabled}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{filter.metadata?.validation?.min || 0}</span>
                <span>{filterValues[filter.id] || 0}</span>
                <span>{filter.metadata?.validation?.max || 100}</span>
              </div>
            </div>
          </div>
        );

      case 'date':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <input
              type="date"
              value={filterValues[filter.id] || ''}
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
              disabled={filter.isDisabled}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        );

      case 'checkbox':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="flex items-center space-x-2 rtl:space-x-reverse">
              <input
                type="checkbox"
                checked={filterValues[filter.id] || false}
                onChange={(e) => handleFilterChange(filter.id, e.target.checked)}
                disabled={filter.isDisabled}
                className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {filter.label}
                {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
              </span>
            </label>
          </div>
        );

      case 'radio':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <div className="space-y-2">
              {filter.options?.map((option) => (
                <label key={option.id} className="flex items-center space-x-2 rtl:space-x-reverse">
                  <input
                    type="radio"
                    name={filter.id}
                    value={option.value}
                    checked={filterValues[filter.id] === option.value}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    disabled={filter.isDisabled || option.isDisabled}
                    className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary focus:ring-2"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'toggle':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {filter.label}
                {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
              </span>
              <button
                onClick={() => handleFilterChange(filter.id, !filterValues[filter.id])}
                disabled={filter.isDisabled}
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                  filterValues[filter.id] ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                    filterValues[filter.id] ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </label>
          </div>
        );

      case 'search':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
              {filter.isRequired && <span className="text-red-500 mr-1">*</span>}
            </label>
            <div className="relative">
              <input
                type="text"
                value={filterValues[filter.id] || ''}
                onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                placeholder={filter.placeholder}
                disabled={filter.isDisabled}
                className="w-full px-3 py-2 pr-10 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={filterClasses} {...props}>
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          فیلترها
        </h3>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Filter Content */}
      {isExpanded && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filters.map((filter) => renderFilter(filter))}
          </div>

          {/* Filter Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <button
                onClick={handleApplyFilters}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors duration-200"
              >
                اعمال فیلترها
              </button>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                بازنشانی
              </button>
            </div>
            
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
            >
              پاک کردن همه
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Wireframe Filter Card Component
export const WireframeFilterCard: React.FC<{
  filters: Filter[];
  onFilterChange?: (filterId: string, value: any) => void;
  onApplyFilters?: (filters: Record<string, any>) => void;
  onResetFilters?: () => void;
  onClearFilters?: () => void;
  className?: string;
}> = ({
  filters,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  onClearFilters,
  className
}) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4',
    className
  );

  return (
    <div className={cardClasses}>
      <WireframeFilter
        filters={filters}
        onFilterChange={onFilterChange}
        onApplyFilters={onApplyFilters}
        onResetFilters={onResetFilters}
        onClearFilters={onClearFilters}
      />
    </div>
  );
};

// Wireframe Filter Simple Component
export const WireframeFilterSimple: React.FC<{
  filters: Filter[];
  onFilterChange?: (filterId: string, value: any) => void;
  className?: string;
}> = ({
  filters,
  onFilterChange,
  className
}) => {
  const filterClasses = cn(
    'space-y-4',
    className
  );

  const handleFilterChange = (filterId: string, value: any) => {
    onFilterChange?.(filterId, value);
  };

  const renderFilter = (filter: Filter) => {
    switch (filter.type) {
      case 'text':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
            </label>
            <input
              type="text"
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
              placeholder={filter.placeholder}
              disabled={filter.isDisabled}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        );

      case 'select':
        return (
          <div key={filter.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {filter.label}
            </label>
            <select
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
              disabled={filter.isDisabled}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">انتخاب کنید</option>
              {filter.options?.map((option) => (
                <option key={option.id} value={option.value} disabled={option.isDisabled}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={filterClasses}>
      {filters.map((filter) => renderFilter(filter))}
    </div>
  );
};

export default WireframeFilter;
