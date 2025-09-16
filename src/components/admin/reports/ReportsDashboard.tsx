'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Download, 
  Calendar, 
  BarChart3, 
  PieChart, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Settings,
  Filter,
  Search,
  Eye,
  Trash2,
  Play,
  Pause,
  Square,
  Database,
  Shield,
  Users,
  DollarSign,
  Activity,
  Server,
  Archive
} from 'lucide-react';
import { ReportingService, AnalyticsReport, FinancialReport, UserActivityReport, ContentReport, SecurityReport, SystemReport } from '@/lib/admin/reporting';
import { LoggingService, LogEntry, LogLevel, LogCategory } from '@/lib/admin/logging';
import { BackupService, BackupJob, BackupStats } from '@/lib/admin/backup';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function ReportsDashboard() {
  const [activeTab, setActiveTab] = useState<'reports' | 'logs' | 'backups'>('reports');
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [backupJobs, setBackupJobs] = useState<BackupJob[]>([]);
  const [backupStats, setBackupStats] = useState<BackupStats | null>(null);
  const [logFilter, setLogFilter] = useState({
    level: '',
    category: '',
    search: ''
  });
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    if (activeTab === 'logs') {
      loadLogs();
    } else if (activeTab === 'backups') {
      loadBackups();
    }
  }, [activeTab, logFilter]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const result = await LoggingService.getLogs(logFilter);
      setLogs(result.logs);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBackups = async () => {
    try {
      setLoading(true);
      const [jobs, stats] = await Promise.all([
        BackupService.getBackupJobs(),
        BackupService.getBackupStats()
      ]);
      setBackupJobs(jobs);
      setBackupStats(stats);
    } catch (error) {
      console.error('Error loading backups:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (type: string) => {
    try {
      setLoading(true);
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      const endDate = new Date();

      let report;
      switch (type) {
        case 'analytics':
          report = await ReportingService.generateAnalyticsReport(startDate, endDate);
          break;
        case 'financial':
          report = await ReportingService.generateFinancialReport(startDate, endDate);
          break;
        case 'user_activity':
          report = await ReportingService.generateUserActivityReport(startDate, endDate);
          break;
        case 'content':
          report = await ReportingService.generateContentReport(startDate, endDate);
          break;
        case 'security':
          report = await ReportingService.generateSecurityReport(startDate, endDate);
          break;
        case 'system':
          report = await ReportingService.generateSystemReport(startDate, endDate);
          break;
        default:
          throw new Error('نوع گزارش نامعتبر');
      }

      console.log(`${type} report generated:`, report);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const startBackup = async () => {
    try {
      setLoading(true);
      const result = await BackupService.startBackup('backup-config-001', 'full', 'current-admin');
      if (result.success) {
        loadBackups();
      }
    } catch (error) {
      console.error('Error starting backup:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLogLevelBadge = (level: LogLevel) => {
    const levelConfig = {
      debug: { color: 'bg-gray-100 text-gray-800', icon: Activity },
      info: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      warn: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      error: { color: 'bg-red-100 text-red-800', icon: XCircle },
      fatal: { color: 'bg-red-200 text-red-900', icon: XCircle }
    };

    const config = levelConfig[level];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {level.toUpperCase()}
      </Badge>
    );
  };

  const getBackupStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      running: { color: 'bg-blue-100 text-blue-800', icon: Play },
      completed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { color: 'bg-red-100 text-red-800', icon: XCircle },
      cancelled: { color: 'bg-gray-100 text-gray-800', icon: Square }
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {status === 'pending' && 'در انتظار'}
        {status === 'running' && 'در حال اجرا'}
        {status === 'completed' && 'تکمیل شده'}
        {status === 'failed' && 'ناموفق'}
        {status === 'cancelled' && 'لغو شده'}
      </Badge>
    );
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

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">گزارش‌گیری و لاگ</h1>
          <p className="text-gray-600">مدیریت گزارش‌ها، لاگ‌ها و پشتیبان‌گیری</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button variant="outline" onClick={() => setActiveTab('reports')}>
            <FileText className="w-4 h-4 ml-2" />
            گزارش‌ها
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('logs')}>
            <Activity className="w-4 h-4 ml-2" />
            لاگ‌ها
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('backups')}>
            <Archive className="w-4 h-4 ml-2" />
            پشتیبان‌گیری
          </Button>
        </div>
      </div>

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('analytics')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <BarChart3 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">گزارش تحلیلی</h3>
                    <p className="text-sm text-gray-600">آمار کاربران، محتوا و درآمد</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('financial')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-green-100 rounded-full">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">گزارش مالی</h3>
                    <p className="text-sm text-gray-600">درآمد، هزینه و سود</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('user_activity')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">فعالیت کاربران</h3>
                    <p className="text-sm text-gray-600">رفتار و تعامل کاربران</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('content')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-orange-100 rounded-full">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">گزارش محتوا</h3>
                    <p className="text-sm text-gray-600">آگهی‌ها و عملکرد محتوا</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('security')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-red-100 rounded-full">
                    <Shield className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">گزارش امنیتی</h3>
                    <p className="text-sm text-gray-600">رویدادها و تهدیدات امنیتی</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => generateReport('system')}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="p-3 bg-gray-100 rounded-full">
                    <Server className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">گزارش سیستم</h3>
                    <p className="text-sm text-gray-600">عملکرد و وضعیت سیستم</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <div className="space-y-6">
          {/* Log Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="جستجو در لاگ‌ها..."
                      value={logFilter.search}
                      onChange={(e) => setLogFilter(prev => ({ ...prev, search: e.target.value }))}
                      className="pr-10"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Select value={logFilter.level} onValueChange={(value) => setLogFilter(prev => ({ ...prev, level: value }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="سطح" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه سطوح</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warn">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="fatal">Fatal</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={logFilter.category} onValueChange={(value) => setLogFilter(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="دسته" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه دسته‌ها</SelectItem>
                      <SelectItem value="authentication">احراز هویت</SelectItem>
                      <SelectItem value="authorization">مجوز</SelectItem>
                      <SelectItem value="user_action">عمل کاربر</SelectItem>
                      <SelectItem value="system_event">رویداد سیستم</SelectItem>
                      <SelectItem value="security">امنیت</SelectItem>
                      <SelectItem value="performance">عملکرد</SelectItem>
                      <SelectItem value="database">پایگاه داده</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logs List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 ml-2" />
                لاگ‌های سیستم
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {loading ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                    <p>در حال بارگذاری لاگ‌ها...</p>
                  </div>
                ) : logs.length === 0 ? (
                  <div className="text-center py-8">
                    <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ لاگی یافت نشد</h3>
                    <p className="text-gray-500">لاگی با فیلترهای انتخابی یافت نشد</p>
                  </div>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex items-start space-x-4 space-x-reverse p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex-shrink-0 pt-1">
                        {getLogLevelBadge(log.level)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="font-medium text-gray-900 text-sm">
                            {log.message}
                          </h4>
                          <span className="text-xs text-gray-500">
                            {formatDate(log.timestamp)}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-4 space-x-reverse text-xs text-gray-500 mb-2">
                          <span>{log.category}</span>
                          {log.userId && <span>کاربر: {log.userId}</span>}
                          {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                          {log.duration && <span>مدت: {log.duration}ms</span>}
                        </div>
                        
                        {log.details && (
                          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                            <pre className="whitespace-pre-wrap">{JSON.stringify(log.details, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Backups Tab */}
      {activeTab === 'backups' && (
        <div className="space-y-6">
          {/* Backup Stats */}
          {backupStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">کل پشتیبان‌گیری‌ها</p>
                      <p className="text-2xl font-bold">{backupStats.totalBackups}</p>
                    </div>
                    <Archive className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">موفق</p>
                      <p className="text-2xl font-bold text-green-600">{backupStats.successfulBackups}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">ناموفق</p>
                      <p className="text-2xl font-bold text-red-600">{backupStats.failedBackups}</p>
                    </div>
                    <XCircle className="w-8 h-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">حجم کل</p>
                      <p className="text-2xl font-bold">{formatFileSize(backupStats.totalSize)}</p>
                    </div>
                    <Database className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Backup Actions */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">مدیریت پشتیبان‌گیری</h3>
                  <p className="text-sm text-gray-600">شروع پشتیبان‌گیری جدید یا مدیریت تنظیمات</p>
                </div>
                <div className="flex space-x-2 space-x-reverse">
                  <Button onClick={startBackup} disabled={loading}>
                    <Play className="w-4 h-4 ml-2" />
                    شروع پشتیبان‌گیری
                  </Button>
                  <Button variant="outline">
                    <Settings className="w-4 h-4 ml-2" />
                    تنظیمات
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Backup Jobs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Archive className="w-5 h-5 ml-2" />
                پشتیبان‌گیری‌های اخیر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                    <p>در حال بارگذاری پشتیبان‌گیری‌ها...</p>
                  </div>
                ) : backupJobs.length === 0 ? (
                  <div className="text-center py-8">
                    <Archive className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ پشتیبان‌گیری یافت نشد</h3>
                    <p className="text-gray-500">هنوز پشتیبان‌گیری انجام نشده است</p>
                  </div>
                ) : (
                  backupJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <div className="p-2 bg-gray-100 rounded-full">
                          <Archive className="w-5 h-5 text-gray-600" />
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900">
                            پشتیبان‌گیری {job.type === 'full' ? 'کامل' : job.type === 'incremental' ? 'افزایشی' : job.type}
                          </h4>
                          <p className="text-sm text-gray-600">
                            شروع: {formatDate(job.startedAt)}
                            {job.completedAt && ` • تکمیل: ${formatDate(job.completedAt)}`}
                            {job.duration && ` • مدت: ${formatDuration(job.duration)}`}
                            {job.size && ` • حجم: ${formatFileSize(job.size)}`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {getBackupStatusBadge(job.status)}
                        
                        {job.status === 'completed' && (
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 ml-2" />
                            دانلود
                          </Button>
                        )}
                        
                        {job.status === 'running' && (
                          <Button size="sm" variant="outline">
                            <Square className="w-4 h-4 ml-2" />
                            لغو
                          </Button>
                        )}
                        
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 ml-2" />
                          جزئیات
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
