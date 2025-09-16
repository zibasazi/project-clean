'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Star,
  Crown,
  AlertTriangle,
  MoreHorizontal,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  RefreshCw,
  Settings
} from 'lucide-react';
import { ContentManagementService, AdContent, ContentFilter, BulkAction } from '@/lib/admin/content-management';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface AdManagementProps {
  initialFilter?: ContentFilter;
}

export default function AdvancedAdManagement({ initialFilter = {} }: AdManagementProps) {
  const [ads, setAds] = useState<AdContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAds, setSelectedAds] = useState<string[]>([]);
  const [filter, setFilter] = useState<ContentFilter>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadAds();
    loadStats();
  }, [filter]);

  const loadAds = async () => {
    try {
      setLoading(true);
      const result = await ContentManagementService.getAds(filter);
      setAds(result.ads);
    } catch (error) {
      console.error('Error loading ads:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await ContentManagementService.getContentStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = () => {
    setFilter(prev => ({ ...prev, search: searchQuery }));
  };

  const handleStatusChange = (status: string) => {
    setFilter(prev => ({ 
      ...prev, 
      status: status ? [status] : undefined 
    }));
  };

  const handleCategoryChange = (category: string) => {
    setFilter(prev => ({ 
      ...prev, 
      category: category ? [category] : undefined 
    }));
  };

  const handleSortChange = (sortBy: string) => {
    setFilter(prev => ({ 
      ...prev, 
      sortBy: sortBy as any,
      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSelectAd = (adId: string) => {
    setSelectedAds(prev => 
      prev.includes(adId) 
        ? prev.filter(id => id !== adId)
        : [...prev, adId]
    );
  };

  const handleSelectAll = () => {
    if (selectedAds.length === ads.length) {
      setSelectedAds([]);
    } else {
      setSelectedAds(ads.map(ad => ad.id));
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedAds.length === 0) return;

    const bulkAction: BulkAction = {
      action: action as any,
      ids: selectedAds
    };

    try {
      const result = await ContentManagementService.bulkUpdateAds(bulkAction);
      if (result.success) {
        setSelectedAds([]);
        loadAds();
        loadStats();
      }
    } catch (error) {
      console.error('Bulk action error:', error);
    }
  };

  const handleAdStatusChange = async (adId: string, status: AdContent['status']) => {
    try {
      const result = await ContentManagementService.updateAdStatus(
        adId, 
        status, 
        'current-admin-id'
      );
      
      if (result.success) {
        loadAds();
        loadStats();
      }
    } catch (error) {
      console.error('Status change error:', error);
    }
  };

  const getStatusBadge = (status: AdContent['status']) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      rejected: { color: 'bg-red-100 text-red-800', icon: XCircle },
      expired: { color: 'bg-gray-100 text-gray-800', icon: Calendar },
      deleted: { color: 'bg-red-100 text-red-800', icon: Trash2 }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {status === 'pending' && 'در انتظار'}
        {status === 'approved' && 'تایید شده'}
        {status === 'rejected' && 'رد شده'}
        {status === 'expired' && 'منقضی شده'}
        {status === 'deleted' && 'حذف شده'}
      </Badge>
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (date: Date) => {
    return new Intl.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">مدیریت آگهی‌ها</h1>
          <RefreshCw className="w-5 h-5 animate-spin" />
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت آگهی‌ها</h1>
          <p className="text-gray-600">مدیریت و نظارت بر آگهی‌های سایت</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-4 h-4 ml-2" />
            فیلترها
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            خروجی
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
                  <p className="text-sm text-gray-600">کل آگهی‌ها</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">در انتظار</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">تایید شده</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">ویژه</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.featured}</p>
                </div>
                <Star className="w-8 h-8 text-purple-500" />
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
                  placeholder="جستجو در آگهی‌ها..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pr-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filter.status?.[0] || ''} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="pending">در انتظار</SelectItem>
                  <SelectItem value="approved">تایید شده</SelectItem>
                  <SelectItem value="rejected">رد شده</SelectItem>
                  <SelectItem value="expired">منقضی شده</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.category?.[0] || ''} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="دسته‌بندی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">همه دسته‌ها</SelectItem>
                  <SelectItem value="املاک و مستغلات">املاک و مستغلات</SelectItem>
                  <SelectItem value="موبایل و تکنولوژی">موبایل و تکنولوژی</SelectItem>
                  <SelectItem value="خودرو">خودرو</SelectItem>
                  <SelectItem value="خدمات">خدمات</SelectItem>
                </SelectContent>
              </Select>
              
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 ml-2" />
                جستجو
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    ویژگی‌ها
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox 
                        checked={filter.featured || false}
                        onCheckedChange={(checked) => 
                          setFilter(prev => ({ ...prev, featured: checked ? true : undefined }))
                        }
                      />
                      <label className="text-sm">ویژه</label>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox 
                        checked={filter.premium || false}
                        onCheckedChange={(checked) => 
                          setFilter(prev => ({ ...prev, premium: checked ? true : undefined }))
                        }
                      />
                      <label className="text-sm">پریمیوم</label>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    مرتب‌سازی
                  </label>
                  <Select value={filter.sortBy || ''} onValueChange={handleSortChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="مرتب‌سازی بر اساس" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="createdAt">تاریخ ایجاد</SelectItem>
                      <SelectItem value="updatedAt">تاریخ بروزرسانی</SelectItem>
                      <SelectItem value="views">تعداد بازدید</SelectItem>
                      <SelectItem value="clicks">تعداد کلیک</SelectItem>
                      <SelectItem value="price">قیمت</SelectItem>
                      <SelectItem value="title">عنوان</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedAds.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 space-x-reverse">
                <span className="text-sm font-medium text-blue-900">
                  {selectedAds.length} آگهی انتخاب شده
                </span>
              </div>
              <div className="flex space-x-2 space-x-reverse">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('approve')}
                  disabled={!hasPermission('approve_ads')}
                >
                  <CheckCircle className="w-4 h-4 ml-2" />
                  تایید
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('reject')}
                  disabled={!hasPermission('reject_ads')}
                >
                  <XCircle className="w-4 h-4 ml-2" />
                  رد
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('delete')}
                  disabled={!hasPermission('delete_ads')}
                >
                  <Trash2 className="w-4 h-4 ml-2" />
                  حذف
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('feature')}
                >
                  <Star className="w-4 h-4 ml-2" />
                  ویژه
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ads List */}
      <div className="space-y-4">
        {ads.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ آگهی یافت نشد</h3>
              <p className="text-gray-500">آگهی‌ای با فیلترهای انتخابی یافت نشد</p>
            </CardContent>
          </Card>
        ) : (
          ads.map((ad) => (
            <Card key={ad.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4 space-x-reverse">
                  {/* Checkbox */}
                  <div className="flex-shrink-0 pt-1">
                    <Checkbox
                      checked={selectedAds.includes(ad.id)}
                      onCheckedChange={() => handleSelectAd(ad.id)}
                    />
                  </div>

                  {/* Ad Image */}
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden">
                      {ad.images.length > 0 ? (
                        <img
                          src={ad.images[0]}
                          alt={ad.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <FileText className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Ad Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {ad.title}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                          {ad.description}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {ad.featured && (
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Star className="w-3 h-3 ml-1" />
                            ویژه
                          </Badge>
                        )}
                        {ad.premium && (
                          <Badge className="bg-purple-100 text-purple-800">
                            <Crown className="w-3 h-3 ml-1" />
                            پریمیوم
                          </Badge>
                        )}
                        {getStatusBadge(ad.status)}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500 mb-3">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 ml-1" />
                        {ad.location}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 ml-1" />
                        {formatDate(ad.createdAt)}
                      </div>
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 ml-1" />
                        {ad.views} بازدید
                      </div>
                      <div className="text-lg font-bold text-green-600">
                        {formatPrice(ad.price)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
                        <div className="flex items-center">
                          <User className="w-4 h-4 ml-1" />
                          {ad.author.name}
                        </div>
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 ml-1" />
                          {ad.contactInfo.phone}
                        </div>
                        {ad.contactInfo.email && (
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 ml-1" />
                            {ad.contactInfo.email}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 space-x-reverse">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`/requests/${ad.id}`, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4 ml-2" />
                          مشاهده
                        </Button>
                        
                        {ad.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAdStatusChange(ad.id, 'approved')}
                              disabled={!hasPermission('approve_ads')}
                              className="text-green-600 hover:text-green-700"
                            >
                              <CheckCircle className="w-4 h-4 ml-2" />
                              تایید
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAdStatusChange(ad.id, 'rejected')}
                              disabled={!hasPermission('reject_ads')}
                              className="text-red-600 hover:text-red-700"
                            >
                              <XCircle className="w-4 h-4 ml-2" />
                              رد
                            </Button>
                          </>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {/* Edit functionality */}}
                          disabled={!hasPermission('edit_ads')}
                        >
                          <Edit className="w-4 h-4 ml-2" />
                          ویرایش
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {/* More actions */}}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          نمایش {ads.length} از {stats?.total || 0} آگهی
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button variant="outline" size="sm" disabled>
            قبلی
          </Button>
          <Button variant="outline" size="sm" disabled>
            بعدی
          </Button>
        </div>
      </div>
    </div>
  );
}
