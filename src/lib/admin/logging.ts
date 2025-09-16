export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal'
}

export enum LogCategory {
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  USER_ACTION = 'user_action',
  SYSTEM_EVENT = 'system_event',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  DATABASE = 'database',
  API = 'api',
  PAYMENT = 'payment',
  CONTENT = 'content'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  category: LogCategory;
  message: string;
  details?: any;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  duration?: number; // in milliseconds
  tags: string[];
  metadata: {
    source: string;
    version: string;
    environment: string;
    [key: string]: any;
  };
}

export interface LogFilter {
  level?: LogLevel[];
  category?: LogCategory[];
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
  tags?: string[];
  page?: number;
  limit?: number;
}

export interface LogStats {
  totalLogs: number;
  byLevel: Record<LogLevel, number>;
  byCategory: Record<LogCategory, number>;
  byHour: Array<{ hour: number; count: number }>;
  byDay: Array<{ date: string; count: number }>;
  errorRate: number;
  averageResponseTime: number;
  topErrors: Array<{
    message: string;
    count: number;
    lastOccurrence: Date;
  }>;
  topUsers: Array<{
    userId: string;
    count: number;
    lastActivity: Date;
  }>;
}

export interface LogExport {
  id: string;
  type: 'csv' | 'json' | 'txt';
  filters: LogFilter;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  fileSize?: number;
  createdAt: Date;
  expiresAt: Date;
  downloadCount: number;
}

export class LoggingService {
  private static logs: LogEntry[] = [];

  static async log(
    level: LogLevel,
    category: LogCategory,
    message: string,
    details?: any,
    userId?: string,
    sessionId?: string,
    ipAddress?: string,
    userAgent?: string,
    requestId?: string,
    duration?: number,
    tags: string[] = []
  ): Promise<void> {
    const logEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      level,
      category,
      message,
      details,
      userId,
      sessionId,
      ipAddress,
      userAgent,
      requestId,
      duration,
      tags,
      metadata: {
        source: 'admin-panel',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      }
    };

    // In real app, save to database
    this.logs.push(logEntry);

