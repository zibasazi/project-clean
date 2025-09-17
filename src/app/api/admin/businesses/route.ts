import { NextRequest, NextResponse } from 'next/server';

// Mock data for businesses
let businesses = [
  {
    id: '1',
    name: 'فروشگاه لوازم خانگی احمدی',
    description: 'فروش انواع لوازم خانگی با کیفیت بالا',
    category: 'لوازم خانگی',
    subcategory: 'یخچال و فریزر',
    owner: {
      id: '2',
      name: 'سارا احمدی',
      email: 'sara@example.com',
      phone: '09987654321'
    },
    contact: {
      phone: '02112345678',
      email: 'info@ahmadi.com',
      website: 'https://ahmadi.com',
      address: 'تهران، ونک، خیابان ولیعصر'
    },
    location: {
      city: 'تهران',
      district: 'ونک',
      coordinates: {
        lat: 35.7219,
        lng: 51.3347
      }
    },
    status: 'active',
    isVerified: true,
    rating: 4.8,
    reviewCount: 156,
    createdAt: '2024-01-10T08:15:00Z',
    updatedAt: '2024-01-18T16:45:00Z',
    verifiedAt: '2024-01-12T10:30:00Z',
    businessHours: {
      monday: { open: '09:00', close: '18:00', isOpen: true },
      tuesday: { open: '09:00', close: '18:00', isOpen: true },
      wednesday: { open: '09:00', close: '18:00', isOpen: true },
      thursday: { open: '09:00', close: '18:00', isOpen: true },
      friday: { open: '09:00', close: '18:00', isOpen: true },
      saturday: { open: '10:00', close: '16:00', isOpen: true },
      sunday: { open: '10:00', close: '16:00', isOpen: true }
    },
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop'
    ],
    features: ['تحویل رایگان', 'گارانتی', 'نصب رایگان'],
    stats: {
      totalAds: 12,
      activeAds: 8,
      totalViews: 450,
      totalSales: 25
    }
  },
  {
    id: '2',
    name: 'آژانس املاک پایتخت',
    description: 'خرید و فروش و اجاره املاک در تهران',
    category: 'املاک',
    subcategory: 'آژانس املاک',
    owner: {
      id: '3',
      name: 'علی رضایی',
      email: 'ali@example.com',
      phone: '09111111111'
    },
    contact: {
      phone: '02198765432',
      email: 'info@paitakht.com',
      website: 'https://paitakht.com',
      address: 'تهران، تجریش، میدان تجریش'
    },
    location: {
      city: 'تهران',
      district: 'تجریش',
      coordinates: {
        lat: 35.8044,
        lng: 51.4285
      }
    },
    status: 'pending',
    isVerified: false,
    rating: 0,
    reviewCount: 0,
    createdAt: '2024-01-20T12:00:00Z',
    updatedAt: '2024-01-20T12:00:00Z',
    verifiedAt: null,
    businessHours: {
      monday: { open: '08:00', close: '20:00', isOpen: true },
      tuesday: { open: '08:00', close: '20:00', isOpen: true },
      wednesday: { open: '08:00', close: '20:00', isOpen: true },
      thursday: { open: '08:00', close: '20:00', isOpen: true },
      friday: { open: '08:00', close: '20:00', isOpen: true },
      saturday: { open: '09:00', close: '18:00', isOpen: true },
      sunday: { open: '09:00', close: '18:00', isOpen: true }
    },
    images: [],
    features: ['مشاوره رایگان', 'ارزیابی املاک'],
    stats: {
      totalAds: 0,
      activeAds: 0,
      totalViews: 0,
      totalSales: 0
    }
  }
];

// GET - دریافت لیست کسب‌وکارها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const city = searchParams.get('city');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    let filteredBusinesses = [...businesses];

    // فیلتر بر اساس وضعیت
    if (status) {
      filteredBusinesses = filteredBusinesses.filter(business => business.status === status);
    }

    // فیلتر بر اساس دسته‌بندی
    if (category) {
      filteredBusinesses = filteredBusinesses.filter(business => business.category === category);
    }

    // فیلتر بر اساس شهر
    if (city) {
      filteredBusinesses = filteredBusinesses.filter(business => business.location.city === city);
    }

    // جستجو در نام و توضیحات
    if (search) {
      filteredBusinesses = filteredBusinesses.filter(business => 
        business.name.includes(search) || 
        business.description.includes(search)
      );
    }

    // مرتب‌سازی
    filteredBusinesses.sort((a, b) => {
      const aValue = a[sortBy as keyof typeof a];
      const bValue = b[sortBy as keyof typeof b];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // صفحه‌بندی
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedBusinesses = filteredBusinesses.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedBusinesses,
      pagination: {
        page,
        limit,
        total: filteredBusinesses.length,
        totalPages: Math.ceil(filteredBusinesses.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching businesses:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت کسب‌وکارها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد کسب‌وکار جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newBusiness = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      verifiedAt: null,
      isVerified: false,
      status: 'pending',
      rating: 0,
      reviewCount: 0,
      stats: {
        totalAds: 0,
        activeAds: 0,
        totalViews: 0,
        totalSales: 0
      }
    };

    businesses.push(newBusiness);

    return NextResponse.json({
      success: true,
      data: newBusiness,
      message: 'کسب‌وکار با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating business:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد کسب‌وکار' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی کسب‌وکار
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    const businessIndex = businesses.findIndex(business => business.id === id);
    if (businessIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'کسب‌وکار یافت نشد' },
        { status: 404 }
      );
    }

    businesses[businessIndex] = {
      ...businesses[businessIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: businesses[businessIndex],
      message: 'کسب‌وکار با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating business:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی کسب‌وکار' },
      { status: 500 }
    );
  }
}

// DELETE - حذف کسب‌وکار
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه کسب‌وکار الزامی است' },
        { status: 400 }
      );
    }

    const businessIndex = businesses.findIndex(business => business.id === id);
    if (businessIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'کسب‌وکار یافت نشد' },
        { status: 404 }
      );
    }

    businesses.splice(businessIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'کسب‌وکار با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting business:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف کسب‌وکار' },
      { status: 500 }
    );
  }
}
