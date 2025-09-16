/**
 * Wireframe Business Listing Components with Golden Ratio Proportions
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

// Business Variants
type BusinessVariant = 'default' | 'compact' | 'extended' | 'minimal';
type BusinessView = 'grid' | 'list' | 'map' | 'timeline';
type BusinessSort = 'relevance' | 'date' | 'name' | 'rating' | 'distance' | 'popularity';
type BusinessStatus = 'active' | 'pending' | 'suspended' | 'closed';
type BusinessType = 'restaurant' | 'shop' | 'service' | 'office' | 'factory' | 'other';

// Business Interface
interface Business {
  id: string;
  name: string;
  description: string;
  type: BusinessType;
  category: string;
  subcategory?: string;
  address: string;
  neighborhood?: string;
  city: string;
  province: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  status: BusinessStatus;
  rating: number;
  reviewsCount: number;
  images: string[];
  logo?: string;
  cover?: string;
  owner: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    isVerified: boolean;
    joinedAt: number;
  };
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
    telegram?: string;
    whatsapp?: string;
  };
  workingHours: {
    [key: string]: {
      open: string;
      close: string;
      isOpen: boolean;
    };
  };
  features: string[];
  services: string[];
  priceRange: 'low' | 'medium' | 'high' | 'luxury';
  createdAt: number;
  updatedAt: number;
  viewsCount: number;
  likesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  metadata?: {
    specifications?: Record<string, any>;
    amenities?: string[];
    paymentMethods?: string[];
    languages?: string[];
  };
}

// Wireframe Business Listing Props
interface WireframeBusinessListingProps extends WireframeProps {
  businesses: Business[];
  onBusinessClick: (business: Business) => void;
  onBusinessAction: (business: Business, action: string) => void;
  onFilterChange: (filters: Record<string, any>) => void;
  onSortChange: (sort: BusinessSort) => void;
  onViewChange: (view: BusinessView) => void;
  onSearch: (query: string) => void;
  className?: string;
}

// Wireframe Business Listing Component
export const WireframeBusinessListing: React.FC<WireframeBusinessListingProps> = ({
  businesses,
  onBusinessClick,
  onBusinessAction,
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
  const [selectedView, setSelectedView] = useState<BusinessView>('grid');
  const [selectedSort, setSelectedSort] = useState<BusinessSort>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBusinesses, setSelectedBusinesses] = useState<Set<string>>(new Set());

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

  const handleSortChange = (sort: BusinessSort) => {
    setSelectedSort(sort);
    onSortChange(sort);
  };

  const handleViewChange = (view: BusinessView) => {
    setSelectedView(view);
    onViewChange(view);
  };

  const handleBusinessClick = (business: Business) => {
    onBusinessClick(business);
  };

  const handleBusinessAction = (business: Business, action: string) => {
    onBusinessAction(business, action);
  };

  const handleSelectBusiness = (businessId: string) => {
    const newSelected = new Set(selectedBusinesses);
    if (newSelected.has(businessId)) {
      newSelected.delete(businessId);
    } else {
      newSelected.add(businessId);
    }
    setSelectedBusinesses(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedBusinesses.size === businesses.length) {
      setSelectedBusinesses(new Set());
    } else {
      setSelectedBusinesses(new Set(businesses.map(b => b.id)));
    }
  };

  return (
    <div className={listingClasses} {...props}>
      {/* Search Header */}
      <WireframeBusinessSearchHeader
        query={query}
        onQueryChange={setQuery}
        onSearch={handleSearch}
        onFilterToggle={() => setShowFilters(!showFilters)}
        showFilters={showFilters}
        onSortChange={handleSortChange}
        selectedSort={selectedSort}
        onViewChange={handleViewChange}
        selectedView={selectedView}
        resultsCount={businesses.length}
        selectedCount={selectedBusinesses.size}
        onSelectAll={handleSelectAll}
      />

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        {showFilters && (
          <WireframeBusinessFilters
            onFilterChange={onFilterChange}
            className="w-80 flex-shrink-0"
          />
        )}

        {/* Businesses Grid */}
        <div className="flex-1">
          <WireframeBusinessGrid
            businesses={businesses}
            view={selectedView}
            selectedBusinesses={selectedBusinesses}
            onBusinessClick={handleBusinessClick}
            onBusinessAction={handleBusinessAction}
            onSelectBusiness={handleSelectBusiness}
            onSelectAll={handleSelectAll}
          />
        </div>
      </div>
    </div>
  );
};

