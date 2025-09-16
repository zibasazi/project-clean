export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  SYSTEM = 'system',
  SECURITY = 'security',
  MAINTENANCE = 'maintenance'
}

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WEBHOOK = 'webhook'
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface NotificationTemplate {
  id: string;
  name: string;
  description: string;
  type: NotificationType;
  channels: NotificationChannel[];
  subject: string;
  content: string;
  variables: string[]; // e.g., ['userName', 'adTitle', 'amount']
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface Notification {
  id: string;
  templateId?: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  channels: NotificationChannel[];
  recipients: {
    userIds?: string[];
    emails?: string[];
    phones?: string[];
    roles?: string[];
    allUsers?: boolean;
  };
  data?: any;
  scheduledAt?: Date;
  sentAt?: Date;
  status: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled';
  retryCount: number;
  maxRetries: number;
  error?: string;
  metadata: {
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
    tags: string[];
    category: string;
  };
}

export interface NotificationStats {
  total: number;
  sent: number;
  pending: number;
  failed: number;
  byType: Record<NotificationType, number>;
  byChannel: Record<NotificationChannel, number>;
  byPriority: Record<NotificationPriority, number>;
  deliveryRate: number;
  averageDeliveryTime: number; // in seconds
  recentActivity: Array<{
    date: string;
    sent: number;
    failed: number;
  }>;
}

export interface NotificationPreferences {
  userId: string;
  channels: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  types: {
    [key in NotificationType]: boolean;
  };
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string; // HH:MM format
    timezone: string;
  };
  language: string;
  updatedAt: Date;
}

