export interface SystemSettings {
  id: string;
  category: 'general' | 'security' | 'email' | 'payment' | 'storage' | 'api' | 'notifications' | 'maintenance';
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'json' | 'array' | 'object';
  description: string;
  isRequired: boolean;
  isSensitive: boolean;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    enum?: any[];
  };
  defaultValue: any;
  updatedAt: Date;
  updatedBy: string;
}

export interface GeneralSettings {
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
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowRegistration: boolean;
  requireEmailVerification: boolean;
  maxFileSize: number; // in MB
  allowedFileTypes: string[];
  maxAdsPerUser: number;
  adExpirationDays: number;
}

export interface SecuritySettings {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  passwordExpirationDays: number;
  maxLoginAttempts: number;
  lockoutDurationMinutes: number;
  sessionTimeoutMinutes: number;
  requireTwoFactor: boolean;
  allowedIPs: string[];
  blockedIPs: string[];
  enableAuditLog: boolean;
  enableSecurityHeaders: boolean;
  enableCSRFProtection: boolean;
  enableRateLimiting: boolean;
  rateLimitRequests: number;
  rateLimitWindowMinutes: number;
}

export interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUsername: string;
  smtpPassword: string;
  smtpSecure: boolean;
  fromName: string;
  fromEmail: string;
  replyToEmail: string;
  enableWelcomeEmail: boolean;
  enableNotificationEmail: boolean;
  enableMarketingEmail: boolean;
  emailTemplatePath: string;
  emailQueueEnabled: boolean;
  emailQueueMaxRetries: number;
  emailQueueRetryDelayMinutes: number;
}

export interface PaymentSettings {
  enabled: boolean;
  provider: 'stripe' | 'paypal' | 'zarinpal' | 'custom';
  currency: string;
  testMode: boolean;
  publicKey: string;
  secretKey: string;
  webhookSecret: string;
  successUrl: string;
  cancelUrl: string;
  webhookUrl: string;
  enableRefunds: boolean;
  refundPolicy: string;
  taxRate: number;
  commissionRate: number;
  minimumAmount: number;
  maximumAmount: number;
}

export interface StorageSettings {
  provider: 'local' | 's3' | 'gcs' | 'azure';
  localPath: string;
  s3Bucket: string;
  s3Region: string;
  s3AccessKey: string;
  s3SecretKey: string;
  gcsBucket: string;
  gcsKeyFile: string;
  azureAccount: string;
  azureKey: string;
  azureContainer: string;
  enableCDN: boolean;
  cdnUrl: string;
  enableCompression: boolean;
  enableEncryption: boolean;
  encryptionKey: string;
  maxFileSize: number; // in MB
  allowedFileTypes: string[];
  enableImageOptimization: boolean;
  imageQuality: number;
  thumbnailSizes: number[];
}

export interface APISettings {
  enabled: boolean;
  version: string;
  baseUrl: string;
  rateLimitEnabled: boolean;
  rateLimitRequests: number;
  rateLimitWindowMinutes: number;
  enableCORS: boolean;
  corsOrigins: string[];
  enableAPIKeyAuth: boolean;
  enableJWT: boolean;
  jwtSecret: string;
  jwtExpirationMinutes: number;
  enableWebhooks: boolean;
  webhookSecret: string;
  enableSwagger: boolean;
  swaggerUrl: string;
  enableMetrics: boolean;
  metricsEndpoint: string;
}

export interface NotificationSettings {
  enablePushNotifications: boolean;
  enableEmailNotifications: boolean;
  enableSMSNotifications: boolean;
  enableInAppNotifications: boolean;
  pushServiceKey: string;
  smsProvider: 'twilio' | 'nexmo' | 'custom';
  smsApiKey: string;
  smsApiSecret: string;
  smsFromNumber: string;
  notificationRetentionDays: number;
  enableBatching: boolean;
  batchSize: number;
  batchDelayMinutes: number;
  enableDigest: boolean;
  digestFrequency: 'daily' | 'weekly' | 'monthly';
  digestTime: string; // HH:MM format
}