// Wireframe Business Search Header Component
export const WireframeBusinessSearchHeader: React.FC<{
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (e: React.FormEvent) => void;
  onFilterToggle: () => void;
  showFilters: boolean;
  onSortChange: (sort: BusinessSort) => void;
  selectedSort: BusinessSort;
  onViewChange: (view: BusinessView) => void;
  selectedView: BusinessView;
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
    { value: 'distance', label: 'فاصله' },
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
            placeholder="جستجو در کسب‌وکارها..."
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
            {resultsCount} کسب‌وکار یافت شد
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
              onChange={(e) => onSortChange(e.target.value as BusinessSort)}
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
                onClick={() => onViewChange(option.value as BusinessView)}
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

// Wireframe Business Filters Component
export const WireframeBusinessFilters: React.FC<{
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
            <option value="restaurant">رستوران</option>
            <option value="shop">فروشگاه</option>
            <option value="service">خدمات</option>
            <option value="office">دفتر</option>
            <option value="factory">کارخانه</option>
          </select>
        </div>

        {/* Price Range Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            محدوده قیمت
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">همه محدوده‌ها</option>
            <option value="low">اقتصادی</option>
            <option value="medium">متوسط</option>
            <option value="high">گران</option>
            <option value="luxury">لوکس</option>
          </select>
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

        {/* Rating Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            امتیاز
          </label>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => (
              <label key={rating} className="flex items-center space-x-2 rtl:space-x-reverse">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'w-4 h-4',
                        i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">و بالاتر</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Business Grid Component
export const WireframeBusinessGrid: React.FC<{
  businesses: Business[];
  view: BusinessView;
  selectedBusinesses: Set<string>;
  onBusinessClick: (business: Business) => void;
  onBusinessAction: (business: Business, action: string) => void;
  onSelectBusiness: (businessId: string) => void;
  onSelectAll: () => void;
  className?: string;
}> = ({
  businesses,
  view,
  selectedBusinesses,
  onBusinessClick,
  onBusinessAction,
  onSelectBusiness,
  onSelectAll,
  className
}) => {
  const gridClasses = cn('space-y-4', className);

  const renderBusinesses = () => {
    switch (view) {
      case 'grid':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business) => (
              <WireframeBusinessCard
                key={business.id}
                business={business}
                isSelected={selectedBusinesses.has(business.id)}
                onSelect={() => onSelectBusiness(business.id)}
                onClick={() => onBusinessClick(business)}
                onAction={(action) => onBusinessAction(business, action)}
              />
            ))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-4">
            {businesses.map((business) => (
              <WireframeBusinessListItem
                key={business.id}
                business={business}
                isSelected={selectedBusinesses.has(business.id)}
                onSelect={() => onSelectBusiness(business.id)}
                onClick={() => onBusinessClick(business)}
                onAction={(action) => onBusinessAction(business, action)}
              />
            ))}
          </div>
        );

      case 'map':
        return (
          <div className="h-96 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Map className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400">نقشه کسب‌وکارها</p>
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="space-y-4">
            {businesses.map((business) => (
              <WireframeBusinessTimelineItem
                key={business.id}
                business={business}
                isSelected={selectedBusinesses.has(business.id)}
                onSelect={() => onSelectBusiness(business.id)}
                onClick={() => onBusinessClick(business)}
                onAction={(action) => onBusinessAction(business, action)}
              />
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  if (businesses.length === 0) {
    return (
      <div className="text-center py-12">
        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          کسب‌وکاری یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          لطفاً کلمات کلیدی خود را تغییر دهید یا فیلترها را تنظیم کنید
        </p>
      </div>
    );
  }

  return (
    <div className={gridClasses}>
      {renderBusinesses()}
    </div>
  );
};

// Wireframe Business Card Component
export const WireframeBusinessCard: React.FC<{
  business: Business;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ business, isSelected, onSelect, onClick, onAction, className }) => {
  const cardClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-all duration-200',
    {
      'ring-2 ring-primary': isSelected,
    },
    className
  );

  const getStatusColor = (status: BusinessStatus) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'closed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getPriceRangeColor = (priceRange: string) => {
    switch (priceRange) {
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'luxury':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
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
                {business.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {business.description}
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

          {/* Status and Price Range */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
            <span className={cn('px-2 py-1 text-xs font-medium rounded-full', getStatusColor(business.status))}>
              {business.status}
            </span>
            <span className={cn('px-2 py-1 text-xs font-medium rounded-full', getPriceRangeColor(business.priceRange))}>
              {business.priceRange}
            </span>
          </div>

          {/* Category and Location */}
          <div className="flex items-center space-x-4 rtl:space-x-reverse mb-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <Tag className="w-4 h-4" />
              <span>{business.category}</span>
            </span>
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <MapPin className="w-4 h-4" />
              <span>{business.city}</span>
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'w-4 h-4',
                    i < Math.floor(business.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {business.rating} ({business.reviewsCount} نظر)
            </span>
          </div>

          {/* Owner */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
            <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              {business.owner.avatar ? (
                <img
                  src={business.owner.avatar}
                  alt={business.owner.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-3 h-3 text-gray-500" />
              )}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {business.owner.name}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Eye className="w-4 h-4" />
                <span>{business.viewsCount}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Heart className="w-4 h-4" />
                <span>{business.likesCount}</span>
              </span>
            </div>
            <span className="text-xs">
              {new Date(business.createdAt).toLocaleDateString('fa-IR')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Business List Item Component
export const WireframeBusinessListItem: React.FC<{
  business: Business;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ business, isSelected, onSelect, onClick, onAction, className }) => {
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
                {business.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {business.description}
              </p>
            </div>
            
            <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4">
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'w-4 h-4',
                      i < Math.floor(business.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    )}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {business.rating} ({business.reviewsCount})
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Tag className="w-4 h-4" />
                <span>{business.category}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <MapPin className="w-4 h-4" />
                <span>{business.city}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <User className="w-4 h-4" />
                <span>{business.owner.name}</span>
              </span>
            </div>
            <span className="text-xs">
              {new Date(business.createdAt).toLocaleDateString('fa-IR')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Business Timeline Item Component
export const WireframeBusinessTimelineItem: React.FC<{
  business: Business;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
  className?: string;
}> = ({ business, isSelected, onSelect, onClick, onAction, className }) => {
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
                  {business.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {business.description}
                </p>
              </div>
              
              <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4">
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'w-4 h-4',
                        i < Math.floor(business.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {business.rating} ({business.reviewsCount})
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Tag className="w-4 h-4" />
                  <span>{business.category}</span>
                </span>
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <MapPin className="w-4 h-4" />
                  <span>{business.city}</span>
                </span>
                <span className="flex items-center space-x-1 rtl:space-x-reverse">
                  <User className="w-4 h-4" />
                  <span>{business.owner.name}</span>
                </span>
              </div>
              <span className="text-xs">
                {new Date(business.createdAt).toLocaleDateString('fa-IR')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WireframeBusinessListing;
