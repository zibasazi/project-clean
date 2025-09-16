/**
 * Wireframe Profile Components with Golden Ratio Proportions
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  User, 
  Edit, 
  Settings, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  MoreVertical, 
  Camera, 
  Plus, 
  Check, 
  X, 
  ChevronRight, 
  ChevronDown, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Shield, 
  Award, 
  Target, 
  Zap, 
  Globe, 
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
  Download, 
  Upload, 
  RefreshCw, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  Map, 
  Calendar as CalendarIcon, 
  Clock, 
  Tag, 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  XCircle2, 
  AlertTriangle, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle, 
  Minus, 
  Plus as PlusIcon, 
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
  Home, 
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

// Profile Variants
type ProfileVariant = 'default' | 'compact' | 'extended' | 'minimal';
type ProfileTab = 'overview' | 'posts' | 'followers' | 'following' | 'settings' | 'activity';

// Profile User Interface
interface ProfileUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string;
  cover?: string;
  bio?: string;
  location?: string;
  website?: string;
  phone?: string;
  joinedAt: number;
  isVerified: boolean;
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  likesCount: number;
  viewsCount: number;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen?: number;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    github?: string;
    youtube?: string;
    tiktok?: string;
  };
  interests?: string[];
  skills?: string[];
  achievements?: Array<{
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    date: string;
  }>;
  stats?: {
    posts: number;
    followers: number;
    following: number;
    likes: number;
    views: number;
    comments: number;
    shares: number;
  };
}

// Wireframe Profile Props
interface WireframeProfileProps extends WireframeProps {
  user: ProfileUser;
  onEdit: () => void;
  onFollow: () => void;
  onMessage: () => void;
  onShare: () => void;
  onReport: () => void;
  onBlock: () => void;
  className?: string;
}

// Wireframe Profile Component
export const WireframeProfile: React.FC<WireframeProfileProps> = ({
  user,
  onEdit,
  onFollow,
  onMessage,
  onShare,
  onReport,
  onBlock,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [isEditing, setIsEditing] = useState(false);

  const profileClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const tabs = [
    { id: 'overview', label: 'نمای کلی', icon: User },
    { id: 'posts', label: 'پست‌ها', icon: MessageCircle },
    { id: 'followers', label: 'دنبال‌کنندگان', icon: Users },
    { id: 'following', label: 'دنبال‌شده', icon: Users },
    { id: 'settings', label: 'تنظیمات', icon: Settings },
    { id: 'activity', label: 'فعالیت', icon: Activity },
  ];

  return (
    <div className={profileClasses} {...props}>
      {/* Profile Header */}
      <WireframeProfileHeader
        user={user}
        onEdit={onEdit}
        onFollow={onFollow}
        onMessage={onMessage}
        onShare={onShare}
        onReport={onReport}
        onBlock={onBlock}
      />

      {/* Profile Tabs */}
      <WireframeProfileTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Profile Content */}
      <WireframeProfileContent
        user={user}
        activeTab={activeTab}
        onEdit={onEdit}
      />
    </div>
  );
};

