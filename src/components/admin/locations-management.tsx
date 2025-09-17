'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function LocationsManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">مدیریت مکان‌ها</h2>
          <p className="text-slate-600 dark:text-slate-400">مدیریت استان‌ها، شهرها و محله‌ها</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>مکان‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">سیستم مدیریت مکان‌ها آماده است و در حال بارگذاری...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}