/**
 * Wireframe Request Listing Components with Golden Ratio Proportions
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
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

// Request Variants
type RequestVariant = 'default' | 'compact' | 'extended' | 'minimal';
type RequestView = 'grid' | 'list' | 'map' | 'timeline';
type RequestSort = 'relevance' | 'date' | 'name' | 'rating' | 'price' | 'popularity';
type RequestStatus = 'active' | 'pending' | 'completed' | 'cancelled' | 'expired';

// Request Interface
interface Request {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  price?: number;
  currency?: string;
  location: string;
  neighborhood?: string;
  city: string;
  province: string;
  status: RequestStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags: string[];
  images: string[];
  author: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    isVerified: boolean;
    rating: number;
    reviewsCount: number;
  };
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  metadata?: {
    specifications?: Record<string, any>;
    features?: string[];
    requirements?: string[];
    contactInfo?: {
      phone?: string;
      email?: string;
      telegram?: string;
      whatsapp?: string;
    };
  };
}

// Wireframe Request Listing Props
interface WireframeRequestListingProps extends WireframeProps {
  requests: Request[];
  onRequestClick: (request: Request) => void;
  onRequestAction: (request: Request, action: string) => void;
  onFilterChange: (filters: Record<string, any>) => void;
  onSortChange: (sort: RequestSort) => void;
  onViewChange: (view: RequestView) => void;
  onSearch: (query: string) => void;
  className?: string;
}

// Wireframe Request Listing Component
export const WireframeRequestListing: React.FC<WireframeRequestListingProps> = ({
  requests,
  onRequestClick,
  onRequestAction,
  onFilterChange,
  onSortChange,
  onViewChange,
  onSearch,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [query, setQuery] = useState('');
  const [selectedView, setSelectedView] = useState<RequestView>('grid');
  const [selectedSort, setSelectedSort] = useState<RequestSort>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRequests, setSelectedRequests] = useState<Set<string>>(new Set());

  const listingClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleSortChange = (sort: RequestSort) => {
    setSelectedSort(sort);
    onSortChange(sort);
  };

  const handleViewChange = (view: RequestView) => {
    setSelectedView(view);
    onViewChange(view);
  };

  const handleRequestClick = (request: Request) => {
    onRequestClick(request);
  };

  const handleRequestAction = (request: Request, action: string) => {
    onRequestAction(request, action);
  };

  const handleSelectRequest = (requestId: string) => {
    const newSelected = new Set(selectedRequests);
    if (newSelected.has(requestId)) {
      newSelected.delete(requestId);
    } else {
      newSelected.add(requestId);
    }
    setSelectedRequests(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedRequests.size === requests.length) {
      setSelectedRequests(new Set());
    } else {
      setSelectedRequests(new Set(requests.map(r => r.id)));
    }
  };

  return (
    <div className={listingClasses} {...props}>
      {/* Search Header */}
      <WireframeRequestSearchHeader
        query={query}
        onQueryChange={setQuery}
        onSearch={handleSearch}
        onFilterToggle={() => setShowFilters(!showFilters)}
        showFilters={showFilters}
        onSortChange={handleSortChange}
        selectedSort={selectedSort}
        onViewChange={handleViewChange}
        selectedView={selectedView}
        resultsCount={requests.length}
        selectedCount={selectedRequests.size}
        onSelectAll={handleSelectAll}
      />

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        {showFilters && (
          <WireframeRequestFilters
            onFilterChange={onFilterChange}
            className="w-80 flex-shrink-0"
          />
        )}

        {/* Requests Grid */}
        <div className="flex-1">
          <WireframeRequestGrid
            requests={requests}
            view={selectedView}
            selectedRequests={selectedRequests}
            onRequestClick={handleRequestClick}
            onRequestAction={handleRequestAction}
            onSelectRequest={handleSelectRequest}
            onSelectAll={handleSelectAll}
          />
        </div>
      </div>
    </div>
  );
};

