'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  UserCheck, 
  UserX, 
  Edit, 
  Trash2,
  Calendar,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
  Download,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { useAdminNotification } from '@/contexts/AdminNotificationContext';

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'blocked' | 'pending';
  role: 'user' | 'premium' | 'admin';
  location?: string;
  createdAt: string;
  lastLogin?: string;
  adsCount: number;
  totalViews: number;
  isVerified: boolean;
}

const statusMap = {
  active: { label: 'فعال', color: 'bg-green-100 text-green-800' },
  blocked: { label: 'مسدود', color: 'bg-red-100 text-red-800' },
  pending: { label: 'در انتظار', color: 'bg-orange-100 text-orange-800' }
};

const roleMap = {
  user: { label: 'کاربر عادی', color: 'bg-blue-100 text-blue-800' },
  premium: { label: 'کاربر ویژه', color: 'bg-purple-100 text-purple-800' },
  admin: { label: 'مدیر', color: 'bg-gray-100 text-gray-800' }
};

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const { addNotification } = useAdminNotification();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, statusFilter, roleFilter, sortBy]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockUsers: User[] = [
        {
          id: '1',
          name: 'احمد محمدی',
          email: 'ahmad@example.com',
          phone: '09123456789',
          avatar: '/avatars/ahmad.jpg',
          status: 'active',
          role: 'user',
          location: 'تهران',
          createdAt: '2024-01-10T10:30:00Z',
          lastLogin: '2024-01-15T14:20:00Z',
          adsCount: 5,
          totalViews: 234,
          isVerified: true
        },
        {
          id: '2',
          name: 'فاطمه احمدی',
          email: 'fatemeh@example.com',
          phone: '09987654321',
          status: 'active',
          role: 'premium',
          location: 'اصفهان',
          createdAt: '2024-01-08T15:20:00Z',
          lastLogin: '2024-01-15T09:15:00Z',
          adsCount: 12,
          totalViews: 567,
          isVerified: true
        },
        {
          id: '3',
          name: 'علی رضایی',
          email: 'ali@example.com',
          phone: '09111111111',
          status: 'blocked',
          role: 'user',
          location: 'مشهد',
          createdAt: '2024-01-05T09:15:00Z',
          lastLogin: '2024-01-12T16:30:00Z',
          adsCount: 2,
          totalViews: 45,
          isVerified: false
        },
        {
          id: '4',
          name: 'زهرا کریمی',
          email: 'zahra@example.com',
          phone: '09222222222',
          status: 'pending',
          role: 'user',
          location: 'شیراز',
          createdAt: '2024-01-14T11:45:00Z',
          adsCount: 0,
          totalViews: 0,
          isVerified: false
        }
      ];
      
      setUsers(mockUsers);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در بارگذاری کاربران',
        message: 'مشکلی در دریافت لیست کاربران پیش آمد'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        case 'ads':
          return b.adsCount - a.adsCount;
        case 'views':
          return b.totalViews - a.totalViews;
        default:
          return 0;
      }
    });

    setFilteredUsers(filtered);
  };

  const handleBulkAction = async (action: string) => {
    if (selectedUsers.length === 0) {
      addNotification({
        type: 'warning',
        title: 'هیچ کاربر انتخاب نشده',
        message: 'لطفاً ابتدا کاربرانی را انتخاب کنید'
      });
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsers(prev => prev.map(user => 
        selectedUsers.includes(user.id) 
          ? { ...user, status: action as any }
          : user
      ));

      addNotification({
        type: 'success',
        title: 'عملیات موفق',
        message: `${selectedUsers.length} کاربر ${action === 'active' ? 'فعال' : 'مسدود'} شد`
      });

      setSelectedUsers([]);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'خطا در عملیات',
        message: 'مشکلی در انجام عملیات پیش آمد'
      });
    }
  };

  const handleUserAction = async (userId: string, action: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setUsers(prev => prev.map(user => 
        user.id === userId 
          ? { ...user, status: action as any }
          : user
      ));

      addNotification({
        type: 'success',
        title: 'عملیات موفق',
        message: `کاربر ${action === 'active' ? 'فعال' : 'مسدود'} شد`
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت کاربران</h1>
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت کاربران</h1>
          <p className="text-gray-600 mt-1">مدیریت و کنترل کاربران سیستم</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button onClick={fetchUsers} variant="outline">
            <RefreshCw className="w-4 h-4 ml-2" />
            بروزرسانی
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            خروجی Excel
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">کل کاربران</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
              <UserCheck className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">کاربران فعال</p>
                <p className="text-2xl font-bold text-green-600">
                  {users.filter(u => u.status === 'active').length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">کاربران مسدود</p>
                <p className="text-2xl font-bold text-red-600">
                  {users.filter(u => u.status === 'blocked').length}
                </p>
              </div>
              <UserX className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">کاربران ویژه</p>
                <p className="text-2xl font-bold text-purple-600">
                  {users.filter(u => u.role === 'premium').length}
                </p>
              </div>
              <Shield className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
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
                  placeholder="جستجو در کاربران..."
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
                  <SelectItem value="active">فعال</SelectItem>
                  <SelectItem value="blocked">مسدود</SelectItem>
                  <SelectItem value="pending">در انتظار</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">نقش</label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب نقش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="user">کاربر عادی</SelectItem>
                  <SelectItem value="premium">کاربر ویژه</SelectItem>
                  <SelectItem value="admin">مدیر</SelectItem>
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
                  <SelectItem value="name">نام</SelectItem>
                  <SelectItem value="ads">تعداد آگهی</SelectItem>
                  <SelectItem value="views">بازدید</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {selectedUsers.length} کاربر انتخاب شده
              </span>
              <div className="flex space-x-2 space-x-reverse">
                <Button
                  size="sm"
                  onClick={() => handleBulkAction('active')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <UserCheck className="w-4 h-4 ml-2" />
                  فعال کردن
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleBulkAction('blocked')}
                >
                  <UserX className="w-4 h-4 ml-2" />
                  مسدود کردن
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Users List */}
      <div className="space-y-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(prev => [...prev, user.id]);
                        } else {
                          setSelectedUsers(prev => prev.filter(id => id !== user.id));
                        }
                      }}
                      className="mt-1"
                    />
                    
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 space-x-reverse mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                        <Badge className={statusMap[user.status].color}>
                          {statusMap[user.status].label}
                        </Badge>
                        <Badge className={roleMap[user.role].color}>
                          {roleMap[user.role].label}
                        </Badge>
                        {user.isVerified && (
                          <Badge className="bg-blue-100 text-blue-800">
                            تایید شده
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <Mail className="w-4 h-4" />
                          <span>{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center space-x-1 space-x-reverse">
                            <Phone className="w-4 h-4" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                        {user.location && (
                          <div className="flex items-center space-x-1 space-x-reverse">
                            <MapPin className="w-4 h-4" />
                            <span>{user.location}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-1 space-x-reverse">
                          <Calendar className="w-4 h-4" />
                          <span>عضویت: {formatDate(user.createdAt)}</span>
                        </div>
                        {user.lastLogin && (
                          <div className="flex items-center space-x-1 space-x-reverse">
                            <Calendar className="w-4 h-4" />
                            <span>آخرین ورود: {formatDate(user.lastLogin)}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-600">
                        <span>{user.adsCount} آگهی</span>
                        <span>{user.totalViews} بازدید</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUserAction(user.id, 'active')}
                    disabled={user.status === 'active'}
                  >
                    <UserCheck className="w-4 h-4 ml-2" />
                    فعال
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUserAction(user.id, 'blocked')}
                    disabled={user.status === 'blocked'}
                  >
                    <UserX className="w-4 h-4 ml-2" />
                    مسدود
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                  >
                    <Edit className="w-4 h-4 ml-2" />
                    ویرایش
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ کاربری یافت نشد</h3>
            <p className="text-gray-500">با فیلترهای انتخابی هیچ کاربری یافت نشد</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}