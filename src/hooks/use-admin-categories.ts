'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

export function useAdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // دریافت لیست دسته‌بندی‌ها
  const fetchCategories = useCallback(async (parentId?: string | null, isActive?: boolean) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (parentId !== undefined) {
        params.append('parentId', parentId === null ? 'null' : parentId);
      }
      if (isActive !== undefined) {
        params.append('isActive', isActive.toString());
      }

      const response = await fetch(`/api/admin/categories?${params}`);
      const data: CategoriesResponse = await response.json();

      if (data.success) {
        setCategories(data.data);
      } else {
        setError('خطا در دریافت دسته‌بندی‌ها');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ایجاد دسته‌بندی جدید
  const createCategory = useCallback(async (categoryData: Partial<Category>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(categoryData),
      });

      const data = await response.json();

      if (data.success) {
        setCategories(prev => [...prev, data.data]);
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در ایجاد دسته‌بندی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error creating category:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // به‌روزرسانی دسته‌بندی
  const updateCategory = useCallback(async (id: string, categoryData: Partial<Category>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...categoryData }),
      });

      const data = await response.json();

      if (data.success) {
        setCategories(prev => prev.map(cat => cat.id === id ? data.data : cat));
        return { success: true, data: data.data };
      } else {
        setError(data.message || 'خطا در به‌روزرسانی دسته‌بندی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error updating category:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // حذف دسته‌بندی
  const deleteCategory = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/categories?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setCategories(prev => prev.filter(cat => cat.id !== id));
        return { success: true };
      } else {
        setError(data.message || 'خطا در حذف دسته‌بندی');
        return { success: false, error: data.message };
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
      console.error('Error deleting category:', err);
      return { success: false, error: 'خطا در ارتباط با سرور' };
    } finally {
      setLoading(false);
    }
  }, []);

  // تغییر وضعیت فعال/غیرفعال
  const toggleCategoryStatus = useCallback(async (id: string, isActive: boolean) => {
    return updateCategory(id, { isActive });
  }, [updateCategory]);

  // دریافت دسته‌بندی‌های والد
  const getParentCategories = useCallback(() => {
    return categories.filter(cat => cat.parentId === null);
  }, [categories]);

  // دریافت زیردسته‌ها
  const getSubCategories = useCallback((parentId: string) => {
    return categories.filter(cat => cat.parentId === parentId);
  }, [categories]);

  // ساختار درختی دسته‌بندی‌ها
  const getCategoryTree = useCallback(() => {
    const tree: (Category & { children: Category[] })[] = [];
    const categoryMap = new Map<string, Category & { children: Category[] }>();

    // ابتدا همه دسته‌بندی‌ها را به map اضافه می‌کنیم
    categories.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // سپس ساختار درختی را می‌سازیم
    categories.forEach(cat => {
      if (cat.parentId === null) {
        tree.push(categoryMap.get(cat.id)!);
      } else {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          parent.children.push(categoryMap.get(cat.id)!);
        }
      }
    });

    return tree;
  }, [categories]);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
    getParentCategories,
    getSubCategories,
    getCategoryTree
  };
}
