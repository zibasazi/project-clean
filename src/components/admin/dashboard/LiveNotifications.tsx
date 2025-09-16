'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Bell, 
  X, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  User, 
  FileText, 
  DollarSign,
  Activity,
  Clock
} from 'lucide-react';

export interface LiveNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  category: 'user' | 'content' | 'system' | 'revenue' | 'security';
  priority: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

const notificationTypes = {
  success: { icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-50' },
  warning: { icon: AlertTriangle, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  error: { icon: AlertTriangle, color: 'text-red-600', bgColor: 'bg-red-50' },
  info: { icon: Info, color: 'text-blue-600', bgColor: 'bg-blue-50' }
};

const categoryIcons = {
  user: User,
  content: FileText,
  system: Activity,
  revenue: DollarSign,
  security: AlertTriangle
};

export default function LiveNotifications() {
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Simulate real-time notifications
    const interval = setInterval(() => {
      generateRandomNotification();
    }, 10000); // Every 10 seconds

    // Load initial notifications
    loadInitialNotifications();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.isRead).length);
  }, [notifications]);

  const loadInitialNotifications = () => {
    const initialNotifications: LiveNotification[] = [
      {
        id: '1',
        type: 'success',
        title: 'آگهی جدید تایید شد',
        message: 'آگهی "فروش آپارتمان در نیاوران" با موفقیت تایید شد',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        category: 'content',
        priority: 'medium',
        isRead: false,
        actionUrl: '/admin/ads',
        actionLabel: 'مشاهده آگهی'
      },
      {
        id: '2',
        type: 'info',
        title: 'کاربر جدید ثبت نام کرد',
        message: 'کاربر "احمد محمدی" در سیستم ثبت نام کرد',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        category: 'user',
        priority: 'low',
        isRead: false,
        actionUrl: '/admin/users',
        actionLabel: 'مشاهده کاربر'
      },
      {
        id: '3',
        type: 'warning',
        title: 'حجم ترافیک بالا',
        message: 'حجم ترافیک سایت 20% افزایش یافته است',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        category: 'system',
        priority: 'high',
        isRead: true
      },
      {
        id: '4',
        type: 'error',
        title: 'خطا در API',
        message: 'خطا در API دریافت آگهی‌ها رخ داده است',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        category: 'system',
        priority: 'critical',
        isRead: true
      }
    ];

    setNotifications(initialNotifications);
  };

  const generateRandomNotification = () => {
    const notificationTypes: LiveNotification['type'][] = ['success', 'warning', 'error', 'info'];
    const categories: LiveNotification['category'][] = ['user', 'content', 'system', 'revenue', 'security'];
    const priorities: LiveNotification['priority'][] = ['low', 'medium', 'high', 'critical'];

    const randomType = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const randomPriority = priorities[Math.floor(Math.random() * priorities.length)];

    const notificationTemplates = {
      success: [
        { title: 'آگهی تایید شد', message: 'آگهی جدید با موفقیت تایید شد' },
        { title: 'کاربر فعال شد', message: 'حساب کاربری با موفقیت فعال شد' },
        { title: 'پشتیبان‌گیری کامل', message: 'پشتیبان‌گیری از داده‌ها با موفقیت انجام شد' }
      ],
      warning: [
        { title: 'حجم ترافیک بالا', message: 'حجم ترافیک سایت افزایش یافته است' },
        { title: 'فضای ذخیره‌سازی کم', message: 'فضای ذخیره‌سازی در حال تمام شدن است' },
        { title: 'کاربر غیرفعال', message: 'کاربری برای مدت طولانی غیرفعال است' }
      ],
      error: [
        { title: 'خطا در سرور', message: 'خطا در سرور پایگاه داده رخ داده است' },
        { title: 'API ناموفق', message: 'درخواست API با خطا مواجه شد' },
        { title: 'اتصال قطع شد', message: 'اتصال به سرویس خارجی قطع شد' }
      ],
      info: [
        { title: 'بروزرسانی سیستم', message: 'بروزرسانی جدید سیستم در دسترس است' },
        { title: 'گزارش ماهانه', message: 'گزارش ماهانه آماده است' },
        { title: 'کاربر جدید', message: 'کاربر جدیدی در سیستم ثبت نام کرد' }
      ]
    };

    const templates = notificationTemplates[randomType];
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];

    const newNotification: LiveNotification = {
      id: Date.now().toString(),
      type: randomType,
      title: randomTemplate.title,
      message: randomTemplate.message,
      timestamp: new Date(),
      category: randomCategory,
      priority: randomPriority,
      isRead: false
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 19)]); // Keep only last 20
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, isRead: true }))
    );
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'همین الان';
    if (diffInMinutes < 60) return `${diffInMinutes} دقیقه پیش`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} ساعت پیش`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} روز پیش`;
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -left-1 w-5 h-5 flex items-center justify-center text-xs p-0"
          >
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute top-12 left-0 w-96 z-50 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">اعلان‌ها</CardTitle>
              <div className="flex space-x-2 space-x-reverse">
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={markAllAsRead}
                  >
                    همه را خوانده شده
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>هیچ اعلانی وجود ندارد</p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const typeConfig = notificationTypes[notification.type];
                  const Icon = typeConfig.icon;
                  const CategoryIcon = categoryIcons[notification.category];
                  
                  return (
                    <div
                      key={notification.id}
                      className={`p-4 border-b border-gray-100 hover:bg-gray-50 ${
                        !notification.isRead ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3 space-x-reverse">
                        <div className={`p-2 rounded-full ${typeConfig.bgColor}`}>
                          <Icon className={`w-4 h-4 ${typeConfig.color}`} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 space-x-reverse mb-1">
                            <h4 className="text-sm font-medium text-gray-900">
                              {notification.title}
                            </h4>
                            <Badge 
                              variant={notification.priority === 'critical' ? 'destructive' : 'outline'}
                              className="text-xs"
                            >
                              {notification.priority}
                            </Badge>
                            {!notification.isRead && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-500">
                              <CategoryIcon className="w-3 h-3" />
                              <span>{notification.category}</span>
                              <span>•</span>
                              <Clock className="w-3 h-3" />
                              <span>{getTimeAgo(notification.timestamp)}</span>
                            </div>
                            
                            <div className="flex space-x-1 space-x-reverse">
                              {!notification.isRead && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => markAsRead(notification.id)}
                                  className="text-xs"
                                >
                                  خوانده شد
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeNotification(notification.id)}
                                className="text-xs text-red-600"
                              >
                                حذف
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
