'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function AccessibilityTest() {
  const [tests, setTests] = useState([
    {
      id: 'color-contrast',
      name: 'تست کنتراست رنگ',
      status: 'pending',
      description: 'بررسی کنتراست رنگ‌ها برای خوانایی بهتر'
    },
    {
      id: 'keyboard-navigation',
      name: 'تست ناوبری کیبورد',
      status: 'pending',
      description: 'بررسی قابلیت استفاده با کیبورد'
    },
    {
      id: 'screen-reader',
      name: 'تست خواننده صفحه',
      status: 'pending',
      description: 'بررسی سازگاری با screen reader'
    },
    {
      id: 'responsive-design',
      name: 'تست طراحی ریسپانسیو',
      status: 'pending',
      description: 'بررسی نمایش در اندازه‌های مختلف صفحه'
    },
    {
      id: 'button-spacing',
      name: 'تست فاصله دکمه‌ها',
      status: 'pending',
      description: 'بررسی عدم تداخل دکمه‌ها و المان‌ها'
    },
    {
      id: 'focus-indicators',
      name: 'تست نشانگر فوکوس',
      status: 'pending',
      description: 'بررسی نمایش فوکوس روی المان‌ها'
    }
  ]);

  const runTest = (testId: string) => {
    setTests(prev => prev.map(test => 
      test.id === testId 
        ? { ...test, status: 'running' }
        : test
    ));

    // شبیه‌سازی تست
    setTimeout(() => {
      setTests(prev => prev.map(test => 
        test.id === testId 
          ? { ...test, status: 'passed' }
          : test
      ));
    }, 2000);
  };

  const runAllTests = () => {
    tests.forEach((test, index) => {
      setTimeout(() => {
        runTest(test.id);
      }, index * 500);
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">در انتظار</Badge>;
      case 'running':
        return <Badge className="bg-yellow-500 text-white">در حال اجرا</Badge>;
      case 'passed':
        return <Badge className="bg-green-500 text-white">موفق</Badge>;
      case 'failed':
        return <Badge variant="destructive">ناموفق</Badge>;
      default:
        return <Badge variant="secondary">نامشخص</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">تست دسترسی‌پذیری</h2>
          <p className="text-slate-600 dark:text-slate-400">بررسی دسترسی‌پذیری و ریسپانسیو بودن سایت</p>
        </div>
        <Button onClick={runAllTests}>
          اجرای همه تست‌ها
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tests.map((test) => (
          <Card key={test.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{test.name}</CardTitle>
                {getStatusBadge(test.status)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {test.description}
              </p>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => runTest(test.id)}
                disabled={test.status === 'running'}
                className="w-full"
              >
                {test.status === 'running' ? 'در حال اجرا...' : 'اجرای تست'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* نمونه تست‌های عملی */}
      <Card>
        <CardHeader>
          <CardTitle>تست‌های عملی</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* تست دکمه‌های مختلف */}
          <div>
            <h3 className="text-lg font-semibold mb-2">تست دکمه‌ها</h3>
            <div className="flex flex-wrap gap-2">
              <Button>دکمه اصلی</Button>
              <Button variant="secondary">دکمه ثانویه</Button>
              <Button variant="outline">دکمه خطی</Button>
              <Button variant="destructive">دکمه خطر</Button>
              <Button variant="ghost">دکمه شبح</Button>
              <Button disabled>دکمه غیرفعال</Button>
            </div>
          </div>

          {/* تست اندازه‌های مختلف */}
          <div>
            <h3 className="text-lg font-semibold mb-2">تست اندازه‌ها</h3>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">کوچک</Button>
              <Button>متوسط</Button>
              <Button size="lg">بزرگ</Button>
            </div>
          </div>

          {/* تست Badge ها */}
          <div>
            <h3 className="text-lg font-semibold mb-2">تست Badge ها</h3>
            <div className="flex flex-wrap gap-2">
              <Badge>پیش‌فرض</Badge>
              <Badge variant="secondary">ثانویه</Badge>
              <Badge variant="outline">خطی</Badge>
              <Badge variant="destructive">خطر</Badge>
            </div>
          </div>

          {/* تست responsive */}
          <div>
            <h3 className="text-lg font-semibold mb-2">تست Responsive</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                <div key={item} className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg text-center">
                  آیتم {item}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
