'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Settings {
  general: {
    siteName: string;
    siteDescription: string;
    siteUrl: string;
    adminEmail: string;
    supportEmail: string;
    timezone: string;
    language: string;
    currency: string;
    dateFormat: string;
    timeFormat: string;
  };
  features: {
    userRegistration: boolean;
    businessRegistration: boolean;
    adPosting: boolean;
    messaging: boolean;
    notifications: boolean;
    reviews: boolean;
    favorites: boolean;
    search: boolean;
    filters: boolean;
    categories: boolean;
    locations: boolean;
  };
  moderation: {
    autoApproveAds: boolean;
    autoApproveBusinesses: boolean;
    requireEmailVerification: boolean;
    requirePhoneVerification: boolean;
    requireBusinessVerification: boolean;
    maxAdsPerUser: number;
    maxImagesPerAd: number;
    adExpirationDays: number;
    businessExpirationDays: number;
  };
  payment: {
    enabled: boolean;
    currency: string;
    paymentMethods: string[];
    commissionRate: number;
    featuredAdPrice: number;
    premiumBusinessPrice: number;
    monthlySubscriptionPrice: number;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
    ogImage: string;
    twitterCard: string;
    robots: string;
    sitemap: boolean;
  };
  security: {
    maxLoginAttempts: number;
    lockoutDuration: number;
    passwordMinLength: number;
    requireSpecialChars: boolean;
    requireNumbers: boolean;
    requireUppercase: boolean;
    sessionTimeout: number;
    twoFactorAuth: boolean;
    ipWhitelist: string[];
    allowedDomains: string[];
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
    adminNotifications: boolean;
    userNotifications: boolean;
    businessNotifications: boolean;
    systemNotifications: boolean;
  };
  analytics: {
    googleAnalytics: string;
    googleTagManager: string;
    facebookPixel: string;
    hotjar: string;
    mixpanel: string;
    customTracking: string;
  };
  maintenance: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
    allowedIPs: string[];
    maintenanceStartTime: string | null;
    maintenanceEndTime: string | null;
  };
}

export interface SettingsResponse {
  success: boolean;
  data: Settings | any;
  message?: string;
}

export function useAdminSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // دریافت تنظیمات
  const fetchSettings = useCallback(async (section?: string) => {
    setLoading(true);
    setError(null);

    try {
      const params = section ? `?section=${section}` : '';
      const response = await fetch(`/api/admin/settings${params}`);
      const data: SettingsResponse = await response.json();

      if (data.success) {
        if (section) {
          setSettings(prev => ({
            ...prev,
            [section]: data.data
          } as Settings));
        } else {
          setSettings(data.data);
        }
      } else {
        setError('خطا در دریافت تنظیمات');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی تنظیمات
  const updateSettings = useCallback(async (section: keyof Settings, data: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ section, data }),
      });

      const result: SettingsResponse = await response.json();

      if (result.success) {
        setSettings(prev => ({
          ...prev,
          [section]: result.data
        } as Settings));
        return { success: true, data: result.data };
      } else {
        setError(result.message || 'خطا در به‌روزرسانی تنظیمات');
        return { success: false, error: result.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating settings:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // بازنشانی تنظیمات
  const resetSettings = useCallback(async (section?: keyof Settings) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ section }),
      });

      const result: SettingsResponse = await response.json();

      if (result.success) {
        if (section) {
          setSettings(prev => ({
            ...prev,
            [section]: result.data
          } as Settings));
        } else {
          setSettings(result.data);
        }
        return { success: true, data: result.data };
      } else {
        setError(result.message || 'خطا در بازنشانی تنظیمات');
        return { success: false, error: result.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error resetting settings:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی تنظیمات عمومی
  const updateGeneralSettings = useCallback(async (data: Partial<Settings['general']>) => {
    return updateSettings('general', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات ویژگی‌ها
  const updateFeatureSettings = useCallback(async (data: Partial<Settings['features']>) => {
    return updateSettings('features', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات نظارت
  const updateModerationSettings = useCallback(async (data: Partial<Settings['moderation']>) => {
    return updateSettings('moderation', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات پرداخت
  const updatePaymentSettings = useCallback(async (data: Partial<Settings['payment']>) => {
    return updateSettings('payment', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات SEO
  const updateSEOSettings = useCallback(async (data: Partial<Settings['seo']>) => {
    return updateSettings('seo', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات امنیت
  const updateSecuritySettings = useCallback(async (data: Partial<Settings['security']>) => {
    return updateSettings('security', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات اعلان‌ها
  const updateNotificationSettings = useCallback(async (data: Partial<Settings['notifications']>) => {
    return updateSettings('notifications', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات تحلیل
  const updateAnalyticsSettings = useCallback(async (data: Partial<Settings['analytics']>) => {
    return updateSettings('analytics', data);
  }, [updateSettings]);

  // به‌روزرسانی تنظیمات نگهداری
  const updateMaintenanceSettings = useCallback(async (data: Partial<Settings['maintenance']>) => {
    return updateSettings('maintenance', data);
  }, [updateSettings]);

  // فعال/غیرفعال کردن حالت نگهداری
  const toggleMaintenanceMode = useCallback(async (enabled: boolean) => {
    return updateMaintenanceSettings({ maintenanceMode: enabled });
  }, [updateMaintenanceSettings]);

  // دریافت تنظیمات بخش خاص
  const getSectionSettings = useCallback((section: keyof Settings) => {
    return settings?.[section] || null;
  }, [settings]);

  // بررسی فعال بودن ویژگی
  const isFeatureEnabled = useCallback((feature: keyof Settings['features']) => {
    return settings?.features?.[feature] || false;
  }, [settings]);

  // دریافت تنظیمات امنیت
  const getSecuritySettings = useCallback(() => {
    return settings?.security || null;
  }, [settings]);

  // دریافت تنظیمات پرداخت
  const getPaymentSettings = useCallback(() => {
    return settings?.payment || null;
  }, [settings]);

  return {
    settings,
    loading,
    error,
    fetchSettings,
    updateSettings,
    resetSettings,
    updateGeneralSettings,
    updateFeatureSettings,
    updateModerationSettings,
    updatePaymentSettings,
    updateSEOSettings,
    updateSecuritySettings,
    updateNotificationSettings,
    updateAnalyticsSettings,
    updateMaintenanceSettings,
    toggleMaintenanceMode,
    getSectionSettings,
    isFeatureEnabled,
    getSecuritySettings,
    getPaymentSettings
  };
}
