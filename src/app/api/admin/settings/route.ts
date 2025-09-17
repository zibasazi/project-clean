import { NextRequest, NextResponse } from 'next/server';

// Mock settings data
let settings = {
  general: {
    siteName: 'نیازفایندر',
    siteDescription: 'سامانه هوشمند ثبت و یافتن نیازمندی‌ها',
    siteUrl: 'https://niazfinder.firebaseapp.com',
    adminEmail: 'admin@niazfinder.com',
    supportEmail: 'support@niazfinder.com',
    timezone: 'Asia/Tehran',
    language: 'fa',
    currency: 'IRR',
    dateFormat: 'YYYY/MM/DD',
    timeFormat: '24h'
  },
  features: {
    userRegistration: true,
    businessRegistration: true,
    adPosting: true,
    messaging: true,
    notifications: true,
    reviews: true,
    favorites: true,
    search: true,
    filters: true,
    categories: true,
    locations: true
  },
  moderation: {
    autoApproveAds: false,
    autoApproveBusinesses: false,
    requireEmailVerification: true,
    requirePhoneVerification: false,
    requireBusinessVerification: true,
    maxAdsPerUser: 10,
    maxImagesPerAd: 5,
    adExpirationDays: 30,
    businessExpirationDays: 365
  },
  payment: {
    enabled: false,
    currency: 'IRR',
    paymentMethods: ['bank_transfer', 'online'],
    commissionRate: 5,
    featuredAdPrice: 50000,
    premiumBusinessPrice: 200000,
    monthlySubscriptionPrice: 100000
  },
  seo: {
    metaTitle: 'نیازفایندر - سامانه هوشمند ثبت و یافتن نیازمندی‌ها',
    metaDescription: 'در نیازفایندر به راحتی نیازمندی‌های خود را ثبت کنید و یا خدمات و کالاهای مورد نیاز دیگران را بیابید.',
    metaKeywords: 'نیازمندی,آگهی,استخدام,املاک,خودرو,خدمات,خرید,فروش,ایران',
    ogImage: '/images/og-image.jpg',
    twitterCard: 'summary_large_image',
    robots: 'index,follow',
    sitemap: true
  },
  security: {
    maxLoginAttempts: 5,
    lockoutDuration: 15, // minutes
    passwordMinLength: 8,
    requireSpecialChars: true,
    requireNumbers: true,
    requireUppercase: true,
    sessionTimeout: 24, // hours
    twoFactorAuth: false,
    ipWhitelist: [],
    allowedDomains: []
  },
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    adminNotifications: true,
    userNotifications: true,
    businessNotifications: true,
    systemNotifications: true
  },
  analytics: {
    googleAnalytics: '',
    googleTagManager: '',
    facebookPixel: '',
    hotjar: '',
    mixpanel: '',
    customTracking: ''
  },
  maintenance: {
    maintenanceMode: false,
    maintenanceMessage: 'سایت در حال به‌روزرسانی است. لطفاً بعداً مراجعه کنید.',
    allowedIPs: ['127.0.0.1', '::1'],
    maintenanceStartTime: null,
    maintenanceEndTime: null
  }
};

// GET - دریافت تنظیمات
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');

    if (section && settings[section as keyof typeof settings]) {
      return NextResponse.json({
        success: true,
        data: settings[section as keyof typeof settings]
      });
    }

    return NextResponse.json({
      success: true,
      data: settings
    });

  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت تنظیمات' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی تنظیمات
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { section, data } = body;

    if (!section) {
      return NextResponse.json(
        { success: false, message: 'بخش تنظیمات الزامی است' },
        { status: 400 }
      );
    }

    if (!settings[section as keyof typeof settings]) {
      return NextResponse.json(
        { success: false, message: 'بخش تنظیمات نامعتبر است' },
        { status: 400 }
      );
    }

    // به‌روزرسانی تنظیمات
    settings[section as keyof typeof settings] = {
      ...settings[section as keyof typeof settings],
      ...data
    };

    return NextResponse.json({
      success: true,
      data: settings[section as keyof typeof settings],
      message: 'تنظیمات با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی تنظیمات' },
      { status: 500 }
    );
  }
}