    // Also log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${level.toUpperCase()}] ${category}: ${message}`, details);
    }
  }

  static async getLogs(filter: LogFilter = {}): Promise<{
    logs: LogEntry[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Apply filters
    let filteredLogs = [...this.logs];

    if (filter.level && filter.level.length > 0) {
      filteredLogs = filteredLogs.filter(log => filter.level!.includes(log.level));
    }

    if (filter.category && filter.category.length > 0) {
      filteredLogs = filteredLogs.filter(log => filter.category!.includes(log.category));
    }

    if (filter.userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === filter.userId);
    }

    if (filter.startDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp >= filter.startDate!);
    }

    if (filter.endDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp <= filter.endDate!);
    }

    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filteredLogs = filteredLogs.filter(log => 
        log.message.toLowerCase().includes(searchTerm) ||
        log.details?.toString().toLowerCase().includes(searchTerm)
      );
    }

    if (filter.tags && filter.tags.length > 0) {
      filteredLogs = filteredLogs.filter(log => 
        filter.tags!.some(tag => log.tags.includes(tag))
      );
    }

    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

    return {
      logs: paginatedLogs,
      total: filteredLogs.length,
      page,
      limit,
      totalPages: Math.ceil(filteredLogs.length / limit)
    };
  }

  static async getLogStats(period: '24h' | '7d' | '30d' = '24h'): Promise<LogStats> {
    const now = new Date();
    const startDate = new Date(now.getTime() - (
      period === '24h' ? 24 * 60 * 60 * 1000 :
      period === '7d' ? 7 * 24 * 60 * 60 * 1000 :
      30 * 24 * 60 * 60 * 1000
    ));

    const logs = this.logs.filter(log => log.timestamp >= startDate);

    // Calculate stats
    const byLevel: Record<LogLevel, number> = {
      [LogLevel.DEBUG]: 0,
      [LogLevel.INFO]: 0,
      [LogLevel.WARN]: 0,
      [LogLevel.ERROR]: 0,
      [LogLevel.FATAL]: 0
    };

    const byCategory: Record<LogCategory, number> = {
      [LogCategory.AUTHENTICATION]: 0,
      [LogCategory.AUTHORIZATION]: 0,
      [LogCategory.USER_ACTION]: 0,
      [LogCategory.SYSTEM_EVENT]: 0,
      [LogCategory.SECURITY]: 0,
      [LogCategory.PERFORMANCE]: 0,
      [LogCategory.DATABASE]: 0,
      [LogCategory.API]: 0,
      [LogCategory.PAYMENT]: 0,
      [LogCategory.CONTENT]: 0
    };

    const byHour: Array<{ hour: number; count: number }> = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    const byDay: Array<{ date: string; count: number }> = [];
    const errorMessages: Record<string, { count: number; lastOccurrence: Date }> = {};
    const userActivity: Record<string, { count: number; lastActivity: Date }> = {};

    let totalDuration = 0;
    let durationCount = 0;

    logs.forEach(log => {
      byLevel[log.level]++;
      byCategory[log.category]++;

      const hour = log.timestamp.getHours();
      byHour[hour].count++;

      const dateStr = log.timestamp.toISOString().split('T')[0];
      const dayEntry = byDay.find(d => d.date === dateStr);
      if (dayEntry) {
        dayEntry.count++;
      } else {
        byDay.push({ date: dateStr, count: 1 });
      }

      if (log.duration) {
        totalDuration += log.duration;
        durationCount++;
      }

      if (log.level === LogLevel.ERROR || log.level === LogLevel.FATAL) {
        const key = log.message;
        if (errorMessages[key]) {
          errorMessages[key].count++;
          if (log.timestamp > errorMessages[key].lastOccurrence) {
            errorMessages[key].lastOccurrence = log.timestamp;
          }
        } else {
          errorMessages[key] = { count: 1, lastOccurrence: log.timestamp };
        }
      }

      if (log.userId) {
        if (userActivity[log.userId]) {
          userActivity[log.userId].count++;
          if (log.timestamp > userActivity[log.userId].lastActivity) {
            userActivity[log.userId].lastActivity = log.timestamp;
          }
        } else {
          userActivity[log.userId] = { count: 1, lastActivity: log.timestamp };
        }
      }
    });

    const errorLogs = logs.filter(log => log.level === LogLevel.ERROR || log.level === LogLevel.FATAL);
    const errorRate = logs.length > 0 ? (errorLogs.length / logs.length) * 100 : 0;
    const averageResponseTime = durationCount > 0 ? totalDuration / durationCount : 0;

    const topErrors = Object.entries(errorMessages)
      .map(([message, data]) => ({ message, count: data.count, lastOccurrence: data.lastOccurrence }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const topUsers = Object.entries(userActivity)
      .map(([userId, data]) => ({ userId, count: data.count, lastActivity: data.lastActivity }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalLogs: logs.length,
      byLevel,
      byCategory,
      byHour,
      byDay,
      errorRate,
      averageResponseTime,
      topErrors,
      topUsers
    };
  }

  static async exportLogs(
    filter: LogFilter,
    format: 'csv' | 'json' | 'txt'
  ): Promise<{
    success: boolean;
    message: string;
    exportId?: string;
  }> {
    try {
      // In real app, create export job
      console.log(`Exporting logs as ${format} with filters:`, filter);
      
      const exportId = `export-${Date.now()}`;
      
      return {
        success: true,
        message: 'صادر کردن لاگ‌ها شروع شد',
        exportId
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در صادر کردن لاگ‌ها'
      };
    }
  }

  static async getExportStatus(exportId: string): Promise<{
    success: boolean;
    status?: 'pending' | 'processing' | 'completed' | 'failed';
    filePath?: string;
    message: string;
  }> {
    try {
      // In real app, check export status
      console.log(`Checking export status for ${exportId}`);
      
      return {
        success: true,
        status: 'completed',
        filePath: `/exports/logs-${exportId}.csv`,
        message: 'صادر کردن لاگ‌ها تکمیل شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بررسی وضعیت صادر کردن'
      };
    }
  }

  static async cleanupLogs(olderThanDays: number): Promise<{
    success: boolean;
    message: string;
    deletedCount?: number;
  }> {
    try {
      const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
      const initialCount = this.logs.length;
      
      // In real app, delete from database
      this.logs = this.logs.filter(log => log.timestamp >= cutoffDate);
      
      const deletedCount = initialCount - this.logs.length;
      
      return {
        success: true,
        message: `${deletedCount} لاگ قدیمی حذف شد`,
        deletedCount
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در پاکسازی لاگ‌ها'
      };
    }
  }

  // Convenience methods for common log types
  static async logAuth(message: string, details?: any, userId?: string): Promise<void> {
    await this.log(LogLevel.INFO, LogCategory.AUTHENTICATION, message, details, userId);
  }

  static async logError(message: string, details?: any, userId?: string): Promise<void> {
    await this.log(LogLevel.ERROR, LogCategory.SYSTEM_EVENT, message, details, userId);
  }

  static async logSecurity(message: string, details?: any, userId?: string): Promise<void> {
    await this.log(LogLevel.WARN, LogCategory.SECURITY, message, details, userId);
  }

  static async logUserAction(message: string, details?: any, userId?: string): Promise<void> {
    await this.log(LogLevel.INFO, LogCategory.USER_ACTION, message, details, userId);
  }

  static async logPerformance(message: string, duration: number, details?: any): Promise<void> {
    await this.log(LogLevel.INFO, LogCategory.PERFORMANCE, message, details, undefined, undefined, undefined, undefined, undefined, duration);
  }

  static async logAPI(message: string, details?: any, requestId?: string, duration?: number): Promise<void> {
    await this.log(LogLevel.INFO, LogCategory.API, message, details, undefined, undefined, undefined, undefined, requestId, duration);
  }
}