export interface NotificationCampaign {
  id: string;
  name: string;
  description: string;
  templateId: string;
  recipients: {
    userIds?: string[];
    emails?: string[];
    roles?: string[];
    allUsers?: boolean;
    filters?: any;
  };
  schedule: {
    type: 'immediate' | 'scheduled' | 'recurring';
    scheduledAt?: Date;
    frequency?: 'daily' | 'weekly' | 'monthly';
    time?: string; // HH:MM format
    timezone: string;
  };
  status: 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'cancelled';
  progress: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
  };
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export class NotificationService {
  static async createTemplate(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<{
    success: boolean;
    message: string;
    templateId?: string;
  }> {
    try {
      // In real app, save to database
      console.log('Creating notification template:', template);
      
      return {
        success: true,
        message: 'قالب اعلان با موفقیت ایجاد شد',
        templateId: 'template-' + Date.now()
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ایجاد قالب اعلان'
      };
    }
  }

  static async getTemplates(): Promise<NotificationTemplate[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'template-001',
        name: 'تایید آگهی',
        description: 'اعلان تایید آگهی برای کاربر',
        type: NotificationType.SUCCESS,
        channels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL],
        subject: 'آگهی شما تایید شد',
        content: 'آگهی "{{adTitle}}" با موفقیت تایید شد و در سایت منتشر گردید.',
        variables: ['adTitle', 'userName'],
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        createdBy: 'admin-001'
      },
      {
        id: 'template-002',
        name: 'رد آگهی',
        description: 'اعلان رد آگهی برای کاربر',
        type: NotificationType.WARNING,
        channels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL],
        subject: 'آگهی شما رد شد',
        content: 'آگهی "{{adTitle}}" رد شد. دلیل: {{reason}}',
        variables: ['adTitle', 'userName', 'reason'],
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        createdBy: 'admin-001'
      },
      {
        id: 'template-003',
        name: 'هشدار امنیتی',
        description: 'هشدار امنیتی برای ادمین',
        type: NotificationType.SECURITY,
        channels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL, NotificationChannel.SMS],
        subject: 'هشدار امنیتی',
        content: 'فعالیت مشکوک شناسایی شد: {{description}}',
        variables: ['description', 'ipAddress', 'timestamp'],
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        createdBy: 'admin-001'
      }
    ];
  }

  static async sendNotification(notification: Omit<Notification, 'id' | 'metadata' | 'status' | 'retryCount'>): Promise<{
    success: boolean;
    message: string;
    notificationId?: string;
  }> {
    try {
      // In real app, queue notification for sending
      console.log('Sending notification:', notification);
      
      const notificationId = 'notification-' + Date.now();
      
      return {
        success: true,
        message: 'اعلان با موفقیت ارسال شد',
        notificationId
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ارسال اعلان'
      };
    }
  }

  static async sendBulkNotification(
    templateId: string,
    recipients: Notification['recipients'],
    variables?: Record<string, any>
  ): Promise<{
    success: boolean;
    message: string;
    campaignId?: string;
  }> {
    try {
      // In real app, create campaign and queue notifications
      console.log('Sending bulk notification:', { templateId, recipients, variables });
      
      const campaignId = 'campaign-' + Date.now();
      
      return {
        success: true,
        message: 'اعلان گروهی با موفقیت ارسال شد',
        campaignId
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ارسال اعلان گروهی'
      };
    }
  }

  static async getNotifications(filter: {
    type?: NotificationType[];
    status?: string[];
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    notifications: Notification[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Mock data - in real app, fetch from database
    const mockNotifications: Notification[] = [
      {
        id: 'notification-001',
        templateId: 'template-001',
        type: NotificationType.SUCCESS,
        priority: NotificationPriority.MEDIUM,
        title: 'آگهی تایید شد',
        message: 'آگهی "فروش آپارتمان در نیاوران" با موفقیت تایید شد',
        channels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL],
        recipients: {
          userIds: ['user-001']
        },
        data: {
          adId: 'ad-001',
          adTitle: 'فروش آپارتمان در نیاوران'
        },
        sentAt: new Date('2024-01-15T10:30:00Z'),
        status: 'sent',
        retryCount: 0,
        maxRetries: 3,
        metadata: {
          createdBy: 'admin-001',
          createdAt: new Date('2024-01-15T10:30:00Z'),
          updatedAt: new Date('2024-01-15T10:30:00Z'),
          tags: ['ad', 'approval'],
          category: 'content'
        }
      },
      {
        id: 'notification-002',
        templateId: 'template-003',
        type: NotificationType.SECURITY,
        priority: NotificationPriority.HIGH,
        title: 'هشدار امنیتی',
        message: 'فعالیت مشکوک شناسایی شد: تلاش مکرر برای ورود',
        channels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL, NotificationChannel.SMS],
        recipients: {
          roles: ['admin', 'super_admin']
        },
        data: {
          ipAddress: '192.168.1.100',
          description: 'تلاش مکرر برای ورود',
          timestamp: '2024-01-15T10:30:00Z'
        },
        sentAt: new Date('2024-01-15T10:30:00Z'),
        status: 'sent',
        retryCount: 0,
        maxRetries: 3,
        metadata: {
          createdBy: 'system',
          createdAt: new Date('2024-01-15T10:30:00Z'),
          updatedAt: new Date('2024-01-15T10:30:00Z'),
          tags: ['security', 'login'],
          category: 'security'
        }
      },
      {
        id: 'notification-003',
        type: NotificationType.SYSTEM,
        priority: NotificationPriority.LOW,
        title: 'بروزرسانی سیستم',
        message: 'بروزرسانی جدید سیستم در دسترس است',
        channels: [NotificationChannel.IN_APP],
        recipients: {
          allUsers: true
        },
        status: 'pending',
        retryCount: 0,
        maxRetries: 3,
        metadata: {
          createdBy: 'admin-001',
          createdAt: new Date('2024-01-15T11:00:00Z'),
          updatedAt: new Date('2024-01-15T11:00:00Z'),
          tags: ['system', 'update'],
          category: 'system'
        }
      }
    ];

    // Apply filters
    let filteredNotifications = mockNotifications;

    if (filter.type && filter.type.length > 0) {
      filteredNotifications = filteredNotifications.filter(n => filter.type!.includes(n.type));
    }

    if (filter.status && filter.status.length > 0) {
      filteredNotifications = filteredNotifications.filter(n => filter.status!.includes(n.status));
    }

    if (filter.userId) {
      filteredNotifications = filteredNotifications.filter(n => 
        n.recipients.userIds?.includes(filter.userId!) ||
        n.recipients.allUsers
      );
    }

    if (filter.startDate) {
      filteredNotifications = filteredNotifications.filter(n => n.metadata.createdAt >= filter.startDate!);
    }

    if (filter.endDate) {
      filteredNotifications = filteredNotifications.filter(n => n.metadata.createdAt <= filter.endDate!);
    }

    // Sort by creation date (newest first)
    filteredNotifications.sort((a, b) => b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime());

    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

    return {
      notifications: paginatedNotifications,
      total: filteredNotifications.length,
      page,
      limit,
      totalPages: Math.ceil(filteredNotifications.length / limit)
    };
  }

  static async getNotificationStats(): Promise<NotificationStats> {
    // Mock data - in real app, calculate from database
    return {
      total: 1250,
      sent: 1180,
      pending: 45,
      failed: 25,
      byType: {
        [NotificationType.INFO]: 400,
        [NotificationType.SUCCESS]: 350,
        [NotificationType.WARNING]: 200,
        [NotificationType.ERROR]: 150,
        [NotificationType.SYSTEM]: 100,
        [NotificationType.SECURITY]: 30,
        [NotificationType.MAINTENANCE]: 20
      },
      byChannel: {
        [NotificationChannel.IN_APP]: 800,
        [NotificationChannel.EMAIL]: 300,
        [NotificationChannel.SMS]: 100,
        [NotificationChannel.PUSH]: 50,
        [NotificationChannel.WEBHOOK]: 0
      },
      byPriority: {
        [NotificationPriority.LOW]: 600,
        [NotificationPriority.MEDIUM]: 400,
        [NotificationPriority.HIGH]: 200,
        [NotificationPriority.URGENT]: 50
      },
      deliveryRate: 94.4,
      averageDeliveryTime: 2.5,
      recentActivity: []
    };
  }

  static async getUserPreferences(userId: string): Promise<NotificationPreferences | null> {
    // Mock data - in real app, fetch from database
    return {
      userId,
      channels: {
        inApp: true,
        email: true,
        sms: false,
        push: true
      },
      types: {
        [NotificationType.INFO]: true,
        [NotificationType.SUCCESS]: true,
        [NotificationType.WARNING]: true,
        [NotificationType.ERROR]: true,
        [NotificationType.SYSTEM]: false,
        [NotificationType.SECURITY]: true,
        [NotificationType.MAINTENANCE]: false
      },
      frequency: 'immediate',
      quietHours: {
        enabled: true,
        start: '22:00',
        end: '08:00',
        timezone: 'Asia/Tehran'
      },
      language: 'fa',
      updatedAt: new Date()
    };
  }

  static async updateUserPreferences(
    userId: string, 
    preferences: Partial<NotificationPreferences>
  ): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, update in database
      console.log(`Updating notification preferences for user ${userId}:`, preferences);
      
      return {
        success: true,
        message: 'تنظیمات اعلان‌ها با موفقیت بروزرسانی شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی تنظیمات اعلان‌ها'
      };
    }
  }

  static async createCampaign(campaign: Omit<NotificationCampaign, 'id' | 'createdAt' | 'updatedAt' | 'progress'>): Promise<{
    success: boolean;
    message: string;
    campaignId?: string;
  }> {
    try {
      // In real app, create campaign in database
      console.log('Creating notification campaign:', campaign);
      
      return {
        success: true,
        message: 'کمپین اعلان با موفقیت ایجاد شد',
        campaignId: 'campaign-' + Date.now()
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ایجاد کمپین اعلان'
      };
    }
  }

  static async getCampaigns(): Promise<NotificationCampaign[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'campaign-001',
        name: 'اعلان بروزرسانی سیستم',
        description: 'اعلان بروزرسانی سیستم به تمام کاربران',
        templateId: 'template-003',
        recipients: {
          allUsers: true
        },
        schedule: {
          type: 'immediate',
          timezone: 'Asia/Tehran'
        },
        status: 'completed',
        progress: {
          total: 1000,
          sent: 950,
          failed: 50,
          pending: 0
        },
        createdAt: new Date('2024-01-15T10:00:00Z'),
        updatedAt: new Date('2024-01-15T10:30:00Z'),
        createdBy: 'admin-001'
      }
    ];
  }

  static async cancelNotification(notificationId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, cancel notification
      console.log(`Cancelling notification ${notificationId}`);
      
      return {
        success: true,
        message: 'اعلان با موفقیت لغو شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در لغو اعلان'
      };
    }
  }

  static async retryNotification(notificationId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, retry notification
      console.log(`Retrying notification ${notificationId}`);
      
      return {
        success: true,
        message: 'اعلان برای ارسال مجدد در صف قرار گرفت'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ارسال مجدد اعلان'
      };
    }
  }
}

// Re-export NotificationCampaignService
export { NotificationCampaignService } from './notification-campaigns';
