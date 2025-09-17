import { NextRequest, NextResponse } from 'next/server';

// Mock notifications data
let notifications = [
  {
    id: '1',
    title: 'کاربر جدید ثبت‌نام کرد',
    message: 'احمد محمدی در سایت ثبت‌نام کرد',
    type: 'user_registration',
    priority: 'low',
    status: 'unread',
    recipient: 'admin',
    data: {
      userId: '123',
      userName: 'احمد محمدی',
      userEmail: 'ahmad@example.com'
    },
    createdAt: '2024-01-20T14:30:00Z',
    readAt: null
  },
  {
    id: '2',
    title: 'کسب‌وکار جدید در انتظار تایید',
    message: 'فروشگاه احمدی منتظر تایید است',
    type: 'business_pending',
    priority: 'medium',
    status: 'unread',
    recipient: 'admin',
    data: {
      businessId: '456',
      businessName: 'فروشگاه احمدی',
      ownerName: 'احمد احمدی'
    },
    createdAt: '2024-01-20T13:45:00Z',
    readAt: null
  },
  {
    id: '3',
    title: 'آگهی جدید ایجاد شد',
    message: 'آگهی فروش آپارتمان ایجاد شد',
    type: 'ad_created',
    priority: 'low',
    status: 'read',
    recipient: 'admin',
    data: {
      adId: '789',
      adTitle: 'فروش آپارتمان ۳ خوابه',
      userId: '123'
    },
    createdAt: '2024-01-20T12:20:00Z',
    readAt: '2024-01-20T12:25:00Z'
  },
  {
    id: '4',
    title: 'پرداخت دریافت شد',
    message: 'پرداخت ۵۰,۰۰۰ ریال برای آگهی ویژه دریافت شد',
    type: 'payment_received',
    priority: 'high',
    status: 'unread',
    recipient: 'admin',
    data: {
      paymentId: 'pay_123',
      amount: 50000,
      currency: 'IRR',
      userId: '123'
    },
    createdAt: '2024-01-20T11:15:00Z',
    readAt: null
  },
  {
    id: '5',
    title: 'خطای سیستم',
    message: 'خطا در پردازش درخواست API',
    type: 'system_error',
    priority: 'high',
    status: 'unread',
    recipient: 'admin',
    data: {
      errorCode: 'API_500',
      errorMessage: 'Internal Server Error',
      endpoint: '/api/ads'
    },
    createdAt: '2024-01-20T10:30:00Z',
    readAt: null
  }
];

// GET - دریافت اعلان‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const type = searchParams.get('type');
    const priority = searchParams.get('priority');
    const status = searchParams.get('status');
    const recipient = searchParams.get('recipient');

    let filteredNotifications = [...notifications];

    // فیلتر بر اساس نوع
    if (type) {
      filteredNotifications = filteredNotifications.filter(notif => notif.type === type);
    }

    // فیلتر بر اساس اولویت
    if (priority) {
      filteredNotifications = filteredNotifications.filter(notif => notif.priority === priority);
    }

    // فیلتر بر اساس وضعیت
    if (status) {
      filteredNotifications = filteredNotifications.filter(notif => notif.status === status);
    }

    // فیلتر بر اساس گیرنده
    if (recipient) {
      filteredNotifications = filteredNotifications.filter(notif => notif.recipient === recipient);
    }

    // مرتب‌سازی بر اساس تاریخ ایجاد (جدیدترین اول)
    filteredNotifications.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // صفحه‌بندی
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

    // آمار اعلان‌ها
    const stats = {
      total: notifications.length,
      unread: notifications.filter(n => n.status === 'unread').length,
      high: notifications.filter(n => n.priority === 'high').length,
      medium: notifications.filter(n => n.priority === 'medium').length,
      low: notifications.filter(n => n.priority === 'low').length
    };

    return NextResponse.json({
      success: true,
      data: paginatedNotifications,
      stats,
      pagination: {
        page,
        limit,
        total: filteredNotifications.length,
        totalPages: Math.ceil(filteredNotifications.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت اعلان‌ها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد اعلان جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newNotification = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      readAt: null,
      status: 'unread'
    };

    notifications.unshift(newNotification);

    return NextResponse.json({
      success: true,
      data: newNotification,
      message: 'اعلان با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد اعلان' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی اعلان
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    const notificationIndex = notifications.findIndex(notif => notif.id === id);
    if (notificationIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'اعلان یافت نشد' },
        { status: 404 }
      );
    }

    notifications[notificationIndex] = {
      ...notifications[notificationIndex],
      ...updateData
    };

    return NextResponse.json({
      success: true,
      data: notifications[notificationIndex],
      message: 'اعلان با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی اعلان' },
      { status: 500 }
    );
  }
}

// DELETE - حذف اعلان
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه اعلان الزامی است' },
        { status: 400 }
      );
    }

    const notificationIndex = notifications.findIndex(notif => notif.id === id);
    if (notificationIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'اعلان یافت نشد' },
        { status: 404 }
      );
    }

    notifications.splice(notificationIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'اعلان با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting notification:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف اعلان' },
      { status: 500 }
    );
  }
}

// PATCH - علامت‌گذاری به عنوان خوانده شده
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, markAsRead } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'شناسه اعلان الزامی است' },
        { status: 400 }
      );
    }

    const notificationIndex = notifications.findIndex(notif => notif.id === id);
    if (notificationIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'اعلان یافت نشد' },
        { status: 404 }
      );
    }

    notifications[notificationIndex] = {
      ...notifications[notificationIndex],
      status: markAsRead ? 'read' : 'unread',
      readAt: markAsRead ? new Date().toISOString() : null
    };

    return NextResponse.json({
      success: true,
      data: notifications[notificationIndex],
      message: markAsRead ? 'اعلان به عنوان خوانده شده علامت‌گذاری شد' : 'اعلان به عنوان خوانده نشده علامت‌گذاری شد'
    });

  } catch (error) {
    console.error('Error marking notification:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در علامت‌گذاری اعلان' },
      { status: 500 }
    );
  }
}