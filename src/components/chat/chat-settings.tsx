'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { 
  Settings, 
  Bell, 
  Volume2, 
  VolumeX, 
  Moon, 
  Sun, 
  Monitor, 
  Shield, 
  Eye, 
  EyeOff,
  Download,
  Trash2,
  X,
  Check
} from 'lucide-react';

interface ChatSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function ChatSettings({ isOpen, onClose, className }: ChatSettingsProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'privacy' | 'data'>('general');
  const [settings, setSettings] = useState({
    // General settings
    theme: 'system' as 'light' | 'dark' | 'system',
    language: 'fa',
    fontSize: 'medium' as 'small' | 'medium' | 'large',
    
    // Notification settings
    notifications: true,
    sound: true,
    vibration: true,
    desktopNotifications: true,
    
    // Privacy settings
    readReceipts: true,
    onlineStatus: true,
    lastSeen: 'everyone' as 'everyone' | 'contacts' | 'nobody',
    profilePhoto: 'everyone' as 'everyone' | 'contacts' | 'nobody',
    
    // Data settings
    autoDownload: 'wifi' as 'always' | 'wifi' | 'never',
    mediaCompression: true,
    cacheSize: '0 MB'
  });

  const tabs = [
    { id: 'general', label: 'عمومی', icon: Settings },
    { id: 'notifications', label: 'اعلان‌ها', icon: Bell },
    { id: 'privacy', label: 'حریم خصوصی', icon: Shield },
    { id: 'data', label: 'داده‌ها', icon: Download }
  ];

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className={cn(
      "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
      className
    )}>
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            تنظیمات چت
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex h-[600px]">
          {/* Sidebar */}
          <div className="w-48 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      activeTab === tab.id
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  تنظیمات عمومی
                </h3>
                
                {/* Theme */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    تم
                  </label>
                  <div className="flex gap-2">
                    {[
                      { value: 'light', label: 'روشن', icon: Sun },
                      { value: 'dark', label: 'تاریک', icon: Moon },
                      { value: 'system', label: 'سیستم', icon: Monitor }
                    ].map((theme) => {
                      const Icon = theme.icon;
                      return (
                        <button
                          key={theme.value}
                          onClick={() => handleSettingChange('theme', theme.value)}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
                            settings.theme === theme.value
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                              : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                          )}
                        >
                          <Icon className="w-4 h-4" />
                          {theme.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Size */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    اندازه فونت
                  </label>
                  <div className="flex gap-2">
                    {[
                      { value: 'small', label: 'کوچک' },
                      { value: 'medium', label: 'متوسط' },
                      { value: 'large', label: 'بزرگ' }
                    ].map((size) => (
                      <button
                        key={size.value}
                        onClick={() => handleSettingChange('fontSize', size.value)}
                        className={cn(
                          "px-4 py-2 rounded-lg border transition-colors",
                          settings.fontSize === size.value
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                        )}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  تنظیمات اعلان‌ها
                </h3>
                
                {/* Notifications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        اعلان‌ها
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        دریافت اعلان برای پیام‌های جدید
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('notifications', !settings.notifications)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.notifications ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.notifications ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>

                {/* Sound */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        صدا
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        پخش صدا برای اعلان‌ها
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('sound', !settings.sound)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.sound ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.sound ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>

                {/* Desktop Notifications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Monitor className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        اعلان‌های دسکتاپ
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        نمایش اعلان‌ها در دسکتاپ
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('desktopNotifications', !settings.desktopNotifications)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.desktopNotifications ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.desktopNotifications ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  تنظیمات حریم خصوصی
                </h3>
                
                {/* Read Receipts */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        تأیید خواندن
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        ارسال تأیید خواندن پیام‌ها
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('readReceipts', !settings.readReceipts)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.readReceipts ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.readReceipts ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>

                {/* Online Status */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        وضعیت آنلاین
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        نمایش وضعیت آنلاین بودن
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('onlineStatus', !settings.onlineStatus)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.onlineStatus ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.onlineStatus ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  مدیریت داده‌ها
                </h3>
                
                {/* Cache Size */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      حجم کش
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {settings.cacheSize}
                    </p>
                  </div>
                  <button className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                    پاک کردن
                  </button>
                </div>

                {/* Auto Download */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    دانلود خودکار رسانه
                  </label>
                  <div className="flex gap-2">
                    {[
                      { value: 'always', label: 'همیشه' },
                      { value: 'wifi', label: 'فقط وای‌فای' },
                      { value: 'never', label: 'هرگز' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleSettingChange('autoDownload', option.value)}
                        className={cn(
                          "px-4 py-2 rounded-lg border transition-colors",
                          settings.autoDownload === option.value
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Media Compression */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        فشرده‌سازی رسانه
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        فشرده‌سازی خودکار تصاویر و ویدیوها
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('mediaCompression', !settings.mediaCompression)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      settings.mediaCompression ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        settings.mediaCompression ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            انصراف
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            ذخیره تغییرات
          </button>
        </div>
      </div>
    </div>
  );
}
