'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Search, 
  Filter,
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  DollarSign,
  Settings,
  ChevronDown,
  ChevronRight,
  Tag,
  Folder,
  FolderOpen
} from 'lucide-react';
import { CategoryManagementService, Category, CategoryFilter, CategoryStats } from '@/lib/admin/category-management';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<CategoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<CategoryFilter>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadCategories();
    loadStats();
  }, [filter]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await CategoryManagementService.getCategories(filter);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await CategoryManagementService.getCategoryStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = () => {
    setFilter(prev => ({ ...prev, search: searchQuery }));
  };

  const handleStatusFilter = (isActive: string) => {
    setFilter(prev => ({ 
      ...prev, 
      isActive: isActive === 'all' ? undefined : isActive === 'active'
    }));
  };

  const handleSortChange = (sortBy: string) => {
    setFilter(prev => ({ 
      ...prev, 
      sortBy: sortBy as any,
      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleCategoryExpansion = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleCreateCategory = async (categoryData: Partial<Category>) => {
    try {
      const result = await CategoryManagementService.createCategory(categoryData);
      if (result.success) {
        setShowCreateForm(false);
        loadCategories();
        loadStats();
      }
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const handleUpdateCategory = async (id: string, categoryData: Partial<Category>) => {
    try {
      const result = await CategoryManagementService.updateCategory(id, categoryData);
      if (result.success) {
        setEditingCategory(null);
        loadCategories();
        loadStats();
      }
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('آیا از حذف این دسته‌بندی اطمینان دارید؟')) return;

    try {
      const result = await CategoryManagementService.deleteCategory(id);
      if (result.success) {
        loadCategories();
        loadStats();
      }
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const renderCategoryItem = (category: Category, level: number = 0) => {
    const isExpanded = expandedCategories.has(category.id);
    const hasChildren = category.children && category.children.length > 0;

    return (
      <div key={category.id} className="space-y-2">
        <Card className={`${level > 0 ? 'mr-4' : ''} hover:shadow-md transition-shadow`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 space-x-reverse">
                {hasChildren && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCategoryExpansion(category.id)}
                    className="p-1"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </Button>
                )}
                
                <div className={`p-2 rounded-full ${category.color ? '' : 'bg-gray-100'}`} style={{ backgroundColor: category.color }}>
                  <span className="text-lg">{category.icon}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 space-x-reverse mb-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.name}
                    </h3>
                    <Badge variant={category.isActive ? 'default' : 'secondary'}>
                      {category.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                    {category.parentId && (
                      <Badge variant="outline">زیردسته</Badge>
                    )}
                  </div>
                  
                  {category.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      {category.description}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 ml-1" />
                      {formatNumber(category.stats.totalAds)} آگهی
                    </div>
                    <div className="flex items-center">
                      <Eye className="w-4 h-4 ml-1" />
                      {formatNumber(category.stats.views)} بازدید
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 ml-1" />
                      {formatCurrency(category.stats.revenue)}
                    </div>
                    <div className="text-xs text-gray-400">
                      ترتیب: {category.sortOrder}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 space-x-reverse">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingCategory(category)}
                  disabled={!hasPermission('manage_categories')}
                >
                  <Edit className="w-4 h-4 ml-2" />
                  ویرایش
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeleteCategory(category.id)}
                  disabled={!hasPermission('manage_categories')}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4 ml-2" />
                  حذف
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {hasChildren && isExpanded && (
          <div className="space-y-2">
            {category.children!.map(child => renderCategoryItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">مدیریت دسته‌بندی‌ها</h1>
          <div className="animate-pulse">
            <div className="h-8 w-24 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت دسته‌بندی‌ها</h1>
          <p className="text-gray-600">مدیریت دسته‌بندی‌ها و زیردسته‌ها</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button
            onClick={() => setShowCreateForm(true)}
            disabled={!hasPermission('manage_categories')}
          >
            <Plus className="w-4 h-4 ml-2" />
            دسته‌بندی جدید
          </Button>
          <Button variant="outline">
            <Settings className="w-4 h-4 ml-2" />
            تنظیمات
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کل دسته‌بندی‌ها</p>
                  <p className="text-2xl font-bold">{stats.totalCategories}</p>
                </div>
                <Folder className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">فعال</p>
                  <p className="text-2xl font-bold text-green-600">{stats.activeCategories}</p>
                </div>
                <Eye className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">با آگهی</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.categoriesWithAds}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">غیرفعال</p>
                  <p className="text-2xl font-bold text-red-600">{stats.inactiveCategories}</p>
                </div>
                <EyeOff className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="جستجو در دسته‌بندی‌ها..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pr-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filter.isActive === undefined ? 'all' : filter.isActive ? 'active' : 'inactive'} onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="active">فعال</SelectItem>
                  <SelectItem value="inactive">غیرفعال</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.sortBy || ''} onValueChange={handleSortChange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="مرتب‌سازی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">نام</SelectItem>
                  <SelectItem value="sortOrder">ترتیب</SelectItem>
                  <SelectItem value="stats.totalAds">تعداد آگهی</SelectItem>
                  <SelectItem value="createdAt">تاریخ ایجاد</SelectItem>
                </SelectContent>
              </Select>
              
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 ml-2" />
                جستجو
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories List */}
      <div className="space-y-4">
        {categories.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ دسته‌بندی یافت نشد</h3>
              <p className="text-gray-500">دسته‌بندی‌ای با فیلترهای انتخابی یافت نشد</p>
            </CardContent>
          </Card>
        ) : (
          categories.map(category => renderCategoryItem(category))
        )}
      </div>

      {/* Top Categories */}
      {stats && stats.topCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 ml-2" />
              برترین دسته‌بندی‌ها
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topCategories.map((topCategory, index) => (
                <div key={topCategory.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{topCategory.category}</h4>
                      <p className="text-sm text-gray-500">{formatNumber(topCategory.count)} آگهی</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(topCategory.revenue)}</p>
                    <p className="text-sm text-gray-500">درآمد</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
