'use client';

import { useState, useEffect, useCallback } from 'react';

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'user' | 'business' | 'admin' | 'moderator';
  status: 'active' | 'pending' | 'suspended' | 'banned';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
  profile: {
    avatar: string | null;
    bio: string | null;
    city: string;
    district: string;
  };
  stats: {
    totalAds: number;
    activeAds: number;
    totalViews: number;
    rating: number;
  };
}

export interface UsersResponse {
  success: boolean;
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UsersFilters {
  page?: number;
  limit?: number;
  status?: string;
  role?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function useAdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // دریافت لیست کاربران
  const fetchUsers = useCallback(async (filters: UsersFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/users?${params}`);
      const data: UsersResponse = await response.json();

      if (data.success) {
        setUsers(data.data);
        setPagination(data.pagination);
      } else {
        setError('خطا در دریافت کاربران');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد کاربر جدید
  const createUser = useCallback(async (userData: Partial<User>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.success) {
        setUsers(prev => [data.data, ...prev]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد کاربر');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating user:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی کاربر
  const updateUser = useCallback(async (id: string, userData: Partial<User>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...userData }),
      });

      const data = await response.json();

      if (data.success) {
        setUsers(prev => prev.map(user => user.id === id ? data.data : user));
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی کاربر');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating user:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف کاربر
  const deleteUser = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/users?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setUsers(prev => prev.filter(user => user.id !== id));
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف کاربر');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting user:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // تغییر وضعیت کاربر
  const updateUserStatus = useCallback(async (id: string, status: User['status']) => {
    return updateUser(id, { status });
  }, [updateUser]);

  // تغییر نقش کاربر
  const updateUserRole = useCallback(async (id: string, role: User['role']) => {
    return updateUser(id, { role });
  }, [updateUser]);

  // تایید کاربر
  const verifyUser = useCallback(async (id: string) => {
    return updateUser(id, { isVerified: true, status: 'active' });
  }, [updateUser]);

  // تعلیق کاربر
  const suspendUser = useCallback(async (id: string) => {
    return updateUserStatus(id, 'suspended');
  }, [updateUserStatus]);

  // مسدود کردن کاربر
  const banUser = useCallback(async (id: string) => {
    return updateUserStatus(id, 'banned');
  }, [updateUserStatus]);

  // فعال کردن کاربر
  const activateUser = useCallback(async (id: string) => {
    return updateUserStatus(id, 'active');
  }, [updateUserStatus]);

  // آمار کاربران
  const getUsersStats = useCallback(() => {
    const total = users.length;
    const active = users.filter(user => user.status === 'active').length;
    const pending = users.filter(user => user.status === 'pending').length;
    const suspended = users.filter(user => user.status === 'suspended').length;
    const banned = users.filter(user => user.status === 'banned').length;
    const verified = users.filter(user => user.isVerified).length;
    const businesses = users.filter(user => user.role === 'business').length;

    return {
      total,
      active,
      pending,
      suspended,
      banned,
      verified,
      businesses
    };
  }, [users]);

  // دریافت کاربران بر اساس نقش
  const getUsersByRole = useCallback((role: User['role']) => {
    return users.filter(user => user.role === role);
  }, [users]);

  // دریافت کاربران بر اساس وضعیت
  const getUsersByStatus = useCallback((status: User['status']) => {
    return users.filter(user => user.status === status);
  }, [users]);

  return {
    users,
    loading,
    error,
    pagination,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    updateUserStatus,
    updateUserRole,
    verifyUser,
    suspendUser,
    banUser,
    activateUser,
    getUsersStats,
    getUsersByRole,
    getUsersByStatus
  };
}
