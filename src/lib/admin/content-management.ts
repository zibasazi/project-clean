export interface AdContent {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  location: string;
  price: number;
  currency: string;
  images: string[];
  videos?: string[];
  documents?: string[];
  contactInfo: {
    name: string;
    phone: string;
    email?: string;
    telegram?: string;
    whatsapp?: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'deleted';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  featured: boolean;
  premium: boolean;
  views: number;
  clicks: number;
  shares: number;
  likes: number;
  reports: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  expiresAt?: Date;
  author: {
    id: string;
    name: string;
    email: string;
    phone: string;
    verified: boolean;
    rating: number;
  };
  tags: string[];
  metadata: {
    source: 'web' | 'mobile' | 'api';
    userAgent?: string;
    ipAddress?: string;
    referrer?: string;
  };
  moderation: {
    reviewedBy?: string;
    reviewedAt?: Date;
    rejectionReason?: string;
    notes?: string;
    flags: string[];
  };
}

export interface ContentFilter {
  status?: string[];
  category?: string[];
  location?: string[];
  priority?: string[];
  featured?: boolean;
  premium?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  author?: string;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'views' | 'clicks' | 'price' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface BulkAction {
  action: 'approve' | 'reject' | 'delete' | 'feature' | 'unfeature' | 'priority' | 'category';
  ids: string[];
  data?: any;
}

export interface ContentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  expired: number;
  deleted: number;
  featured: number;
  premium: number;
  byCategory: Record<string, number>;
  byLocation: Record<string, number>;
  byStatus: Record<string, number>;
  dailyStats: Array<{
    date: string;
    created: number;
    approved: number;
    rejected: number;
    views: number;
    clicks: number;
  }>;
}

export class ContentManagementService {
  static async getAds(filter: ContentFilter = {}): Promise<{
    ads: AdContent[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Mock data - in real app, fetch from database
    const mockAds: AdContent[] = [
      {
        id: 'ad-001',
        title: 'فروش آپارتمان 120 متری در نیاوران',
        description: 'آپارتمان 120 متری با 3 خواب در نیاوران، نزدیک به مترو و مراکز خرید',
        category: 'املاک و مستغلات',
        subcategory: 'آپارتمان',
        location: 'تهران - نیاوران',
        price: 8500000000,
        currency: 'IRR',
        images: [
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'
        ],
        contactInfo: {
          name: 'احمد محمدی',
          phone: '09123456789',
          email: 'ahmad@example.com',
          telegram: '@ahmad_m'
        },
        status: 'pending',
        priority: 'high',
        featured: false,
        premium: true,
        views: 156,
        clicks: 23,
        shares: 5,
        likes: 12,
        reports: 0,
        createdAt: new Date('2024-01-15T10:30:00Z'),
        updatedAt: new Date('2024-01-15T10:30:00Z'),
        author: {
          id: 'user-001',
          name: 'احمد محمدی',
          email: 'ahmad@example.com',
          phone: '09123456789',
          verified: true,
          rating: 4.5
        },
        tags: ['آپارتمان', 'نیاوران', '3 خواب'],
        metadata: {
          source: 'web',
          userAgent: 'Mozilla/5.0...',
          ipAddress: '192.168.1.1'
        },
        moderation: {
          flags: []
        }
      },
      {
        id: 'ad-002',
        title: 'لپ‌تاپ اپل مک‌بوک پرو 16 اینچ',
        description: 'لپ‌تاپ اپل مک‌بوک پرو 16 اینچ، مدل 2023، رنگ نقره‌ای',
        category: 'موبایل و تکنولوژی',
        subcategory: 'لپ‌تاپ',
        location: 'تهران - ونک',
        price: 45000000,
        currency: 'IRR',
        images: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop'
        ],
        contactInfo: {
          name: 'فاطمه احمدی',
          phone: '09123456790',
          email: 'fateme@example.com'
        },
        status: 'approved',
        priority: 'medium',
        featured: true,
        premium: false,
        views: 89,
        clicks: 15,
        shares: 3,
        likes: 8,
        reports: 0,
        createdAt: new Date('2024-01-14T15:20:00Z'),
        updatedAt: new Date('2024-01-14T16:30:00Z'),
        publishedAt: new Date('2024-01-14T16:30:00Z'),
        author: {
          id: 'user-002',
          name: 'فاطمه احمدی',
          email: 'fateme@example.com',
          phone: '09123456790',
          verified: true,
          rating: 4.2
        },
        tags: ['لپ‌تاپ', 'اپل', 'مک‌بوک'],
        metadata: {
          source: 'mobile',
          userAgent: 'Mobile Safari...',
          ipAddress: '192.168.1.2'
        },
        moderation: {
          reviewedBy: 'admin-001',
          reviewedAt: new Date('2024-01-14T16:30:00Z'),
          flags: []
        }
      }
    ];

    // Apply filters
    let filteredAds = mockAds;

    if (filter.status && filter.status.length > 0) {
      filteredAds = filteredAds.filter(ad => filter.status!.includes(ad.status));
    }

    if (filter.category && filter.category.length > 0) {
      filteredAds = filteredAds.filter(ad => filter.category!.includes(ad.category));
    }

    if (filter.location && filter.location.length > 0) {
      filteredAds = filteredAds.filter(ad => 
        filter.location!.some(loc => ad.location.includes(loc))
      );
    }

    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filteredAds = filteredAds.filter(ad => 
        ad.title.toLowerCase().includes(searchTerm) ||
        ad.description.toLowerCase().includes(searchTerm) ||
        ad.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    if (filter.featured !== undefined) {
      filteredAds = filteredAds.filter(ad => ad.featured === filter.featured);
    }

    if (filter.premium !== undefined) {
      filteredAds = filteredAds.filter(ad => ad.premium === filter.premium);
    }

    // Apply sorting
    if (filter.sortBy) {
      filteredAds.sort((a, b) => {
        let aValue: any = a[filter.sortBy as keyof AdContent];
        let bValue: any = b[filter.sortBy as keyof AdContent];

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
    const paginatedAds = filteredAds.slice(startIndex, endIndex);

    return {
      ads: paginatedAds,
      total: filteredAds.length,
      page,
      limit,
      totalPages: Math.ceil(filteredAds.length / limit)
    };
  }

  static async getAdById(id: string): Promise<AdContent | null> {
    const { ads } = await this.getAds();
    return ads.find(ad => ad.id === id) || null;
  }

  static async updateAdStatus(
    id: string, 
    status: AdContent['status'], 
    reviewedBy: string,
    rejectionReason?: string,
    notes?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // In real app, update database
      console.log(`Updating ad ${id} status to ${status}`);
      
      return {
        success: true,
        message: `آگهی با موفقیت ${status === 'approved' ? 'تایید' : 'رد'} شد`
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی وضعیت آگهی'
      };
    }
  }

  static async bulkUpdateAds(action: BulkAction): Promise<{
    success: boolean;
    message: string;
    updatedCount: number;
  }> {
    try {
      // In real app, perform bulk operations
      console.log(`Bulk action ${action.action} on ${action.ids.length} ads`);
      
      return {
        success: true,
        message: `عملیات ${action.action} روی ${action.ids.length} آگهی انجام شد`,
        updatedCount: action.ids.length
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در انجام عملیات گروهی',
        updatedCount: 0
      };
    }
  }

  static async getContentStats(): Promise<ContentStats> {
    // Mock data - in real app, calculate from database
    return {
      total: 2847,
      pending: 23,
      approved: 2656,
      rejected: 168,
      expired: 45,
      deleted: 12,
      featured: 156,
      premium: 89,
      byCategory: {
        'املاک و مستغلات': 856,
        'موبایل و تکنولوژی': 434,
        'خودرو': 389,
        'خدمات': 256,
        'آموزش': 198,
        'سایر': 214
      },
      byLocation: {
        'تهران': 967,
        'اصفهان': 434,
        'مشهد': 389,
        'شیراز': 256,
        'سایر': 201
      },
      byStatus: {
        'pending': 23,
        'approved': 2656,
        'rejected': 168,
        'expired': 45,
        'deleted': 12
      },
      dailyStats: []
    };
  }

  static async searchAds(query: string, filters: ContentFilter = {}): Promise<AdContent[]> {
    const { ads } = await this.getAds({ ...filters, search: query });
    return ads;
  }

  static async getFeaturedAds(): Promise<AdContent[]> {
    const { ads } = await this.getAds({ featured: true });
    return ads;
  }

  static async getPremiumAds(): Promise<AdContent[]> {
    const { ads } = await this.getAds({ premium: true });
    return ads;
  }

  static async getPendingAds(): Promise<AdContent[]> {
    const { ads } = await this.getAds({ status: ['pending'] });
    return ads;
  }

  static async getRejectedAds(): Promise<AdContent[]> {
    const { ads } = await this.getAds({ status: ['rejected'] });
    return ads;
  }
}
