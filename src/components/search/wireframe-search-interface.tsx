/**
 * Wireframe Search Interface Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive search interface system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  Map, 
  Calendar, 
  Clock, 
  User, 
  Tag, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  Download, 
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
  RefreshCw, 
  Settings, 
  Sliders, 
  ToggleLeft, 
  ToggleRight, 
  Zap, 
  Target, 
  Award, 
  Shield, 
  Lock, 
  Unlock, 
  Globe, 
  MapPin, 
  Phone, 
  Mail, 
  MessageCircle, 
  Users, 
  BarChart3, 
  PieChart, 
  LineChart, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight, 
  ArrowLeft, 
  ArrowUp, 
  ArrowDown, 
  Maximize, 
  Minimize, 
  RotateCw, 
  Copy, 
  ExternalLink, 
  Plus, 
  Minus, 
  Equal
} from 'lucide-react';

// Search Variants
type SearchVariant = 'default' | 'minimal' | 'extended' | 'sidebar';
type SearchView = 'grid' | 'list' | 'map' | 'timeline';
type SearchSort = 'relevance' | 'date' | 'name' | 'rating' | 'price' | 'popularity';

// Search Filter
interface SearchFilter {
  id: string;
  label: string;
  type: 'text' | 'select' | 'multiselect' | 'range' | 'date' | 'boolean';
  options?: Array<{ value: string; label: string; count?: number }>;
  value: any;
  min?: number;
  max?: number;
  step?: number;
}

// Search Result
interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'user' | 'business' | 'event';
  url?: string;
  image?: string;
  thumbnail?: string;
  metadata?: {
    author?: string;
    date?: string;
    tags?: string[];
    rating?: number;
    price?: number;
    location?: string;
    category?: string;
    size?: number;
    duration?: number;
  };
  highlights?: Array<{
    field: string;
    text: string;
    score: number;
  }>;
  score: number;
}

// Wireframe Search Interface Props
interface WireframeSearchInterfaceProps extends WireframeProps {
  results: SearchResult[];
  filters: SearchFilter[];
  onSearch: (query: string) => void;
  onFilterChange: (filterId: string, value: any) => void;
  onSortChange: (sort: SearchSort) => void;
  onViewChange: (view: SearchView) => void;
  onResultClick: (result: SearchResult) => void;
  onResultAction: (result: SearchResult, action: string) => void;
  className?: string;
}

// Wireframe Search Interface Component
export const WireframeSearchInterface: React.FC<WireframeSearchInterfaceProps> = ({
  results,
  filters,
  onSearch,
  onFilterChange,
  onSortChange,
  onViewChange,
  onResultClick,
  onResultAction,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSort, setSelectedSort] = useState<SearchSort>('relevance');
  const [selectedView, setSelectedView] = useState<SearchView>('grid');
  const [selectedResults, setSelectedResults] = useState<Set<string>>(new Set());
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsSearching(true);
      onSearch(query);
      setTimeout(() => setIsSearching(false), 1000);
    }
  };

  const handleFilterChange = (filterId: string, value: any) => {
    onFilterChange(filterId, value);
  };

  const handleSortChange = (sort: SearchSort) => {
    setSelectedSort(sort);
    onSortChange(sort);
  };

  const handleViewChange = (view: SearchView) => {
    setSelectedView(view);
    onViewChange(view);
  };

  const handleResultClick = (result: SearchResult) => {
    onResultClick(result);
  };

  const handleResultAction = (result: SearchResult, action: string) => {
    onResultAction(result, action);
  };

  const handleSelectResult = (resultId: string) => {
    const newSelected = new Set(selectedResults);
    if (newSelected.has(resultId)) {
      newSelected.delete(resultId);
    } else {
      newSelected.add(resultId);
    }
    setSelectedResults(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedResults.size === results.length) {
      setSelectedResults(new Set());
    } else {
      setSelectedResults(new Set(results.map(r => r.id)));
    }
  };

  const searchClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={searchClasses} {...props}>
      {/* Search Header */}
      <WireframeSearchHeader
        query={query}
        onQueryChange={setQuery}
        onSearch={handleSearch}
        isSearching={isSearching}
        onFilterToggle={() => setShowFilters(!showFilters)}
        showFilters={showFilters}
        onSortChange={handleSortChange}
        selectedSort={selectedSort}
        onViewChange={handleViewChange}
        selectedView={selectedView}
        resultsCount={results.length}
        selectedCount={selectedResults.size}
        onSelectAll={handleSelectAll}
      />

      <div className="flex gap-6">
        {/* Search Filters */}
        {showFilters && (
          <WireframeSearchFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            className="w-80 flex-shrink-0"
          />
        )}

        {/* Search Results */}
        <div className="flex-1">
          <WireframeSearchResults
            results={results}
            view={selectedView}
            selectedResults={selectedResults}
            onResultClick={handleResultClick}
            onResultAction={handleResultAction}
            onSelectResult={handleSelectResult}
            onSelectAll={handleSelectAll}
          />
        </div>
      </div>
    </div>
  );
};

