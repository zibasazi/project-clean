'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Trash2,
  Calendar,
  User,
  MapPin,
  Tag,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { useAdminNotification } from '@/contexts/AdminNotificationContext';

interface Ad {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  location: string;
  budget: string;
  status: 'pending' | 'approved' | 'rejected' | 'deleted';
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
  views: number;
  jumps: number;
}

const statusMap = {
  pending: { label: 'در انتظار', color: 'bg-orange-100 text-orange-800' },
  approved: { label: 'تایید شده', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'رد شده', color: 'bg-red-100 text-red-800' },
  deleted: { label: 'حذف شده', color: 'bg-gray-100 text-gray-800' }
};

export default function AdsManagementPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [filteredAds, setFilteredAds] = useState<Ad[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [selectedAds, setSelectedAds] = useState<string[]>([]);
  const { addNotification } = useAdminNotification();

  useEffect(() => {
    fetchAds();
  }, []);

  useEffect(() => {
    filterAds();
  }, [ads, searchTerm, statusFilter, categoryFilter, sortBy]);

  const fetchAds = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockAds: Ad[] = [
        {
          id: '1',
          title: 'نیاز به خرید لپ‌تاپ برای کارهای گرافیکی',
          description: 'به دنبال لپ‌تاپ مناسب برای کارهای طراحی و گرافیک هستم. ترجیحاً برند اپل یا ایسوس',
          category: 'موبایل و تکنولوژی',
          subcategory: 'کامپیوتر',
          location: 'تهران',
          budget: '15,000,000 تومان',
          status: 'pending',
          user: {
            id: '1',
            name: 'احمد محمدی',
            email: 'ahmad@example.com',
            avatar: '/avatars/ahmad.jpg'
          },
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T10:30:00Z',
          views: 45,
          jumps: 3
        },
        {
          id: '2',
          title: 'فروش آپارتمان 120 متری در نیاوران',
          description: 'آپارتمان 3 خوابه با بالکن و پارکینگ در منطقه نیاوران',
          category: 'املاک و مستغلات',
          subcategory: 'فروش مسکونی',
          location: 'تهران',
          budget: '8,500,000,000 تومان',
          status: 'approved',
          user: {
            id: '2',
            name: 'فاطمه احمدی',
            email: 'fatemeh@example.com'
          },
          createdAt: '2024-01-14T15:20:00Z',
          updatedAt: '2024-01-14T16:45:00Z',
          views: 128,
          jumps: 12
        },
        {
          id: '3',
          title: 'خدمات تعمیرات موبایل',
          description: 'تعمیر انواع موبایل و تبلت با گارانتی',
          category: 'خدمات',
          subcategory: 'تعمیرات',
          location: 'اصفهان',
          budget: 'قابل مذاکره',
          status: 'rejected',
          user: {
            id: '3',
            name: 'علی رضایی',
            email: 'ali@example.com'
          },
          createdAt: '2024-01-13T09:15:00Z',
          updatedAt: '2024-01-13T11:30:00Z',
          views: 23,
          jumps: 1
        }
      ];
      
      setAds(mockAds);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در بارگذاری آگهی‌ها',
        message: 'مشکلی در دریافت لیست آگهی‌ها پیش آمد'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterAds = () => {
    let filtered = [...ads];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(ad => 
        ad.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ad.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ad.user.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(ad => ad.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(ad => ad.category === categoryFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'views':
          return b.views - a.views;
        case 'jumps':
          return b.jumps - a.jumps;
        default:
          return 0;
      }
    });

    setFilteredAds(filtered);
  };

  const handleBulkAction = async (action: string) => {
    if (selectedAds.length === 0) {
      addNotification({
        type: 'warning',
        title: 'هیچ آگهی انتخاب نشده',
        message: 'لطفاً ابتدا آگهی‌هایی را انتخاب کنید'
      });
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAds(prev => prev.map(ad => 
        selectedAds.includes(ad.id) 
          ? { ...ad, status: action as any }
          : ad
      ));

      addNotification({
        type: 'success',
        title: 'عملیات موفق',
        message: `${selectedAds.length} آگهی ${action === 'approved' ? 'تایید' : action === 'rejected' ? 'رد' : 'حذف'} شد`
      });

      setSelectedAds([]);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در عملیات',
        message: 'مشکلی در انجام عملیات پیش آمد'
      });
    }
  };

  const handleAdAction = async (adId: string, action: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setAds(prev => prev.map(ad => 
        ad.id === adId 
          ? { ...ad, status: action as any }
          : ad
      ));

      addNotification({
        type: 'success',
        title: 'عملیات موفق',
        message: `آگهی ${action === 'approved' ? 'تایید' : action === 'rejected' ? 'رد' : 'حذف'} شد`
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در عملیات',
        message: 'مشکلی در انجام عملیات پیش آمد'
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">مدیریت آگهی‌ها</h1>
          <Button variant="outline" disabled>
            <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
            در حال بارگذاری...
          </Button>
        </div>
        
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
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
          <p className="text-gray-600 mt-1">مدیریت و بررسی آگهی‌های کاربران</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button onClick={fetchAds} variant="outline">
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            خروجی Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">جستجو</label>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="جستجو در آگهی‌ها..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">وضعیت</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="pending">در انتظار</SelectItem>
                  <SelectItem value="approved">تایید شده</SelectItem>
                  <SelectItem value="rejected">رد شده</SelectItem>
                  <SelectItem value="deleted">حذف شده</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">دسته‌بندی</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب دسته" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="املاک و مستغلات">املاک و مستغلات</SelectItem>
                  <SelectItem value="موبایل و تکنولوژی">موبایل و تکنولوژی</SelectItem>
                  <SelectItem value="خدمات">خدمات</SelectItem>
                  <SelectItem value="خودرو">خودرو</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">مرتب‌سازی</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="مرتب‌سازی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">جدیدترین</SelectItem>
                  <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
                  <SelectItem value="views">بیشترین بازدید</SelectItem>
                  <SelectItem value="jumps">بیشترین پرش</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedAds.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {selectedAds.length} آگهی انتخاب شده
              </span>
              <div className="flex space-x-2 space-x-reverse">
                <Button
                  size="sm"
                  onClick={() => handleBulkAction('approved')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 ml-2" />
                  تایید انتخاب شده
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleBulkAction('rejected')}
                >
                  <XCircle className="w-4 h-4 ml-2" />
                  رد انتخاب شده
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('deleted')}
                >
                  <Trash2 className="w-4 h-4 ml-2" />
                  حذف انتخاب شده
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ads List */}
      <div className="space-y-4">
        {filteredAds.map((ad) => (
          <Card key={ad.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <input
                      type="checkbox"
                      checked={selectedAds.includes(ad.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAds(prev => [...prev, ad.id]);
                        } else {
                          setSelectedAds(prev => prev.filter(id => id !== ad.id));
                        }
                      }}
                      className="mt-1"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 space-x-reverse mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{ad.title}</h3>
                        <Badge className={statusMap[ad.status].color}>
                          {statusMap[ad.status].label}
                        </Badge>
                      </div>
                      
                      <p className="text-gray-600 mb-3 line-clamp-2">{ad.description}</p>
                      
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <User className="w-4 h-4" />
                          <span>{ad.user.name}</span>
                        </div>
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <Tag className="w-4 h-4" />
                          <span>{ad.category} - {ad.subcategory}</span>
                        </div>
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <MapPin className="w-4 h-4" />
                          <span>{ad.location}</span>
                        </div>
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(ad.createdAt)}</span>
                        </div>
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <Eye className="w-4 h-4" />
                          <span>{ad.views} بازدید</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAdAction(ad.id, 'approved')}
                    disabled={ad.status === 'approved'}
                  >
                    <CheckCircle className="w-4 h-4 ml-2" />
                    تایید
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAdAction(ad.id, 'rejected')}
                    disabled={ad.status === 'rejected'}
                  >
                    <XCircle className="w-4 h-4 ml-2" />
                    رد
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAdAction(ad.id, 'deleted')}
                    disabled={ad.status === 'deleted'}
                  >
                    <Trash2 className="w-4 h-4 ml-2" />
                    حذف
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAds.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ آگهی یافت نشد</h3>
            <p className="text-gray-500">با فیلترهای انتخابی هیچ آگهی‌ای یافت نشد</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