// Wireframe Request Search Header Component
export const WireframeRequestSearchHeader: React.FC<{
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (e: React.FormEvent) => void;
  onFilterToggle: () => void;
  showFilters: boolean;
  onSortChange: (sort: RequestSort) => void;
  selectedSort: RequestSort;
  onViewChange: (view: RequestView) => void;
  selectedView: RequestView;
  resultsCount: number;
  selectedCount: number;
  onSelectAll: () => void;
  className?: string;
}> = ({
  query,
  onQueryChange,
  onSearch,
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
            placeholder="جستجو در درخواست‌ها..."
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
            {resultsCount} درخواست یافت شد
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
              onChange={(e) => onSortChange(e.target.value as RequestSort)}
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
                onClick={() => onViewChange(option.value as RequestView)}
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

// Wireframe Request Filters Component
export const WireframeRequestFilters: React.FC<{
  onFilterChange: (filters: Record<string, any>) => void;
  className?: string;
}> = ({ onFilterChange, className }) => {
  const filtersClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4',
    className
  );

  return (
    <div className={filtersClasses}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">فیلترها</h3>
        <button
          onClick={() => onFilterChange({})}
          className="text-sm text-primary hover:text-primary/80 font-medium"
        >
          پاک کردن همه
        </button>
      </div>

      <div className="space-y-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            دسته‌بندی
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">همه دسته‌ها</option>
            <option value="electronics">الکترونیک</option>
            <option value="fashion">مد و پوشاک</option>
            <option value="home">خانه و آشپزخانه</option>
            <option value="sports">ورزش و سرگرمی</option>
            <option value="books">کتاب و مجله</option>
          </select>
        </div>

        {/* Price Range Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            محدوده قیمت
          </label>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <input
              type="number"
              placeholder="حداقل"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <span className="text-gray-500">تا</span>
            <input
              type="number"
              placeholder="حداکثر"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Location Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            موقعیت
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">همه شهرها</option>
            <option value="tehran">تهران</option>
            <option value="mashhad">مشهد</option>
            <option value="isfahan">اصفهان</option>
            <option value="shiraz">شیراز</option>
            <option value="tabriz">تبریز</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            وضعیت
          </label>
          <div className="space-y-2">
            {[
              { value: 'active', label: 'فعال' },
              { value: 'pending', label: 'در انتظار' },
              { value: 'completed', label: 'تکمیل شده' },
              { value: 'cancelled', label: 'لغو شده' },
            ].map((status) => (
              <label key={status.value} className="flex items-center space-x-2 rtl:space-x-reverse">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{status.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Request Grid Component
export const WireframeRequestGrid: React.FC<{
  requests: Request[];
  view: RequestView;
  selectedRequests: Set<string>;
  onRequestClick: (request: Request) => void;
  onRequestAction: (request: Request, action: string) => void;
  onSelectRequest: (requestId: string) => void;
  onSelectAll: () => void;
  className?: string;
}> = ({
  requests,
  view,
  selectedRequests,
  onRequestClick,
  onRequestAction,
  onSelectRequest,
  onSelectAll,
  className
}) => {
  const gridClasses = cn('space-y-4', className);

  const renderRequests = () => {
    switch (view) {
      case 'grid':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((request) => (
              <WireframeRequestCard
                key={request.id}
                request={request}
                isSelected={selectedRequests.has(request.id)}
                onSelect={() => onSelectRequest(request.id)}
                onClick={() => onRequestClick(request)}
                onAction={(action) => onRequestAction(request, action)}
              />
            ))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-4">
            {requests.map((request) => (
              <WireframeRequestListItem
                key={request.id}
                request={request}
                isSelected={selectedRequests.has(request.id)}
                onSelect={() => onSelectRequest(request.id)}
                onClick={() => onRequestClick(request)}
                onAction={(action) => onRequestAction(request, action)}
              />
            ))}
          </div>
        );

      case 'map':
        return (
          <div className="h-96 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Map className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400">نقشه درخواست‌ها</p>
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="space-y-4">
            {requests.map((request) => (
              <WireframeRequestTimelineItem
                key={request.id}
                request={request}
                isSelected={selectedRequests.has(request.id)}
                onSelect={() => onSelectRequest(request.id)}
                onClick={() => onRequestClick(request)}
                onAction={(action) => onRequestAction(request, action)}
              />
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          درخواستی یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          لطفاً کلمات کلیدی خود را تغییر دهید یا فیلترها را تنظیم کنید
        </p>
      </div>
    );
  }

  return (
    <div className={gridClasses}>
      {renderRequests()}
    </div>
  );
};

// Wireframe Request Card Component
export const WireframeRequestCard: React.FC<{
  request: Request;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ request, isSelected, onSelect, onClick, onAction, className }) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-all duration-200',
    {
      'ring-2 ring-primary': isSelected,
    },
    className
  );

  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'expired':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className={cardClasses} onClick={onClick}>
      <div className="flex items-start space-x-3 rtl:space-x-reverse p-4">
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
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {request.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {request.description}
              </p>
            </div>
            
            <div className="flex items-center space-x-1 rtl:space-x-reverse ml-2">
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

          {/* Status and Priority */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
            <span className={cn('px-2 py-1 text-xs font-medium rounded-full', getStatusColor(request.status))}>
              {request.status}
            </span>
            <span className={cn('px-2 py-1 text-xs font-medium rounded-full', getPriorityColor(request.priority))}>
              {request.priority}
            </span>
          </div>

          {/* Category and Location */}
          <div className="flex items-center space-x-4 rtl:space-x-reverse mb-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <Tag className="w-4 h-4" />
              <span>{request.category}</span>
            </span>
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <MapPin className="w-4 h-4" />
              <span>{request.location}</span>
            </span>
          </div>

          {/* Price */}
          {request.price && (
            <div className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              {request.price.toLocaleString()} {request.currency || 'تومان'}
            </div>
          )}

          {/* Author */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              {request.author.avatar ? (
                <img
                  src={request.author.avatar}
                  alt={request.author.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-gray-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {request.author.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {request.author.rating} ⭐ ({request.author.reviewsCount} نظر)
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Eye className="w-4 h-4" />
                <span>{request.viewsCount}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Heart className="w-4 h-4" />
                <span>{request.likesCount}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <MessageCircle className="w-4 h-4" />
                <span>{request.commentsCount}</span>
              </span>
            </div>
            <span className="text-xs">
              {new Date(request.createdAt).toLocaleDateString('fa-IR')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Request List Item Component
export const WireframeRequestListItem: React.FC<{
  request: Request;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ request, isSelected, onSelect, onClick, onAction, className }) => {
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
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {request.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {request.description}
              </p>
            </div>
            
            <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4">
              {request.price && (
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {request.price.toLocaleString()} {request.currency || 'تومان'}
                </div>
              )}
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

          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Tag className="w-4 h-4" />
                <span>{request.category}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <MapPin className="w-4 h-4" />
                <span>{request.location}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <User className="w-4 h-4" />
                <span>{request.author.name}</span>
              </span>
            </div>
            <span className="text-xs">
              {new Date(request.createdAt).toLocaleDateString('fa-IR')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Request Timeline Item Component
export const WireframeRequestTimelineItem: React.FC<{
  request: Request;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ request, isSelected, onSelect, onClick, onAction, className }) => {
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
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {request.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {request.description}
                </p>
              </div>
              
              <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4">
                {request.price && (
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {request.price.toLocaleString()} {request.currency || 'تومان'}
                  </div>
                )}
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

            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Tag className="w-4 h-4" />
                  <span>{request.category}</span>
                </span>
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <MapPin className="w-4 h-4" />
                  <span>{request.location}</span>
                </span>
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <User className="w-4 h-4" />
                  <span>{request.author.name}</span>
                </span>
              </div>
              <span className="text-xs">
                {new Date(request.createdAt).toLocaleDateString('fa-IR')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WireframeRequestListing;
