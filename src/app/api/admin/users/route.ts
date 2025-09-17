import { NextRequest, NextResponse } from 'next/server';

// Mock data for users
let users = [
  {
    id: '1',
    username: 'ahmad123',
    email: 'ahmad@example.com',
    firstName: 'احمد',
    lastName: 'محمدی',
    phone: '09123456789',
    role: 'user',
    status: 'active',
    isVerified: true,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    lastLogin: '2024-01-20T14:20:00Z',
    profile: {
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      bio: 'کاربر فعال سایت',
      city: 'تهران',
      district: 'ونک'
    },
    stats: {
      totalAds: 5,
      activeAds: 3,
      totalViews: 150,
      rating: 4.5
    }
  },
  {
    id: '2',
    username: 'sara456',
    email: 'sara@example.com',
    firstName: 'سارا',
    lastName: 'احمدی',
    phone: '09987654321',
    role: 'business',
    status: 'active',
    isVerified: true,
    createdAt: '2024-01-10T08:15:00Z',
    updatedAt: '2024-01-18T16:45:00Z',
    lastLogin: '2024-01-19T09:30:00Z',
    profile: {
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
      bio: 'صاحب کسب‌وکار',
      city: 'تهران',
      district: 'تجریش'
    },
    stats: {
      totalAds: 12,
      activeAds: 8,
      totalViews: 450,
      rating: 4.8
    }
  },
  {
    id: '3',
    username: 'ali789',
    email: 'ali@example.com',
    firstName: 'علی',
    lastName: 'رضایی',
    phone: '09111111111',
    role: 'user',
    status: 'pending',
    isVerified: false,
    createdAt: '2024-01-20T12:00:00Z',
    updatedAt: '2024-01-20T12:00:00Z',
    lastLogin: null,
    profile: {
      avatar: null,
      bio: null,
      city: 'اصفهان',
      district: 'مرکز'
    },
    stats: {
      totalAds: 0,
      activeAds: 0,
      totalViews: 0,
      rating: 0
    }
  }
];

// GET - دریافت لیست کاربران
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const role = searchParams.get('role');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    let filteredUsers = [...users];

    // فیلتر بر اساس وضعیت
    if (status) {
      filteredUsers = filteredUsers.filter(user => user.status === status);
    }

    // فیلتر بر اساس نقش
    if (role) {
      filteredUsers = filteredUsers.filter(user => user.role === role);
    }

    // جستجو در نام، ایمیل و نام کاربری
    if (search) {
      filteredUsers = filteredUsers.filter(user => 
        user.firstName.includes(search) || 
        user.lastName.includes(search) ||
        user.email.includes(search) ||
        user.username.includes(search)
      );
    }

    // مرتب‌سازی
    filteredUsers.sort((a, b) => {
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
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedUsers,
      pagination: {
        page,
        limit,
        total: filteredUsers.length,
        totalPages: Math.ceil(filteredUsers.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت کاربران' },
      { status: 500 }
    );
  }
}

// POST - ایجاد کاربر جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newUser = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null,
      isVerified: false,
      status: 'pending',
      stats: {
        totalAds: 0,
        activeAds: 0,
        totalViews: 0,
        rating: 0
      }
    };

    users.push(newUser);

    return NextResponse.json({
      success: true,
      data: newUser,
      message: 'کاربر با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد کاربر' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی کاربر
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    users[userIndex] = {
      ...users[userIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: users[userIndex],
      message: 'کاربر با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی کاربر' },
      { status: 500 }
    );
  }
}

// DELETE - حذف کاربر
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه کاربر الزامی است' },
        { status: 400 }
      );
    }

    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    users.splice(userIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'کاربر با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف کاربر' },
      { status: 500 }
    );
  }
}