export interface ReportConfig {
  id: string;
  name: string;
  description: string;
  type: 'analytics' | 'financial' | 'user_activity' | 'content' | 'security' | 'system';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    time: string; // HH:MM format
    timezone: string;
    enabled: boolean;
  };
  filters: any;
  recipients: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface ReportData {
  id: string;
  reportConfigId: string;
  generatedAt: Date;
  generatedBy: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  filePath?: string;
  fileSize?: number;
  downloadCount: number;
  expiresAt: Date;
  metadata: any;
}

export interface AnalyticsReport {
  period: {
    start: Date;
    end: Date;
  };
  summary: {
    totalUsers: number;
    newUsers: number;
    activeUsers: number;
    totalAds: number;
    newAds: number;
    totalViews: number;
    totalClicks: number;
    totalRevenue: number;
    conversionRate: number;
  };
  userMetrics: {
    byRole: Record<string, number>;
    byLocation: Record<string, number>;
    bySubscription: Record<string, number>;
    growthRate: number;
    retentionRate: number;
  };
  contentMetrics: {
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
    topPerforming: Array<{
      id: string;
      title: string;
      views: number;
      clicks: number;
      revenue: number;
    }>;
  };
  engagementMetrics: {
    averageSessionDuration: number;
    bounceRate: number;
    pagesPerSession: number;
    returnVisitorRate: number;
  };
  revenueMetrics: {
    totalRevenue: number;
    revenueBySource: Record<string, number>;
    averageOrderValue: number;
    revenueGrowth: number;
  };
}

export interface FinancialReport {
  period: {
    start: Date;
    end: Date;
  };
  revenue: {
    total: number;
    bySource: Record<string, number>;
    byCategory: Record<string, number>;
    byLocation: Record<string, number>;
    growth: number;
  };
  costs: {
    total: number;
    byType: Record<string, number>;
    infrastructure: number;
    marketing: number;
    operations: number;
  };
  profit: {
    gross: number;
    net: number;
    margin: number;
  };
  transactions: {
    total: number;
    successful: number;
    failed: number;
    refunded: number;
    averageValue: number;
  };
}

export interface UserActivityReport {
  period: {
    start: Date;
    end: Date;
  };
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  userEngagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    averageSessionDuration: number;
    sessionsPerUser: number;
  };
  userBehavior: {
    mostActiveHours: Array<{ hour: number; count: number }>;
    mostActiveDays: Array<{ day: string; count: number }>;
    deviceTypes: Record<string, number>;
    browsers: Record<string, number>;
    locations: Record<string, number>;
  };
  userJourney: {
    registrationToFirstAd: number; // in days
    averageAdsPerUser: number;
    userRetention: {
      day1: number;
      day7: number;
      day30: number;
    };
  };
}

export interface ContentReport {
  period: {
    start: Date;
    end: Date;
  };
  totalContent: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
  byLocation: Record<string, number>;
  performance: {
    averageViews: number;
    averageClicks: number;
    averageRevenue: number;
    topPerformers: Array<{
      id: string;
      title: string;
      category: string;
      views: number;
      clicks: number;
      revenue: number;
      ctr: number;
    }>;
  };
  moderation: {
    totalModerated: number;
    approved: number;
    rejected: number;
    averageModerationTime: number; // in hours
    topRejectionReasons: Array<{ reason: string; count: number }>;
  };
  quality: {
    averageRating: number;
    totalReviews: number;
    reportedContent: number;
    resolvedReports: number;
  };
}

export interface SecurityReport {
  period: {
    start: Date;
    end: Date;
  };
  totalEvents: number;
  byType: Record<string, number>;
  bySeverity: Record<string, number>;
  threats: {
    blocked: number;
    prevented: number;
    detected: number;
    resolved: number;
  };
  incidents: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    averageResolutionTime: number; // in hours
  };
  access: {
    totalLogins: number;
    failedLogins: number;
    suspiciousLogins: number;
    blockedIPs: number;
    whitelistedIPs: number;
  };
  compliance: {
    passwordPolicyViolations: number;
    twoFactorAdoption: number;
    dataAccessAudits: number;
    policyViolations: number;
  };
}

export interface SystemReport {
  period: {
    start: Date;
    end: Date;
  };
  performance: {
    averageResponseTime: number;
    uptime: number;
    errorRate: number;
    throughput: number;
  };
  infrastructure: {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkUsage: number;
  };
  database: {
    totalQueries: number;
    averageQueryTime: number;
    slowQueries: number;
    connectionPool: {
      active: number;
      idle: number;
      max: number;
    };
  };
  storage: {
    totalSize: number;
    usedSize: number;
    availableSize: number;
    growthRate: number;
  };
  logs: {
    totalLogs: number;
    errorLogs: number;
    warningLogs: number;
    infoLogs: number;
    debugLogs: number;
  };
}

