'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Settings, 
  X, 
  User, 
  Bell, 
  Palette, 
  Shield, 
  Globe, 
  Volume2, 
  VolumeX,
  Moon,
  Sun,
  Monitor,
  Eye,
  EyeOff,
  Download,
  Upload,
  Trash2,
  Info,
  HelpCircle,
  ChevronRight,
  Check
} from 'lucide-react';

export interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: 'fa' | 'en';
  notifications: {
    enabled: boolean;
    sound: boolean;
    desktop: boolean;
    mobile: boolean;
  };
  privacy: {
    showOnlineStatus: boolean;
    showLastSeen: boolean;
    showReadReceipts: boolean;
    allowMessageRequests: boolean;
  };
  appearance: {
    fontSize: 'small' | 'medium' | 'large';
    compactMode: boolean;
    showAvatars: boolean;
    showTimestamps: boolean;
  };
  chat: {
    enterToSend: boolean;
    showTypingIndicator: boolean;
    autoDownloadMedia: boolean;
    maxFileSize: number; // in MB
  };
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  className
}) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'system',
    language: 'fa',
    notifications: {
      enabled: true,
      sound: true,
      desktop: true,
      mobile: true
    },
    privacy: {
      showOnlineStatus: true,
      showLastSeen: true,
      showReadReceipts: true,
      allowMessageRequests: true
    },
    appearance: {
      fontSize: 'medium',
      compactMode: false,
      showAvatars: true,
      showTimestamps: true
    },
    chat: {
      enterToSend: true,
      showTypingIndicator: true,
      autoDownloadMedia: true,
      maxFileSize: 10
    }
  });

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chatSettings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('chatSettings', JSON.stringify(newSettings));
  };

  // Update specific setting
  const updateSetting = <K extends keyof UserSettings>(
    category: K,
    key: keyof UserSettings[K],
    value: any
  ) => {
    const newSettings = {
      ...settings,
      [category]: {
        ...settings[category],
        [key]: value
      }
    };
    saveSettings(newSettings);
  };

  // Handle theme change
  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    updateSetting('theme', 'theme', theme);
    
    // Apply theme to document
    if (theme === 'system') {
      document.documentElement.classList.remove('light', 'dark');
    } else {
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(theme);
    }
  };

  // Handle language change
  const handleLanguageChange = (language: 'fa' | 'en') => {
    updateSetting('language', 'language', language);
    // Here you would typically trigger a language change in your app
  };

  // Handle notification toggle
  const handleNotificationToggle = (key: keyof UserSettings['notifications'], value: boolean) => {
    updateSetting('notifications', key, value);
  };

  // Handle privacy toggle
  const handlePrivacyToggle = (key: keyof UserSettings['privacy'], value: boolean) => {
    updateSetting('privacy', key, value);
  };

  // Handle appearance toggle
  const handleAppearanceToggle = (key: keyof UserSettings['appearance'], value: any) => {
    updateSetting('appearance', key, value);
  };

  // Handle chat toggle
  const handleChatToggle = (key: keyof UserSettings['chat'], value: any) => {
    updateSetting('chat', key, value);
  };

  // Export settings
  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chat-settings.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import settings
  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          saveSettings(importedSettings);
        } catch (error) {
          console.error('Error importing settings:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  // Reset settings
  const resetSettings = () => {
    if (confirm('آیا مطمئن هستید که می‌خواهید تمام تنظیمات را بازنشانی کنید؟')) {
      const defaultSettings: UserSettings = {
        theme: 'system',
        language: 'fa',
        notifications: {
          enabled: true,
          sound: true,
          desktop: true,
          mobile: true
        },
        privacy: {
          showOnlineStatus: true,
          showLastSeen: true,
          showReadReceipts: true,
          allowMessageRequests: true
        },
        appearance: {
          fontSize: 'medium',
          compactMode: false,
          showAvatars: true,
          showTimestamps: true
        },
        chat: {
          enterToSend: true,
          showTypingIndicator: true,
          autoDownloadMedia: true,
          maxFileSize: 10
        }
      };
      saveSettings(defaultSettings);
    }
  };

  const tabs = [
    { id: 'profile', name: 'پروفایل', icon: User },
    { id: 'notifications', name: 'اعلان‌ها', icon: Bell },
    { id: 'privacy', name: 'حریم خصوصی', icon: Shield },
    { id: 'appearance', name: 'ظاهر', icon: Palette },
    { id: 'chat', name: 'چت', icon: MessageCircle },
    { id: 'about', name: 'درباره', icon: Info }
  ];

  if (!isOpen) return null;

  return (
    <div className={cn('fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4', className)}>
      <div className="w-full max-w-4xl h-[80vh] bg-white dark:bg-gray-800 rounded-lg shadow-xl flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              تنظیمات
            </h2>
          </div>
          
          <nav className="flex-1 p-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                    activeTab === tab.id
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {tabs.find(tab => tab.id === activeTab)?.name}
            </h3>
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </AdvancedButton>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    اطلاعات پروفایل
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        نام
                      </label>
                      <input
                        type="text"
                        defaultValue="مدیر سیستم"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        ایمیل
                      </label>
                      <input
                        type="email"
                        defaultValue="admin@example.com"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        شماره تلفن
                      </label>
                      <input
                        type="tel"
                        defaultValue="+98 912 345 6789"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    تنظیمات اعلان‌ها
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          فعال کردن اعلان‌ها
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          دریافت اعلان برای پیام‌های جدید
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.notifications.enabled ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleNotificationToggle('enabled', !settings.notifications.enabled)}
                      >
                        {settings.notifications.enabled ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          صدای اعلان
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          پخش صدا هنگام دریافت پیام جدید
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.notifications.sound ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleNotificationToggle('sound', !settings.notifications.sound)}
                      >
                        {settings.notifications.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          اعلان دسکتاپ
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          نمایش اعلان در دسکتاپ
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.notifications.desktop ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleNotificationToggle('desktop', !settings.notifications.desktop)}
                      >
                        {settings.notifications.desktop ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    تنظیمات حریم خصوصی
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          نمایش وضعیت آنلاین
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          دیگران می‌توانند وضعیت آنلاین شما را ببینند
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.privacy.showOnlineStatus ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handlePrivacyToggle('showOnlineStatus', !settings.privacy.showOnlineStatus)}
                      >
                        {settings.privacy.showOnlineStatus ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          نمایش آخرین بازدید
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          دیگران می‌توانند آخرین بازدید شما را ببینند
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.privacy.showLastSeen ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handlePrivacyToggle('showLastSeen', !settings.privacy.showLastSeen)}
                      >
                        {settings.privacy.showLastSeen ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          تایید خواندن پیام
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          ارسال تایید خواندن پیام‌ها
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.privacy.showReadReceipts ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handlePrivacyToggle('showReadReceipts', !settings.privacy.showReadReceipts)}
                      >
                        {settings.privacy.showReadReceipts ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    تنظیمات ظاهر
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
                            <AdvancedButton
                              key={theme.value}
                              variant={settings.theme === theme.value ? 'primary' : 'ghost'}
                              size="sm"
                              onClick={() => handleThemeChange(theme.value as any)}
                              className="flex items-center gap-2"
                            >
                              <Icon className="w-4 h-4" />
                              {theme.label}
                            </AdvancedButton>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        اندازه فونت
                      </label>
                      <div className="flex gap-2">
                        {[
                          { value: 'small', label: 'کوچک' },
                          { value: 'medium', label: 'متوسط' },
                          { value: 'large', label: 'بزرگ' }
                        ].map((size) => (
                          <AdvancedButton
                            key={size.value}
                            variant={settings.appearance.fontSize === size.value ? 'primary' : 'ghost'}
                            size="sm"
                            onClick={() => handleAppearanceToggle('fontSize', size.value)}
                          >
                            {size.label}
                          </AdvancedButton>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          حالت فشرده
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          نمایش پیام‌ها در حالت فشرده
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.appearance.compactMode ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleAppearanceToggle('compactMode', !settings.appearance.compactMode)}
                      >
                        {settings.appearance.compactMode ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    تنظیمات چت
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ارسال با Enter
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          ارسال پیام با فشردن دکمه Enter
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.chat.enterToSend ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleChatToggle('enterToSend', !settings.chat.enterToSend)}
                      >
                        {settings.chat.enterToSend ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          نمایش تایپ کردن
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          نمایش وضعیت تایپ کردن کاربران
                        </p>
                      </div>
                      <AdvancedButton
                        variant={settings.chat.showTypingIndicator ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handleChatToggle('showTypingIndicator', !settings.chat.showTypingIndicator)}
                      >
                        {settings.chat.showTypingIndicator ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </AdvancedButton>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        حداکثر اندازه فایل (MB)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={settings.chat.maxFileSize}
                        onChange={(e) => handleChatToggle('maxFileSize', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    درباره برنامه
                  </h4>
                  <div className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        نسخه برنامه
                      </h5>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        نسخه 1.0.0
                      </p>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        اطلاعات تماس
                      </h5>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        پشتیبانی: support@example.com
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    مدیریت تنظیمات
                  </h4>
                  <div className="space-y-3">
                    <AdvancedButton
                      variant="outline"
                      size="sm"
                      onClick={exportSettings}
                      className="w-full justify-start"
                    >
                      <Download className="w-4 h-4 ml-2" />
                      صادر کردن تنظیمات
                    </AdvancedButton>
                    
                    <label className="block">
                      <AdvancedButton
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                        asChild
                      >
                        <span>
                          <Upload className="w-4 h-4 ml-2" />
                          وارد کردن تنظیمات
                        </span>
                      </AdvancedButton>
                      <input
                        type="file"
                        accept=".json"
                        onChange={importSettings}
                        className="hidden"
                      />
                    </label>
                    
                    <AdvancedButton
                      variant="outline"
                      size="sm"
                      onClick={resetSettings}
                      className="w-full justify-start text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4 ml-2" />
                      بازنشانی تنظیمات
                    </AdvancedButton>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
