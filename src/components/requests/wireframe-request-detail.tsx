/**
 * Wireframe Request Detail Components with Golden Ratio Proportions
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  Tag, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  MessageCircle, 
  Phone, 
  Mail, 
  Globe, 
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
  Globe as GlobeIcon, 
  MapPin as MapPinIcon, 
  Phone as PhoneIcon, 
  Mail as MailIcon, 
  MessageCircle as MessageCircleIcon, 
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
  Equal, 
  Download, 
  Upload, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  Map, 
  Calendar as CalendarIcon, 
  Clock as ClockIcon, 
  Tag as TagIcon, 
  Star as StarIcon, 
  Heart as HeartIcon, 
  Bookmark as BookmarkIcon, 
  Share2 as Share2Icon, 
  MessageCircle as MessageCircleIcon2, 
  Phone as PhoneIcon2, 
  Mail as MailIcon2, 
  Globe as GlobeIcon2, 
  MapPin as MapPinIcon2, 
  Eye as EyeIcon, 
  Edit as EditIcon, 
  Trash2 as Trash2Icon, 
  MoreVertical as MoreVerticalIcon, 
  ChevronDown as ChevronDownIcon, 
  ChevronUp as ChevronUpIcon, 
  X as XIcon, 
  Check as CheckIcon, 
  AlertCircle as AlertCircleIcon, 
  Info as InfoIcon, 
  CheckCircle as CheckCircleIcon, 
  XCircle as XCircleIcon, 
  RefreshCw as RefreshCwIcon, 
  Settings as SettingsIcon, 
  Sliders as SlidersIcon, 
  ToggleLeft as ToggleLeftIcon, 
  ToggleRight as ToggleRightIcon, 
  Zap as ZapIcon, 
  Target as TargetIcon, 
  Award as AwardIcon, 
  Shield as ShieldIcon, 
  Lock as LockIcon, 
  Unlock as UnlockIcon
} from 'lucide-react';

// Request Detail Variants
type RequestDetailVariant = 'default' | 'compact' | 'extended' | 'minimal';
type RequestDetailTab = 'overview' | 'specifications' | 'contact' | 'reviews' | 'related';

// Request Detail Interface
interface RequestDetail {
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
  status: 'active' | 'pending' | 'completed' | 'cancelled' | 'expired';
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
    joinedAt: number;
    lastSeen: number;
    isOnline: boolean;
    status: 'available' | 'away' | 'busy' | 'invisible';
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
  specifications?: Record<string, any>;
  features?: string[];
  requirements?: string[];
  contactInfo?: {
    phone?: string;
    email?: string;
    telegram?: string;
    whatsapp?: string;
  };
  reviews?: Array<{
    id: string;
    author: {
      id: string;
      name: string;
      avatar?: string;
    };
    rating: number;
    comment: string;
    createdAt: number;
    isVerified: boolean;
  }>;
  relatedRequests?: Array<{
    id: string;
    title: string;
    price?: number;
    currency?: string;
    image?: string;
    author: {
      name: string;
      avatar?: string;
    };
  }>;
}

// Wireframe Request Detail Props
interface WireframeRequestDetailProps extends WireframeProps {
  request: RequestDetail;
  onRequestAction: (action: string) => void;
  onAuthorClick: () => void;
  onContact: (method: string) => void;
  onReview: (rating: number, comment: string) => void;
  onRelatedRequestClick: (requestId: string) => void;
  className?: string;
}

// Wireframe Request Detail Component
export const WireframeRequestDetail: React.FC<WireframeRequestDetailProps> = ({
  request,
  onRequestAction,
  onAuthorClick,
  onContact,
  onReview,
  onRelatedRequestClick,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [activeTab, setActiveTab] = useState<RequestDetailTab>('overview');
  const [isLiked, setIsLiked] = useState(request.isLiked);
  const [isBookmarked, setIsBookmarked] = useState(request.isBookmarked);
  const [isFollowing, setIsFollowing] = useState(request.isFollowing);

  const detailClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const tabs = [
    { id: 'overview', label: 'نمای کلی', icon: Info },
    { id: 'specifications', label: 'مشخصات', icon: Settings },
    { id: 'contact', label: 'تماس', icon: Phone },
    { id: 'reviews', label: 'نظرات', icon: Star },
    { id: 'related', label: 'مرتبط', icon: Tag },
  ];

  const handleLike = () => {
    setIsLiked(!isLiked);
    onRequestAction('like');
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    onRequestAction('bookmark');
  };

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    onRequestAction('follow');
  };

  const handleShare = () => {
    onRequestAction('share');
  };

  const handleMessage = () => {
    onRequestAction('message');
  };

  const handleReport = () => {
    onRequestAction('report');
  };

  const handleBlock = () => {
    onRequestAction('block');
  };

  return (
    <div className={detailClasses} {...props}>
      {/* Request Header */}
      <WireframeRequestHeader
        request={request}
        isLiked={isLiked}
        isBookmarked={isBookmarked}
        isFollowing={isFollowing}
        onLike={handleLike}
        onBookmark={handleBookmark}
        onFollow={handleFollow}
        onShare={handleShare}
        onMessage={handleMessage}
        onReport={handleReport}
        onBlock={handleBlock}
      />

      {/* Request Tabs */}
      <WireframeRequestTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Request Content */}
      <WireframeRequestContent
        request={request}
        activeTab={activeTab}
        onAuthorClick={onAuthorClick}
        onContact={onContact}
        onReview={onReview}
        onRelatedRequestClick={onRelatedRequestClick}
      />
    </div>
  );
};

