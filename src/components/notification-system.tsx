'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Bell, 
  BellRing, 
  Check, 
  CheckCheck, 
  X, 
  Star, 
  Heart, 
  MessageSquare, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Filter,
  Settings,
  MoreVertical,
  Trash2,
  Archive,
  Flag,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'new_demand' | 'contact_request' | 'message' | 'rating' | 'system' | 'promotion';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
  location?: string;
  demandId?: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  actionUrl?: string;
  metadata?: {
    price?: number;
    urgency?: string;
    rating?: number;
    responseTime?: number;
  };
}

interface NotificationSystemProps {
  notifications: Notification[];
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (notificationId: string) => void;
  onDeleteAllNotifications: () => void;
  onUpdateNotificationSettings: (settings: NotificationSettings) => void;
  className?: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  categories: string[];
  locations: string[];
  priceRange: [number, number];
  urgencyLevels: string[];
  frequency: 'instant' | 'hourly' | 'daily' | 'weekly';
}

const notificationTypes = {
  'new_demand': {
    label: 'نیازمندی جدید',
    icon: Bell,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30'
  },
  'contact_request': {
    label: 'درخواست تماس',
    icon: MessageSquare,
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-950/30'
  },
  'message': {
    label: 'پیام جدید',
    icon: MessageSquare,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/30'
  },
  'rating': {
    label: 'امتیاز جدید',
    icon: Star,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/30'
  },
  'system': {
    label: 'سیستم',
    icon: Settings,
    color: 'text-gray-600',
    bgColor: 'bg-gray-50 dark:bg-gray-950/30'
  },
  'promotion': {
    label: 'پیشنهاد ویژه',
    icon: Heart,
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950/30'
  }
};

const priorityColors = {
  'low': 'text-gray-500',
  'medium': 'text-blue-500',
  'high': 'text-orange-500',
  'urgent': 'text-red-500'
};

export function NotificationSystem({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onDeleteAllNotifications,
  onUpdateNotificationSettings,
  className
}: NotificationSystemProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    categories: [],
    locations: [],
    priceRange: [0, 1000000000],
    urgencyLevels: ['high', 'medium'],
    frequency: 'instant'
  });

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread' && notification.read) return false;
    if (filter === 'read' && !notification.read) return false;
    if (typeFilter !== 'all' && notification.type !== typeFilter) return false;
    if (priorityFilter !== 'all' && notification.priority !== priorityFilter) return false;
    return true;
  });

  // Group notifications by date
  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = new Date(notification.timestamp).toLocaleDateString('fa-IR');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'همین الان';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} دقیقه پیش`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ساعت پیش`;
    
    return date.toLocaleDateString('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get notification type info
  const getNotificationTypeInfo = (type: Notification['type']) => {
    return notificationTypes[type] || notificationTypes.system;
  };

  // Get priority color
  const getPriorityColor = (priority: Notification['priority']) => {
    return priorityColors[priority] || priorityColors.medium;
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }
    
    if (notification.actionUrl) {
      window.open(notification.actionUrl, '_blank');
    }
  };

  // Get unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="h-6 w-6" />
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold">اعلان‌ها</h2>
            <p className="text-sm text-muted-foreground">
              {unreadCount} اعلان خوانده نشده
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4 me-2" />
            همه را خوانده کن
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onDeleteAllNotifications}>
                <Trash2 className="h-4 w-4 me-2" />
                حذف همه
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="h-4 w-4 me-2" />
                تنظیمات
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={filter} onValueChange={(value) => setFilter(value as any)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه</SelectItem>
            <SelectItem value="unread">خوانده نشده</SelectItem>
            <SelectItem value="read">خوانده شده</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="نوع اعلان" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه انواع</SelectItem>
            {Object.entries(notificationTypes).map(([type, info]) => (
              <SelectItem key={type} value={type}>
                {info.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="اولویت" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه</SelectItem>
            <SelectItem value="urgent">فوری</SelectItem>
            <SelectItem value="high">بالا</SelectItem>
            <SelectItem value="medium">متوسط</SelectItem>
            <SelectItem value="low">پایین</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {Object.keys(groupedNotifications).length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">اعلانی وجود ندارد</h3>
              <p className="text-muted-foreground text-center">
                {filter === 'unread' 
                  ? 'همه اعلان‌ها خوانده شده‌اند'
                  : 'اعلان جدیدی دریافت نکرده‌اید'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedNotifications).map(([date, dateNotifications]) => (
            <div key={date} className="space-y-2">
              <div className="flex items-center gap-2">
                <Separator className="flex-1" />
                <span className="text-sm font-medium text-muted-foreground px-2">
                  {date}
                </span>
                <Separator className="flex-1" />
              </div>
              
              {dateNotifications.map((notification) => {
                const typeInfo = getNotificationTypeInfo(notification.type);
                const Icon = typeInfo.icon;
                
                return (
                  <Card
                    key={notification.id}
                    className={cn(
                      "cursor-pointer transition-all duration-200 hover:shadow-md",
                      !notification.read && "border-l-4 border-l-primary bg-primary/5",
                      typeInfo.bgColor
                    )}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn("p-2 rounded-full", typeInfo.bgColor)}>
                          <Icon className={cn("h-4 w-4", typeInfo.color)} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-sm">{notification.title}</h4>
                                <Badge 
                                  variant="outline" 
                                  className={cn("text-xs", getPriorityColor(notification.priority))}
                                >
                                  {notification.priority}
                                </Badge>
                                {!notification.read && (
                                  <div className="w-2 h-2 rounded-full bg-primary" />
                                )}
                              </div>
                              
                              <p className="text-sm text-muted-foreground mb-2">
                                {notification.message}
                              </p>
                              
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatTimestamp(notification.timestamp)}
                                </div>
                                
                                {notification.category && (
                                  <div className="flex items-center gap-1">
                                    <Filter className="h-3 w-3" />
                                    {notification.category}
                                  </div>
                                )}
                                
                                {notification.location && (
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {notification.location}
                                  </div>
                                )}
                                
                                {notification.metadata?.price && (
                                  <div className="flex items-center gap-1">
                                    <span>{notification.metadata.price.toLocaleString()} تومان</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              {notification.userName && (
                                <div className="flex items-center gap-2">
                                  <Avatar className="w-6 h-6">
                                    <AvatarImage src={notification.userAvatar} />
                                    <AvatarFallback className="text-xs">
                                      {notification.userName.charAt(0)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-xs text-muted-foreground">
                                    {notification.userName}
                                  </span>
                                </div>
                              )}
                              
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-6 w-6 p-0"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <MoreVertical className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onMarkAsRead(notification.id);
                                    }}
                                  >
                                    <Check className="h-3 w-3 me-2" />
                                    {notification.read ? 'خوانده شده' : 'خوانده کن'}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteNotification(notification.id);
                                    }}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3 me-2" />
                                    حذف
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
