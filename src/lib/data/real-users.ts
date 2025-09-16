// Real Users Data for Testing
export interface RealUser {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  photoURL?: string;
  phone?: string;
  bio?: string;
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  joinedAt: number;
  location: string;
  website?: string;
  socialLinks: {
    instagram?: string;
    telegram?: string;
    linkedin?: string;
  };
  role: 'admin' | 'user' | 'business';
  status: 'active' | 'inactive' | 'banned';
  lastSeen: number;
  isOnline: boolean;
}

export const realUsers: RealUser[] = [
  {
    uid: 'user_001',
    email: 'ahmad.mohammadi@gmail.com',
    displayName: 'احمد محمدی',
    username: 'ahmad_mohammadi',
    photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    phone: '+98 912 345 6789',
    bio: 'توسعه‌دهنده وب و علاقه‌مند به تکنولوژی',
    isVerified: true,
    followersCount: 1250,
    followingCount: 890,
    postsCount: 45,
    joinedAt: 1640995200000, // 2022-01-01
    location: 'تهران، ایران',
    website: 'https://ahmad-dev.ir',
    socialLinks: {
      instagram: '@ahmad_dev',
      telegram: '@ahmad_mohammadi',
      linkedin: 'ahmad-mohammadi-dev'
    },
    role: 'user',
    status: 'active',
    lastSeen: Date.now(),
    isOnline: true
  },
  {
    uid: 'user_002',
    email: 'fatemeh.ahmadi@yahoo.com',
    displayName: 'فاطمه احمدی',
    username: 'fatemeh_ahmadi',
    photoURL: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    phone: '+98 913 456 7890',
    bio: 'طراح گرافیک و هنرمند دیجیتال',
    isVerified: false,
    followersCount: 890,
    followingCount: 1200,
    postsCount: 32,
    joinedAt: 1643673600000, // 2022-02-01
    location: 'اصفهان، ایران',
    socialLinks: {
      instagram: '@fatemeh_design',
      telegram: '@fatemeh_ahmadi'
    },
    role: 'user',
    status: 'active',
    lastSeen: Date.now() - 3600000, // 1 hour ago
    isOnline: false
  },
  {
    uid: 'user_003',
    email: 'ali.rezaei@outlook.com',
    displayName: 'علی رضایی',
    username: 'ali_rezaei',
    photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    phone: '+98 914 567 8901',
    bio: 'کارآفرین و مشاور کسب‌وکار',
    isVerified: true,
    followersCount: 2100,
    followingCount: 1500,
    postsCount: 78,
    joinedAt: 1635724800000, // 2021-11-01
    location: 'مشهد، ایران',
    website: 'https://alirezaei.com',
    socialLinks: {
      instagram: '@ali_rezaei_business',
      linkedin: 'ali-rezaei-entrepreneur'
    },
    role: 'business',
    status: 'active',
    lastSeen: Date.now() - 1800000, // 30 minutes ago
    isOnline: true
  },
  {
    uid: 'user_004',
    email: 'zahra.hassani@gmail.com',
    displayName: 'زهرا حسنی',
    username: 'zahra_hassani',
    photoURL: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    phone: '+98 915 678 9012',
    bio: 'مدرس زبان انگلیسی و مترجم',
    isVerified: false,
    followersCount: 650,
    followingCount: 980,
    postsCount: 28,
    joinedAt: 1646092800000, // 2022-03-01
    location: 'شیراز، ایران',
    socialLinks: {
      instagram: '@zahra_english',
      telegram: '@zahra_hassani'
    },
    role: 'user',
    status: 'active',
    lastSeen: Date.now() - 7200000, // 2 hours ago
    isOnline: false
  },
  {
    uid: 'user_005',
    email: 'mohsen.karimi@yahoo.com',
    displayName: 'محسن کریمی',
    username: 'mohsen_karimi',
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    phone: '+98 916 789 0123',
    bio: 'تکنسین کامپیوتر و تعمیرکار',
    isVerified: false,
    followersCount: 420,
    followingCount: 650,
    postsCount: 15,
    joinedAt: 1648771200000, // 2022-04-01
    location: 'تبریز، ایران',
    socialLinks: {
      telegram: '@mohsen_karimi'
    },
    role: 'user',
    status: 'active',
    lastSeen: Date.now() - 900000, // 15 minutes ago
    isOnline: true
  },
  {
    uid: 'admin_001',
    email: 'admin@needsfinder.ir',
    displayName: 'مدیر سیستم',
    username: 'admin',
    photoURL: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
    phone: '+98 911 111 1111',
    bio: 'مدیر سیستم نیازفایندر',
    isVerified: true,
    followersCount: 5000,
    followingCount: 2000,
    postsCount: 150,
    joinedAt: 1609459200000, // 2021-01-01
    location: 'تهران، ایران',
    website: 'https://needsfinder.ir',
    socialLinks: {
      instagram: '@needsfinder_ir',
      telegram: '@needsfinder_support'
    },
    role: 'admin',
    status: 'active',
    lastSeen: Date.now(),
    isOnline: true
  }
];

// Helper functions
export const getUserById = (uid: string): RealUser | undefined => {
  return realUsers.find(user => user.uid === uid);
};

export const getUserByUsername = (username: string): RealUser | undefined => {
  return realUsers.find(user => user.username === username);
};

export const getUsersByRole = (role: 'admin' | 'user' | 'business'): RealUser[] => {
  return realUsers.filter(user => user.role === role);
};

export const getOnlineUsers = (): RealUser[] => {
  return realUsers.filter(user => user.isOnline);
};

export const updateUserLastSeen = (uid: string): void => {
  const user = getUserById(uid);
  if (user) {
    user.lastSeen = Date.now();
  }
};

export const setUserOnlineStatus = (uid: string, isOnline: boolean): void => {
  const user = getUserById(uid);
  if (user) {
    user.isOnline = isOnline;
    if (isOnline) {
      user.lastSeen = Date.now();
    }
  }
};