// Wireframe Request Header Component
export const WireframeRequestHeader: React.FC<{
  request: RequestDetail;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  onLike: () => void;
  onBookmark: () => void;
  onFollow: () => void;
  onShare: () => void;
  onMessage: () => void;
  onReport: () => void;
  onBlock: () => void;
  className?: string;
}> = ({
  request,
  isLiked,
  isBookmarked,
  isFollowing,
  onLike,
  onBookmark,
  onFollow,
  onShare,
  onMessage,
  onReport,
  onBlock,
  className
}) => {
  const headerClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden',
    className
  );

  const getStatusColor = (status: string) => {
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
    <div className={headerClasses}>
      {/* Images Carousel */}
      {request.images && request.images.length > 0 && (
        <div className="relative h-64 bg-gray-100 dark:bg-gray-800">
          <img
            src={request.images[0]}
            alt={request.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 flex space-x-2 rtl:space-x-reverse">
            <button
              onClick={onShare}
              className="p-2 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-colors duration-200"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={onReport}
              className="p-2 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-colors duration-200"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Request Info */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {request.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {request.description}
            </p>
            
            {/* Status and Priority */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse mb-4">
              <span className={cn('px-3 py-1 text-sm font-medium rounded-full', getStatusColor(request.status))}>
                {request.status}
              </span>
              <span className={cn('px-3 py-1 text-sm font-medium rounded-full', getPriorityColor(request.priority))}>
                {request.priority}
              </span>
            </div>

            {/* Category and Location */}
            <div className="flex items-center space-x-4 rtl:space-x-reverse mb-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Tag className="w-4 h-4" />
                <span>{request.category}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <MapPin className="w-4 h-4" />
                <span>{request.location}</span>
              </span>
              <span className="flex items-center space-x-1 rtl:space-x-reverse">
                <Calendar className="w-4 h-4" />
                <span>{new Date(request.createdAt).toLocaleDateString('fa-IR')}</span>
              </span>
            </div>

            {/* Price */}
            {request.price && (
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {request.price.toLocaleString()} {request.currency || 'تومان'}
              </div>
            )}
          </div>
        </div>

        {/* Author */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="relative">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                {request.author.avatar ? (
                  <img
                    src={request.author.avatar}
                    alt={request.author.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6 text-gray-500" />
                )}
              </div>
              {request.author.isOnline && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
              )}
            </div>
            
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {request.author.name}
                </h3>
                {request.author.isVerified && (
                  <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {request.author.rating} ⭐ ({request.author.reviewsCount} نظر)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <button
              onClick={onMessage}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              پیام
            </button>
            <button
              onClick={onFollow}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                isFollowing
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              )}
            >
              {isFollowing ? 'دنبال می‌کنید' : 'دنبال کردن'}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              onClick={onLike}
              className={cn(
                'flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                isLiked
                  ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              )}
            >
              <Heart className={cn('w-4 h-4', isLiked && 'fill-current')} />
              <span>{request.likesCount}</span>
            </button>
            
            <button
              onClick={onBookmark}
              className={cn(
                'flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                isBookmarked
                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900 dark:text-yellow-200 dark:hover:bg-yellow-800'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              )}
            >
              <Bookmark className={cn('w-4 h-4', isBookmarked && 'fill-current')} />
              <span>ذخیره</span>
            </button>
            
            <button
              onClick={onShare}
              className="flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 rounded-md transition-colors duration-200"
            >
              <Share2 className="w-4 h-4" />
              <span>اشتراک</span>
            </button>
          </div>

          <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <Eye className="w-4 h-4" />
              <span>{request.viewsCount}</span>
            </span>
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <MessageCircle className="w-4 h-4" />
              <span>{request.commentsCount}</span>
            </span>
            <span className="flex items-center space-x-1 rtl:space-x-reverse">
              <Share2 className="w-4 h-4" />
              <span>{request.sharesCount}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Request Tabs Component
export const WireframeRequestTabs: React.FC<{
  tabs: Array<{ id: RequestDetailTab; label: string; icon: React.ComponentType<any> }>;
  activeTab: RequestDetailTab;
  onTabChange: (tab: RequestDetailTab) => void;
  className?: string;
}> = ({ tabs, activeTab, onTabChange, className }) => {
  const tabsClasses = cn(
    'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700',
    className
  );

  return (
    <div className={tabsClasses}>
      <div className="flex space-x-8 rtl:space-x-reverse px-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex items-center space-x-2 rtl:space-x-reverse py-4 text-sm font-medium border-b-2 transition-colors duration-200',
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// Wireframe Request Content Component
export const WireframeRequestContent: React.FC<{
  request: RequestDetail;
  activeTab: RequestDetailTab;
  onAuthorClick: () => void;
  onContact: (method: string) => void;
  onReview: (rating: number, comment: string) => void;
  onRelatedRequestClick: (requestId: string) => void;
  className?: string;
}> = ({ request, activeTab, onAuthorClick, onContact, onReview, onRelatedRequestClick, className }) => {
  const contentClasses = cn('p-6', className);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <WireframeRequestOverview request={request} />;
      case 'specifications':
        return <WireframeRequestSpecifications request={request} />;
      case 'contact':
        return <WireframeRequestContact request={request} onContact={onContact} />;
      case 'reviews':
        return <WireframeRequestReviews request={request} onReview={onReview} />;
      case 'related':
        return <WireframeRequestRelated request={request} onRelatedRequestClick={onRelatedRequestClick} />;
      default:
        return null;
    }
  };

  return (
    <div className={contentClasses}>
      {renderContent()}
    </div>
  );
};

// Wireframe Request Overview Component
export const WireframeRequestOverview: React.FC<{
  request: RequestDetail;
  className?: string;
}> = ({ request, className }) => {
  const overviewClasses = cn('space-y-6', className);

  return (
    <div className={overviewClasses}>
      {/* Description */}
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          توضیحات
        </h3>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {request.description}
        </p>
      </div>

      {/* Features */}
      {request.features && request.features.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            ویژگی‌ها
          </h3>
          <ul className="space-y-2">
            {request.features.map((feature, index) => (
              <li key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Requirements */}
      {request.requirements && request.requirements.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            الزامات
          </h3>
          <ul className="space-y-2">
            {request.requirements.map((requirement, index) => (
              <li key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{requirement}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tags */}
      {request.tags && request.tags.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            برچسب‌ها
          </h3>
          <div className="flex flex-wrap gap-2">
            {request.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Wireframe Request Specifications Component
export const WireframeRequestSpecifications: React.FC<{
  request: RequestDetail;
  className?: string;
}> = ({ request, className }) => {
  const specificationsClasses = cn('space-y-6', className);

  return (
    <div className={specificationsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          مشخصات فنی
        </h3>
        {request.specifications ? (
          <div className="space-y-4">
            {Object.entries(request.specifications).map(([key, value]) => (
              <div key={key} className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                <span className="font-medium text-gray-700 dark:text-gray-300">{key}</span>
                <span className="text-gray-600 dark:text-gray-400">{String(value)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">مشخصات فنی در دسترس نیست.</p>
        )}
      </div>
    </div>
  );
};

// Wireframe Request Contact Component
export const WireframeRequestContact: React.FC<{
  request: RequestDetail;
  onContact: (method: string) => void;
  className?: string;
}> = ({ request, onContact, className }) => {
  const contactClasses = cn('space-y-6', className);

  return (
    <div className={contactClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          اطلاعات تماس
        </h3>
        {request.contactInfo ? (
          <div className="space-y-4">
            {request.contactInfo.phone && (
              <button
                onClick={() => onContact('phone')}
                className="flex items-center space-x-3 rtl:space-x-reverse w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
              >
                <Phone className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700 dark:text-gray-300">{request.contactInfo.phone}</span>
              </button>
            )}
            {request.contactInfo.email && (
              <button
                onClick={() => onContact('email')}
                className="flex items-center space-x-3 rtl:space-x-reverse w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
              >
                <Mail className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700 dark:text-gray-300">{request.contactInfo.email}</span>
              </button>
            )}
            {request.contactInfo.telegram && (
              <button
                onClick={() => onContact('telegram')}
                className="flex items-center space-x-3 rtl:space-x-reverse w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
              >
                <MessageCircle className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700 dark:text-gray-300">{request.contactInfo.telegram}</span>
              </button>
            )}
            {request.contactInfo.whatsapp && (
              <button
                onClick={() => onContact('whatsapp')}
                className="flex items-center space-x-3 rtl:space-x-reverse w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
              >
                <MessageCircle className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700 dark:text-gray-300">{request.contactInfo.whatsapp}</span>
              </button>
            )}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">اطلاعات تماس در دسترس نیست.</p>
        )}
      </div>
    </div>
  );
};

// Wireframe Request Reviews Component
export const WireframeRequestReviews: React.FC<{
  request: RequestDetail;
  onReview: (rating: number, comment: string) => void;
  className?: string;
}> = ({ request, onReview, className }) => {
  const reviewsClasses = cn('space-y-6', className);

  return (
    <div className={reviewsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          نظرات
        </h3>
        {request.reviews && request.reviews.length > 0 ? (
          <div className="space-y-4">
            {request.reviews.map((review) => (
              <div key={review.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
                <div className="flex items-start space-x-3 rtl:space-x-reverse mb-2">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    {review.author.avatar ? (
                      <img
                        src={review.author.avatar}
                        alt={review.author.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <span className="font-medium text-gray-900 dark:text-white">{review.author.name}</span>
                      {review.isVerified && (
                        <Check className="w-4 h-4 text-blue-500" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'w-4 h-4',
                              i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">هنوز نظری ثبت نشده است.</p>
        )}
      </div>
    </div>
  );
};

// Wireframe Request Related Component
export const WireframeRequestRelated: React.FC<{
  request: RequestDetail;
  onRelatedRequestClick: (requestId: string) => void;
  className?: string;
}> = ({ request, onRelatedRequestClick, className }) => {
  const relatedClasses = cn('space-y-6', className);

  return (
    <div className={relatedClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          درخواست‌های مرتبط
        </h3>
        {request.relatedRequests && request.relatedRequests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {request.relatedRequests.map((relatedRequest) => (
              <div
                key={relatedRequest.id}
                onClick={() => onRelatedRequestClick(relatedRequest.id)}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start space-x-3 rtl:space-x-reverse">
                  {relatedRequest.image && (
                    <img
                      src={relatedRequest.image}
                      alt={relatedRequest.title}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {relatedRequest.title}
                    </h4>
                    {relatedRequest.price && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {relatedRequest.price.toLocaleString()} {relatedRequest.currency || 'تومان'}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {relatedRequest.author.name}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">درخواست مرتبطی یافت نشد.</p>
        )}
      </div>
    </div>
  );
};

export default WireframeRequestDetail;