// POST - بازنشانی تنظیمات به حالت پیش‌فرض
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { section } = body;

    if (section && settings[section as keyof typeof settings]) {
      // بازنشانی بخش خاص
      const defaultSettings = getDefaultSettings();
      settings[section as keyof typeof settings] = defaultSettings[section as keyof typeof defaultSettings];
      
      return NextResponse.json({
        success: true,
        data: settings[section as keyof typeof settings],
        message: `تنظیمات بخش ${section} به حالت پیش‌فرض بازگردانده شد`
      });
    } else {
      // بازنشانی همه تنظیمات
      settings = getDefaultSettings();
      
      return NextResponse.json({
        success: true,
        data: settings,
        message: 'همه تنظیمات به حالت پیش‌فرض بازگردانده شد'
      });
    }

  } catch (error) {
    console.error('Error resetting settings:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در بازنشانی تنظیمات' },
      { status: 500 }
    );
  }
}

// تابع کمکی برای دریافت تنظیمات پیش‌فرض
function getDefaultSettings() {
  return {
    general: {
      siteName: 'نیازفایندر',
      siteDescription: 'سامانه هوشمند ثبت و یافتن نیازمندی‌ها',
      siteUrl: 'https://niazfinder.firebaseapp.com',
      adminEmail: 'admin@niazfinder.com',
      supportEmail: 'support@niazfinder.com',
      timezone: 'Asia/Tehran',
      language: 'fa',
      currency: 'IRR',
      dateFormat: 'YYYY/MM/DD',
      timeFormat: '24h'
    },
    features: {
      userRegistration: true,
      businessRegistration: true,
      adPosting: true,
      messaging: true,
      notifications: true,
      reviews: true,
      favorites: true,
      search: true,
      filters: true,
      categories: true,
      locations: true
    },
    moderation: {
      autoApproveAds: false,
      autoApproveBusinesses: false,
      requireEmailVerification: true,
      requirePhoneVerification: false,
      requireBusinessVerification: true,
      maxAdsPerUser: 10,
      maxImagesPerAd: 5,
      adExpirationDays: 30,
      businessExpirationDays: 365
    },
    payment: {
      enabled: false,
      currency: 'IRR',
      paymentMethods: ['bank_transfer', 'online'],
      commissionRate: 5,
      featuredAdPrice: 50000,
      premiumBusinessPrice: 200000,
      monthlySubscriptionPrice: 100000
    },
    seo: {
      metaTitle: 'نیازفایندر - سامانه هوشمند ثبت و یافتن نیازمندی‌ها',
      metaDescription: 'در نیازفایندر به راحتی نیازمندی‌های خود را ثبت کنید و یا خدمات و کالاهای مورد نیاز دیگران را بیابید.',
      metaKeywords: 'نیازمندی,آگهی,استخدام,املاک,خودرو,خدمات,خرید,فروش,ایران',
      ogImage: '/images/og-image.jpg',
      twitterCard: 'summary_large_image',
      robots: 'index,follow',
      sitemap: true
    },
    security: {
      maxLoginAttempts: 5,
      lockoutDuration: 15,
      passwordMinLength: 8,
      requireSpecialChars: true,
      requireNumbers: true,
      requireUppercase: true,
      sessionTimeout: 24,
      twoFactorAuth: false,
      ipWhitelist: [],
      allowedDomains: []
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      adminNotifications: true,
      userNotifications: true,
      businessNotifications: true,
      systemNotifications: true
    },
    analytics: {
      googleAnalytics: '',
      googleTagManager: '',
      facebookPixel: '',
      hotjar: '',
      mixpanel: '',
      customTracking: ''
    },
    maintenance: {
      maintenanceMode: false,
      maintenanceMessage: 'سایت در حال به‌روزرسانی است. لطفاً بعداً مراجعه کنید.',
      allowedIPs: ['127.0.0.1', '::1'],
      maintenanceStartTime: null,
      maintenanceEndTime: null
    }
  };
}