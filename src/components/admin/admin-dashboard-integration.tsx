// Admin Dashboard Integration Component
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  FileText, 
  ShoppingCart, 
  MessageSquare, 
  Settings, 
  BarChart3,
  Shield,
  Bell,
  Database,
  Cloud
} from 'lucide-react';
import { useRealTimeUsers } from '@/hooks/use-real-data';
import { useRealTimeRequests } from '@/hooks/use-real-data';
import { useRealTimeAds } from '@/hooks/use-real-data';
import { AdminAuthContext } from '@/contexts/AdminAuthContext';
import { AdminNotificationContext } from '@/contexts/AdminNotificationContext';

interface AdminDashboardIntegrationProps {
  className?: string;
}

export function AdminDashboardIntegration({ className }: AdminDashboardIntegrationProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'migrating' | 'completed' | 'error'>('idle');
  
  // Real-time data hooks
  const { users, loading: usersLoading } = useRealTimeUsers();
  const { requests, loading: requestsLoading } = useRealTimeRequests();
  const { ads, loading: adsLoading } = useRealTimeAds();

  // Migration functions
  const handleMigrateData = async () => {
    setMigrationStatus('migrating');
    try {
      const response = await fetch('/api/migrate/real-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'migrate' }),
      });
      
      if (response.ok) {
        setMigrationStatus('completed');
      } else {
        setMigrationStatus('error');
      }
    } catch (error) {
      console.error('Migration failed:', error);
      setMigrationStatus('error');
    }
  };

  const handleClearData = async () => {
    if (confirm('آیا مطمئن هستید که می‌خواهید تمام داده‌ها را پاک کنید؟')) {
      try {
        const response = await fetch('/api/migrate/real-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action: 'clear' }),
        });
        
        if (response.ok) {
          setMigrationStatus('completed');
        } else {
          setMigrationStatus('error');
        }
      } catch (error) {
        console.error('Clear data failed:', error);
        setMigrationStatus('error');
      }
    }
  };

  // Statistics
  const stats = {
    totalUsers: users.length,
    totalRequests: requests.length,
    totalAds: ads.length,
    activeUsers: users.filter(user => user.isOnline).length,
    pendingRequests: requests.filter(req => req.status === 'pending').length,
    approvedRequests: requests.filter(req => req.status === 'approved').length,
    rejectedRequests: requests.filter(req => req.status === 'rejected').length,
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">پنل مدیریت یکپارچه</h1>
          <p className="text-muted-foreground">
            مدیریت کامل سیستم و یکپارچه‌سازی داده‌ها
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleMigrateData}
            disabled={migrationStatus === 'migrating'}
            variant="outline"
          >
            {migrationStatus === 'migrating' ? 'در حال انتقال...' : 'انتقال داده‌ها'}
          </Button>
          <Button
            onClick={handleClearData}
            variant="destructive"
            size="sm"
          >
            پاک کردن داده‌ها
          </Button>
        </div>
      </div>

      {/* Migration Status */}
      {migrationStatus !== 'idle' && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              {migrationStatus === 'migrating' && (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  <span>در حال انتقال داده‌ها...</span>
                </>
              )}
              {migrationStatus === 'completed' && (
                <>
                  <div className="h-4 w-4 bg-green-500 rounded-full"></div>
                  <span className="text-green-600">انتقال داده‌ها با موفقیت انجام شد</span>
                </>
              )}
              {migrationStatus === 'error' && (
                <>
                  <div className="h-4 w-4 bg-red-500 rounded-full"></div>
                  <span className="text-red-600">خطا در انتقال داده‌ها</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">کل کاربران</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeUsers} آنلاین
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">درخواست‌ها</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRequests}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingRequests} در انتظار
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">آگهی‌ها</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAds}</div>
            <p className="text-xs text-muted-foreground">
              آگهی‌های فعال
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">وضعیت سیستم</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">فعال</div>
            <p className="text-xs text-muted-foreground">
              تمام سرویس‌ها آنلاین
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="users">کاربران</TabsTrigger>
          <TabsTrigger value="requests">درخواست‌ها</TabsTrigger>
          <TabsTrigger value="ads">آگهی‌ها</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>آمار درخواست‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>تایید شده</span>
                    <Badge variant="secondary">{stats.approvedRequests}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>در انتظار</span>
                    <Badge variant="outline">{stats.pendingRequests}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>رد شده</span>
                    <Badge variant="destructive">{stats.rejectedRequests}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>وضعیت کاربران</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>کل کاربران</span>
                    <span>{stats.totalUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>آنلاین</span>
                    <span className="text-green-600">{stats.activeUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>آفلاین</span>
                    <span className="text-muted-foreground">
                      {stats.totalUsers - stats.activeUsers}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>لیست کاربران</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="text-center py-4">در حال بارگذاری...</div>
              ) : (
                <div className="space-y-2">
                  {users.slice(0, 10).map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">{user.displayName}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                      <Badge variant={user.isOnline ? 'default' : 'secondary'}>
                        {user.isOnline ? 'آنلاین' : 'آفلاین'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>لیست درخواست‌ها</CardTitle>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="text-center py-4">در حال بارگذاری...</div>
              ) : (
                <div className="space-y-2">
                  {requests.slice(0, 10).map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">{request.title}</div>
                        <div className="text-sm text-muted-foreground">{request.category}</div>
                      </div>
                      <Badge variant={
                        request.status === 'approved' ? 'default' :
                        request.status === 'pending' ? 'secondary' : 'destructive'
                      }>
                        {request.status === 'approved' ? 'تایید شده' :
                         request.status === 'pending' ? 'در انتظار' : 'رد شده'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ads" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>لیست آگهی‌ها</CardTitle>
            </CardHeader>
            <CardContent>
              {adsLoading ? (
                <div className="text-center py-4">در حال بارگذاری...</div>
              ) : (
                <div className="space-y-2">
                  {ads.slice(0, 10).map((ad) => (
                    <div key={ad.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">{ad.title}</div>
                        <div className="text-sm text-muted-foreground">{ad.category}</div>
                      </div>
                      <Badge variant="outline">فعال</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
