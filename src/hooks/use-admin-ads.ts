'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Ad {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  city: string;
  district: string;
  price: number;
  status: 'active' | 'pending' | 'rejected' | 'expired';
  user: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  featured: boolean;
  views: number;
  contact: {
    phone: string;
    email: string;
  };
}

export interface AdsResponse {
  success: boolean;
  data: Ad[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdsFilters {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  city?: string;
  search?: string;
}

export function useAdminAds() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // دریافت لیست آگهی‌ها
  const fetchAds = useCallback(async (filters: AdsFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/admin/ads?${params}`);
      const data: AdsResponse = await response.json();

      if (data.success) {
        setAds(data.data);
        setPagination(data.pagination);
      } else {
        setError('خطا در دریافت آگهی‌ها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching ads:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد آگهی جدید
  const createAd = useCallback(async (adData: Partial<Ad>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adData),
      });

      const data = await response.json();

      if (data.success) {
        setAds(prev => [data.data, ...prev]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد آگهی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating ad:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی آگهی
  const updateAd = useCallback(async (id: string, adData: Partial<Ad>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/ads', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...adData }),
      });

      const data = await response.json();

      if (data.success) {
        setAds(prev => prev.map(ad => ad.id === id ? data.data : ad));
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی آگهی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating ad:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف آگهی
  const deleteAd = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/ads?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setAds(prev => prev.filter(ad => ad.id !== id));
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف آگهی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting ad:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // تغییر وضعیت آگهی
  const updateAdStatus = useCallback(async (id: string, status: Ad['status']) => {
    return updateAd(id, { status });
  }, [updateAd]);

  // تایید آگهی
  const approveAd = useCallback(async (id: string) => {
    return updateAdStatus(id, 'active');
  }, [updateAdStatus]);

  // رد آگهی
  const rejectAd = useCallback(async (id: string) => {
    return updateAdStatus(id, 'rejected');
  }, [updateAdStatus]);

  // ویژه کردن آگهی
  const toggleFeatured = useCallback(async (id: string, featured: boolean) => {
    return updateAd(id, { featured });
  }, [updateAd]);

  // آمار آگهی‌ها
  const getAdsStats = useCallback(() => {
    const total = ads.length;
    const active = ads.filter(ad => ad.status === 'active').length;
    const pending = ads.filter(ad => ad.status === 'pending').length;
    const rejected = ads.filter(ad => ad.status === 'rejected').length;
    const featured = ads.filter(ad => ad.featured).length;

    return {
      total,
      active,
      pending,
      rejected,
      featured
    };
  }, [ads]);

  return {
    ads,
    loading,
    error,
    pagination,
    fetchAds,
    createAd,
    updateAd,
    deleteAd,
    updateAdStatus,
    approveAd,
    rejectAd,
    toggleFeatured,
    getAdsStats
  };
}
