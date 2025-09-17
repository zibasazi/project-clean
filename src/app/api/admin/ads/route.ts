import { NextRequest, NextResponse } from 'next/server';

// Mock data for ads
let ads = [
  {
    id: '1',
    title: 'فروش آپارتمان ۳ خوابه در تهران',
    description: 'آپارتمان ۳ خوابه با بالکن و پارکینگ',
    category: 'املاک',
    subcategory: 'فروش آپارتمان',
    city: 'تهران',
    district: 'ونک',
    price: 2500000000,
    status: 'active',
    user: 'user1',
    images: ['image1.jpg', 'image2.jpg'],
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    featured: false,
    views: 150,
    contact: {
      phone: '09123456789',
      email: 'seller@example.com'
    }
  },
  {
    id: '2',
    title: 'نیاز به راننده تاکسی',
    description: 'به دنبال راننده با تجربه برای تاکسی',
    category: 'استخدام',
    subcategory: 'راننده',
    city: 'تهران',
    district: 'مرکز',
    price: 0,
    status: 'active',
    user: 'user2',
    images: [],
    createdAt: '2024-01-14T14:20:00Z',
    updatedAt: '2024-01-14T14:20:00Z',
    featured: true,
    views: 89,
    contact: {
      phone: '09987654321',
      email: 'company@example.com'
    }
  }
];

// GET - دریافت لیست آگهی‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const city = searchParams.get('city');
    const search = searchParams.get('search');

    let filteredAds = [...ads];

    // فیلتر بر اساس وضعیت
    if (status) {
      filteredAds = filteredAds.filter(ad => ad.status === status);
    }

    // فیلتر بر اساس دسته‌بندی
    if (category) {
      filteredAds = filteredAds.filter(ad => ad.category === category);
    }

    // فیلتر بر اساس شهر
    if (city) {
      filteredAds = filteredAds.filter(ad => ad.city === city);
    }

    // جستجو در عنوان و توضیحات
    if (search) {
      filteredAds = filteredAds.filter(ad => 
        ad.title.includes(search) || ad.description.includes(search)
      );
    }

    // صفحه‌بندی
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAds = filteredAds.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedAds,
      pagination: {
        page,
        limit,
        total: filteredAds.length,
        totalPages: Math.ceil(filteredAds.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching ads:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت آگهی‌ها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد آگهی جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newAd = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      status: 'pending' // آگهی‌های جدید در حالت انتظار تایید
    };

    ads.push(newAd);

    return NextResponse.json({
      success: true,
      data: newAd,
      message: 'آگهی با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating ad:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد آگهی' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی آگهی
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    const adIndex = ads.findIndex(ad => ad.id === id);
    if (adIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'آگهی یافت نشد' },
        { status: 404 }
      );
    }

    ads[adIndex] = {
      ...ads[adIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: ads[adIndex],
      message: 'آگهی با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating ad:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی آگهی' },
      { status: 500 }
    );
  }
}

// DELETE - حذف آگهی
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه آگهی الزامی است' },
        { status: 400 }
      );
    }

    const adIndex = ads.findIndex(ad => ad.id === id);
    if (adIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'آگهی یافت نشد' },
        { status: 404 }
      );
    }

    ads.splice(adIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'آگهی با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting ad:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف آگهی' },
      { status: 500 }
    );
  }
}