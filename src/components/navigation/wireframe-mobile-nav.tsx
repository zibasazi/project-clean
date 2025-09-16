/**
 * Wireframe Mobile Navigation Components with Golden Ratio Proportions
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Home, 
  Search, 
  Plus, 
  MessageCircle, 
  User, 
  Settings, 
  Menu, 
  X, 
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

// Mobile Navigation Variants
type MobileNavVariant = 'default' | 'compact' | 'extended' | 'minimal';
type MobileNavPosition = 'top' | 'bottom' | 'left' | 'right';
type MobileNavItem = {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  href?: string;
  badge?: string | number;
  isActive?: boolean;
  isDisabled?: boolean;
  children?: MobileNavItem[];
};

// Mobile Navigation Interface
interface MobileNavigation {
  id: string;
  name: string;
  version: string;
  lastUpdated: number;
  items: MobileNavItem[];
  user: {
    id: string;
    name: string;
    avatar?: string;
    isOnline: boolean;
    status: 'available' | 'busy' | 'away' | 'invisible';
  };
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success';
    timestamp: number;
    isRead: boolean;
  }>;
  settings: {
    theme: 'light' | 'dark' | 'auto';
    language: 'fa' | 'en';
    notifications: boolean;
    sounds: boolean;
    haptics: boolean;
  };
}

// Wireframe Mobile Navigation Props
interface WireframeMobileNavProps extends WireframeProps {
  navigation: MobileNavigation;
  onItemClick: (itemId: string) => void;
  onUserClick: () => void;
  onSettingsClick: () => void;
  onNotificationClick: (notificationId: string) => void;
  onNotificationDismiss: (notificationId: string) => void;
  onThemeToggle: () => void;
  onLanguageToggle: () => void;
  onNotificationToggle: () => void;
  onSoundToggle: () => void;
  onHapticToggle: () => void;
  className?: string;
}

// Wireframe Mobile Navigation Component
export const WireframeMobileNav: React.FC<WireframeMobileNavProps> = ({
  navigation,
  onItemClick,
  onUserClick,
  onSettingsClick,
  onNotificationClick,
  onNotificationDismiss,
  onThemeToggle,
  onLanguageToggle,
  onNotificationToggle,
  onSoundToggle,
  onHapticToggle,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const navClasses = cn(
    'w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const handleItemClick = (itemId: string) => {
    setActiveItem(itemId);
    onItemClick(itemId);
  };

  const handleUserClick = () => {
    onUserClick();
  };

  const handleSettingsClick = () => {
    setShowSettings(!showSettings);
    onSettingsClick();
  };

  const handleNotificationClick = (notificationId: string) => {
    onNotificationClick(notificationId);
  };

  const handleNotificationDismiss = (notificationId: string) => {
    onNotificationDismiss(notificationId);
  };

  const handleThemeToggle = () => {
    onThemeToggle();
  };

  const handleLanguageToggle = () => {
    onLanguageToggle();
  };

  const handleNotificationToggle = () => {
    onNotificationToggle();
  };

  const handleSoundToggle = () => {
    onSoundToggle();
  };

  const handleHapticToggle = () => {
    onHapticToggle();
  };

  const unreadNotifications = navigation.notifications.filter(n => !n.isRead).length;

  return (
    <div className={navClasses} {...props}>
      {/* Main Navigation */}
      <div className="flex items-center justify-between">
        {navigation.items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleItemClick(item.id)}
            disabled={item.isDisabled}
            className={cn(
              'relative flex flex-col items-center justify-center space-y-1 p-2 rounded-lg transition-all duration-200 touch-manipulation',
              'min-h-[44px] min-w-[44px]', // Minimum touch target size
              {
                'text-primary bg-primary/10': item.isActive,
                'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800': !item.isActive && !item.isDisabled,
                'text-gray-300 dark:text-gray-600 cursor-not-allowed': item.isDisabled,
              }
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs font-medium">{item.label}</span>
            {item.badge && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications Overlay */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-end">
          <div className="w-full bg-white dark:bg-gray-900 rounded-t-2xl max-h-96 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  اعلان‌ها
                </h3>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {navigation.notifications.length > 0 ? (
                <div className="space-y-2 p-4">
                  {navigation.notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        'p-3 rounded-lg cursor-pointer transition-colors duration-200',
                        notification.isRead
                          ? 'bg-gray-50 dark:bg-gray-700'
                          : 'bg-blue-50 dark:bg-blue-900'
                      )}
                      onClick={() => handleNotificationClick(notification.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {notification.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {notification.message}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNotificationDismiss(notification.id);
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  اعلانی وجود ندارد
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Overlay */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-end">
          <div className="w-full bg-white dark:bg-gray-900 rounded-t-2xl max-h-96 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  تنظیمات
                </h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto p-4 space-y-4">
              {/* Theme Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  تم
                </span>
                <button
                  onClick={handleThemeToggle}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                    navigation.settings.theme === 'dark' ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                      navigation.settings.theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {/* Language Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  زبان
                </span>
                <button
                  onClick={handleLanguageToggle}
                  className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  {navigation.settings.language === 'fa' ? 'فارسی' : 'English'}
                </button>
              </div>

              {/* Notifications Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  اعلان‌ها
                </span>
                <button
                  onClick={handleNotificationToggle}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                    navigation.settings.notifications ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                      navigation.settings.notifications ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {/* Sounds Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  صداها
                </span>
                <button
                  onClick={handleSoundToggle}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                    navigation.settings.sounds ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                      navigation.settings.sounds ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {/* Haptics Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  لرزش
                </span>
                <button
                  onClick={handleHapticToggle}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
                    navigation.settings.haptics ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                      navigation.settings.haptics ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Wireframe Mobile Header Component
export const WireframeMobileHeader: React.FC<{
  navigation: MobileNavigation;
  onMenuClick: () => void;
  onSearchClick: () => void;
  onNotificationClick: () => void;
  onUserClick: () => void;
  className?: string;
}> = ({
  navigation,
  onMenuClick,
  onSearchClick,
  onNotificationClick,
  onUserClick,
  className
}) => {
  const headerClasses = cn(
    'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3',
    className
  );

  const unreadNotifications = navigation.notifications.filter(n => !n.isRead).length;

  return (
    <div className={headerClasses}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <button
            onClick={onMenuClick}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
            {navigation.name}
          </h1>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={onSearchClick}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <Search className="w-5 h-5" />
          </button>
          
          <button
            onClick={onNotificationClick}
            className="relative p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
            )}
          </button>
          
          <button
            onClick={onUserClick}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Wireframe Mobile Sidebar Component
export const WireframeMobileSidebar: React.FC<{
  navigation: MobileNavigation;
  isOpen: boolean;
  onClose: () => void;
  onItemClick: (itemId: string) => void;
  onUserClick: () => void;
  onSettingsClick: () => void;
  className?: string;
}> = ({
  navigation,
  isOpen,
  onClose,
  onItemClick,
  onUserClick,
  onSettingsClick,
  className
}) => {
  const sidebarClasses = cn(
    'fixed inset-y-0 right-0 z-50 w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out',
    {
      'translate-x-0': isOpen,
      'translate-x-full': !isOpen,
    },
    className
  );

  return (
    <div className={sidebarClasses}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            منو
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={onUserClick}
          className="flex items-center space-x-3 rtl:space-x-reverse w-full p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
        >
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-gray-500" />
          </div>
          <div className="flex-1 text-right">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {navigation.user.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {navigation.user.status === 'available' ? 'آنلاین' : 'آفلاین'}
            </p>
          </div>
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.items.map((item) => (
          <button
            key={item.id}
            onClick={() => onItemClick(item.id)}
            disabled={item.isDisabled}
            className={cn(
              'w-full flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
              {
                'bg-primary text-primary-foreground': item.isActive,
                'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800': !item.isActive && !item.isDisabled,
                'text-gray-300 dark:text-gray-600 cursor-not-allowed': item.isDisabled,
              }
            )}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span className="flex-1 text-right">{item.label}</span>
            {item.badge && (
              <span className="px-2 py-1 text-xs bg-red-500 text-white rounded-full">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onSettingsClick}
          className="w-full flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          <span className="flex-1 text-right">تنظیمات</span>
        </button>
      </div>
    </div>
  );
};

export default WireframeMobileNav;
