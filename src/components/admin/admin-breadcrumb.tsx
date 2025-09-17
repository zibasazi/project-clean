'use client';

import { ChevronLeft, Home } from 'lucide-react';

export function AdminBreadcrumb() {
  return (
    <nav className="flex items-center space-x-2 space-x-reverse text-sm text-gray-600 mb-6">
      <Home className="w-4 h-4" />
      <ChevronLeft className="w-4 h-4" />
      <span className="text-gray-900 font-medium">داشبورد</span>
    </nav>
  );
}