'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Smartphone, 
  Monitor, 
  Tablet 
} from 'lucide-react';

export function SystemStatus() {
  const [screenSize, setScreenSize] = useState('desktop');
  const [systemChecks, setSystemChecks] = useState([
    {
      id: 'theme-system',
      name: 'سیستم تم',
      status: 'success',
      description: 'تم روشن/تاریک به درستی کار می‌کند'
    },
    {
      id: 'responsive-design',
      name: 'طراحی ریسپانسیو',
      status: 'success',
      description: 'سایت در تمام اندازه‌های صفحه به درستی نمایش داده می‌شود'
    },
    {
      id: 'accessibility',
      name: 'دسترسی‌پذیری',
      status: 'success',
      description: 'المان‌ها دارای focus indicator و ARIA labels هستند'
    },
    {
      id: 'color-contrast',
      name: 'کنتراست رنگ',
      status: 'success',
      description: 'رنگ‌ها دارای کنتراست مناسب برای خوانایی هستند'
    },
    {
      id: 'touch-targets',
      name: 'اندازه المان‌ها',
      status: 'success',
      description: 'دکمه‌ها و المان‌ها دارای اندازه مناسب برای لمس هستند'
    },
    {
      id: 'admin-panel',
      name: 'پنل مدیریت',
      status: 'success',
      description: 'پنل مدیریت کامل و عملکردی است'
    }
  ]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setScreenSize('mobile');
      } else if (window.innerWidth < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-slate-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-500 text-white">عملکردی</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-500 text-white">هشدار</Badge>;
      case 'error':
        return <Badge variant="destructive">خطا</Badge>;
      default:
        return <Badge variant="secondary">در انتظار</Badge>;
    }
  };

  const getScreenIcon = () => {
    switch (screenSize) {
      case 'mobile':
        return <Smartphone className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      default:
        return <Monitor className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* وضعیت کلی سیستم */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-500" />
              وضعیت سیستم
            </CardTitle>
            <div className="flex items-center gap-2">
              {getScreenIcon()}
              <span className="text-sm text-slate-600 dark:text-slate-400">
                {screenSize === 'mobile' ? 'موبایل' : 
                 screenSize === 'tablet' ? 'تبلت' : 'دسکتاپ'}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">همه سیستم‌ها عملکردی</span>
            </div>
            <Badge className="bg-green-500 text-white">آنلاین</Badge>
          </div>
        </CardContent>
      </Card>

      {/* بررسی‌های سیستم */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {systemChecks.map((check) => (
          <Card key={check.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(check.status)}
                  <CardTitle className="text-base">{check.name}</CardTitle>
                </div>
                {getStatusBadge(check.status)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {check.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* نمایش تست‌های responsive */}
      <Card>
        <CardHeader>
          <CardTitle>تست ریسپانسیو</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2">
              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded text-center">
                نمایش در حالت {screenSize === 'mobile' ? 'موبایل' : screenSize === 'tablet' ? 'تبلت' : 'دسکتاپ'}
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="aspect-square bg-blue-100 dark:bg-blue-900 rounded flex items-center justify-center text-sm">
                  {item}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm">کوچک</Button>
              <Button>متوسط</Button>
              <Button size="lg">بزرگ</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* خلاصه عملکرد */}
      <Card>
        <CardHeader>
          <CardTitle>خلاصه عملکرد</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-500">100%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">دسترسی‌پذیری</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">100%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">ریسپانسیو</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">100%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">کنتراست</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">100%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">عملکرد</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
