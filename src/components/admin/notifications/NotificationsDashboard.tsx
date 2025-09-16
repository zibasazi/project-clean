'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Bell, 
  Send, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Pause, 
  Play, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Mail,
  MessageSquare,
  Smartphone,
  Webhook,
  Filter,
  Search,
  Settings,
  BarChart3,
  TrendingUp,
  Activity,
  Zap,
  Target,
  Calendar,
  Globe
} from 'lucide-react';
import { NotificationService, Notification, NotificationTemplate, NotificationType, NotificationChannel, NotificationPriority, NotificationStats } from '@/lib/admin/notifications';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function NotificationsDashboard() {
  const [activeTab, setActiveTab] = useState<'notifications' | 'templates' | 'campaigns' | 'preferences'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    type: '',
    status: '',
    search: ''
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadData();
  }, [activeTab, filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'notifications') {
        const [notificationsData, statsData] = await Promise.all([
          NotificationService.getNotifications(filter),
          NotificationService.getNotificationStats()
        ]);
        setNotifications(notificationsData.notifications);
        setStats(statsData);
      } else if (activeTab === 'templates') {
        const templatesData = await NotificationService.getTemplates();
        setTemplates(templatesData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendNotification = async () => {
    try {
      setLoading(true);
      const result = await NotificationService.sendNotification({
        type: NotificationType.INFO,
        priority: NotificationPriority.MEDIUM,
        title: 'اعلان تست',
        message: 'این یک اعلان تست است',
        channels: [NotificationChannel.IN_APP],
        recipients: {
          allUsers: true
        }
      });
      
      if (result.success) {
        loadData();
      }
    } catch (error) {
      console.error('Error sending notification:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeBadge = (type: NotificationType) => {
    const typeConfig = {
      info: { color: 'bg-blue-100 text-blue-800', icon: Bell },
      success: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      warning: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      error: { color: 'bg-red-100 text-red-800', icon: XCircle },
      system: { color: 'bg-gray-100 text-gray-800', icon: Settings },
      security: { color: 'bg-purple-100 text-purple-800', icon: Shield },
      maintenance: { color: 'bg-orange-100 text-orange-800', icon: Wrench }
    };

    const config = typeConfig[type];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {type === 'info' && 'اطلاعات'}
        {type === 'success' && 'موفقیت'}
        {type === 'warning' && 'هشدار'}
        {type === 'error' && 'خطا'}
        {type === 'system' && 'سیستم'}
        {type === 'security' && 'امنیت'}
        {type === 'maintenance' && 'نگهداری'}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      sending: { color: 'bg-blue-100 text-blue-800', icon: Send },
      sent: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { color: 'bg-red-100 text-red-800', icon: XCircle },
      cancelled: { color: 'bg-gray-100 text-gray-800', icon: XCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {status === 'pending' && 'در انتظار'}
        {status === 'sending' && 'در حال ارسال'}
        {status === 'sent' && 'ارسال شده'}
        {status === 'failed' && 'ناموفق'}
        {status === 'cancelled' && 'لغو شده'}
      </Badge>
    );
  };

  const getChannelIcon = (channel: NotificationChannel) => {
    const icons = {
      in_app: Bell,
      email: Mail,
      sms: MessageSquare,
      push: Smartphone,
      webhook: Webhook
    };
    const Icon = icons[channel];
    return <Icon className="w-4 h-4" />;
  };

  const formatDate = (date: Date) => {
    return new Intl.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">مدیریت اعلان‌ها</h1>
          <RefreshCw className="w-5 h-5 animate-spin" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت اعلان‌ها</h1>
          <p className="text-gray-600">ارسال و مدیریت اعلان‌ها و اطلاع‌رسانی‌ها</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 ml-2" />
            اعلان جدید
          </Button>
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 space-x-reverse bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'notifications', label: 'اعلان‌ها', icon: Bell },
          { id: 'templates', label: 'قالب‌ها', icon: FileText },
          { id: 'campaigns', label: 'کمپین‌ها', icon: Target },
          { id: 'preferences', label: 'تنظیمات', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              onClick={() => setActiveTab(tab.id as any)}
              className="flex-1"
            >
              <Icon className="w-4 h-4 ml-2" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {/* Stats Cards */}
      {activeTab === 'notifications' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کل اعلان‌ها</p>
                  <p className="text-2xl font-bold">{formatNumber(stats.total)}</p>
                </div>
                <Bell className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">ارسال شده</p>
                  <p className="text-2xl font-bold text-green-600">{formatNumber(stats.sent)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">در انتظار</p>
                  <p className="text-2xl font-bold text-yellow-600">{formatNumber(stats.pending)}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">نرخ تحویل</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.deliveryRate}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="جستجو در اعلان‌ها..."
                      value={filter.search}
                      onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                      className="pr-10"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Select value={filter.type} onValueChange={(value) => setFilter(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="نوع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه انواع</SelectItem>
                      <SelectItem value="info">اطلاعات</SelectItem>
                      <SelectItem value="success">موفقیت</SelectItem>
                      <SelectItem value="warning">هشدار</SelectItem>
                      <SelectItem value="error">خطا</SelectItem>
                      <SelectItem value="system">سیستم</SelectItem>
                      <SelectItem value="security">امنیت</SelectItem>
                      <SelectItem value="maintenance">نگهداری</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={filter.status} onValueChange={(value) => setFilter(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه وضعیت‌ها</SelectItem>
                      <SelectItem value="pending">در انتظار</SelectItem>
                      <SelectItem value="sending">در حال ارسال</SelectItem>
                      <SelectItem value="sent">ارسال شده</SelectItem>
                      <SelectItem value="failed">ناموفق</SelectItem>
                      <SelectItem value="cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications List */}
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ اعلانی یافت نشد</h3>
                  <p className="text-gray-500">اعلانی با فیلترهای انتخابی یافت نشد</p>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notification) => (
                <Card key={notification.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 space-x-reverse mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {notification.title}
                          </h3>
                          {getTypeBadge(notification.type)}
                          {getStatusBadge(notification.status)}
                        </div>
                        
                        <p className="text-gray-600 mb-3">{notification.message}</p>
                        
                        <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 ml-1" />
                            {formatDate(notification.metadata.createdAt)}
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 ml-1" />
                            {notification.recipients.allUsers ? 'همه کاربران' : 
                             notification.recipients.userIds?.length || 0} گیرنده
                          </div>
                          <div className="flex items-center space-x-1 space-x-reverse">
                            {notification.channels.map((channel) => (
                              <div key={channel} className="flex items-center">
                                {getChannelIcon(channel)}
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {notification.error && (
                          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                            <AlertTriangle className="w-4 h-4 inline ml-1" />
                            {notification.error}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 ml-2" />
                          مشاهده
                        </Button>
                        
                        {notification.status === 'failed' && (
                          <Button size="sm" variant="outline">
                            <RefreshCw className="w-4 h-4 ml-2" />
                            تلاش مجدد
                          </Button>
                        )}
                        
                        {notification.status === 'pending' && (
                          <Button size="sm" variant="outline">
                            <Pause className="w-4 h-4 ml-2" />
                            لغو
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">قالب‌های اعلان</h2>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              قالب جدید
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <Badge variant={template.isActive ? 'default' : 'secondary'}>
                      {template.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{template.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">موضوع:</h4>
                      <p className="text-sm text-gray-600">{template.subject}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">کانال‌ها:</h4>
                      <div className="flex items-center space-x-1 space-x-reverse">
                        {template.channels.map((channel) => (
                          <div key={channel} className="flex items-center">
                            {getChannelIcon(channel)}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">متغیرها:</h4>
                      <div className="flex flex-wrap gap-1">
                        {template.variables.map((variable) => (
                          <Badge key={variable} variant="outline" className="text-xs">
                            {variable}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      {formatDate(template.updatedAt)}
                    </div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4 ml-2" />
                        ویرایش
                      </Button>
                      <Button size="sm" variant="outline">
                        <Send className="w-4 h-4 ml-2" />
                        ارسال
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">کمپین‌های اعلان</h2>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              کمپین جدید
            </Button>
          </div>
          
          <Card>
            <CardContent className="p-12 text-center">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ کمپینی یافت نشد</h3>
              <p className="text-gray-500">هنوز کمپین اعلانی ایجاد نشده است</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">تنظیمات اعلان‌ها</h2>
          
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-4">کانال‌های ارسال</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { key: 'inApp', label: 'درون برنامه', icon: Bell },
                      { key: 'email', label: 'ایمیل', icon: Mail },
                      { key: 'sms', label: 'پیامک', icon: MessageSquare },
                      { key: 'push', label: 'اعلان فوری', icon: Smartphone }
                    ].map((channel) => {
                      const Icon = channel.icon;
                      return (
                        <div key={channel.key} className="flex items-center space-x-2 space-x-reverse">
                          <Switch defaultChecked={channel.key === 'inApp' || channel.key === 'email'} />
                          <Icon className="w-4 h-4 text-gray-600" />
                          <span className="text-sm">{channel.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900 mb-4">انواع اعلان‌ها</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.values(NotificationType).map((type) => (
                      <div key={type} className="flex items-center space-x-2 space-x-reverse">
                        <Switch defaultChecked={type !== 'maintenance'} />
                        <span className="text-sm">
                          {type === 'info' && 'اطلاعات'}
                          {type === 'success' && 'موفقیت'}
                          {type === 'warning' && 'هشدار'}
                          {type === 'error' && 'خطا'}
                          {type === 'system' && 'سیستم'}
                          {type === 'security' && 'امنیت'}
                          {type === 'maintenance' && 'نگهداری'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900 mb-4">ساعات سکوت</h3>
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <Switch />
                    <span className="text-sm">فعال‌سازی ساعات سکوت</span>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Input type="time" defaultValue="22:00" className="w-32" />
                      <span className="text-sm">تا</span>
                      <Input type="time" defaultValue="08:00" className="w-32" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
