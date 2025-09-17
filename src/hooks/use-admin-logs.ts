'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Log {
  id: string;
  level: 'info' | 'warning' | 'error' | 'critical' | 'debug';
  message: string;
  category: 'authentication' | 'api' | 'ad_management' | 'business_management' | 'payment' | 'database' | 'rate_limiting' | 'system';
  userId: string | null;
  userEmail: string | null;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  metadata: any;
}

export interface LogsResponse {
  success: boolean;
  data: Log[];
  stats: {
    total: number;
    info: number;
    warning: number;
    error: number;
    critical: number;
  };
  categories: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LogsFilters {
  page?: number;
  limit?: number;
  level?: string;
  category?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export function useAdminLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    info: 0,
    warning: 0,
    error: 0,
    critical: 0
  });
  const [categories, setCategories] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  // دریافت لاگ‌ها
  const fetchLogs = useCallback(async (filters: LogsFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/logs?${params}`);
      const data: LogsResponse = await response.json();

      if (data.success) {
        setLogs(data.data);
        setStats(data.stats);
        setCategories(data.categories);
        setPagination(data.pagination);
      } else {
        setError('خطا در دریافت لاگ‌ها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد لاگ جدید
  const createLog = useCallback(async (logData: Partial<Log>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(logData),
      });

      const data = await response.json();

      if (data.success) {
        setLogs(prev => [data.data, ...prev]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد لاگ');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating log:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف لاگ‌ها
  const deleteLogs = useCallback(async (filters: {
    id?: string;
    olderThan?: string;
    level?: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/logs?${params}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        // به‌روزرسانی لیست لاگ‌ها
        await fetchLogs();
        return { success: true, deletedCount: data.deletedCount };
      } else {
        setError(data.message || 'خطا در حذف لاگ‌ها');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting logs:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, [fetchLogs]);

  // حذف لاگ خاص
  const deleteLog = useCallback(async (id: string) => {
    return deleteLogs({ id });
  }, [deleteLogs]);

  // حذف لاگ‌های قدیمی
  const deleteOldLogs = useCallback(async (olderThan: string) => {
    return deleteLogs({ olderThan });
  }, [deleteLogs]);

  // حذف لاگ‌های سطح مشخص
  const deleteLogsByLevel = useCallback(async (level: string) => {
    return deleteLogs({ level });
  }, [deleteLogs]);

  // حذف همه لاگ‌ها
  const deleteAllLogs = useCallback(async () => {
    return deleteLogs({});
  }, [deleteLogs]);

  // دریافت لاگ‌های خطا
  const getErrorLogs = useCallback(() => {
    return logs.filter(log => log.level === 'error' || log.level === 'critical');
  }, [logs]);

  // دریافت لاگ‌های هشدار
  const getWarningLogs = useCallback(() => {
    return logs.filter(log => log.level === 'warning');
  }, [logs]);

  // دریافت لاگ‌های اطلاعاتی
  const getInfoLogs = useCallback(() => {
    return logs.filter(log => log.level === 'info');
  }, [logs]);

  // دریافت لاگ‌ها بر اساس دسته‌بندی
  const getLogsByCategory = useCallback((category: string) => {
    return logs.filter(log => log.category === category);
  }, [logs]);

  // دریافت لاگ‌ها بر اساس سطح
  const getLogsByLevel = useCallback((level: string) => {
    return logs.filter(log => log.level === level);
  }, [logs]);

  // دریافت لاگ‌ها بر اساس کاربر
  const getLogsByUser = useCallback((userId: string) => {
    return logs.filter(log => log.userId === userId);
  }, [logs]);

  // دریافت آمار لاگ‌ها
  const getLogStats = useCallback(() => {
    return stats;
  }, [stats]);

  // دریافت دسته‌بندی‌های موجود
  const getAvailableCategories = useCallback(() => {
    return categories;
  }, [categories]);

  // فرمت کردن تاریخ
  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }, []);

  // دریافت رنگ سطح
  const getLevelColor = useCallback((level: Log['level']) => {
    const colors = {
      debug: 'text-gray-500',
      info: 'text-blue-500',
      warning: 'text-yellow-500',
      error: 'text-red-500',
      critical: 'text-red-700'
    };
    return colors[level];
  }, []);

  // دریافت آیکون سطح
  const getLevelIcon = useCallback((level: Log['level']) => {
    const icons = {
      debug: '🐛',
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      critical: '🚨'
    };
    return icons[level];
  }, []);

  // دریافت رنگ دسته‌بندی
  const getCategoryColor = useCallback((category: string) => {
    const colors = {
      authentication: 'bg-blue-100 text-blue-800',
      api: 'bg-green-100 text-green-800',
      ad_management: 'bg-purple-100 text-purple-800',
      business_management: 'bg-orange-100 text-orange-800',
      payment: 'bg-yellow-100 text-yellow-800',
      database: 'bg-red-100 text-red-800',
      rate_limiting: 'bg-pink-100 text-pink-800',
      system: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  }, []);

  // جستجو در لاگ‌ها
  const searchLogs = useCallback(async (searchTerm: string) => {
    return fetchLogs({ search: searchTerm });
  }, [fetchLogs]);

  // فیلتر بر اساس تاریخ
  const filterByDateRange = useCallback(async (startDate: string, endDate: string) => {
    return fetchLogs({ startDate, endDate });
  }, [fetchLogs]);

  // فیلتر بر اساس سطح
  const filterByLevel = useCallback(async (level: string) => {
    return fetchLogs({ level });
  }, [fetchLogs]);

  // فیلتر بر اساس دسته‌بندی
  const filterByCategory = useCallback(async (category: string) => {
    return fetchLogs({ category });
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    stats,
    categories,
    pagination,
    fetchLogs,
    createLog,
    deleteLogs,
    deleteLog,
    deleteOldLogs,
    deleteLogsByLevel,
    deleteAllLogs,
    getErrorLogs,
    getWarningLogs,
    getInfoLogs,
    getLogsByCategory,
    getLogsByLevel,
    getLogsByUser,
    getLogStats,
    getAvailableCategories,
    formatDate,
    getLevelColor,
    getLevelIcon,
    getCategoryColor,
    searchLogs,
    filterByDateRange,
    filterByLevel,
    filterByCategory
  };
}
