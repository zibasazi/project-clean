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
  UserCheck, 
  UserX, 
  Shield,
  ShieldCheck,
  ShieldAlert,
  Crown,
  Star,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Activity,
  MoreHorizontal,
  RefreshCw,
  Settings,
  Users,
  UserPlus,
  UserMinus,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { UserManagementService, RegularUser, UserFilter, UserStats } from '@/lib/admin/user-management';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface UserManagementProps {
  initialFilter?: UserFilter;
}

export default function AdvancedUserManagement({ initialFilter = {} }: UserManagementProps) {
  const [users, setUsers] = useState<RegularUser[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [filter, setFilter] = useState<UserFilter>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadUsers();
    loadStats();
  }, [filter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const result = await UserManagementService.getUsers(filter);
      setUsers(result.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await UserManagementService.getUserStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = () => {
    setFilter(prev => ({ ...prev, search: searchQuery }));
  };

  const handleRoleFilter = (role: string) => {
    setFilter(prev => ({ 
      ...prev, 
      role: role ? [role] : undefined 
    }));
  };

  const handleStatusFilter = (status: string) => {
    switch (status) {
      case 'active':
        setFilter(prev => ({ ...prev, isActive: true, isBlocked: false }));
        break;
      case 'inactive':
        setFilter(prev => ({ ...prev, isActive: false, isBlocked: false }));
        break;
      case 'blocked':
        setFilter(prev => ({ ...prev, isBlocked: true }));
        break;
      case 'verified':
        setFilter(prev => ({ ...prev, isVerified: true }));
        break;
      default:
        setFilter(prev => ({ 
          ...prev, 
          isActive: undefined, 
          isBlocked: undefined, 
          isVerified: undefined 
        }));
    }
  };

  const handleSortChange = (sortBy: string) => {
    setFilter(prev => ({ 
      ...prev, 
      sortBy: sortBy as any,
      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user.id));
    }
  };

  const handleUserStatusChange = async (userId: string, action: string) => {
    try {
      const result = await UserManagementService.updateUserStatus(
        userId, 
        action as any
      );
      
      if (result.success) {
        loadUsers();
        loadStats();
      }
    } catch (error) {
      console.error('Status change error:', error);
    }
  };

  const handleUserRoleChange = async (userId: string, role: RegularUser['role']) => {
    try {
      const result = await UserManagementService.updateUserRole(userId, role);
      
      if (result.success) {
        loadUsers();
        loadStats();
      }
    } catch (error) {
      console.error('Role change error:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedUsers.length === 0) return;

    try {
      const result = await UserManagementService.bulkUpdateUsers(
        selectedUsers, 
        action as any
      );
      
      if (result.success) {
        setSelectedUsers([]);
        loadUsers();
        loadStats();
      }
    } catch (error) {
      console.error('Bulk action error:', error);
    }
  };

  const getRoleBadge = (role: RegularUser['role']) => {
    const roleConfig = {
      user: { color: 'bg-gray-100 text-gray-800', icon: Users },
      premium_user: { color: 'bg-yellow-100 text-yellow-800', icon: Crown },
      business_user: { color: 'bg-purple-100 text-purple-800', icon: Star }
    };

    const config = roleConfig[role];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center`}>
        <Icon className="w-3 h-3 ml-1" />
        {role === 'user' && 'کاربر عادی'}
        {role === 'premium_user' && 'کاربر ویژه'}
        {role === 'business_user' && 'کاربر تجاری'}
      </Badge>
    );
  };

  const getStatusBadge = (user: RegularUser) => {
    if (user.isBlocked) {
      return (
        <Badge className="bg-red-100 text-red-800 flex items-center">
          <XCircle className="w-3 h-3 ml-1" />
          مسدود
        </Badge>
      );
    }

    if (!user.isActive) {
      return (
        <Badge className="bg-gray-100 text-gray-800 flex items-center">
          <UserX className="w-3 h-3 ml-1" />
          غیرفعال
        </Badge>
      );
    }

    if (!user.isVerified) {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 flex items-center">
          <AlertTriangle className="w-3 h-3 ml-1" />
          تایید نشده
        </Badge>
      );
    }

    return (
      <Badge className="bg-green-100 text-green-800 flex items-center">
        <CheckCircle className="w-3 h-3 ml-1" />
        فعال
      </Badge>
    );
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
          <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت کاربران</h1>
          <p className="text-gray-600">مدیریت و نظارت بر کاربران سیستم</p>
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
                  <p className="text-sm text-gray-600">کل کاربران</p>
                  <p className="text-2xl font-bold">{formatNumber(stats.totalUsers)}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کاربران فعال</p>
                  <p className="text-2xl font-bold text-green-600">{formatNumber(stats.activeUsers)}</p>
                </div>
                <UserCheck className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کاربران ویژه</p>
                  <p className="text-2xl font-bold text-purple-600">{formatNumber(stats.premiumUsers)}</p>
                </div>
                <Crown className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">مسدود شده</p>
                  <p className="text-2xl font-bold text-red-600">{formatNumber(stats.blockedUsers)}</p>
                </div>
                <UserX className="w-8 h-8 text-red-500" />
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
                  placeholder="جستجو در کاربران..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pr-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filter.role?.[0] || ''} onValueChange={handleRoleFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="نقش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">همه نقش‌ها</SelectItem>
                  <SelectItem value="user">کاربر عادی</SelectItem>
                  <SelectItem value="premium_user">کاربر ویژه</SelectItem>
                  <SelectItem value="business_user">کاربر تجاری</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={
                filter.isBlocked ? 'blocked' : 
                filter.isActive === false ? 'inactive' : 
                filter.isVerified ? 'verified' : 
                filter.isActive ? 'active' : 'all'
              } onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="active">فعال</SelectItem>
                  <SelectItem value="inactive">غیرفعال</SelectItem>
                  <SelectItem value="blocked">مسدود</SelectItem>
                  <SelectItem value="verified">تایید شده</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.sortBy || ''} onValueChange={handleSortChange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="مرتب‌سازی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">تاریخ ثبت نام</SelectItem>
                  <SelectItem value="lastLogin">آخرین ورود</SelectItem>
                  <SelectItem value="stats.totalAds">تعداد آگهی</SelectItem>
                  <SelectItem value="stats.rating">امتیاز</SelectItem>
                  <SelectItem value="firstName">نام</SelectItem>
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
                    اشتراک
                  </label>
                  <Select value={filter.subscription?.[0] || ''} onValueChange={(value) => 
                    setFilter(prev => ({ ...prev, subscription: value ? [value] : undefined }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="نوع اشتراک" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه اشتراک‌ها</SelectItem>
                      <SelectItem value="free">رایگان</SelectItem>
                      <SelectItem value="premium">ویژه</SelectItem>
                      <SelectItem value="business">تجاری</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    مکان
                  </label>
                  <Select value={filter.location?.[0] || ''} onValueChange={(value) => 
                    setFilter(prev => ({ ...prev, location: value ? [value] : undefined }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="شهر" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه شهرها</SelectItem>
                      <SelectItem value="تهران">تهران</SelectItem>
                      <SelectItem value="اصفهان">اصفهان</SelectItem>
                      <SelectItem value="مشهد">مشهد</SelectItem>
                      <SelectItem value="شیراز">شیراز</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 space-x-reverse">
                <span className="text-sm font-medium text-blue-900">
                  {selectedUsers.length} کاربر انتخاب شده
                </span>
              </div>
              <div className="flex space-x-2 space-x-reverse">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('activate')}
                  disabled={!hasPermission('edit_users')}
                >
                  <UserCheck className="w-4 h-4 ml-2" />
                  فعال کردن
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('block')}
                  disabled={!hasPermission('block_users')}
                >
                  <UserX className="w-4 h-4 ml-2" />
                  مسدود کردن
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleBulkAction('verify')}
                  disabled={!hasPermission('edit_users')}
                >
                  <ShieldCheck className="w-4 h-4 ml-2" />
                  تایید
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Users List */}
      <div className="space-y-4">
        {users.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ کاربری یافت نشد</h3>
              <p className="text-gray-500">کاربری با فیلترهای انتخابی یافت نشد</p>
            </CardContent>
          </Card>
        ) : (
          users.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4 space-x-reverse">
                  {/* Checkbox */}
                  <div className="flex-shrink-0 pt-1">
                    <Checkbox
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={() => handleSelectUser(user.id)}
                    />
                  </div>

                  {/* User Avatar */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gray-200 rounded-full overflow-hidden">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={`${user.firstName} ${user.lastName}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Users className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {user.firstName} {user.lastName}
                        </h3>
                        <p className="text-sm text-gray-600 mb-1">@{user.username}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {getRoleBadge(user.role)}
                        {getStatusBadge(user)}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500 mb-3">
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 ml-1" />
                        {user.phone}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 ml-1" />
                        {user.location.city}, {user.location.province}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 ml-1" />
                        {formatDate(user.createdAt)}
                      </div>
                      {user.lastLogin && (
                        <div className="flex items-center">
                          <Activity className="w-4 h-4 ml-1" />
                          آخرین ورود: {formatDate(user.lastLogin)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-6 space-x-reverse text-sm text-gray-500 mb-3">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 ml-1" />
                        {formatNumber(user.stats.totalAds)} آگهی
                      </div>
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 ml-1" />
                        {formatNumber(user.stats.totalViews)} بازدید
                      </div>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 ml-1" />
                        {user.stats.rating.toFixed(1)} امتیاز
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 ml-1" />
                        {formatCurrency(user.stats.totalRevenue)} درآمد
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {user.subscription && (
                          <Badge variant="outline" className="text-xs">
                            {user.subscription.type === 'free' && 'رایگان'}
                            {user.subscription.type === 'premium' && 'ویژه'}
                            {user.subscription.type === 'business' && 'تجاری'}
                          </Badge>
                        )}
                        {user.isVerified && (
                          <Badge variant="outline" className="text-xs text-green-600">
                            <ShieldCheck className="w-3 h-3 ml-1" />
                            تایید شده
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 space-x-reverse">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {/* View user details */}}
                        >
                          <Eye className="w-4 h-4 ml-2" />
                          مشاهده
                        </Button>
                        
                        {!user.isBlocked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUserStatusChange(user.id, 'block')}
                            disabled={!hasPermission('block_users')}
                            className="text-red-600 hover:text-red-700"
                          >
                            <UserX className="w-4 h-4 ml-2" />
                            مسدود
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUserStatusChange(user.id, 'unblock')}
                            disabled={!hasPermission('block_users')}
                            className="text-green-600 hover:text-green-700"
                          >
                            <UserCheck className="w-4 h-4 ml-2" />
                            فعال
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {/* Edit user */}}
                          disabled={!hasPermission('edit_users')}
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
          نمایش {users.length} از {stats?.totalUsers || 0} کاربر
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
