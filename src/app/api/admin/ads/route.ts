import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin_secret_key_2024';

// Mock ads data - در پروژه واقعی از دیتابیس استفاده کنید
const mockAds = [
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

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const admin = verifyAdminToken(request);
    if (!admin) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let filteredAds = [...mockAds];

    // Apply filters
    if (status && status !== 'all') {
      filteredAds = filteredAds.filter(ad => ad.status === status);
    }

    if (category && category !== 'all') {
      filteredAds = filteredAds.filter(ad => ad.category === category);
    }

    if (search) {
      filteredAds = filteredAds.filter(ad => 
        ad.title.toLowerCase().includes(search.toLowerCase()) ||
        ad.description.toLowerCase().includes(search.toLowerCase()) ||
        ad.user.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply sorting
    filteredAds.sort((a, b) => {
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

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAds = filteredAds.slice(startIndex, endIndex);

    return NextResponse.json({
      ads: paginatedAds,
      pagination: {
        page,
        limit,
        total: filteredAds.length,
        totalPages: Math.ceil(filteredAds.length / limit)
      }
    });

  } catch (error) {
    console.error('Get ads error:', error);
    return NextResponse.json(
      { message: 'خطا در سرور' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = verifyAdminToken(request);
    if (!admin) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const { adId, action, reason } = await request.json();

    if (!adId || !action) {
      return NextResponse.json(
        { message: 'شناسه آگهی و عملیات الزامی است' },
        { status: 400 }
      );
    }

    // Find ad in mock data
    const adIndex = mockAds.findIndex(ad => ad.id === adId);
    if (adIndex === -1) {
      return NextResponse.json(
        { message: 'آگهی یافت نشد' },
        { status: 404 }
      );
    }

    // Update ad status
    mockAds[adIndex].status = action;
    mockAds[adIndex].updatedAt = new Date().toISOString();

    // Log admin action
    console.log(`Admin ${admin.username} ${action} ad ${adId}${reason ? ` with reason: ${reason}` : ''}`);

    return NextResponse.json({
      message: 'عملیات با موفقیت انجام شد',
      ad: mockAds[adIndex]
    });

  } catch (error) {
    console.error('Update ad error:', error);
    return NextResponse.json(
      { message: 'خطا در سرور' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = verifyAdminToken(request);
    if (!admin) {
      return NextResponse.json(
        { message: 'دسترسی غیرمجاز' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const adId = searchParams.get('id');

    if (!adId) {
      return NextResponse.json(
        { message: 'شناسه آگهی الزامی است' },
        { status: 400 }
      );
    }

    // Find ad in mock data
    const adIndex = mockAds.findIndex(ad => ad.id === adId);
    if (adIndex === -1) {
      return NextResponse.json(
        { message: 'آگهی یافت نشد' },
        { status: 404 }
      );
    }

    // Soft delete (mark as deleted)
    mockAds[adIndex].status = 'deleted';
    mockAds[adIndex].updatedAt = new Date().toISOString();

    // Log admin action
    console.log(`Admin ${admin.username} deleted ad ${adId}`);

    return NextResponse.json({
      message: 'آگهی با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Delete ad error:', error);
    return NextResponse.json(
      { message: 'خطا در سرور' },
      { status: 500 }
    );
  }
}
