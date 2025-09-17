'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings,
  Save,
  RotateCcw,
  Shield,
  DollarSign,
  Search,
  Bell,
  BarChart3,
  Wrench,
  Globe,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';

export function SettingsManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">تنظیمات سیستم</h2>
          <p className="text-slate-600 dark:text-slate-400">مدیریت تنظیمات کلی سیستم</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <RotateCcw className="w-4 h-4 ml-2" />
            بازنشانی
          </Button>
          <Button>
            <Save className="w-4 h-4 ml-2" />
            ذخیره تغییرات
          </Button>
        </div>
      </div>

      <Tabs value="general" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            عمومی
          </TabsTrigger>
          <TabsTrigger value="features" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            ویژگی‌ها
          </TabsTrigger>
          <TabsTrigger value="moderation" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            نظارت
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            پرداخت
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            امنیت
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات عمومی</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">نام سایت</Label>
                  <Input
                    id="siteName"
                    placeholder="نام سایت"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="siteUrl">آدرس سایت</Label>
                  <Input
                    id="siteUrl"
                    placeholder="https://example.com"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="adminEmail">ایمیل مدیر</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    placeholder="admin@example.com"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="supportEmail">ایمیل پشتیبانی</Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    placeholder="support@example.com"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="siteDescription">توضیحات سایت</Label>
                <Textarea
                  id="siteDescription"
                  placeholder="توضیحات سایت..."
                  rows={3}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات ویژگی‌ها</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>ثبت‌نام کاربران</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">اجازه ثبت‌نام کاربران جدید</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>ثبت‌نام کسب‌وکارها</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">اجازه ثبت‌نام کسب‌وکارها</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>ارسال آگهی</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">اجازه ارسال آگهی جدید</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>پیام‌رسانی</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">سیستم پیام‌رسانی بین کاربران</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moderation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات نظارت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>تایید خودکار آگهی‌ها</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">آگهی‌ها بدون نیاز به تایید منتشر شوند</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>تایید خودکار کسب‌وکارها</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">کسب‌وکارها بدون نیاز به تایید فعال شوند</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات پرداخت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>فعال‌سازی سیستم پرداخت</Label>
                  <p className="text-sm text-slate-600 dark:text-slate-400">فعال‌سازی سیستم پرداخت و درآمد</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات امنیت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxLoginAttempts">حداکثر تلاش ورود</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    placeholder="5"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="passwordMinLength">حداقل طول رمز عبور</Label>
                  <Input
                    id="passwordMinLength"
                    type="number"
                    placeholder="8"
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}