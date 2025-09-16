'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Activity,
  Clock,
  MapPin,
  User,
  Search,
  Filter,
  Download,
  RefreshCw,
  Settings,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Info
} from 'lucide-react';
import { SecurityService, SecurityEvent, SecurityAlert, SecurityStats } from '@/lib/admin/security';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function SecurityDashboard() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [stats, setStats] = useState<SecurityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    type: '',
    severity: '',
    resolved: undefined as boolean | undefined
  });
  const [searchQuery, setSearchQuery] = useState('');
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadSecurityData();
  }, [filter]);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      const [eventsData, alertsData, statsData] = await Promise.all([
        SecurityService.getSecurityEvents(filter),
        SecurityService.getSecurityAlerts(),
        SecurityService.getSecurityStats()
      ]);
      
      setEvents(eventsData.events);
      setAlerts(alertsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveEvent = async (eventId: string, resolution: string) => {
    try {
      const result = await SecurityService.resolveSecurityEvent(
        eventId, 
        'current-admin-id', 
        resolution
      );
      
      if (result.success) {
        loadSecurityData();
      }
    } catch (error) {
      console.error('Error resolving event:', error);
    }
  };

  const handleBlockIP = async (ipAddress: string, reason: string) => {
    try {
      const result = await SecurityService.addToBlacklist(
        ipAddress, 
        reason, 
        'current-admin-id'
      );
      
      if (result.success) {
        loadSecurityData();
      }
    } catch (error) {
      console.error('Error blocking IP:', error);
    }
  };

  const getSeverityBadge = (severity: string) => {
    const severityConfig = {
      low: { color: 'bg-blue-100 text-blue-800', icon: Info },
      medium: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      high: { color: 'bg-orange-100 text-orange-800', icon: ShieldAlert },
      critical: { color: 'bg-red-100 text-red-800', icon: AlertCircle }
    };

    const config = severityConfig[severity as keyof typeof severityConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {severity === 'low' && 'کم'}
        {severity === 'medium' && 'متوسط'}
        {severity === 'high' && 'بالا'}
        {severity === 'critical' && 'بحرانی'}
      </Badge>
    );
  };

  const getEventTypeIcon = (type: string) => {
    const typeIcons = {
      login: CheckCircle,
      logout: XCircle,
      failed_login: AlertTriangle,
      password_change: Lock,
      suspicious_activity: ShieldAlert,
      unauthorized_access: Shield,
      data_access: Eye,
      system_change: Settings
    };

    const Icon = typeIcons[type as keyof typeof typeIcons] || Activity;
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
          <h1 className="text-2xl font-bold">داشبورد امنیتی</h1>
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
          <h1 className="text-2xl font-bold text-gray-900">داشبورد امنیتی</h1>
          <p className="text-gray-600">نظارت و مدیریت امنیت سیستم</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button variant="outline" onClick={loadSecurityData}>
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            گزارش
          </Button>
          <Button variant="outline">
            <Settings className="w-4 h-4 ml-2" />
            تنظیمات
          </Button>
        </div>
      </div>

      {/* Security Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">امتیاز امنیتی</p>
                  <p className="text-2xl font-bold text-green-600">{stats.securityScore}/100</p>
                </div>
                <ShieldCheck className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">رویدادهای 24 ساعت</p>
                  <p className="text-2xl font-bold text-blue-600">{formatNumber(stats.eventsLast24h)}</p>
                </div>
                <Activity className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">هشدارهای باز</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.openAlerts}</p>
                </div>
                <ShieldAlert className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">هشدارهای بحرانی</p>
                  <p className="text-2xl font-bold text-red-600">{stats.criticalAlerts}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Security Alerts */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ShieldAlert className="w-5 h-5 ml-2" />
              هشدارهای امنیتی
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-lg border ${
                  alert.severity === 'critical' ? 'bg-red-50 border-red-200' :
                  alert.severity === 'high' ? 'bg-orange-50 border-orange-200' :
                  alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 space-x-reverse mb-2">
                        <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                        {getSeverityBadge(alert.severity)}
                        <Badge variant="outline">
                          {alert.status === 'open' && 'باز'}
                          {alert.status === 'investigating' && 'در حال بررسی'}
                          {alert.status === 'resolved' && 'حل شده'}
                          {alert.status === 'false_positive' && 'مثبت کاذب'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 space-x-reverse text-xs text-gray-500">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 ml-1" />
                          {formatDate(alert.detectedAt)}
                        </div>
                        <div className="flex items-center">
                          <User className="w-3 h-3 ml-1" />
                          اولویت: {alert.priority}/10
                        </div>
                        {alert.assignedTo && (
                          <div className="flex items-center">
                            <User className="w-3 h-3 ml-1" />
                            مسئول: {alert.assignedTo}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 ml-2" />
                        مشاهده
                      </Button>
                      {alert.status === 'open' && (
                        <Button size="sm" variant="outline">
                          <CheckCircle className="w-4 h-4 ml-2" />
                          حل کن
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="جستجو در رویدادهای امنیتی..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filter.type} onValueChange={(value) => setFilter(prev => ({ ...prev, type: value }))}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="نوع رویداد" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">همه انواع</SelectItem>
                  <SelectItem value="login">ورود</SelectItem>
                  <SelectItem value="failed_login">ورود ناموفق</SelectItem>
                  <SelectItem value="suspicious_activity">فعالیت مشکوک</SelectItem>
                  <SelectItem value="unauthorized_access">دسترسی غیرمجاز</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.severity} onValueChange={(value) => setFilter(prev => ({ ...prev, severity: value }))}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="شدت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">همه سطوح</SelectItem>
                  <SelectItem value="low">کم</SelectItem>
                  <SelectItem value="medium">متوسط</SelectItem>
                  <SelectItem value="high">بالا</SelectItem>
                  <SelectItem value="critical">بحرانی</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.resolved === undefined ? 'all' : filter.resolved ? 'resolved' : 'unresolved'} onValueChange={(value) => 
                setFilter(prev => ({ 
                  ...prev, 
                  resolved: value === 'all' ? undefined : value === 'resolved' 
                }))
              }>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="resolved">حل شده</SelectItem>
                  <SelectItem value="unresolved">حل نشده</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 ml-2" />
            رویدادهای امنیتی
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {events.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ رویداد امنیتی یافت نشد</h3>
                <p className="text-gray-500">رویداد امنیتی‌ای با فیلترهای انتخابی یافت نشد</p>
              </div>
            ) : (
              events.map((event) => (
                <div key={event.id} className="flex items-start space-x-4 space-x-reverse p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex-shrink-0 pt-1">
                    <div className={`p-2 rounded-full ${
                      event.severity === 'critical' ? 'bg-red-100 text-red-600' :
                      event.severity === 'high' ? 'bg-orange-100 text-orange-600' :
                      event.severity === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {getEventTypeIcon(event.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">
                          {event.description}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {event.username && `کاربر: ${event.username}`}
                          {event.ipAddress && ` • IP: ${event.ipAddress}`}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {getSeverityBadge(event.severity)}
                        {event.resolved ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 ml-1" />
                            حل شده
                          </Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Clock className="w-3 h-3 ml-1" />
                            در انتظار
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 space-x-reverse text-xs text-gray-500 mb-2">
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 ml-1" />
                        {formatDate(event.timestamp)}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 ml-1" />
                        {event.ipAddress}
                      </div>
                      {event.resolved && event.resolvedBy && (
                        <div className="flex items-center">
                          <User className="w-3 h-3 ml-1" />
                          حل شده توسط: {event.resolvedBy}
                        </div>
                      )}
                    </div>
                    
                    {event.resolution && (
                      <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        <strong>راه‌حل:</strong> {event.resolution}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0">
                    <div className="flex space-x-2 space-x-reverse">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 ml-2" />
                        جزئیات
                      </Button>
                      {!event.resolved && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleResolveEvent(event.id, 'حل شده توسط ادمین')}
                        >
                          <CheckCircle className="w-4 h-4 ml-2" />
                          حل کن
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleBlockIP(event.ipAddress, 'مسدود شده توسط ادمین')}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Lock className="w-4 h-4 ml-2" />
                        مسدود IP
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