export interface MaintenanceSettings {
  enabled: boolean;
  message: string;
  allowedIPs: string[];
  startTime: Date;
  endTime: Date;
  enableAutoMaintenance: boolean;
  maintenanceSchedule: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string; // HH:MM format
    dayOfWeek?: number;
    dayOfMonth?: number;
  };
  enableBackupBeforeMaintenance: boolean;
  maintenanceTasks: string[];
  estimatedDuration: number; // in minutes
  notifyUsers: boolean;
  notifyAdmins: boolean;
}

export interface SettingsGroup {
  id: string;
  name: string;
  description: string;
  icon: string;
  settings: SystemSettings[];
  isCollapsed: boolean;
}

export class SettingsService {
  static async getSettings(category?: string): Promise<SystemSettings[]> {
    // Mock data - in real app, fetch from database
    const mockSettings: SystemSettings[] = [
      // General Settings
      {
        id: 'setting-001',
        category: 'general',
        key: 'siteName',
        value: 'نیاز فایندر',
        type: 'string',
        description: 'نام سایت',
        isRequired: true,
        isSensitive: false,
        defaultValue: 'نیاز فایندر',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-002',
        category: 'general',
        key: 'siteDescription',
        value: 'سامانه هوشمند ثبت و جستجوی نیازمندی‌ها',
        type: 'string',
        description: 'توضیحات سایت',
        isRequired: false,
        isSensitive: false,
        defaultValue: '',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-003',
        category: 'general',
        key: 'siteUrl',
        value: 'https://niazfinder.com',
        type: 'string',
        description: 'آدرس سایت',
        isRequired: true,
        isSensitive: false,
        validation: {
          pattern: '^https?://.+'
        },
        defaultValue: 'https://niazfinder.com',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-004',
        category: 'general',
        key: 'maintenanceMode',
        value: false,
        type: 'boolean',
        description: 'حالت نگهداری',
        isRequired: false,
        isSensitive: false,
        defaultValue: false,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-005',
        category: 'general',
        key: 'maxFileSize',
        value: 10,
        type: 'number',
        description: 'حداکثر حجم فایل (MB)',
        isRequired: true,
        isSensitive: false,
        validation: {
          min: 1,
          max: 100
        },
        defaultValue: 10,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      
      // Security Settings
      {
        id: 'setting-101',
        category: 'security',
        key: 'passwordMinLength',
        value: 8,
        type: 'number',
        description: 'حداقل طول رمز عبور',
        isRequired: true,
        isSensitive: false,
        validation: {
          min: 6,
          max: 32
        },
        defaultValue: 8,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-102',
        category: 'security',
        key: 'maxLoginAttempts',
        value: 5,
        type: 'number',
        description: 'حداکثر تلاش برای ورود',
        isRequired: true,
        isSensitive: false,
        validation: {
          min: 3,
          max: 10
        },
        defaultValue: 5,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-103',
        category: 'security',
        key: 'requireTwoFactor',
        value: false,
        type: 'boolean',
        description: 'اجبار تایید دو مرحله‌ای',
        isRequired: false,
        isSensitive: false,
        defaultValue: false,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      
      // Email Settings
      {
        id: 'setting-201',
        category: 'email',
        key: 'smtpHost',
        value: 'smtp.gmail.com',
        type: 'string',
        description: 'آدرس سرور SMTP',
        isRequired: true,
        isSensitive: false,
        defaultValue: 'smtp.gmail.com',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-202',
        category: 'email',
        key: 'smtpPort',
        value: 587,
        type: 'number',
        description: 'پورت SMTP',
        isRequired: true,
        isSensitive: false,
        validation: {
          enum: [25, 465, 587, 2525]
        },
        defaultValue: 587,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-203',
        category: 'email',
        key: 'smtpPassword',
        value: '********',
        type: 'string',
        description: 'رمز عبور SMTP',
        isRequired: true,
        isSensitive: true,
        defaultValue: '',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      
      // Payment Settings
      {
        id: 'setting-301',
        category: 'payment',
        key: 'enabled',
        value: true,
        type: 'boolean',
        description: 'فعال‌سازی پرداخت',
        isRequired: false,
        isSensitive: false,
        defaultValue: false,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-302',
        category: 'payment',
        key: 'provider',
        value: 'zarinpal',
        type: 'string',
        description: 'ارائه‌دهنده پرداخت',
        isRequired: true,
        isSensitive: false,
        validation: {
          enum: ['stripe', 'paypal', 'zarinpal', 'custom']
        },
        defaultValue: 'zarinpal',
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      },
      {
        id: 'setting-303',
        category: 'payment',
        key: 'testMode',
        value: true,
        type: 'boolean',
        description: 'حالت تست',
        isRequired: false,
        isSensitive: false,
        defaultValue: true,
        updatedAt: new Date(),
        updatedBy: 'admin-001'
      }
    ];

    if (category) {
      return mockSettings.filter(setting => setting.category === category);
    }

    return mockSettings;
  }

  static async getSettingsGroups(): Promise<SettingsGroup[]> {
    const settings = await this.getSettings();
    
    const groups: SettingsGroup[] = [
      {
        id: 'general',
        name: 'عمومی',
        description: 'تنظیمات عمومی سیستم',
        icon: '⚙️',
        settings: settings.filter(s => s.category === 'general'),
        isCollapsed: false
      },
      {
        id: 'security',
        name: 'امنیت',
        description: 'تنظیمات امنیتی و احراز هویت',
        icon: '🔒',
        settings: settings.filter(s => s.category === 'security'),
        isCollapsed: false
      },
      {
        id: 'email',
        name: 'ایمیل',
        description: 'تنظیمات ارسال ایمیل',
        icon: '📧',
        settings: settings.filter(s => s.category === 'email'),
        isCollapsed: false
      },
      {
        id: 'payment',
        name: 'پرداخت',
        description: 'تنظیمات درگاه پرداخت',
        icon: '💳',
        settings: settings.filter(s => s.category === 'payment'),
        isCollapsed: false
      },
      {
        id: 'storage',
        name: 'ذخیره‌سازی',
        description: 'تنظیمات فایل و ذخیره‌سازی',
        icon: '💾',
        settings: settings.filter(s => s.category === 'storage'),
        isCollapsed: false
      },
      {
        id: 'api',
        name: 'API',
        description: 'تنظیمات API و وب‌سرویس',
        icon: '🔌',
        settings: settings.filter(s => s.category === 'api'),
        isCollapsed: false
      },
      {
        id: 'notifications',
        name: 'اعلان‌ها',
        description: 'تنظیمات اعلان‌رسانی',
        icon: '🔔',
        settings: settings.filter(s => s.category === 'notifications'),
        isCollapsed: false
      },
      {
        id: 'maintenance',
        name: 'نگهداری',
        description: 'تنظیمات نگهداری سیستم',
        icon: '🔧',
        settings: settings.filter(s => s.category === 'maintenance'),
        isCollapsed: false
      }
    ];

    return groups;
  }

  static async updateSetting(
    settingId: string, 
    value: any, 
    updatedBy: string
  ): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, update in database
      console.log(`Updating setting ${settingId} to ${value}`);
      
      return {
        success: true,
        message: 'تنظیمات با موفقیت بروزرسانی شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی تنظیمات'
      };
    }
  }

  static async updateSettings(
    settings: Array<{ id: string; value: any }>, 
    updatedBy: string
  ): Promise<{
    success: boolean;
    message: string;
    updatedCount: number;
  }> {
    try {
      // In real app, update multiple settings in database
      console.log(`Updating ${settings.length} settings`);
      
      return {
        success: true,
        message: `${settings.length} تنظیمات با موفقیت بروزرسانی شد`,
        updatedCount: settings.length
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی تنظیمات',
        updatedCount: 0
      };
    }
  }

  static async resetSettings(category: string, resetBy: string): Promise<{
    success: boolean;
    message: string;
    resetCount: number;
  }> {
    try {
      // In real app, reset settings to default values
      console.log(`Resetting settings for category ${category}`);
      
      return {
        success: true,
        message: `تنظیمات دسته ${category} به حالت پیش‌فرض بازگردانده شد`,
        resetCount: 5
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بازگردانی تنظیمات',
        resetCount: 0
      };
    }
  }

  static async exportSettings(format: 'json' | 'yaml' | 'env' = 'json'): Promise<{
    success: boolean;
    message: string;
    data?: string;
  }> {
    try {
      const settings = await this.getSettings();
      
      let data: string;
      switch (format) {
        case 'json':
          data = JSON.stringify(settings, null, 2);
          break;
        case 'yaml':
          // In real app, convert to YAML
          data = settings.map(s => `${s.key}: ${s.value}`).join('\n');
          break;
        case 'env':
          data = settings.map(s => `${s.key.toUpperCase()}=${s.value}`).join('\n');
          break;
        default:
          throw new Error('فرمت نامعتبر');
      }
      
      return {
        success: true,
        message: 'تنظیمات با موفقیت صادر شد',
        data
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در صادر کردن تنظیمات'
      };
    }
  }

  static async importSettings(
    data: string, 
    format: 'json' | 'yaml' | 'env',
    importedBy: string
  ): Promise<{
    success: boolean;
    message: string;
    importedCount: number;
  }> {
    try {
      // In real app, parse and import settings
      console.log(`Importing settings in ${format} format`);
      
      return {
        success: true,
        message: 'تنظیمات با موفقیت وارد شد',
        importedCount: 10
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در وارد کردن تنظیمات',
        importedCount: 0
      };
    }
  }

  static async validateSetting(
    settingId: string, 
    value: any
  ): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    try {
      const settings = await this.getSettings();
      const setting = settings.find(s => s.id === settingId);
      
      if (!setting) {
        return {
          isValid: false,
          errors: ['تنظیمات یافت نشد']
        };
      }

      const errors: string[] = [];

      // Type validation
      if (setting.type === 'number' && typeof value !== 'number') {
        errors.push('مقدار باید عدد باشد');
      } else if (setting.type === 'boolean' && typeof value !== 'boolean') {
        errors.push('مقدار باید true یا false باشد');
      } else if (setting.type === 'string' && typeof value !== 'string') {
        errors.push('مقدار باید متن باشد');
      }

      // Validation rules
      if (setting.validation) {
        if (setting.validation.min !== undefined && value < setting.validation.min) {
          errors.push(`مقدار باید حداقل ${setting.validation.min} باشد`);
        }
        if (setting.validation.max !== undefined && value > setting.validation.max) {
          errors.push(`مقدار باید حداکثر ${setting.validation.max} باشد`);
        }
        if (setting.validation.pattern && !new RegExp(setting.validation.pattern).test(value)) {
          errors.push('فرمت مقدار نامعتبر است');
        }
        if (setting.validation.enum && !setting.validation.enum.includes(value)) {
          errors.push(`مقدار باید یکی از این موارد باشد: ${setting.validation.enum.join(', ')}`);
        }
      }

      return {
        isValid: errors.length === 0,
        errors
      };
    } catch (error) {
      return {
        isValid: false,
        errors: ['خطا در اعتبارسنجی']
      };
    }
  }

  static async getSettingHistory(settingId: string): Promise<Array<{
    id: string;
    value: any;
    previousValue: any;
    changedAt: Date;
    changedBy: string;
    reason?: string;
  }>> {
    // Mock data - in real app, fetch from audit log
    return [
      {
        id: 'history-001',
        value: 'نیاز فایندر',
        previousValue: 'Niaz Finder',
        changedAt: new Date('2024-01-15T10:30:00Z'),
        changedBy: 'admin-001',
        reason: 'تغییر نام سایت به فارسی'
      },
      {
        id: 'history-002',
        value: 'Niaz Finder',
        previousValue: 'My App',
        changedAt: new Date('2024-01-10T14:20:00Z'),
        changedBy: 'admin-001',
        reason: 'تغییر نام سایت'
      }
    ];
  }
}
