'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Users, 
  FileText, 
  Settings, 
  BarChart3, 
  Shield,
  X,
  Menu
} from 'lucide-react';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const menuItems = [
    { icon: Home, label: 'داشبورد', href: '/admin' },
    { icon: Users, label: 'کاربران', href: '/admin/users' },
    { icon: FileText, label: 'آگهی‌ها', href: '/admin/ads' },
    { icon: BarChart3, label: 'گزارشات', href: '/admin/reports' },
    { icon: Settings, label: 'تنظیمات', href: '/admin/settings' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed top-0 right-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-50
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Shield className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">پنل مدیریت</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="lg:hidden"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.href}
                variant="ghost"
                className="w-full justify-start text-right"
                onClick={() => {
                  window.location.href = item.href;
                  onClose();
                }}
              >
                <Icon className="w-5 h-5 ml-2" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>
    </>
  );
}