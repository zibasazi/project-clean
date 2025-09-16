// Real Ads Data for Testing
export interface RealAd {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  price: number;
  currency: string;
  location: string;
  city: string;
  province: string;
  images: string[];
  tags: string[];
  status: 'active' | 'inactive' | 'sold' | 'expired';
  priority: 'normal' | 'premium' | 'urgent';
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  views: number;
  likes: number;
  shares: number;
  contactInfo: {
    phone: string;
    email: string;
    telegram?: string;
    whatsapp?: string;
  };
  seller: {
    uid: string;
    username: string;
    displayName: string;
    avatar: string;
    isVerified: boolean;
    rating: number;
    totalAds: number;
    joinedAt: number;
  };
  features: {
    isNegotiable: boolean;
    hasWarranty: boolean;
    isUrgent: boolean;
    isNew: boolean;
  };
  specifications?: Record<string, any>;
}

export const realAds: RealAd[] = [
  {
    id: 'ad_001',
    title: 'لپ‌تاپ اپل مک‌بوک پرو 13 اینچی',
    description: 'لپ‌تاپ اپل مک‌بوک پرو 13 اینچی مدل 2020 با پردازنده M1، 8 گیگابایت رم، 256 گیگابایت SSD. وضعیت عالی، کم استفاده، با گارانتی باقی‌مانده.',
    category: 'کامپیوتر و موبایل',
    subcategory: 'لپ‌تاپ',
    price: 25000000,
    currency: 'تومان',
    location: 'تهران، ونک',
    city: 'تهران',
    province: 'تهران',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=600&fit=crop'
    ],
    tags: ['لپ‌تاپ', 'اپل', 'مک‌بوک', 'M1', 'کامپیوتر'],
    status: 'active',
    priority: 'premium',
    createdAt: Date.now() - 86400000, // 1 day ago
    updatedAt: Date.now() - 3600000, // 1 hour ago
    expiresAt: Date.now() + 2592000000, // 30 days from now
    views: 245,
    likes: 18,
    shares: 5,
    contactInfo: {
      phone: '+98 912 345 6789',
      email: 'ahmad.mohammadi@gmail.com',
      telegram: '@ahmad_mohammadi',
      whatsapp: '+98 912 345 6789'
    },
    seller: {
      uid: 'user_001',
      username: 'ahmad_mohammadi',
      displayName: 'احمد محمدی',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      isVerified: true,
      rating: 4.8,
      totalAds: 12,
      joinedAt: 1640995200000
    },
    features: {
      isNegotiable: true,
      hasWarranty: true,
      isUrgent: false,
      isNew: false
    },
    specifications: {
      brand: 'Apple',
      model: 'MacBook Pro 13"',
      year: 2020,
      processor: 'M1',
      ram: '8GB',
      storage: '256GB SSD',
      screenSize: '13.3 inch',
      color: 'Space Gray'
    }
  },
  {
    id: 'ad_002',
    title: 'آپارتمان 2 خوابه در ونک',
    description: 'آپارتمان 2 خوابه، 1 پذیرایی، 1 آشپزخانه، 1 سرویس بهداشتی در منطقه ونک. دسترسی عالی به مترو و اتوبوس. پارکینگ و انباری دارد.',
    category: 'املاک',
    subcategory: 'آپارتمان',
    price: 4500000000,
    currency: 'تومان',
    location: 'تهران، ونک، خیابان ولیعصر',
    city: 'تهران',
    province: 'تهران',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1560448204-5c69a17c0b29?w=800&h=600&fit=crop'
    ],
    tags: ['آپارتمان', 'ونک', '2 خوابه', 'املاک', 'تهران'],
    status: 'active',
    priority: 'urgent',
    createdAt: Date.now() - 172800000, // 2 days ago
    updatedAt: Date.now() - 7200000, // 2 hours ago
    expiresAt: Date.now() + 2592000000, // 30 days from now
    views: 1890,
    likes: 156,
    shares: 23,
    contactInfo: {
      phone: '+98 913 456 7890',
      email: 'fatemeh.ahmadi@yahoo.com',
      telegram: '@fatemeh_ahmadi'
    },
    seller: {
      uid: 'user_002',
      username: 'fatemeh_ahmadi',
      displayName: 'فاطمه احمدی',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      isVerified: false,
      rating: 4.2,
      totalAds: 8,
      joinedAt: 1643673600000
    },
    features: {
      isNegotiable: true,
      hasWarranty: false,
      isUrgent: true,
      isNew: false
    },
    specifications: {
      rooms: 2,
      bedrooms: 2,
      bathrooms: 1,
      area: 85,
      floor: 3,
      totalFloors: 5,
      parking: true,
      storage: true,
      elevator: true,
      buildingAge: 8
    }
  },
  {
    id: 'ad_003',
    title: 'خدمات طراحی وب و اپلیکیشن موبایل',
    description: 'ارائه خدمات طراحی وب‌سایت، اپلیکیشن موبایل، طراحی UI/UX، سئو و بهینه‌سازی. تجربه 5 ساله در پروژه‌های مختلف.',
    category: 'خدمات',
    subcategory: 'طراحی و برنامه‌نویسی',
    price: 0,
    currency: 'تومان',
    location: 'تهران، تمام مناطق',
    city: 'تهران',
    province: 'تهران',
    images: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop'
    ],
    tags: ['طراحی وب', 'اپلیکیشن', 'UI/UX', 'سئو', 'برنامه‌نویسی'],
    status: 'active',
    priority: 'normal',
    createdAt: Date.now() - 259200000, // 3 days ago
    updatedAt: Date.now() - 14400000, // 4 hours ago
    expiresAt: Date.now() + 2592000000, // 30 days from now
    views: 567,
    likes: 45,
    shares: 12,
    contactInfo: {
      phone: '+98 914 567 8901',
      email: 'ali.rezaei@outlook.com',
      telegram: '@ali_rezaei',
      whatsapp: '+98 914 567 8901'
    },
    seller: {
      uid: 'user_003',
      username: 'ali_rezaei',
      displayName: 'علی رضایی',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      isVerified: true,
      rating: 4.9,
      totalAds: 25,
      joinedAt: 1635724800000
    },
    features: {
      isNegotiable: true,
      hasWarranty: true,
      isUrgent: false,
      isNew: false
    },
    specifications: {
      serviceType: 'طراحی و برنامه‌نویسی',
      experience: '5 سال',
      languages: ['React', 'Vue.js', 'Node.js', 'Flutter', 'React Native'],
      portfolio: 'https://alirezaei.com/portfolio'
    }
  },
  {
    id: 'ad_004',
    title: 'دوره آموزش زبان انگلیسی',
    description: 'دوره کامل آموزش زبان انگلیسی از مبتدی تا پیشرفته. کلاس‌های خصوصی و گروهی. مدرس با 10 سال تجربه و مدرک بین‌المللی.',
    category: 'آموزش',
    subcategory: 'زبان‌های خارجی',
    price: 1500000,
    currency: 'تومان',
    location: 'شیراز، تمام مناطق',
    city: 'شیراز',
    province: 'فارس',
    images: [
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop'
    ],
    tags: ['آموزش', 'زبان انگلیسی', 'کلاس خصوصی', 'مدرس', 'شیراز'],
    status: 'active',
    priority: 'normal',
    createdAt: Date.now() - 432000000, // 5 days ago
    updatedAt: Date.now() - 21600000, // 6 hours ago
    expiresAt: Date.now() + 2592000000, // 30 days from now
    views: 423,
    likes: 32,
    shares: 8,
    contactInfo: {
      phone: '+98 915 678 9012',
      email: 'zahra.hassani@gmail.com',
      telegram: '@zahra_hassani'
    },
    seller: {
      uid: 'user_004',
      username: 'zahra_hassani',
      displayName: 'زهرا حسنی',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      isVerified: false,
      rating: 4.6,
      totalAds: 6,
      joinedAt: 1646092800000
    },
    features: {
      isNegotiable: true,
      hasWarranty: false,
      isUrgent: false,
      isNew: false
    },
    specifications: {
      courseType: 'زبان انگلیسی',
      level: 'مبتدی تا پیشرفته',
      duration: '3 ماه',
      classType: 'خصوصی و گروهی',
      experience: '10 سال',
      certificate: 'مدرک بین‌المللی'
    }
  },
  {
    id: 'ad_005',
    title: 'تعمیر کامپیوتر و لپ‌تاپ',
    description: 'خدمات تعمیر کامپیوتر، لپ‌تاپ، تعویض قطعات، نصب نرم‌افزار، رفع مشکلات سخت‌افزاری و نرم‌افزاری. قیمت مناسب و ضمانت کار.',
    category: 'خدمات',
    subcategory: 'تعمیرات',
    price: 0,
    currency: 'تومان',
    location: 'تبریز، تمام مناطق',
    city: 'تبریز',
    province: 'آذربایجان شرقی',
    images: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800&h=600&fit=crop'
    ],
    tags: ['تعمیر', 'کامپیوتر', 'لپ‌تاپ', 'سخت‌افزار', 'نرم‌افزار'],
    status: 'active',
    priority: 'normal',
    createdAt: Date.now() - 604800000, // 7 days ago
    updatedAt: Date.now() - 28800000, // 8 hours ago
    expiresAt: Date.now() + 2592000000, // 30 days from now
    views: 234,
    likes: 19,
    shares: 4,
    contactInfo: {
      phone: '+98 916 789 0123',
      email: 'mohsen.karimi@yahoo.com',
      telegram: '@mohsen_karimi'
    },
    seller: {
      uid: 'user_005',
      username: 'mohsen_karimi',
      displayName: 'محسن کریمی',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      isVerified: false,
      rating: 4.3,
      totalAds: 4,
      joinedAt: 1648771200000
    },
    features: {
      isNegotiable: true,
      hasWarranty: true,
      isUrgent: false,
      isNew: false
    },
    specifications: {
      serviceType: 'تعمیر کامپیوتر و لپ‌تاپ',
      experience: '8 سال',
      specialties: ['سخت‌افزار', 'نرم‌افزار', 'تعویض قطعات', 'نصب سیستم'],
      warranty: 'ضمانت کار'
    }
  }
];

// Helper functions
export const getAdById = (id: string): RealAd | undefined => {
  return realAds.find(ad => ad.id === id);
};

export const getAdsByCategory = (category: string): RealAd[] => {
  return realAds.filter(ad => ad.category === category);
};

export const getAdsBySeller = (sellerUid: string): RealAd[] => {
  return realAds.filter(ad => ad.seller.uid === sellerUid);
};

export const getActiveAds = (): RealAd[] => {
  return realAds.filter(ad => ad.status === 'active');
};

export const searchAds = (query: string): RealAd[] => {
  const lowercaseQuery = query.toLowerCase();
  return realAds.filter(ad => 
    ad.title.toLowerCase().includes(lowercaseQuery) ||
    ad.description.toLowerCase().includes(lowercaseQuery) ||
    ad.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  );
};

export const incrementAdViews = (adId: string): void => {
  const ad = getAdById(adId);
  if (ad) {
    ad.views += 1;
  }
};

export const likeAd = (adId: string): void => {
  const ad = getAdById(adId);
  if (ad) {
    ad.likes += 1;
  }
};

export const shareAd = (adId: string): void => {
  const ad = getAdById(adId);
  if (ad) {
    ad.shares += 1;
  }
};
