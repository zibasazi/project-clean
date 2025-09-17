'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function UsersManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">مدیریت کاربران</h2>
          <p className="text-gray-600 dark:text-gray-400">مدیریت کاربران و دسترسی‌ها</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>کاربران</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">سیستم مدیریت کاربران آماده است و در حال بارگذاری...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}