/**
 * Wireframe Admin Panel Components with Golden Ratio Proportions
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  User, 
  Users, 
  Settings, 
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
  X, 
  Check, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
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
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal, 
  CheckCircle2, 
  XCircle2, 
  AlertTriangle, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle, 
  Minus as MinusIcon, 
  Plus as PlusIcon, 
  Equal as EqualIcon, 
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

// Admin Panel Variants
type AdminPanelVariant = 'default' | 'compact' | 'extended' | 'minimal';
type AdminPanelTab = 'dashboard' | 'users' | 'businesses' | 'requests' | 'reports' | 'settings' | 'analytics';

// Admin Panel Interface
interface AdminPanel {
  id: string;
  name: string;
  description: string;
  version: string;
  lastUpdated: number;
  stats: {
    totalUsers: number;
    totalBusinesses: number;
    totalRequests: number;
    totalRevenue: number;
    activeUsers: number;
    pendingApprovals: number;
  };
  recentActivity: Array<{
    id: string;
    type: 'user' | 'business' | 'request' | 'system';
    action: string;
    user: string;
    timestamp: number;
    status: 'success' | 'warning' | 'error' | 'info';
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success';
    timestamp: number;
    isRead: boolean;
  }>;
}

// Wireframe Admin Panel Props
interface WireframeAdminPanelProps extends WireframeProps {
  panel: AdminPanel;
  onTabChange: (tab: AdminPanelTab) => void;
  onAction: (action: string) => void;
  onNotificationClick: (notificationId: string) => void;
  onNotificationDismiss: (notificationId: string) => void;
  className?: string;
}

// Wireframe Admin Panel Component
export const WireframeAdminPanel: React.FC<WireframeAdminPanelProps> = ({
  panel,
  onTabChange,
  onAction,
  onNotificationClick,
  onNotificationDismiss,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [activeTab, setActiveTab] = useState<AdminPanelTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const panelClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const tabs = [
    { id: 'dashboard', label: 'داشبورد', icon: BarChart3 },
    { id: 'users', label: 'کاربران', icon: Users },
    { id: 'businesses', label: 'کسب‌وکارها', icon: Building },
    { id: 'requests', label: 'درخواست‌ها', icon: Package },
    { id: 'reports', label: 'گزارشات', icon: FileText },
    { id: 'settings', label: 'تنظیمات', icon: Settings },
    { id: 'analytics', label: 'تحلیل‌ها', icon: Activity },
  ];

  const handleTabChange = (tab: AdminPanelTab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  const handleAction = (action: string) => {
    onAction(action);
  };

  const handleNotificationClick = (notificationId: string) => {
    onNotificationClick(notificationId);
  };

  const handleNotificationDismiss = (notificationId: string) => {
    onNotificationDismiss(notificationId);
  };

  return (
    <div className={panelClasses} {...props}>
      <div className="flex h-screen">
        {/* Sidebar */}
        <WireframeAdminSidebar
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          notifications={panel.notifications}
          onNotificationClick={handleNotificationClick}
          onNotificationDismiss={handleNotificationDismiss}
          showNotifications={showNotifications}
          onToggleNotifications={() => setShowNotifications(!showNotifications)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <WireframeAdminHeader
            panel={panel}
            onAction={handleAction}
            onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
            onToggleNotifications={() => setShowNotifications(!showNotifications)}
            showNotifications={showNotifications}
          />

          {/* Content */}
          <WireframeAdminContent
            panel={panel}
            activeTab={activeTab}
            onAction={handleAction}
          />
        </div>
      </div>
    </div>
  );
};

// Wireframe Admin Sidebar Component
export const WireframeAdminSidebar: React.FC<{
  tabs: Array<{ id: AdminPanelTab; label: string; icon: React.ComponentType<any> }>;
  activeTab: AdminPanelTab;
  onTabChange: (tab: AdminPanelTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success';
    timestamp: number;
    isRead: boolean;
  }>;
  onNotificationClick: (notificationId: string) => void;
  onNotificationDismiss: (notificationId: string) => void;
  showNotifications: boolean;
  onToggleNotifications: () => void;
  className?: string;
}> = ({
  tabs,
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  notifications,
  onNotificationClick,
  onNotificationDismiss,
  showNotifications,
  onToggleNotifications,
  className
}) => {
  const sidebarClasses = cn(
    'bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300',
    {
      'w-64': !collapsed,
      'w-16': collapsed,
    },
    className
  );

  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  return (
    <div className={sidebarClasses}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              پنل مدیریت
            </h2>
          )}
          <button
            onClick={onToggleCollapse}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            {collapsed ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'w-full flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            <tab.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{tab.label}</span>}
          </button>
        ))}
      </nav>

      {/* Notifications */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onToggleNotifications}
          className="relative w-full flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
        >
          <Bell className="w-5 h-5 flex-shrink-0" />
          {!collapsed && (
            <>
              <span>اعلان‌ها</span>
              {unreadNotifications > 0 && (
                <span className="ml-auto rtl:mr-auto px-2 py-1 text-xs bg-red-500 text-white rounded-full">
                  {unreadNotifications}
                </span>
              )}
            </>
          )}
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
          )}
        </button>
      </div>
    </div>
  );
};

