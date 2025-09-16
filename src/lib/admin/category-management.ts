export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  parentId?: string;
  children?: Category[];
  isActive: boolean;
  sortOrder: number;
  metadata: {
    seoTitle?: string;
    seoDescription?: string;
    keywords?: string[];
  };
  stats: {
    totalAds: number;
    activeAds: number;
    pendingAds: number;
    rejectedAds: number;
    views: number;
    clicks: number;
    revenue: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  category: string;
  color?: string;
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryFilter {
  parentId?: string;
  isActive?: boolean;
  search?: string;
  sortBy?: 'name' | 'sortOrder' | 'stats.totalAds' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface CategoryStats {
  totalCategories: number;
  activeCategories: number;
  inactiveCategories: number;
  categoriesWithAds: number;
  topCategories: Array<{
    category: string;
    count: number;
    revenue: number;
  }>;
  categoryGrowth: Array<{
    date: string;
    category: string;
    count: number;
  }>;
}

export class CategoryManagementService {
  static async getCategories(filter: CategoryFilter = {}): Promise<Category[]> {
    // Mock data - in real app, fetch from database
    const mockCategories: Category[] = [
      {
        id: 'cat-001',
        name: 'املاک و مستغلات',
        slug: 'real-estate',
        description: 'خرید و فروش املاک، آپارتمان، خانه، زمین',
        icon: '🏠',
        color: '#3B82F6',
        isActive: true,
        sortOrder: 1,
        metadata: {
          seoTitle: 'املاک و مستغلات - خرید و فروش ملک',
          seoDescription: 'خرید و فروش املاک، آپارتمان، خانه و زمین در بهترین مناطق',
          keywords: ['املاک', 'مستغلات', 'آپارتمان', 'خانه', 'زمین']
        },
        stats: {
          totalAds: 856,
          activeAds: 789,
          pendingAds: 23,
          rejectedAds: 44,
          views: 125000,
          clicks: 15600,
          revenue: 4500000
        },
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        children: [
          {
            id: 'cat-001-1',
            name: 'آپارتمان',
            slug: 'apartment',
            parentId: 'cat-001',
            isActive: true,
            sortOrder: 1,
            metadata: {},
            stats: {
              totalAds: 456,
              activeAds: 420,
              pendingAds: 12,
              rejectedAds: 24,
              views: 65000,
              clicks: 8200,
              revenue: 2500000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          },
          {
            id: 'cat-001-2',
            name: 'خانه ویلایی',
            slug: 'villa',
            parentId: 'cat-001',
            isActive: true,
            sortOrder: 2,
            metadata: {},
            stats: {
              totalAds: 200,
              activeAds: 185,
              pendingAds: 8,
              rejectedAds: 7,
              views: 35000,
              clicks: 4200,
              revenue: 1200000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          },
          {
            id: 'cat-001-3',
            name: 'زمین',
            slug: 'land',
            parentId: 'cat-001',
            isActive: true,
            sortOrder: 3,
            metadata: {},
            stats: {
              totalAds: 200,
              activeAds: 184,
              pendingAds: 3,
              rejectedAds: 13,
              views: 25000,
              clicks: 3200,
              revenue: 800000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          }
        ]
      },
      {
        id: 'cat-002',
        name: 'موبایل و تکنولوژی',
        slug: 'mobile-technology',
        description: 'موبایل، تبلت، لپ‌تاپ، کامپیوتر و لوازم جانبی',
        icon: '📱',
        color: '#10B981',
        isActive: true,
        sortOrder: 2,
        metadata: {
          seoTitle: 'موبایل و تکنولوژی - خرید و فروش گوشی و لپ‌تاپ',
          seoDescription: 'خرید و فروش موبایل، تبلت، لپ‌تاپ و لوازم تکنولوژی',
          keywords: ['موبایل', 'گوشی', 'لپ‌تاپ', 'کامپیوتر', 'تبلت']
        },
        stats: {
          totalAds: 434,
          activeAds: 398,
          pendingAds: 15,
          rejectedAds: 21,
          views: 89000,
          clicks: 11200,
          revenue: 2100000
        },
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        children: [
          {
            id: 'cat-002-1',
            name: 'موبایل',
            slug: 'mobile',
            parentId: 'cat-002',
            isActive: true,
            sortOrder: 1,
            metadata: {},
            stats: {
              totalAds: 234,
              activeAds: 215,
              pendingAds: 8,
              rejectedAds: 11,
              views: 50000,
              clicks: 6200,
              revenue: 1200000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          },
          {
            id: 'cat-002-2',
            name: 'لپ‌تاپ',
            slug: 'laptop',
            parentId: 'cat-002',
            isActive: true,
            sortOrder: 2,
            metadata: {},
            stats: {
              totalAds: 100,
              activeAds: 92,
              pendingAds: 4,
              rejectedAds: 4,
              views: 25000,
              clicks: 3200,
              revenue: 600000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          },
          {
            id: 'cat-002-3',
            name: 'کامپیوتر',
            slug: 'computer',
            parentId: 'cat-002',
            isActive: true,
            sortOrder: 3,
            metadata: {},
            stats: {
              totalAds: 100,
              activeAds: 91,
              pendingAds: 3,
              rejectedAds: 6,
              views: 14000,
              clicks: 1800,
              revenue: 300000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          }
        ]
      },
      {
        id: 'cat-003',
        name: 'خودرو',
        slug: 'automotive',
        description: 'خودرو، موتورسیکلت، قطعات و لوازم جانبی',
        icon: '🚗',
        color: '#F59E0B',
        isActive: true,
        sortOrder: 3,
        metadata: {
          seoTitle: 'خودرو - خرید و فروش ماشین و موتور',
          seoDescription: 'خرید و فروش خودرو، موتورسیکلت و قطعات خودرو',
          keywords: ['خودرو', 'ماشین', 'موتورسیکلت', 'قطعات خودرو']
        },
        stats: {
          totalAds: 389,
          activeAds: 356,
          pendingAds: 18,
          rejectedAds: 15,
          views: 95000,
          clicks: 12800,
          revenue: 3200000
        },
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        children: [
          {
            id: 'cat-003-1',
            name: 'خودرو سواری',
            slug: 'car',
            parentId: 'cat-003',
            isActive: true,
            sortOrder: 1,
            metadata: {},
            stats: {
              totalAds: 289,
              activeAds: 265,
              pendingAds: 12,
              rejectedAds: 12,
              views: 75000,
              clicks: 9800,
              revenue: 2500000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          },
          {
            id: 'cat-003-2',
            name: 'موتورسیکلت',
            slug: 'motorcycle',
            parentId: 'cat-003',
            isActive: true,
            sortOrder: 2,
            metadata: {},
            stats: {
              totalAds: 100,
              activeAds: 91,
              pendingAds: 6,
              rejectedAds: 3,
              views: 20000,
              clicks: 3000,
              revenue: 700000
            },
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15')
          }
        ]
      }
    ];

    // Apply filters
    let filteredCategories = mockCategories;

    if (filter.parentId !== undefined) {
      if (filter.parentId === null) {
        filteredCategories = filteredCategories.filter(cat => !cat.parentId);
      } else {
        filteredCategories = filteredCategories.filter(cat => cat.parentId === filter.parentId);
      }
    }

    if (filter.isActive !== undefined) {
      filteredCategories = filteredCategories.filter(cat => cat.isActive === filter.isActive);
    }

    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filteredCategories = filteredCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchTerm) ||
        cat.description?.toLowerCase().includes(searchTerm)
      );
    }

    // Apply sorting
    if (filter.sortBy) {
      filteredCategories.sort((a, b) => {
        let aValue: any = a[filter.sortBy as keyof Category];
        let bValue: any = b[filter.sortBy as keyof Category];

        if (filter.sortBy === 'stats.totalAds') {
          aValue = a.stats.totalAds;
          bValue = b.stats.totalAds;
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

    return filteredCategories;
  }

  static async getCategoryById(id: string): Promise<Category | null> {
    const categories = await this.getCategories();
    return categories.find(cat => cat.id === id) || null;
  }

  static async createCategory(categoryData: Partial<Category>): Promise<{
    success: boolean;
    message: string;
    category?: Category;
  }> {
    try {
      // In real app, save to database
      console.log('Creating category:', categoryData);
      
      return {
        success: true,
        message: 'دسته‌بندی با موفقیت ایجاد شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در ایجاد دسته‌بندی'
      };
    }
  }

  static async updateCategory(id: string, categoryData: Partial<Category>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, update in database
      console.log('Updating category:', id, categoryData);
      
      return {
        success: true,
        message: 'دسته‌بندی با موفقیت بروزرسانی شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در بروزرسانی دسته‌بندی'
      };
    }
  }

  static async deleteCategory(id: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // In real app, delete from database
      console.log('Deleting category:', id);
      
      return {
        success: true,
        message: 'دسته‌بندی با موفقیت حذف شد'
      };
    } catch (error) {
      return {
        success: false,
        message: 'خطا در حذف دسته‌بندی'
      };
    }
  }

  static async getCategoryStats(): Promise<CategoryStats> {
    // Mock data - in real app, calculate from database
    return {
      totalCategories: 15,
      activeCategories: 14,
      inactiveCategories: 1,
      categoriesWithAds: 12,
      topCategories: [
        {
          category: 'املاک و مستغلات',
          count: 856,
          revenue: 4500000
        },
        {
          category: 'موبایل و تکنولوژی',
          count: 434,
          revenue: 2100000
        },
        {
          category: 'خودرو',
          count: 389,
          revenue: 3200000
        }
      ],
      categoryGrowth: []
    };
  }

  static async getTags(category?: string): Promise<Tag[]> {
    // Mock data - in real app, fetch from database
    const mockTags: Tag[] = [
      {
        id: 'tag-001',
        name: 'آپارتمان',
        slug: 'apartment',
        category: 'املاک و مستغلات',
        color: '#3B82F6',
        isActive: true,
        usageCount: 456,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'tag-002',
        name: 'نیاوران',
        slug: 'niavaran',
        category: 'املاک و مستغلات',
        color: '#10B981',
        isActive: true,
        usageCount: 89,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'tag-003',
        name: '3 خواب',
        slug: '3-bedroom',
        category: 'املاک و مستغلات',
        color: '#F59E0B',
        isActive: true,
        usageCount: 234,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'tag-004',
        name: 'اپل',
        slug: 'apple',
        category: 'موبایل و تکنولوژی',
        color: '#8B5CF6',
        isActive: true,
        usageCount: 156,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'tag-005',
        name: 'لپ‌تاپ',
        slug: 'laptop',
        category: 'موبایل و تکنولوژی',
        color: '#EF4444',
        isActive: true,
        usageCount: 100,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15')
      }
    ];

    if (category) {
      return mockTags.filter(tag => tag.category === category);
    }

    return mockTags;
  }
}
