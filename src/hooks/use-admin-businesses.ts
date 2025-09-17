'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Business {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
    address: string;
  };
  location: {
    city: string;
    district: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  status: 'active' | 'pending' | 'suspended' | 'rejected';
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  verifiedAt: string | null;
  businessHours: {
    [key: string]: {
      open: string;
      close: string;
      isOpen: boolean;
    };
  };
  images: string[];
  features: string[];
  stats: {
    totalAds: number;
    activeAds: number;
    totalViews: number;
    totalSales: number;
  };
}

export interface BusinessesResponse {
  success: boolean;
  data: Business[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BusinessesFilters {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  city?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function useAdminBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // دریافت لیست کسب‌وکارها
  const fetchBusinesses = useCallback(async (filters: BusinessesFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/businesses?${params}`);
      const data: BusinessesResponse = await response.json();

      if (data.success) {
        setBusinesses(data.data);
        setPagination(data.pagination);
      } else {
        setError('خطا در دریافت کسب‌وکارها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching businesses:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد کسب‌وکار جدید
  const createBusiness = useCallback(async (businessData: Partial<Business>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/businesses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(businessData),
      });

      const data = await response.json();

      if (data.success) {
        setBusinesses(prev => [data.data, ...prev]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد کسب‌وکار');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating business:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی کسب‌وکار
  const updateBusiness = useCallback(async (id: string, businessData: Partial<Business>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/businesses', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...businessData }),
      });

      const data = await response.json();

      if (data.success) {
        setBusinesses(prev => prev.map(business => business.id === id ? data.data : business));
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی کسب‌وکار');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating business:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف کسب‌وکار
  const deleteBusiness = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/businesses?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setBusinesses(prev => prev.filter(business => business.id !== id));
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف کسب‌وکار');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting business:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // تغییر وضعیت کسب‌وکار
  const updateBusinessStatus = useCallback(async (id: string, status: Business['status']) => {
    return updateBusiness(id, { status });
  }, [updateBusiness]);

  // تایید کسب‌وکار
  const verifyBusiness = useCallback(async (id: string) => {
    return updateBusiness(id, { 
      isVerified: true, 
      status: 'active',
      verifiedAt: new Date().toISOString()
    });
  }, [updateBusiness]);

  // رد کسب‌وکار
  const rejectBusiness = useCallback(async (id: string) => {
    return updateBusinessStatus(id, 'rejected');
  }, [updateBusinessStatus]);

  // تعلیق کسب‌وکار
  const suspendBusiness = useCallback(async (id: string) => {
    return updateBusinessStatus(id, 'suspended');
  }, [updateBusinessStatus]);

  // فعال کردن کسب‌وکار
  const activateBusiness = useCallback(async (id: string) => {
    return updateBusinessStatus(id, 'active');
  }, [updateBusinessStatus]);

  // آمار کسب‌وکارها
  const getBusinessesStats = useCallback(() => {
    const total = businesses.length;
    const active = businesses.filter(business => business.status === 'active').length;
    const pending = businesses.filter(business => business.status === 'pending').length;
    const suspended = businesses.filter(business => business.status === 'suspended').length;
    const rejected = businesses.filter(business => business.status === 'rejected').length;
    const verified = businesses.filter(business => business.isVerified).length;

    return {
      total,
      active,
      pending,
      suspended,
      rejected,
      verified
    };
  }, [businesses]);

  // دریافت کسب‌وکارها بر اساس وضعیت
  const getBusinessesByStatus = useCallback((status: Business['status']) => {
    return businesses.filter(business => business.status === status);
  }, [businesses]);

  // دریافت کسب‌وکارها بر اساس دسته‌بندی
  const getBusinessesByCategory = useCallback((category: string) => {
    return businesses.filter(business => business.category === category);
  }, [businesses]);

  // دریافت کسب‌وکارها بر اساس شهر
  const getBusinessesByCity = useCallback((city: string) => {
    return businesses.filter(business => business.location.city === city);
  }, [businesses]);

  return {
    businesses,
    loading,
    error,
    pagination,
    fetchBusinesses,
    createBusiness,
    updateBusiness,
    deleteBusiness,
    updateBusinessStatus,
    verifyBusiness,
    rejectBusiness,
    suspendBusiness,
    activateBusiness,
    getBusinessesStats,
    getBusinessesByStatus,
    getBusinessesByCategory,
    getBusinessesByCity
  };
}