// Wireframe Admin Header Component
export const WireframeAdminHeader: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  onToggleSidebar: () => void;
  onToggleNotifications: () => void;
  showNotifications: boolean;
  className?: string;
}> = ({
  panel,
  onAction,
  onToggleSidebar,
  onToggleNotifications,
  showNotifications,
  className
}) => {
  const headerClasses = cn(
    'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4',
    className
  );

  const unreadNotifications = panel.notifications.filter(n => !n.isRead).length;

  return (
    <div className={headerClasses}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          <button
            onClick={onToggleSidebar}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {panel.name}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {panel.description}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={onToggleNotifications}
              className="relative p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    اعلان‌ها
                  </h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {panel.notifications.length > 0 ? (
                    <div className="space-y-2 p-2">
                      {panel.notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={cn(
                            'p-3 rounded-lg cursor-pointer transition-colors duration-200',
                            notification.isRead
                              ? 'bg-gray-50 dark:bg-gray-700'
                              : 'bg-blue-50 dark:bg-blue-900'
                          )}
                          onClick={() => onAction(`notification:${notification.id}`)}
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
                                onAction(`dismiss:${notification.id}`);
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
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => onAction('user-menu')}
              className="flex items-center space-x-2 rtl:space-x-reverse p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
            >
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-500" />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                مدیر سیستم
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wireframe Admin Content Component
export const WireframeAdminContent: React.FC<{
  panel: AdminPanel;
  activeTab: AdminPanelTab;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, activeTab, onAction, className }) => {
  const contentClasses = cn('flex-1 overflow-y-auto p-6', className);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <WireframeAdminDashboard panel={panel} onAction={onAction} />;
      case 'users':
        return <WireframeAdminUsers panel={panel} onAction={onAction} />;
      case 'businesses':
        return <WireframeAdminBusinesses panel={panel} onAction={onAction} />;
      case 'requests':
        return <WireframeAdminRequests panel={panel} onAction={onAction} />;
      case 'reports':
        return <WireframeAdminReports panel={panel} onAction={onAction} />;
      case 'settings':
        return <WireframeAdminSettings panel={panel} onAction={onAction} />;
      case 'analytics':
        return <WireframeAdminAnalytics panel={panel} onAction={onAction} />;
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

// Wireframe Admin Dashboard Component
export const WireframeAdminDashboard: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const dashboardClasses = cn('space-y-6', className);

  return (
    <div className={dashboardClasses}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">کل کاربران</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {panel.stats.totalUsers.toLocaleString()}
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">کل کسب‌وکارها</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {panel.stats.totalBusinesses.toLocaleString()}
              </p>
            </div>
            <Building className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">کل درخواست‌ها</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {panel.stats.totalRequests.toLocaleString()}
              </p>
            </div>
            <Package className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">کل درآمد</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {panel.stats.totalRevenue.toLocaleString()} تومان
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          فعالیت‌های اخیر
        </h3>
        <div className="space-y-4">
          {panel.recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3 rtl:space-x-reverse">
              <div className={cn(
                'w-2 h-2 rounded-full',
                {
                  'bg-green-500': activity.status === 'success',
                  'bg-yellow-500': activity.status === 'warning',
                  'bg-red-500': activity.status === 'error',
                  'bg-blue-500': activity.status === 'info',
                }
              )} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">
                  {activity.action}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {activity.user} • {new Date(activity.timestamp).toLocaleDateString('fa-IR')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Wireframe Admin Users Component
export const WireframeAdminUsers: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const usersClasses = cn('space-y-6', className);

  return (
    <div className={usersClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          مدیریت کاربران
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          مدیریت کاربران سیستم در این بخش انجام می‌شود.
        </p>
      </div>
    </div>
  );
};

// Wireframe Admin Businesses Component
export const WireframeAdminBusinesses: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const businessesClasses = cn('space-y-6', className);

  return (
    <div className={businessesClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          مدیریت کسب‌وکارها
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          مدیریت کسب‌وکارهای ثبت شده در این بخش انجام می‌شود.
        </p>
      </div>
    </div>
  );
};

// Wireframe Admin Requests Component
export const WireframeAdminRequests: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const requestsClasses = cn('space-y-6', className);

  return (
    <div className={requestsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          مدیریت درخواست‌ها
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          مدیریت درخواست‌های کاربران در این بخش انجام می‌شود.
        </p>
      </div>
    </div>
  );
};

// Wireframe Admin Reports Component
export const WireframeAdminReports: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const reportsClasses = cn('space-y-6', className);

  return (
    <div className={reportsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          گزارشات
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          مشاهده و مدیریت گزارشات سیستم در این بخش انجام می‌شود.
        </p>
      </div>
    </div>
  );
};

// Wireframe Admin Settings Component
export const WireframeAdminSettings: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const settingsClasses = cn('space-y-6', className);

  return (
    <div className={settingsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          تنظیمات سیستم
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          تنظیمات کلی سیستم در این بخش انجام می‌شود.
        </p>
      </div>
    </div>
  );
};

// Wireframe Admin Analytics Component
export const WireframeAdminAnalytics: React.FC<{
  panel: AdminPanel;
  onAction: (action: string) => void;
  className?: string;
}> = ({ panel, onAction, className }) => {
  const analyticsClasses = cn('space-y-6', className);

  return (
    <div className={analyticsClasses}>
      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          تحلیل‌ها
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          تحلیل‌های آماری و گزارشات تحلیلی در این بخش نمایش داده می‌شود.
        </p>
      </div>
    </div>
  );
};

export default WireframeAdminPanel;
