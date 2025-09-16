export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: 'super_admin' | 'admin' | 'moderator' | 'support' | 'analyst';
  permissions: string[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    phone?: string;
    department?: string;
    bio?: string;
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: Date;
    failedLoginAttempts: number;
    lockedUntil?: Date;
    passwordExpiresAt?: Date;
  };
  activity: {
    totalLogins: number;
    lastActivity: Date;
    ipAddress?: string;
    userAgent?: string;
  };
}

export interface RegularUser {
  id: string;
  username: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  isActive: boolean;
  isVerified: boolean;
  isBlocked: boolean;
  role: 'user' | 'premium_user' | 'business_user';
  subscription?: {
    type: 'free' | 'premium' | 'business';
    startDate: Date;
    endDate?: Date;
    isActive: boolean;
  };
  stats: {
    totalAds: number;
    activeAds: number;
    totalViews: number;
    totalClicks: number;
    totalRevenue: number;
    rating: number;
    reviews: number;
  };
  location: {
    country: string;
    city: string;
    province: string;
    address?: string;
  };
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  lastActivity?: Date;
}

export interface UserFilter {
  role?: string[];
  isActive?: boolean;
  isVerified?: boolean;
  isBlocked?: boolean;
  subscription?: string[];
  location?: string[];
  search?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  sortBy?: 'createdAt' | 'lastLogin' | 'stats.totalAds' | 'stats.rating' | 'firstName' | 'email';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  verifiedUsers: number;
  blockedUsers: number;
  premiumUsers: number;
  businessUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  userGrowthRate: number;
  byRole: Record<string, number>;
  byLocation: Record<string, number>;
  bySubscription: Record<string, number>;
  dailyStats: Array<{
    date: string;
    newUsers: number;
    activeUsers: number;
    blockedUsers: number;
  }>;
}

export interface UserActivity {
  id: string;
  userId: string;
  action: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  metadata?: any;
}

export class UserManagementService {
  static async getUsers(filter: UserFilter = {}): Promise<{
    users: RegularUser[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Mock data - in real app, fetch from database
    const mockUsers: RegularUser[] = [
      {
        id: 'user-001',
        username: 'ahmad_mohammadi',
        email: 'ahmad@example.com',
        phone: '09123456789',
        firstName: 'احمد',
        lastName: 'محمدی',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        isActive: true,
        isVerified: true,
        isBlocked: false,
        role: 'premium_user',
        subscription: {
          type: 'premium',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31'),
          isActive: true
        },
        stats: {
          totalAds: 15,
          activeAds: 12,
          totalViews: 1250,
          totalClicks: 156,
          totalRevenue: 2500000,
          rating: 4.5,
          reviews: 23
        },
        location: {
          country: 'ایران',
          city: 'تهران',
          province: 'تهران',
          address: 'نیاوران، خیابان پاسداران'
        },
        preferences: {
          language: 'fa',
          timezone: 'Asia/Tehran',
          notifications: {
            email: true,
            sms: false,
            push: true
          }
        },
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        lastLogin: new Date('2024-01-15T10:30:00Z'),
        lastActivity: new Date('2024-01-15T14:20:00Z')
      },
      {
        id: 'user-002',
        username: 'fateme_ahmadi',
        email: 'fateme@example.com',
        phone: '09123456790',
        firstName: 'فاطمه',
        lastName: 'احمدی',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
        isActive: true,
        isVerified: true,
        isBlocked: false,
        role: 'business_user',
        subscription: {
          type: 'business',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31'),
          isActive: true
        },
        stats: {
          totalAds: 45,
          activeAds: 38,
          totalViews: 5600,
          totalClicks: 890,
          totalRevenue: 8500000,
          rating: 4.8,
          reviews: 67
        },
        location: {
          country: 'ایران',
          city: 'اصفهان',
          province: 'اصفهان',
          address: 'اصفهان، خیابان چهارباغ'
        },
        preferences: {
          language: 'fa',
          timezone: 'Asia/Tehran',
          notifications: {
            email: true,
            sms: true,
            push: true
          }
        },
        createdAt: new Date('2023-12-15'),
        updatedAt: new Date('2024-01-14'),
        lastLogin: new Date('2024-01-14T16:45:00Z'),
        lastActivity: new Date('2024-01-14T18:30:00Z')
      },
      {
        id: 'user-003',
        username: 'ali_karimi',
        email: 'ali@example.com',
        phone: '09123456791',
        firstName: 'علی',
        lastName: 'کریمی',
        isActive: true,
        isVerified: false,
        isBlocked: false,
        role: 'user',
        stats: {
          totalAds: 3,
          activeAds: 2,
          totalViews: 45,
          totalClicks: 8,
          totalRevenue: 0,
          rating: 0,
          reviews: 0
        },
        location: {
          country: 'ایران',
          city: 'مشهد',
          province: 'خراسان رضوی'
        },
        preferences: {
          language: 'fa',
          timezone: 'Asia/Tehran',
          notifications: {
            email: false,
            sms: false,
            push: false
          }
        },
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10'),
        lastLogin: new Date('2024-01-10T09:15:00Z'),
        lastActivity: new Date('2024-01-10T09:15:00Z')
      }
    ];

    // Apply filters
    let filteredUsers = mockUsers;

    if (filter.role && filter.role.length > 0) {
      filteredUsers = filteredUsers.filter(user => filter.role!.includes(user.role));
    }

    if (filter.isActive !== undefined) {
      filteredUsers = filteredUsers.filter(user => user.isActive === filter.isActive);
    }

    if (filter.isVerified !== undefined) {
      filteredUsers = filteredUsers.filter(user => user.isVerified === filter.isVerified);
    }

    if (filter.isBlocked !== undefined) {
      filteredUsers = filteredUsers.filter(user => user.isBlocked === filter.isBlocked);
    }

    if (filter.subscription && filter.subscription.length > 0) {
      filteredUsers = filteredUsers.filter(user => 
        user.subscription && filter.subscription!.includes(user.subscription.type)
      );
    }

    if (filter.location && filter.location.length > 0) {
      filteredUsers = filteredUsers.filter(user => 
        filter.location!.some(loc => 
          user.location.city.includes(loc) || 
          user.location.province.includes(loc)
        )
      );
    }

    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user => 
        user.firstName.toLowerCase().includes(searchTerm) ||
        user.lastName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.username.toLowerCase().includes(searchTerm) ||
        user.phone.includes(searchTerm)
      );
    }

