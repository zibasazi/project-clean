import { NextRequest, NextResponse } from 'next/server';

// Mock data for categories
let categories = [
  {
    id: '1',
    name: 'املاک',
    slug: 'real-estate',
    description: 'خرید و فروش املاک',
    icon: 'home',
    color: '#3B82F6',
    parentId: null,
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'خودرو',
    slug: 'vehicles',
    description: 'خرید و فروش خودرو',
    icon: 'car',
    color: '#10B981',
    parentId: null,
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'استخدام',
    slug: 'jobs',
    description: 'فرصت‌های شغلی',
    icon: 'briefcase',
    color: '#F59E0B',
    parentId: null,
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'خدمات',
    slug: 'services',
    description: 'ارائه خدمات مختلف',
    icon: 'wrench',
    color: '#8B5CF6',
    parentId: null,
    isActive: true,
    sortOrder: 4,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'فروش آپارتمان',
    slug: 'apartment-sale',
    description: 'فروش آپارتمان',
    icon: 'building',
    color: '#3B82F6',
    parentId: '1',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '6',
    name: 'اجاره آپارتمان',
    slug: 'apartment-rent',
    description: 'اجاره آپارتمان',
    icon: 'key',
    color: '#3B82F6',
    parentId: '1',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];

// GET - دریافت لیست دسته‌بندی‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get('parentId');
    const isActive = searchParams.get('isActive');

    let filteredCategories = [...categories];

    // فیلتر بر اساس والد
    if (parentId !== null) {
      filteredCategories = filteredCategories.filter(cat => 
        parentId === 'null' ? cat.parentId === null : cat.parentId === parentId
      );
    }

    // فیلتر بر اساس وضعیت فعال
    if (isActive !== null) {
      filteredCategories = filteredCategories.filter(cat => 
        cat.isActive === (isActive === 'true')
      );
    }

    // مرتب‌سازی بر اساس sortOrder
    filteredCategories.sort((a, b) => a.sortOrder - b.sortOrder);

    return NextResponse.json({
      success: true,
      data: filteredCategories
    });

  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت دسته‌بندی‌ها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد دسته‌بندی جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newCategory = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true
    };

    categories.push(newCategory);

    return NextResponse.json({
      success: true,
      data: newCategory,
      message: 'دسته‌بندی با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد دسته‌بندی' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی دسته‌بندی
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    const categoryIndex = categories.findIndex(cat => cat.id === id);
    if (categoryIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'دسته‌بندی یافت نشد' },
        { status: 404 }
      );
    }

    categories[categoryIndex] = {
      ...categories[categoryIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: categories[categoryIndex],
      message: 'دسته‌بندی با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی دسته‌بندی' },
      { status: 500 }
    );
  }
}

// DELETE - حذف دسته‌بندی
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه دسته‌بندی الزامی است' },
        { status: 400 }
      );
    }

    // بررسی وجود زیردسته‌ها
    const hasChildren = categories.some(cat => cat.parentId === id);
    if (hasChildren) {
      return NextResponse.json(
        { success: false, message: 'ابتدا زیردسته‌های این دسته‌بندی را حذف کنید' },
        { status: 400 }
      );
    }

    const categoryIndex = categories.findIndex(cat => cat.id === id);
    if (categoryIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'دسته‌بندی یافت نشد' },
        { status: 404 }
      );
    }

    categories.splice(categoryIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'دسته‌بندی با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف دسته‌بندی' },
      { status: 500 }
    );
  }
}
