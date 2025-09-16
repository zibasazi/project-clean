export interface SecurityEvent {
  id: string;
  type: 'login' | 'logout' | 'failed_login' | 'password_change' | 'permission_change' | 'suspicious_activity' | 'data_access' | 'system_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  username?: string;
  ipAddress: string;
  userAgent: string;
  description: string;
  metadata?: any;
  timestamp: Date;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
  resolution?: string;
}

export interface SecurityAlert {
  id: string;
  type: 'brute_force' | 'suspicious_login' | 'data_breach' | 'unauthorized_access' | 'system_anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  affectedUsers?: string[];
  affectedSystems?: string[];
  detectedAt: Date;
  status: 'open' | 'investigating' | 'resolved' | 'false_positive';
  assignedTo?: string;
  priority: number;
  tags: string[];
  metadata: any;
}

export interface SecurityStats {
  totalEvents: number;
  eventsByType: Record<string, number>;
  eventsBySeverity: Record<string, number>;
  eventsLast24h: number;
  eventsLast7d: number;
  eventsLast30d: number;
  openAlerts: number;
  criticalAlerts: number;
  resolvedAlerts: number;
  averageResolutionTime: number; // in hours
  topThreats: Array<{
    type: string;
    count: number;
    trend: 'up' | 'down' | 'stable';
  }>;
  securityScore: number; // 0-100
}

export interface IPWhitelist {
  id: string;
  ipAddress: string;
  description: string;
  addedBy: string;
  addedAt: Date;
  isActive: boolean;
}

export interface IPBlacklist {
  id: string;
  ipAddress: string;
  reason: string;
  addedBy: string;
  addedAt: Date;
  isActive: boolean;
  expiresAt?: Date;
}

export interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  type: 'password' | 'login' | 'session' | 'data_access' | 'api';
  rules: any;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class SecurityService {
  static async getSecurityEvents(filter: {
    type?: string[];
    severity?: string[];
    userId?: string;
    dateRange?: { start: Date; end: Date };
    resolved?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    events: SecurityEvent[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Mock data - in real app, fetch from database
    const mockEvents: SecurityEvent[] = [
      {
        id: 'event-001',
        type: 'failed_login',
        severity: 'medium',
        userId: 'user-001',
        username: 'ahmad_mohammadi',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        description: '5 تلاش ناموفق برای ورود',
        metadata: { attempts: 5, lastAttempt: '2024-01-15T10:30:00Z' },
        timestamp: new Date('2024-01-15T10:30:00Z'),
        resolved: false
      },
      {
        id: 'event-002',
        type: 'suspicious_activity',
        severity: 'high',
        userId: 'user-002',
        username: 'fateme_ahmadi',
        ipAddress: '203.0.113.1',
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
        description: 'دسترسی غیرعادی به داده‌های حساس',
        metadata: { dataType: 'user_profiles', accessCount: 150 },
        timestamp: new Date('2024-01-15T09:15:00Z'),
        resolved: false
      },
      {
        id: 'event-003',
        type: 'login',
        severity: 'low',
        userId: 'admin-001',
        username: 'superadmin',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        description: 'ورود موفق به سیستم مدیریت',
        metadata: { loginMethod: 'password', twoFactor: true },
        timestamp: new Date('2024-01-15T08:00:00Z'),
        resolved: true,
        resolvedBy: 'admin-001',
        resolvedAt: new Date('2024-01-15T08:05:00Z'),
        resolution: 'ورود عادی تایید شد'
      },
      {
        id: 'event-004',
        type: 'password_change',
        severity: 'medium',
        userId: 'user-003',
        username: 'ali_karimi',
        ipAddress: '192.168.1.50',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
        description: 'تغییر رمز عبور',
        metadata: { changeMethod: 'self_service' },
        timestamp: new Date('2024-01-14T16:30:00Z'),
        resolved: true,
        resolvedBy: 'system',
        resolvedAt: new Date('2024-01-14T16:30:00Z'),
        resolution: 'تغییر رمز توسط کاربر انجام شد'
      },
      {
        id: 'event-005',
        type: 'unauthorized_access',
        severity: 'critical',
        ipAddress: '198.51.100.1',
        userAgent: 'curl/7.68.0',
        description: 'تلاش برای دسترسی غیرمجاز به API',
        metadata: { endpoint: '/api/admin/users', method: 'GET', responseCode: 403 },
        timestamp: new Date('2024-01-14T14:20:00Z'),
        resolved: false
      }
    ];

    // Apply filters
    let filteredEvents = mockEvents;

    if (filter.type && filter.type.length > 0) {
      filteredEvents = filteredEvents.filter(event => filter.type!.includes(event.type));
    }

    if (filter.severity && filter.severity.length > 0) {
      filteredEvents = filteredEvents.filter(event => filter.severity!.includes(event.severity));
    }

    if (filter.userId) {
      filteredEvents = filteredEvents.filter(event => event.userId === filter.userId);
    }

    if (filter.resolved !== undefined) {
      filteredEvents = filteredEvents.filter(event => event.resolved === filter.resolved);
    }

    if (filter.dateRange) {
      filteredEvents = filteredEvents.filter(event => 
        event.timestamp >= filter.dateRange!.start && 
        event.timestamp <= filter.dateRange!.end
      );
    }

    // Sort by timestamp (newest first)
    filteredEvents.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

    return {
      events: paginatedEvents,
      total: filteredEvents.length,
      page,
      limit,
      totalPages: Math.ceil(filteredEvents.length / limit)
    };
  }

  static async getSecurityAlerts(): Promise<SecurityAlert[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'alert-001',
        type: 'brute_force',
        severity: 'high',
        title: 'حمله Brute Force شناسایی شد',
        description: 'تلاش مکرر برای ورود با رمزهای مختلف از IP 192.168.1.100',
        affectedUsers: ['user-001'],
        detectedAt: new Date('2024-01-15T10:30:00Z'),
        status: 'open',
        priority: 8,
        tags: ['brute_force', 'login_attack', 'high_priority'],
        metadata: { 
          ipAddress: '192.168.1.100', 
          attempts: 15, 
          timeWindow: '10 minutes',
          blocked: false
        }
      },
      {
        id: 'alert-002',
        type: 'suspicious_login',
        severity: 'medium',
        title: 'ورود مشکوک از مکان جدید',
        description: 'ورود کاربر از IP جدید و مکان جغرافیایی متفاوت',
        affectedUsers: ['user-002'],
        detectedAt: new Date('2024-01-15T09:15:00Z'),
        status: 'investigating',
        assignedTo: 'admin-001',
        priority: 6,
        tags: ['suspicious_login', 'geolocation', 'new_device'],
        metadata: { 
          ipAddress: '203.0.113.1', 
          location: 'تهران، ایران',
          previousLocation: 'اصفهان، ایران',
          deviceType: 'desktop'
        }
      },
      {
        id: 'alert-003',
        type: 'data_breach',
        severity: 'critical',
        title: 'دسترسی غیرمجاز به داده‌های حساس',
        description: 'دسترسی غیرعادی به اطلاعات کاربران',
        affectedUsers: ['user-001', 'user-002', 'user-003'],
        detectedAt: new Date('2024-01-14T14:20:00Z'),
        status: 'resolved',
        assignedTo: 'admin-001',
        priority: 10,
        tags: ['data_breach', 'unauthorized_access', 'critical'],
        metadata: { 
          dataType: 'user_profiles',
          recordsAccessed: 150,
          source: 'external_api'
        }
      }
    ];
  }

  static async getSecurityStats(): Promise<SecurityStats> {
    // Mock data - in real app, calculate from database
    return {
      totalEvents: 1247,
      eventsByType: {
        'login': 456,
        'logout': 423,
        'failed_login': 234,
        'password_change': 89,
        'suspicious_activity': 23,
        'unauthorized_access': 12,
        'data_access': 8,
        'system_change': 2
      },
      eventsBySeverity: {
        'low': 789,
        'medium': 345,
        'high': 89,
        'critical': 24
      },
      eventsLast24h: 45,
      eventsLast7d: 234,
      eventsLast30d: 1247,
      openAlerts: 2,
      criticalAlerts: 1,
      resolvedAlerts: 15,
      averageResolutionTime: 2.5,
      topThreats: [
        { type: 'Brute Force', count: 15, trend: 'up' },
        { type: 'Suspicious Login', count: 8, trend: 'down' },
        { type: 'Data Access', count: 5, trend: 'stable' },
        { type: 'API Abuse', count: 3, trend: 'up' }
      ],
      securityScore: 85
    };
  }

  static async getIPWhitelist(): Promise<IPWhitelist[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'whitelist-001',
        ipAddress: '192.168.1.0/24',
        description: 'شبکه داخلی شرکت',
        addedBy: 'admin-001',
        addedAt: new Date('2024-01-01'),
        isActive: true
      },
      {
        id: 'whitelist-002',
        ipAddress: '203.0.113.0/24',
        description: 'شبکه VPN',
        addedBy: 'admin-001',
        addedAt: new Date('2024-01-05'),
        isActive: true
      }
    ];
  }

  static async getIPBlacklist(): Promise<IPBlacklist[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'blacklist-001',
        ipAddress: '198.51.100.1',
        reason: 'حمله Brute Force',
        addedBy: 'admin-001',
        addedAt: new Date('2024-01-15'),
        isActive: true,
        expiresAt: new Date('2024-02-15')
      },
      {
        id: 'blacklist-002',
        ipAddress: '203.0.113.50',
        reason: 'دسترسی غیرمجاز مکرر',
        addedBy: 'admin-001',
        addedAt: new Date('2024-01-10'),
        isActive: true
      }
    ];
  }

  static async addToBlacklist(
    ipAddress: string, 
    reason: string, 
    addedBy: string,
    expiresAt?: Date
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, add to database
      console.log(`Adding ${ipAddress} to blacklist: ${reason}`);
      
      return {
        success: true,
        message: 'IP با موفقیت به لیست سیاه اضافه شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در اضافه کردن IP به لیست سیاه'
      };
    }
  }

  static async removeFromBlacklist(ipAddress: string): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, remove from database
      console.log(`Removing ${ipAddress} from blacklist`);
      
      return {
        success: true,
        message: 'IP با موفقیت از لیست سیاه حذف شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در حذف IP از لیست سیاه'
      };
    }
  }

  static async resolveSecurityEvent(
    eventId: string, 
    resolvedBy: string, 
    resolution: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, update database
      console.log(`Resolving security event ${eventId}: ${resolution}`);
      
      return {
        success: true,
        message: 'رویداد امنیتی با موفقیت حل شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در حل رویداد امنیتی'
      };
    }
  }

  static async updateSecurityPolicy(
    policyId: string, 
    updates: Partial<SecurityPolicy>
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, update database
      console.log(`Updating security policy ${policyId}`);
      
      return {
        success: true,
        message: 'سیاست امنیتی با موفقیت بروزرسانی شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی سیاست امنیتی'
      };
    }
  }

  static async generateSecurityReport(
    startDate: Date, 
    endDate: Date
  ): Promise<{ success: boolean; data?: any; message: string }> {
    try {
      // In real app, generate comprehensive security report
      console.log(`Generating security report from ${startDate} to ${endDate}`);
      
      return {
        success: true,
        message: 'گزارش امنیتی با موفقیت تولید شد',
        data: {
          period: { start: startDate, end: endDate },
          summary: 'گزارش امنیتی 30 روز گذشته',
          recommendations: [
            'فعال‌سازی 2FA برای تمام کاربران',
            'بروزرسانی سیاست‌های رمز عبور',
            'نظارت بیشتر بر دسترسی‌های API'
          ]
        }
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در تولید گزارش امنیتی'
      };
    }
  }
}