    // Apply sorting
    if (filter.sortBy) {
      filteredUsers.sort((a, b) => {
        let aValue: any = a[filter.sortBy as keyof RegularUser];
        let bValue: any = b[filter.sortBy as keyof RegularUser];

        if (filter.sortBy.startsWith('stats.')) {
          const statKey = filter.sortBy.split('.')[1] as keyof RegularUser['stats'];
          aValue = a.stats[statKey];
          bValue = b.stats[statKey];
        }

        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (filter.sortOrder === 'desc') {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        } else {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        }
      });
    }

    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return {
      users: paginatedUsers,
      total: filteredUsers.length,
      page,
      limit,
      totalPages: Math.ceil(filteredUsers.length / limit)
    };
  }

  static async getUserById(id: string): Promise<RegularUser | null> {
    const { users } = await this.getUsers();
    return users.find(user => user.id === id) || null;
  }

  static async getAdminUsers(): Promise<AdminUser[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'admin-001',
        username: 'superadmin',
        email: 'superadmin@example.com',
        role: 'super_admin',
        permissions: ['*'],
        isActive: true,
        lastLogin: new Date(),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date(),
        profile: {
          firstName: 'Super',
          lastName: 'Admin',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
          phone: '+989123456789',
          department: 'IT'
        },
        security: {
          twoFactorEnabled: true,
          lastPasswordChange: new Date(),
          failedLoginAttempts: 0
        },
        activity: {
          totalLogins: 156,
          lastActivity: new Date(),
          ipAddress: '192.168.1.1',
          userAgent: 'Mozilla/5.0...'
        }
      }
    ];
  }

  static async updateUserStatus(
    userId: string, 
    status: 'active' | 'inactive' | 'blocked' | 'unblocked',
    reason?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, update database
      console.log(`Updating user ${userId} status to ${status}`);
      
      return {
        success: true,
        message: `کاربر با موفقیت ${status === 'active' ? 'فعال' : status === 'inactive' ? 'غیرفعال' : status === 'blocked' ? 'مسدود' : 'فعال'} شد`
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی وضعیت کاربر'
      };
    }
  }

  static async updateUserRole(
    userId: string, 
    role: RegularUser['role'],
    reason?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, update database
      console.log(`Updating user ${userId} role to ${role}`);
      
      return {
        success: true,
        message: `نقش کاربر با موفقیت به ${role} تغییر کرد`
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی نقش کاربر'
      };
    }
  }

  static async getUserStats(): Promise<UserStats> {
    // Mock data - in real app, calculate from database
    return {
      totalUsers: 15420,
      activeUsers: 12890,
      verifiedUsers: 11200,
      blockedUsers: 45,
      premiumUsers: 2340,
      businessUsers: 890,
      newUsersToday: 45,
      newUsersThisWeek: 312,
      newUsersThisMonth: 1247,
      userGrowthRate: 12.5,
      byRole: {
        'user': 12290,
        'premium_user': 2340,
        'business_user': 890
      },
      byLocation: {
        'تهران': 5670,
        'اصفهان': 2340,
        'مشهد': 1890,
        'شیراز': 1230,
        'سایر': 4290
      },
      bySubscription: {
        'free': 12290,
        'premium': 2340,
        'business': 890
      },
      dailyStats: []
    };
  }

  static async getUserActivity(userId: string, limit: number = 50): Promise<UserActivity[]> {
    // Mock data - in real app, fetch from database
    return [
      {
        id: 'activity-001',
        userId,
        action: 'login',
        description: 'ورود به سیستم',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        timestamp: new Date('2024-01-15T10:30:00Z')
      },
      {
        id: 'activity-002',
        userId,
        action: 'create_ad',
        description: 'ایجاد آگهی جدید',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        timestamp: new Date('2024-01-15T11:15:00Z'),
        metadata: { adId: 'ad-001', title: 'فروش آپارتمان' }
      },
      {
        id: 'activity-003',
        userId,
        action: 'update_profile',
        description: 'بروزرسانی پروفایل',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        timestamp: new Date('2024-01-15T12:00:00Z')
      }
    ];
  }

  static async bulkUpdateUsers(
    userIds: string[], 
    action: 'activate' | 'deactivate' | 'block' | 'unblock' | 'verify' | 'unverify',
    reason?: string
  ): Promise<{ success: boolean; message: string; updatedCount: number }> {
    try {
      // In real app, perform bulk operations
      console.log(`Bulk action ${action} on ${userIds.length} users`);
      
      return {
        success: true,
        message: `عملیات ${action} روی ${userIds.length} کاربر انجام شد`,
        updatedCount: userIds.length
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در انجام عملیات گروهی',
        updatedCount: 0
      };
    }
  }
}