// Wireframe Profile Header Component
export const WireframeProfileHeader: React.FC<{
  user: ProfileUser;
  onEdit: () => void;
  onFollow: () => void;
  onMessage: () => void;
  onShare: () => void;
  onReport: () => void;
  onBlock: () => void;
  className?: string;
}> = ({ user, onEdit, onFollow, onMessage, onShare, onReport, onBlock, className }) => {
  const headerClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden',
    className
  );

  return (
    <div className={headerClasses}>
      {/* Cover Photo */}
      <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600">
        {user.cover && (
          <img
            src={user.cover}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black bg-opacity-20" />
        
        {/* Cover Actions */}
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

      {/* Profile Info */}
      <div className="relative px-6 pb-6">
        {/* Avatar */}
        <div className="absolute -top-16 left-6 rtl:left-auto rtl:right-6">
          <div className="relative">
            <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full border-4 border-white dark:border-gray-900 overflow-hidden">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-16 h-16 text-gray-500 mx-auto mt-8" />
              )}
            </div>
            {user.status === 'online' && (
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
            )}
          </div>
        </div>

        {/* Profile Actions */}
        <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-4">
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
              user.isFollowing
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            )}
          >
            {user.isFollowing ? 'دنبال می‌کنید' : 'دنبال کردن'}
          </button>
          <button
            onClick={onEdit}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <Edit className="w-4 h-4 mr-2" />
            ویرایش
          </button>
        </div>

        {/* Profile Details */}
        <div className="mt-16">
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.name}
            </h1>
            {user.isVerified && (
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
          
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            @{user.username}
          </p>
          
          {user.bio && (
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              {user.bio}
            </p>
          )}

          {/* Profile Stats */}
          <div className="flex items-center space-x-6 rtl:space-x-reverse mb-4">
            <div className="text-center">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {user.followersCount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                دنبال‌کننده
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {user.followingCount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                دنبال‌شده
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {user.postsCount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                پست
              </div>
            </div>
          </div>

          {/* Profile Links */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
            {user.location && (
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <MapPin className="w-4 h-4" />
                <span>{user.location}</span>
              </div>
            )}
            {user.website && (
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <Globe className="w-4 h-4" />
                <a
                  href={user.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors duration-200"
                >
                  {user.website}
                </a>
              </div>
            )}
            {user.joinedAt && (
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <Calendar className="w-4 h-4" />
                <span>
                  عضویت در {new Date(user.joinedAt).toLocaleDateString('fa-IR')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Profile Tabs Component
export const WireframeProfileTabs: React.FC<{
  tabs: Array<{ id: ProfileTab; label: string; icon: React.ComponentType<any> }>;
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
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

// Wireframe Profile Content Component
export const WireframeProfileContent: React.FC<{
  user: ProfileUser;
  activeTab: ProfileTab;
  onEdit: () => void;
  className?: string;
}> = ({ user, activeTab, onEdit, className }) => {
  const contentClasses = cn('p-6', className);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <WireframeProfileOverview user={user} />;
      case 'posts':
        return <WireframeProfilePosts user={user} />;
      case 'followers':
        return <WireframeProfileFollowers user={user} />;
      case 'following':
        return <WireframeProfileFollowing user={user} />;
      case 'settings':
        return <WireframeProfileSettings user={user} onEdit={onEdit} />;
      case 'activity':
        return <WireframeProfileActivity user={user} />;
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

// Wireframe Profile Overview Component
export const WireframeProfileOverview: React.FC<{
  user: ProfileUser;
  className?: string;
}> = ({ user, className }) => {
  const overviewClasses = cn('space-y-6', className);

  return (
    <div className={overviewClasses}>
      {/* About Section */}
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          درباره
        </h3>
        <p className="text-gray-700 dark:text-gray-300">
          {user.bio || 'هیچ اطلاعاتی در دسترس نیست.'}
        </p>
      </div>

      {/* Stats Section */}
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          آمار
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.stats?.posts || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">پست</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.stats?.likes || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">لایک</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.stats?.views || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">بازدید</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.stats?.comments || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">نظر</div>
          </div>
        </div>
      </div>

      {/* Interests Section */}
      {user.interests && user.interests.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            علایق
          </h3>
          <div className="flex flex-wrap gap-2">
            {user.interests.map((interest, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Skills Section */}
      {user.skills && user.skills.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            مهارت‌ها
          </h3>
          <div className="flex flex-wrap gap-2">
            {user.skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Wireframe Profile Posts Component
export const WireframeProfilePosts: React.FC<{
  user: ProfileUser;
  className?: string;
}> = ({ user, className }) => {
  const postsClasses = cn('space-y-4', className);

  return (
    <div className={postsClasses}>
      <div className="text-center py-12">
        <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          پستی یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          {user.name} هنوز پستی منتشر نکرده است.
        </p>
      </div>
    </div>
  );
};

// Wireframe Profile Followers Component
export const WireframeProfileFollowers: React.FC<{
  user: ProfileUser;
  className?: string;
}> = ({ user, className }) => {
  const followersClasses = cn('space-y-4', className);

  return (
    <div className={followersClasses}>
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          دنبال‌کننده‌ای یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          {user.name} هنوز دنبال‌کننده‌ای ندارد.
        </p>
      </div>
    </div>
  );
};

// Wireframe Profile Following Component
export const WireframeProfileFollowing: React.FC<{
  user: ProfileUser;
  className?: string;
}> = ({ user, className }) => {
  const followingClasses = cn('space-y-4', className);

  return (
    <div className={followingClasses}>
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          دنبال‌شده‌ای یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          {user.name} هنوز کسی را دنبال نکرده است.
        </p>
      </div>
    </div>
  );
};

// Wireframe Profile Settings Component
export const WireframeProfileSettings: React.FC<{
  user: ProfileUser;
  onEdit: () => void;
  className?: string;
}> = ({ user, onEdit, className }) => {
  const settingsClasses = cn('space-y-6', className);

  return (
    <div className={settingsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          تنظیمات پروفایل
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          اطلاعات پروفایل خود را مدیریت کنید.
        </p>
        <button
          onClick={onEdit}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors duration-200"
        >
          ویرایش پروفایل
        </button>
      </div>
    </div>
  );
};

// Wireframe Profile Activity Component
export const WireframeProfileActivity: React.FC<{
  user: ProfileUser;
  className?: string;
}> = ({ user, className }) => {
  const activityClasses = cn('space-y-4', className);

  return (
    <div className={activityClasses}>
      <div className="text-center py-12">
        <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          فعالیتی یافت نشد
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          {user.name} هنوز فعالیتی نداشته است.
        </p>
      </div>
    </div>
  );
};

export default WireframeProfile;