// Wireframe Search Header Component
export const WireframeSearchHeader: React.FC<{
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (e: React.FormEvent) => void;
  isSearching: boolean;
  onFilterToggle: () => void;
  showFilters: boolean;
  onSortChange: (sort: SearchSort) => void;
  selectedSort: SearchSort;
  onViewChange: (view: SearchView) => void;
  selectedView: SearchView;
  resultsCount: number;
  selectedCount: number;
  onSelectAll: () => void;
  className?: string;
}> = ({
  query,
  onQueryChange,
  onSearch,
  isSearching,
  onFilterToggle,
  showFilters,
  onSortChange,
  selectedSort,
  onViewChange,
  selectedView,
  resultsCount,
  selectedCount,
  onSelectAll,
  className
}) => {
  const headerClasses = cn(
    'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6',
    className
  );

  const sortOptions = [
    { value: 'relevance', label: 'مرتبط‌ترین' },
    { value: 'date', label: 'جدیدترین' },
    { value: 'name', label: 'نام' },
    { value: 'rating', label: 'امتیاز' },
    { value: 'price', label: 'قیمت' },
    { value: 'popularity', label: 'محبوبیت' },
  ];

  const viewOptions = [
    { value: 'grid', label: 'شبکه', icon: Grid },
    { value: 'list', label: 'لیست', icon: List },
    { value: 'map', label: 'نقشه', icon: Map },
    { value: 'timeline', label: 'زمانی', icon: Calendar },
  ];

  return (
    <div className={headerClasses}>
      {/* Search Input */}
      <form onSubmit={onSearch} className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="جستجو کنید..."
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
            </button>
          )}
        </div>
      </form>

      {/* Search Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          {/* Results Count */}
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {resultsCount} نتیجه یافت شد
            {selectedCount > 0 && ` • ${selectedCount} انتخاب شده`}
          </div>

          {/* Select All */}
          {resultsCount > 0 && (
            <button
              onClick={onSelectAll}
              className="text-sm text-primary hover:text-primary/80 font-medium"
            >
              {selectedCount === resultsCount ? 'لغو انتخاب همه' : 'انتخاب همه'}
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          {/* Sort */}
          <div className="relative">
            <select
              value={selectedSort}
              onChange={(e) => onSortChange(e.target.value as SearchSort)}
              className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>

          {/* View Toggle */}
          <div className="flex border border-gray-300 dark:border-gray-600 rounded-md">
            {viewOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onViewChange(option.value as SearchView)}
                className={cn(
                  'p-2 text-sm transition-colors duration-200',
                  selectedView === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
                title={option.label}
              >
                <option.icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Filter Toggle */}
          <button
            onClick={onFilterToggle}
            className={cn(
              'p-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm transition-colors duration-200',
              showFilters
                ? 'bg-primary text-primary-foreground'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Wireframe Search Filters Component
export const WireframeSearchFilters: React.FC<{
  filters: SearchFilter[];
  onFilterChange: (filterId: string, value: any) => void;
  className?: string;
}> = ({ filters, onFilterChange, className }) => {
  const filtersClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4',
    className
  );

  return (
    <div className={filtersClasses}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">فیلترها</h3>
        <button
          onClick={() => {
            filters.forEach(filter => {
              onFilterChange(filter.id, filter.type === 'multiselect' ? [] : '');
            });
          }}
          className="text-sm text-primary hover:text-primary/80 font-medium"
        >
          پاک کردن همه
        </button>
      </div>

      <div className="space-y-4">
        {filters.map((filter) => (
          <WireframeSearchFilter
            key={filter.id}
            filter={filter}
            onChange={(value) => onFilterChange(filter.id, value)}
          />
        ))}
      </div>
    </div>
  );
};

// Wireframe Search Filter Component
export const WireframeSearchFilter: React.FC<{
  filter: SearchFilter;
  onChange: (value: any) => void;
  className?: string;
}> = ({ filter, onChange, className }) => {
  const filterClasses = cn('space-y-2', className);

  const renderFilterInput = () => {
    switch (filter.type) {
      case 'text':
        return (
          <input
            type="text"
            value={filter.value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`جستجو در ${filter.label}...`}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        );

      case 'select':
        return (
          <select
            value={filter.value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">همه {filter.label}</option>
            {filter.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} {option.count && `(${option.count})`}
              </option>
            ))}
          </select>
        );

      case 'multiselect':
        return (
          <div className="space-y-2">
            {filter.options?.map((option) => (
              <label key={option.value} className="flex items-center space-x-2 rtl:space-x-reverse">
                <input
                  type="checkbox"
                  checked={filter.value?.includes(option.value) || false}
                  onChange={(e) => {
                    const currentValues = filter.value || [];
                    if (e.target.checked) {
                      onChange([...currentValues, option.value]);
                    } else {
                      onChange(currentValues.filter((v: string) => v !== option.value));
                    }
                  }}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {option.label} {option.count && `(${option.count})`}
                </span>
              </label>
            ))}
          </div>
        );

      case 'range':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <input
                type="number"
                value={filter.value?.min || filter.min || ''}
                onChange={(e) => onChange({
                  ...filter.value,
                  min: e.target.value ? Number(e.target.value) : undefined
                })}
                placeholder="حداقل"
                min={filter.min}
                max={filter.max}
                step={filter.step}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <span className="text-gray-500">تا</span>
              <input
                type="number"
                value={filter.value?.max || filter.max || ''}
                onChange={(e) => onChange({
                  ...filter.value,
                  max: e.target.value ? Number(e.target.value) : undefined
                })}
                placeholder="حداکثر"
                min={filter.min}
                max={filter.max}
                step={filter.step}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            {filter.min !== undefined && filter.max !== undefined && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                محدوده: {filter.min} - {filter.max}
              </div>
            )}
          </div>
        );

      case 'date':
        return (
          <input
            type="date"
            value={filter.value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        );

      case 'boolean':
        return (
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <button
              onClick={() => onChange(!filter.value)}
              className={cn(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                filter.value ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                  filter.value ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {filter.value ? 'فعال' : 'غیرفعال'}
            </span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={filterClasses}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {filter.label}
      </label>
      {renderFilterInput()}
    </div>
  );
};

// Wireframe Search Results Component
export const WireframeSearchResults: React.FC<{
  results: SearchResult[];
  view: SearchView;
  selectedResults: Set<string>;
  onResultClick: (result: SearchResult) => void;
  onResultAction: (result: SearchResult, action: string) => void;
  onSelectResult: (resultId: string) => void;
  onSelectAll: () => void;
  className?: string;
}> = ({
  results,
  view,
  selectedResults,
  onResultClick,
  onResultAction,
  onSelectResult,
  onSelectAll,
  className
}) => {
  const resultsClasses = cn('space-y-4', className);

  const renderResults = () => {
    switch (view) {
      case 'grid':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((result) => (
              <WireframeSearchResultCard
                key={result.id}
                result={result}
                isSelected={selectedResults.has(result.id)}
                onSelect={() => onSelectResult(result.id)}
                onClick={() => onResultClick(result)}
                onAction={(action) => onResultAction(result, action)}
              />
            ))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-2">
            {results.map((result) => (
              <WireframeSearchResultItem
                key={result.id}
                result={result}
                isSelected={selectedResults.has(result.id)}
                onSelect={() => onSelectResult(result.id)}
                onClick={() => onResultClick(result)}
                onAction={(action) => onResultAction(result, action)}
              />
            ))}
          </div>
        );

      case 'map':
        return (
          <div className="h-96 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400">نقشه نتایج</p>
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="space-y-4">
            {results.map((result) => (
              <WireframeSearchResultTimeline
                key={result.id}
                result={result}
                isSelected={selectedResults.has(result.id)}
                onSelect={() => onSelectResult(result.id)}
                onClick={() => onResultClick(result)}
                onAction={(action) => onResultAction(result, action)}
              />
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          نتیجه‌ای یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          لطفاً کلمات کلیدی خود را تغییر دهید یا فیلترها را تنظیم کنید
        </p>
      </div>
    );
  }

  return (
    <div className={resultsClasses}>
      {renderResults()}
    </div>
  );
};

// Wireframe Search Result Card Component
export const WireframeSearchResultCard: React.FC<{
  result: SearchResult;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ result, isSelected, onSelect, onClick, onAction, className }) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:shadow-md transition-all duration-200',
    {
      'ring-2 ring-primary': isSelected,
    },
    className
  );

  return (
    <div className={cardClasses} onClick={onClick}>
      <div className="flex items-start space-x-3 rtl:space-x-reverse">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {result.title}
            </h3>
            <div className="flex items-center space-x-1 rtl:space-x-reverse">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAction('bookmark');
                }}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAction('share');
                }}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {result.description}
          </p>
          
          {result.metadata && (
            <div className="mt-2 flex items-center space-x-4 rtl:space-x-reverse text-xs text-gray-500 dark:text-gray-400">
              {result.metadata.author && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <User className="w-3 h-3" />
                  <span>{result.metadata.author}</span>
                </span>
              )}
              {result.metadata.date && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Clock className="w-3 h-3" />
                  <span>{result.metadata.date}</span>
                </span>
              )}
              {result.metadata.rating && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Star className="w-3 h-3" />
                  <span>{result.metadata.rating}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Wireframe Search Result Item Component
export const WireframeSearchResultItem: React.FC<{
  result: SearchResult;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ result, isSelected, onSelect, onClick, onAction, className }) => {
  const itemClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:shadow-md transition-all duration-200',
    {
      'ring-2 ring-primary': isSelected,
    },
    className
  );

  return (
    <div className={itemClasses} onClick={onClick}>
      <div className="flex items-start space-x-3 rtl:space-x-reverse">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              {result.title}
            </h3>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {Math.round(result.score * 100)}%
              </span>
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction('bookmark');
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction('share');
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {result.description}
          </p>
          
          {result.metadata && (
            <div className="flex items-center space-x-4 rtl:space-x-reverse text-xs text-gray-500 dark:text-gray-400">
              {result.metadata.author && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <User className="w-3 h-3" />
                  <span>{result.metadata.author}</span>
                </span>
              )}
              {result.metadata.date && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Clock className="w-3 h-3" />
                  <span>{result.metadata.date}</span>
                </span>
              )}
              {result.metadata.rating && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Star className="w-3 h-3" />
                  <span>{result.metadata.rating}</span>
                </span>
              )}
              {result.metadata.category && (
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Tag className="w-3 h-3" />
                  <span>{result.metadata.category}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Wireframe Search Result Timeline Component
export const WireframeSearchResultTimeline: React.FC<{
  result: SearchResult;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ result, isSelected, onSelect, onClick, onAction, className }) => {
  const timelineClasses = cn(
    'relative pl-8 rtl:pl-0 rtl:pr-8',
    className
  );

  return (
    <div className={timelineClasses}>
      <div className="absolute left-0 rtl:left-auto rtl:right-0 top-0 w-4 h-4 bg-primary rounded-full border-2 border-white dark:border-gray-900"></div>
      <div className="absolute left-2 rtl:left-auto rtl:right-2 top-4 w-0.5 h-full bg-gray-200 dark:bg-gray-700"></div>
      
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:shadow-md transition-all duration-200">
        <div className="flex items-start space-x-3 rtl:space-x-reverse">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
          />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                {result.title}
              </h3>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {result.metadata?.date}
                </span>
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction('bookmark');
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction('share');
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {result.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WireframeSearchInterface;
