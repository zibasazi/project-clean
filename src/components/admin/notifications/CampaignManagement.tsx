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
  Target, 
  Play, 
  Pause, 
  Square, 
  Copy, 
  Edit, 
  Trash2, 
  Eye, 
  BarChart3,
  Users,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Filter,
  Search,
  Plus,
  RefreshCw,
  Settings,
  Mail,
  MessageSquare,
  Bell,
  Smartphone,
  Webhook,
  Activity,
  Zap,
  Globe,
  UserCheck,
  MapPin,
  Tag,
  DollarSign
} from 'lucide-react';
import { 
  NotificationCampaignService, 
  NotificationCampaign, 
  CampaignTemplate,
  CampaignStats 
} from '@/lib/admin/notification-campaigns';
import { NotificationType, NotificationChannel, NotificationPriority } from '@/lib/admin/notifications';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function CampaignManagement() {
  const [campaigns, setCampaigns] = useState<NotificationCampaign[]>([]);
  const [templates, setTemplates] = useState<CampaignTemplate[]>([]);
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'campaigns' | 'templates' | 'analytics'>('campaigns');
  const [filter, setFilter] = useState({
    status: '',
    type: '',
    search: ''
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<NotificationCampaign | null>(null);
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadData();
  }, [activeTab, filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'campaigns') {
        const [campaignsData, statsData] = await Promise.all([
          NotificationCampaignService.getCampaigns(filter),
          NotificationCampaignService.getCampaignStats()
        ]);
        setCampaigns(campaignsData.campaigns);
        setStats(statsData);
      } else if (activeTab === 'templates') {
        const templatesData = await NotificationCampaignService.getTemplates();
        setTemplates(templatesData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCampaignAction = async (campaignId: string, action: 'start' | 'pause' | 'resume' | 'cancel' | 'duplicate') => {
    try {
      setLoading(true);
      let result;

      switch (action) {
        case 'start':
          result = await NotificationCampaignService.startCampaign(campaignId);
          break;
        case 'pause':
          result = await NotificationCampaignService.pauseCampaign(campaignId);
          break;
        case 'resume':
          result = await NotificationCampaignService.resumeCampaign(campaignId);
          break;
        case 'cancel':
          result = await NotificationCampaignService.cancelCampaign(campaignId);
          break;
        case 'duplicate':
          result = await NotificationCampaignService.duplicateCampaign(campaignId);
          break;
      }

      if (result.success) {
        loadData();
      }
    } catch (error) {
      console.error('Error performing campaign action:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-gray-100 text-gray-800', icon: Edit },
      scheduled: { color: 'bg-blue-100 text-blue-800', icon: Clock },
      running: { color: 'bg-green-100 text-green-800', icon: Play },
      paused: { color: 'bg-yellow-100 text-yellow-800', icon: Pause },
      completed: { color: 'bg-purple-100 text-purple-800', icon: CheckCircle },
      cancelled: { color: 'bg-red-100 text-red-800', icon: XCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {status === 'draft' && 'پیش‌نویس'}
        {status === 'scheduled' && 'زمان‌بندی شده'}
        {status === 'running' && 'در حال اجرا'}
        {status === 'paused' && 'متوقف'}
        {status === 'completed' && 'تکمیل شده'}
        {status === 'cancelled' && 'لغو شده'}
      </Badge>
    );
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
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">مدیریت کمپین‌ها</h1>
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت کمپین‌های اعلان</h1>
          <p className="text-gray-600">ایجاد و مدیریت کمپین‌های اعلان‌رسانی</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 ml-2" />
            کمپین جدید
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
          { id: 'campaigns', label: 'کمپین‌ها', icon: Target },
          { id: 'templates', label: 'قالب‌ها', icon: FileText },
          { id: 'analytics', label: 'تحلیل‌ها', icon: BarChart3 }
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
      {activeTab === 'campaigns' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کل کمپین‌ها</p>
                  <p className="text-2xl font-bold">{formatNumber(stats.totalCampaigns)}</p>
                </div>
                <Target className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">فعال</p>
                  <p className="text-2xl font-bold text-green-600">{formatNumber(stats.activeCampaigns)}</p>
                </div>
                <Play className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">تکمیل شده</p>
                  <p className="text-2xl font-bold text-purple-600">{formatNumber(stats.completedCampaigns)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">نرخ باز شدن</p>
                  <p className="text-2xl font-bold text-orange-600">{formatPercentage(stats.averageOpenRate)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="جستجو در کمپین‌ها..."
                      value={filter.search}
                      onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                      className="pr-10"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Select value={filter.status} onValueChange={(value) => setFilter(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه وضعیت‌ها</SelectItem>
                      <SelectItem value="draft">پیش‌نویس</SelectItem>
                      <SelectItem value="scheduled">زمان‌بندی شده</SelectItem>
                      <SelectItem value="running">در حال اجرا</SelectItem>
                      <SelectItem value="paused">متوقف</SelectItem>
                      <SelectItem value="completed">تکمیل شده</SelectItem>
                      <SelectItem value="cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                  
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Campaigns List */}
          <div className="space-y-4">
            {campaigns.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ کمپینی یافت نشد</h3>
                  <p className="text-gray-500">کمپینی با فیلترهای انتخابی یافت نشد</p>
                </CardContent>
              </Card>
            ) : (
              campaigns.map((campaign) => (
                <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 space-x-reverse mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {campaign.name}
                          </h3>
                          {getTypeBadge(campaign.type)}
                          {getStatusBadge(campaign.status)}
                        </div>
                        
                        <p className="text-gray-600 mb-3">{campaign.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-blue-600">{formatNumber(campaign.stats.totalRecipients)}</p>
                            <p className="text-sm text-gray-600">گیرندگان</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-600">{formatNumber(campaign.stats.sent)}</p>
                            <p className="text-sm text-gray-600">ارسال شده</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-purple-600">{formatPercentage(campaign.stats.deliveryRate)}</p>
                            <p className="text-sm text-gray-600">نرخ تحویل</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-orange-600">{formatPercentage(campaign.stats.openRate)}</p>
                            <p className="text-sm text-gray-600">نرخ باز شدن</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 ml-1" />
                            {formatDate(campaign.metadata.createdAt)}
                          </div>
                          <div className="flex items-center space-x-1 space-x-reverse">
                            {campaign.channels.map((channel) => (
                              <div key={channel} className="flex items-center">
                                {getChannelIcon(channel)}
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 ml-1" />
                            {campaign.recipients.allUsers ? 'همه کاربران' : 
                             campaign.recipients.userIds?.length || 0} گیرنده
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <Button size="sm" variant="outline" onClick={() => setSelectedCampaign(campaign)}>
                          <Eye className="w-4 h-4 ml-2" />
                          مشاهده
                        </Button>
                        
                        {campaign.status === 'draft' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleCampaignAction(campaign.id, 'start')}
                          >
                            <Play className="w-4 h-4 ml-2" />
                            شروع
                          </Button>
                        )}
                        
                        {campaign.status === 'running' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCampaignAction(campaign.id, 'pause')}
                          >
                            <Pause className="w-4 h-4 ml-2" />
                            توقف
                          </Button>
                        )}
                        
                        {campaign.status === 'paused' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleCampaignAction(campaign.id, 'resume')}
                          >
                            <Play className="w-4 h-4 ml-2" />
                            ادامه
                          </Button>
                        )}
                        
                        {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCampaignAction(campaign.id, 'cancel')}
                          >
                            <Square className="w-4 h-4 ml-2" />
                            لغو
                          </Button>
                        )}
                        
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleCampaignAction(campaign.id, 'duplicate')}
                        >
                          <Copy className="w-4 h-4 ml-2" />
                          کپی
                        </Button>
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
            <h2 className="text-xl font-semibold">قالب‌های کمپین</h2>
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
                      <h4 className="font-medium text-sm text-gray-700 mb-1">دسته‌بندی:</h4>
                      <Badge variant="outline">{template.category}</Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">کانال‌ها:</h4>
                      <div className="flex items-center space-x-1 space-x-reverse">
                        {template.defaultChannels.map((channel) => (
                          <div key={channel} className="flex items-center">
                            {getChannelIcon(channel)}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">استفاده شده:</h4>
                      <p className="text-sm text-gray-600">{formatNumber(template.metadata.usageCount)} بار</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      {formatDate(template.metadata.updatedAt)}
                    </div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4 ml-2" />
                        ویرایش
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="w-4 h-4 ml-2" />
                        کپی
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && stats && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">تحلیل‌های کمپین</h2>
          
          {/* Top Performing Campaigns */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 ml-2" />
                بهترین کمپین‌ها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.topPerformingCampaigns.map((campaign, index) => (
                  <div key={campaign.campaignId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium">{campaign.name}</h4>
                        <p className="text-sm text-gray-600">نرخ باز شدن: {formatPercentage(campaign.openRate)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">نرخ کلیک</p>
                      <p className="font-bold text-green-600">{formatPercentage(campaign.clickRate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 ml-2" />
                فعالیت‌های اخیر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">{activity.name}</p>
                        <p className="text-sm text-gray-600">{activity.action}</p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(activity.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
