/**
 * Wireframe Notification Components with Golden Ratio Proportions
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Bell, 
  BellOff, 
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
  X,
  Clock,
  User,
  MessageCircle,
  Phone,
  Video,
  Mail,
  Calendar,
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
  Tag,
  Plus,
  Minus,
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

// Notification Variants
type NotificationVariant = 'default' | 'compact' | 'extended' | 'minimal';
type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'message' | 'call' | 'video' | 'email' | 'calendar' | 'system';
type NotificationPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
type NotificationSize = 'sm' | 'md' | 'lg' | 'xl';

// Notification Interface
interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  isPinned: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  }>;
  metadata?: {
    sender?: string;
    avatar?: string;
    image?: string;
    url?: string;
    category?: string;
    tags?: string[];
  };
}

// Wireframe Notification Props
interface WireframeNotificationProps extends WireframeProps {
  notification: Notification;
  position?: NotificationPosition;
  size?: NotificationSize;
  onDismiss?: (notificationId: string) => void;
  onAction?: (notificationId: string, action: string) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onPin?: (notificationId: string) => void;
  onUnpin?: (notificationId: string) => void;
  className?: string;
}

// Wireframe Notification Component
export const WireframeNotification: React.FC<WireframeNotificationProps> = ({
  notification,
  position = 'top-right',
  size = 'md',
  onDismiss,
  onAction,
  onMarkAsRead,
  onPin,
  onUnpin,
  className,
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const notificationClasses = cn(
    'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg transition-all duration-300 ease-in-out',
    {
      'w-80': size === 'sm',
      'w-96': size === 'md',
      'w-[28rem]': size === 'lg',
      'w-[32rem]': size === 'xl',
    },
    {
      'opacity-0 translate-x-full': !isVisible,
      'opacity-100 translate-x-0': isVisible,
    },
    className
  );

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'message':
        return <MessageCircle className="w-5 h-5 text-blue-500" />;
      case 'call':
        return <Phone className="w-5 h-5 text-green-500" />;
      case 'video':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'email':
        return <Mail className="w-5 h-5 text-blue-500" />;
      case 'calendar':
        return <Calendar className="w-5 h-5 text-orange-500" />;
      case 'system':
        return <Bell className="w-5 h-5 text-gray-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityColor = () => {
    switch (notification.priority) {
      case 'low':
        return 'border-l-gray-300 dark:border-l-gray-600';
      case 'medium':
        return 'border-l-blue-500';
      case 'high':
        return 'border-l-yellow-500';
      case 'urgent':
        return 'border-l-red-500';
      default:
        return 'border-l-gray-300 dark:border-l-gray-600';
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      onDismiss?.(notification.id);
    }, 300);
  };

  const handleAction = (action: string) => {
    onAction?.(notification.id, action);
  };

  const handleMarkAsRead = () => {
    onMarkAsRead?.(notification.id);
  };

  const handlePin = () => {
    if (notification.isPinned) {
      onUnpin?.(notification.id);
    } else {
      onPin?.(notification.id);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'همین الان';
    if (minutes < 60) return `${minutes} دقیقه پیش`;
    if (hours < 24) return `${hours} ساعت پیش`;
    return `${days} روز پیش`;
  };

  return (
    <div className={notificationClasses} {...props}>
      <div className={cn(
        'border-l-4 p-4',
        getPriorityColor()
      )}>
        <div className="flex items-start space-x-3 rtl:space-x-reverse">
          {/* Icon */}
          <div className="flex-shrink-0">
            {getNotificationIcon()}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {notification.title}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {notification.message}
                </p>
                
                {/* Metadata */}
                {notification.metadata && (
                  <div className="mt-2 space-y-1">
                    {notification.metadata.sender && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        از: {notification.metadata.sender}
                      </p>
                    )}
                    {notification.metadata.category && (
                      <span className="inline-block px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full">
                        {notification.metadata.category}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <button
                  onClick={handlePin}
                  className={cn(
                    'p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200',
                    notification.isPinned && 'text-yellow-500'
                  )}
                >
                  <Star className="w-4 h-4" />
                </button>
                
                <button
                  onClick={handleDismiss}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Timestamp */}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {formatTimestamp(notification.timestamp)}
              </span>
              
              {!notification.isRead && (
                <button
                  onClick={handleMarkAsRead}
                  className="text-xs text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                >
                  علامت‌گذاری به عنوان خوانده شده
                </button>
              )}
            </div>

            {/* Action Buttons */}
            {notification.actions && notification.actions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {notification.actions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleAction(action.label)}
                    className={cn(
                      'px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200',
                      {
                        'bg-primary text-primary-foreground hover:bg-primary/90': action.variant === 'primary',
                        'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700': action.variant === 'secondary',
                        'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800': action.variant === 'danger',
                        'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700': !action.variant,
                      }
                    )}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Notification Container Component
export const WireframeNotificationContainer: React.FC<{
  notifications: Notification[];
  position?: NotificationPosition;
  maxNotifications?: number;
  onDismiss?: (notificationId: string) => void;
  onAction?: (notificationId: string, action: string) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onPin?: (notificationId: string) => void;
  onUnpin?: (notificationId: string) => void;
  className?: string;
}> = ({
  notifications,
  position = 'top-right',
  maxNotifications = 5,
  onDismiss,
  onAction,
  onMarkAsRead,
  onPin,
  onUnpin,
  className
}) => {
  const containerClasses = cn(
    'fixed z-50 space-y-2',
    {
      'top-4 right-4': position === 'top-right',
      'top-4 left-4': position === 'top-left',
      'bottom-4 right-4': position === 'bottom-right',
      'bottom-4 left-4': position === 'bottom-left',
      'top-4 left-1/2 -translate-x-1/2': position === 'top-center',
      'bottom-4 left-1/2 -translate-x-1/2': position === 'bottom-center',
    },
    className
  );

  const visibleNotifications = notifications.slice(0, maxNotifications);

  return (
    <div className={containerClasses}>
      {visibleNotifications.map((notification) => (
        <WireframeNotification
          key={notification.id}
          notification={notification}
          position={position}
          onDismiss={onDismiss}
          onAction={onAction}
          onMarkAsRead={onMarkAsRead}
          onPin={onPin}
          onUnpin={onUnpin}
        />
      ))}
    </div>
  );
};

// Wireframe Notification List Component
export const WireframeNotificationList: React.FC<{
  notifications: Notification[];
  onDismiss?: (notificationId: string) => void;
  onAction?: (notificationId: string, action: string) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onPin?: (notificationId: string) => void;
  onUnpin?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  className?: string;
}> = ({
  notifications,
  onDismiss,
  onAction,
  onMarkAsRead,
  onPin,
  onUnpin,
  onMarkAllAsRead,
  onClearAll,
  className
}) => {
  const listClasses = cn(
    'space-y-2',
    className
  );

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          اعلان‌ها
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-1 text-xs bg-red-500 text-white rounded-full">
              {unreadCount}
            </span>
          )}
        </h3>
        
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          {onMarkAllAsRead && unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="text-sm text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
            >
              علامت‌گذاری همه به عنوان خوانده شده
            </button>
          )}
          
          {onClearAll && notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
            >
              پاک کردن همه
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className={listClasses}>
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <WireframeNotification
              key={notification.id}
              notification={notification}
              onDismiss={onDismiss}
              onAction={onAction}
              onMarkAsRead={onMarkAsRead}
              onPin={onPin}
              onUnpin={onUnpin}
            />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            اعلانی وجود ندارد
          </div>
        )}
      </div>
    </div>
  );
};

export default WireframeNotification;
