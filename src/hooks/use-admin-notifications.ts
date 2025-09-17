'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'user_registration' | 'business_pending' | 'ad_created' | 'payment_received' | 'system_error' | 'ad_rejection' | 'business_verification';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'read' | 'unread';
  recipient: 'admin' | 'user' | 'business' | 'all';
  data: any;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationsResponse {
  success: boolean;
  data: Notification[];
  stats: {
    total: number;
    unread: number;
    high: number;
    medium: number;
    low: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NotificationsFilters {
  page?: number;
  limit?: number;
  type?: string;
  priority?: string;
  status?: string;
  recipient?: string;
}

export function useAdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    high: 0,
    medium: 0,
    low: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // دریافت اعلان‌ها
  const fetchNotifications = useCallback(async (filters: NotificationsFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/notifications?${params}`);
      const data: NotificationsResponse = await response.json();

      if (data.success) {
        setNotifications(data.data);
        setStats(data.stats);
        setPagination(data.pagination);
      } else {
        setError('خطا در دریافت اعلان‌ها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد اعلان جدید
  const createNotification = useCallback(async (notificationData: Partial<Notification>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(notificationData),
      });

      const data = await response.json();

      if (data.success) {
        setNotifications(prev => [data.data, ...prev]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد اعلان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating notification:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی اعلان
  const updateNotification = useCallback(async (id: string, notificationData: Partial<Notification>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...notificationData }),
      });

      const data = await response.json();

      if (data.success) {
        setNotifications(prev => prev.map(notif => notif.id === id ? data.data : notif));
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی اعلان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating notification:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف اعلان
  const deleteNotification = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/notifications?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setNotifications(prev => prev.filter(notif => notif.id !== id));
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف اعلان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting notification:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // علامت‌گذاری به عنوان خوانده شده
  const markAsRead = useCallback(async (id: string) => {
    return updateNotification(id, { status: 'read', readAt: new Date().toISOString() });
  }, [updateNotification]);

  // علامت‌گذاری به عنوان خوانده نشده
  const markAsUnread = useCallback(async (id: string) => {
    return updateNotification(id, { status: 'unread', readAt: null });
  }, [updateNotification]);

  // علامت‌گذاری همه به عنوان خوانده شده
  const markAllAsRead = useCallback(async () => {
    const unreadNotifications = notifications.filter(notif => notif.status === 'unread');
    
    for (const notification of unreadNotifications) {
      await markAsRead(notification.id);
    }
  }, [notifications, markAsRead]);

  // حذف همه اعلان‌های خوانده شده
  const deleteAllRead = useCallback(async () => {
    const readNotifications = notifications.filter(notif => notif.status === 'read');
    
    for (const notification of readNotifications) {
      await deleteNotification(notification.id);
    }
  }, [notifications, deleteNotification]);

  // دریافت اعلان‌های خوانده نشده
  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(notif => notif.status === 'unread');
  }, [notifications]);

  // دریافت اعلان‌های با اولویت بالا
  const getHighPriorityNotifications = useCallback(() => {
    return notifications.filter(notif => notif.priority === 'high' || notif.priority === 'critical');
  }, [notifications]);

  // دریافت اعلان‌ها بر اساس نوع
  const getNotificationsByType = useCallback((type: Notification['type']) => {
    return notifications.filter(notif => notif.type === type);
  }, [notifications]);

  // دریافت اعلان‌ها بر اساس اولویت
  const getNotificationsByPriority = useCallback((priority: Notification['priority']) => {
    return notifications.filter(notif => notif.priority === priority);
  }, [notifications]);

  // دریافت آمار اعلان‌ها
  const getNotificationStats = useCallback(() => {
    return stats;
  }, [stats]);

  // فرمت کردن تاریخ
  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  // دریافت رنگ اولویت
  const getPriorityColor = useCallback((priority: Notification['priority']) => {
    const colors = {
      low: 'text-gray-500',
      medium: 'text-yellow-500',
      high: 'text-orange-500',
      critical: 'text-red-500'
    };
    return colors[priority];
  }, []);

  // دریافت آیکون نوع
  const getTypeIcon = useCallback((type: Notification['type']) => {
    const icons = {
      user_registration: '👤',
      business_pending: '🏢',
      ad_created: '📝',
      payment_received: '💰',
      system_error: '⚠️',
      ad_rejection: '❌',
      business_verification: '✅'
    };
    return icons[type] || '📢';
  }, []);

  return {
    notifications,
    loading,
    error,
    stats,
    pagination,
    fetchNotifications,
    createNotification,
    updateNotification,
    deleteNotification,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteAllRead,
    getUnreadNotifications,
    getHighPriorityNotifications,
    getNotificationsByType,
    getNotificationsByPriority,
    getNotificationStats,
    formatDate,
    getPriorityColor,
    getTypeIcon
  };
}
