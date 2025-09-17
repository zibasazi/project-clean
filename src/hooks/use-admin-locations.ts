'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Province {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface City {
  id: string;
  name: string;
  provinceId: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface District {
  id: string;
  name: string;
  cityId: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocationsResponse {
  success: boolean;
  data: Province[] | City[] | District[] | {
    provinces: Province[];
    cities: City[];
    districts: District[];
  };
}

export function useAdminLocations() {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // دریافت لیست مکان‌ها
  const fetchLocations = useCallback(async (type?: 'province' | 'city' | 'district', parentId?: string, isActive?: boolean) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (parentId !== undefined) {
        params.append('parentId', parentId === null ? 'null' : parentId);
      }
      if (isActive !== undefined) {
        params.append('isActive', isActive.toString());
      }

      const response = await fetch(`/api/admin/locations?${params}`);
      const data: LocationsResponse = await response.json();

      if (data.success) {
        if (type) {
          // اگر نوع مشخص شده، فقط آن نوع را به‌روزرسانی کن
          switch (type) {
            case 'province':
              setProvinces(data.data as Province[]);
              break;
            case 'city':
              setCities(data.data as City[]);
              break;
            case 'district':
              setDistricts(data.data as District[]);
              break;
          }
        } else {
          // اگر نوع مشخص نشده، همه را به‌روزرسانی کن
          const allData = data.data as { provinces: Province[]; cities: City[]; districts: District[] };
          setProvinces(allData.provinces);
          setCities(allData.cities);
          setDistricts(allData.districts);
        }
      } else {
        setError('خطا در دریافت مکان‌ها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching locations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد مکان جدید
  const createLocation = useCallback(async (type: 'province' | 'city' | 'district', locationData: Partial<Province | City | District>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/locations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type, ...locationData }),
      });

      const data = await response.json();

      if (data.success) {
        // به‌روزرسانی state مربوطه
        switch (type) {
          case 'province':
            setProvinces(prev => [...prev, data.data as Province]);
            break;
          case 'city':
            setCities(prev => [...prev, data.data as City]);
            break;
          case 'district':
            setDistricts(prev => [...prev, data.data as District]);
            break;
        }
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد مکان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating location:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی مکان
  const updateLocation = useCallback(async (type: 'province' | 'city' | 'district', id: string, locationData: Partial<Province | City | District>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/locations', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type, id, ...locationData }),
      });

      const data = await response.json();

      if (data.success) {
        // به‌روزرسانی state مربوطه
        switch (type) {
          case 'province':
            setProvinces(prev => prev.map(p => p.id === id ? data.data as Province : p));
            break;
          case 'city':
            setCities(prev => prev.map(c => c.id === id ? data.data as City : c));
            break;
          case 'district':
            setDistricts(prev => prev.map(d => d.id === id ? data.data as District : d));
            break;
        }
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی مکان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating location:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف مکان
  const deleteLocation = useCallback(async (type: 'province' | 'city' | 'district', id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/locations?type=${type}&id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        // حذف از state مربوطه
        switch (type) {
          case 'province':
            setProvinces(prev => prev.filter(p => p.id !== id));
            break;
          case 'city':
            setCities(prev => prev.filter(c => c.id !== id));
            break;
          case 'district':
            setDistricts(prev => prev.filter(d => d.id !== id));
            break;
        }
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف مکان');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting location:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // تغییر وضعیت فعال/غیرفعال
  const toggleLocationStatus = useCallback(async (type: 'province' | 'city' | 'district', id: string, isActive: boolean) => {
    return updateLocation(type, id, { isActive });
  }, [updateLocation]);

  // دریافت شهرهای یک استان
  const getCitiesByProvince = useCallback((provinceId: string) => {
    return cities.filter(city => city.provinceId === provinceId);
  }, [cities]);

  // دریافت محله‌های یک شهر
  const getDistrictsByCity = useCallback((cityId: string) => {
    return districts.filter(district => district.cityId === cityId);
  }, [districts]);

  // ساختار سلسله مراتبی مکان‌ها
  const getLocationHierarchy = useCallback(() => {
    return provinces.map(province => ({
      ...province,
      cities: getCitiesByProvince(province.id).map(city => ({
        ...city,
        districts: getDistrictsByCity(city.id)
      }))
    }));
  }, [provinces, getCitiesByProvince, getDistrictsByCity]);

  return {
    provinces,
    cities,
    districts,
    loading,
    error,
    fetchLocations,
    createLocation,
    updateLocation,
    deleteLocation,
    toggleLocationStatus,
    getCitiesByProvince,
    getDistrictsByCity,
    getLocationHierarchy
  };
}