export class ReportingService {
  static async generateAnalyticsReport(
    startDate: Date, 
    endDate: Date,
    filters?: any
  ): Promise<AnalyticsReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      summary: {
        totalUsers: 15420,
        newUsers: 1247,
        activeUsers: 12890,
        totalAds: 2847,
        newAds: 456,
        totalViews: 125678,
        totalClicks: 15678,
        totalRevenue: 12500000,
        conversionRate: 12.5
      },
      userMetrics: {
        byRole: {
          'user': 12290,
          'premium_user': 2340,
          'business_user': 890
        },
        byLocation: {
          'تهران': 5670,
          'اصفهان': 2340,
          'مشهد': 1890,
          'شیراز': 1230,
          'سایر': 4290
        },
        bySubscription: {
          'free': 12290,
          'premium': 2340,
          'business': 890
        },
        growthRate: 12.5,
        retentionRate: 78.3
      },
      contentMetrics: {
        byCategory: {
          'املاک و مستغلات': 856,
          'موبایل و تکنولوژی': 434,
          'خودرو': 389,
          'خدمات': 256,
          'آموزش': 198
        },
        byStatus: {
          'approved': 2656,
          'pending': 23,
          'rejected': 168
        },
        topPerforming: [
          {
            id: 'ad-001',
            title: 'فروش آپارتمان 120 متری در نیاوران',
            views: 1234,
            clicks: 156,
            revenue: 8500000
          }
        ]
      },
      engagementMetrics: {
        averageSessionDuration: 4.5,
        bounceRate: 35.2,
        pagesPerSession: 3.2,
        returnVisitorRate: 45.8
      },
      revenueMetrics: {
        totalRevenue: 12500000,
        revenueBySource: {
          'premium_ads': 8000000,
          'featured_ads': 3000000,
          'business_subscriptions': 1500000
        },
        averageOrderValue: 125000,
        revenueGrowth: 18.7
      }
    };
  }

  static async generateFinancialReport(
    startDate: Date, 
    endDate: Date
  ): Promise<FinancialReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      revenue: {
        total: 12500000,
        bySource: {
          'premium_ads': 8000000,
          'featured_ads': 3000000,
          'business_subscriptions': 1500000
        },
        byCategory: {
          'املاک و مستغلات': 4500000,
          'موبایل و تکنولوژی': 2100000,
          'خودرو': 3200000,
          'خدمات': 1800000,
          'آموزش': 900000
        },
        byLocation: {
          'تهران': 5200000,
          'اصفهان': 2100000,
          'مشهد': 1900000,
          'شیراز': 1200000,
          'سایر': 800000
        },
        growth: 18.7
      },
      costs: {
        total: 3500000,
        byType: {
          'infrastructure': 1500000,
          'marketing': 800000,
          'operations': 700000,
          'development': 500000
        },
        infrastructure: 1500000,
        marketing: 800000,
        operations: 700000
      },
      profit: {
        gross: 9000000,
        net: 5500000,
        margin: 44.0
      },
      transactions: {
        total: 2847,
        successful: 2656,
        failed: 168,
        refunded: 23,
        averageValue: 125000
      }
    };
  }

  static async generateUserActivityReport(
    startDate: Date, 
    endDate: Date
  ): Promise<UserActivityReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      totalUsers: 15420,
      activeUsers: 12890,
      newRegistrations: 1247,
      userEngagement: {
        dailyActiveUsers: 3456,
        weeklyActiveUsers: 8765,
        monthlyActiveUsers: 12890,
        averageSessionDuration: 4.5,
        sessionsPerUser: 12.3
      },
      userBehavior: {
        mostActiveHours: [
          { hour: 9, count: 234 },
          { hour: 10, count: 456 },
          { hour: 11, count: 345 },
          { hour: 14, count: 567 },
          { hour: 15, count: 678 }
        ],
        mostActiveDays: [
          { day: 'شنبه', count: 1234 },
          { day: 'یکشنبه', count: 1456 },
          { day: 'دوشنبه', count: 1345 },
          { day: 'سه‌شنبه', count: 1567 },
          { day: 'چهارشنبه', count: 1789 }
        ],
        deviceTypes: {
          'mobile': 65.2,
          'desktop': 28.7,
          'tablet': 6.1
        },
        browsers: {
          'Chrome': 45.6,
          'Safari': 23.4,
          'Firefox': 18.9,
          'Edge': 8.7,
          'سایر': 3.4
        },
        locations: {
          'تهران': 36.8,
          'اصفهان': 15.2,
          'مشهد': 12.3,
          'شیراز': 8.0,
          'سایر': 27.7
        }
      },
      userJourney: {
        registrationToFirstAd: 2.5,
        averageAdsPerUser: 1.8,
        userRetention: {
          day1: 85.6,
          day7: 67.3,
          day30: 45.2
        }
      }
    };
  }

  static async generateContentReport(
    startDate: Date, 
    endDate: Date
  ): Promise<ContentReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      totalContent: 2847,
      byStatus: {
        'approved': 2656,
        'pending': 23,
        'rejected': 168
      },
      byCategory: {
        'املاک و مستغلات': 856,
        'موبایل و تکنولوژی': 434,
        'خودرو': 389,
        'خدمات': 256,
        'آموزش': 198
      },
      byLocation: {
        'تهران': 967,
        'اصفهان': 434,
        'مشهد': 389,
        'شیراز': 256,
        'سایر': 201
      },
      performance: {
        averageViews: 44.2,
        averageClicks: 5.5,
        averageRevenue: 4392,
        topPerformers: [
          {
            id: 'ad-001',
            title: 'فروش آپارتمان 120 متری در نیاوران',
            category: 'املاک و مستغلات',
            views: 1234,
            clicks: 156,
            revenue: 8500000,
            ctr: 12.6
          }
        ]
      },
      moderation: {
        totalModerated: 2847,
        approved: 2656,
        rejected: 168,
        averageModerationTime: 2.5,
        topRejectionReasons: [
          { reason: 'محتوای نامناسب', count: 45 },
          { reason: 'اطلاعات ناقص', count: 32 },
          { reason: 'قیمت غیرواقعی', count: 28 },
          { reason: 'تکرار آگهی', count: 23 }
        ]
      },
      quality: {
        averageRating: 4.2,
        totalReviews: 1234,
        reportedContent: 45,
        resolvedReports: 38
      }
    };
  }

  static async generateSecurityReport(
    startDate: Date, 
    endDate: Date
  ): Promise<SecurityReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      totalEvents: 1247,
      byType: {
        'login': 456,
        'logout': 423,
        'failed_login': 234,
        'password_change': 89,
        'suspicious_activity': 23,
        'unauthorized_access': 12
      },
      bySeverity: {
        'low': 789,
        'medium': 345,
        'high': 89,
        'critical': 24
      },
      threats: {
        blocked: 156,
        prevented: 89,
        detected: 234,
        resolved: 198
      },
      incidents: {
        total: 24,
        critical: 2,
        high: 8,
        medium: 10,
        low: 4,
        averageResolutionTime: 2.5
      },
      access: {
        totalLogins: 456,
        failedLogins: 234,
        suspiciousLogins: 23,
        blockedIPs: 12,
        whitelistedIPs: 5
      },
      compliance: {
        passwordPolicyViolations: 45,
        twoFactorAdoption: 78.5,
        dataAccessAudits: 123,
        policyViolations: 8
      }
    };
  }

  static async generateSystemReport(
    startDate: Date, 
    endDate: Date
  ): Promise<SystemReport> {
    // Mock data - in real app, generate from database
    return {
      period: { start: startDate, end: endDate },
      performance: {
        averageResponseTime: 250,
        uptime: 99.9,
        errorRate: 0.1,
        throughput: 1250
      },
      infrastructure: {
        cpuUsage: 45.6,
        memoryUsage: 67.8,
        diskUsage: 34.2,
        networkUsage: 23.4
      },
      database: {
        totalQueries: 125000,
        averageQueryTime: 45,
        slowQueries: 234,
        connectionPool: {
          active: 45,
          idle: 12,
          max: 100
        }
      },
      storage: {
        totalSize: 500, // GB
        usedSize: 170, // GB
        availableSize: 330, // GB
        growthRate: 12.5
      },
      logs: {
        totalLogs: 1250000,
        errorLogs: 1250,
        warningLogs: 5670,
        infoLogs: 1230000,
        debugLogs: 80
      }
    };
  }

  static async createReportConfig(config: Omit<ReportConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<{
    success: boolean;
    message: string;
    configId?: string;
  }> {
    try {
      // In real app, save to database
      console.log('Creating report config:', config);
      
      return {
        success: true,
        message: 'پیکربندی گزارش با موفقیت ایجاد شد',
        configId: 'config-' + Date.now()
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ایجاد پیکربندی گزارش'
      };
    }
  }

  static async generateReport(
    configId: string, 
    generatedBy: string
  ): Promise<{
    success: boolean;
    message: string;
    reportId?: string;
  }> {
    try {
      // In real app, generate report based on config
      console.log('Generating report for config:', configId);
      
      return {
        success: true,
        message: 'گزارش با موفقیت تولید شد',
        reportId: 'report-' + Date.now()
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در تولید گزارش'
      };
    }
  }

  static async getReportData(reportId: string): Promise<ReportData | null> {
    // Mock data - in real app, fetch from database
    return {
      id: reportId,
      reportConfigId: 'config-001',
      generatedAt: new Date(),
      generatedBy: 'admin-001',
      status: 'completed',
      filePath: '/reports/analytics-report-2024-01-15.pdf',
      fileSize: 2048576, // 2MB
      downloadCount: 5,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      metadata: {
        type: 'analytics',
        period: { start: '2024-01-01', end: '2024-01-31' },
        format: 'pdf'
      }
    };
  }

  static async exportReport(
    reportId: string, 
    format: 'pdf' | 'excel' | 'csv' | 'json'
  ): Promise<{
    success: boolean;
    message: string;
    downloadUrl?: string;
  }> {
    try {
      // In real app, generate export file
      console.log(`Exporting report ${reportId} as ${format}`);
      
      return {
        success: true,
        message: 'گزارش با موفقیت صادر شد',
        downloadUrl: `/api/admin/reports/${reportId}/download?format=${format}`
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در صادر کردن گزارش'
      };
    }
  }
}
