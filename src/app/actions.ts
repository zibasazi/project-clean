
'use server';

import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  startAfter,
  doc,
  getDoc,
  where,
  type Query,
  deleteDoc,
  updateDoc,
  getCountFromServer,
  Timestamp,
  type QueryDocumentSnapshot,
  addDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData, UserProfile } from '@/lib/mock-requests';
import { z } from 'zod';
import type { Category } from '@/lib/constants';
import type { Message, Chat } from '@/lib/chat-types';

const PAGE_SIZE = 15;

const mockUser = {
  userId: 'mock-user-id-12345',
  userName: 'کاربر تستی',
  avatarImage: `https://placehold.co/100x100.png?text=${encodeURIComponent('کاربر')}`,
  avatarFallback: 'ک',
};

const mockRequestsData = [
  {
    title: 'خریدار پژو ۲۰۶ تیپ ۵',
    category: 'vehicles-car-car-ride',
    categoryPath: 'وسایل نقلیه / خودرو / سواری',
    description: 'خریدار پژو ۲۰۶ تیپ ۵، رنگ سفید، کارکرد زیر ۱۰۰ هزار کیلومتر، مدل بالای ۹۸. فنی سالم و بدون رنگ.',
    location: 'تهران',
    jumps: 5,
    specifics: { brand: 'پژو', model: '۲۰۶ تیپ ۵', mileage: '100000', color: 'سفید' },
  },
  {
    title: 'آپارتمان دو خوابه در سعادت آباد',
    category: 'real-estate-residential-sale-apartment-sale',
    categoryPath: 'املاک / فروش مسکونی / آپارتمان',
    description: 'نیازمند آپارتمان دو خوابه در منطقه سعادت آباد تهران، با پارکینگ و آسانسور. نورگیر عالی و دسترسی مناسب.',
    location: 'تهران',
    jumps: 0,
    specifics: { area: '110', rooms: '2', year: '1398', floor: '4' },
  },
  {
    title: 'لپ‌تاپ MacBook Air M1',
    category: 'electronics-computer-laptop',
    categoryPath: 'لوازم الکترونیکی / رایانه / لپ‌تاپ',
    description: 'به دنبال لپ‌تاپ MacBook Air M1 با حافظه ۵۱۲ گیگ هستم. تمیز و بدون خط و خش باشد. جعبه و لوازم کامل.',
    location: 'اصفهان',
    jumps: 2,
    specifics: { brand: 'Apple', cpu: 'M1', ram: '8GB', storage: '512GB SSD' },
  },
  {
    title: 'استخدام توسعه دهنده فرانت‌اند',
    category: 'jobs-it',
    categoryPath: 'استخدام و کاریابی / رایانه و فناوری اطلاعات',
    description: 'به یک توسعه دهنده فرانت‌اند مسلط به React و Next.js برای یک پروژه بلندمدت نیازمندیم. امکان دورکاری فراهم است. ارسال رزومه الزامی است.',
    location: 'کل ایران',
    jumps: 0,
    specifics: {},
  },
  {
    title: 'اجاره ویلا استخردار در شمال',
    category: 'real-estate-residential-rent-villa-rent',
    categoryPath: 'املاک / اجاره مسکونی / خانه و ویلا',
    description: 'نیازمند اجاره ویلای دوخوابه استخردار در شمال، نزدیک به دریا برای آخر هفته. منطقه رامسر یا متل قو.',
    location: 'مازندران',
    jumps: 0,
    specifics: { buildingArea: '150', landArea: '500', rooms: '2' },
  },
  {
    title: 'نیاز به نظافت کامل منزل',
    category: 'services-cleaning',
    categoryPath: 'خدمات / نظافت',
    description: 'نیاز به نظافت کامل منزل دو خوابه واقع در پونک. شامل شستشوی دیوارها و پنجره‌ها.',
    location: 'تهران',
    jumps: 0,
    specifics: {},
  },
  {
    title: 'خریدار کتونی نایکی ایرفورس',
    category: 'personal-items-clothing',
    categoryPath: 'وسایل شخصی / کیف، کفش و لباس',
    description: 'خریدار کتونی نایکی سایز ۴۲ مردانه، مدل ایرفورس. رنگ سفید یا مشکی.',
    location: 'شیراز',
    jumps: 0,
    specifics: {},
  },
  {
    title: 'خریدار گوشی سامسونگ S23 Ultra',
    category: 'electronics-mobile-tablet-mobile-phone',
    categoryPath: 'لوازم الکترونیکی / موبایل و تبلت / گوشی موبایل',
    description: 'خریدار گوشی سامسونگ S23 Ultra در حد نو، بدون هیچگونه خط و خش و با سلامت باتری بالای ۹۵ درصد.',
    location: 'مشهد',
    jumps: 1,
    specifics: { brand: 'Samsung', storage: '256GB', ram: '12GB', color: 'مشکی' },
  },
  {
    title: 'زمین مسکونی در کردان',
    category: 'real-estate-residential-sale-land-sale',
    categoryPath: 'املاک / فروش مسکونی / زمین و کلنگی',
    description: 'خریدار زمین مسکونی با ابعاد مناسب جهت ساخت ویلا در اطراف کردان. دسترسی به آب و برق داشته باشد.',
    location: 'البرز',
    jumps: 0,
    specifics: { area: '400', zoning: 'مسکونی' },
  },
  {
    title: 'مجموعه کتاب‌های هری پاتر',
    category: 'entertainment-books',
    categoryPath: 'سرگرمی و فراغت / کتاب و مجله',
    description: 'به دنبال مجموعه کامل کتاب‌های هری پاتر با ترجمه ویدا اسلامیه هستم. نسخه تمیز و سالم.',
    location: 'کل ایران',
    jumps: 0,
    specifics: {},
  },
];


const FilterSchema = z.object({
  lastDocId: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  specificFilters: z.record(z.string()).optional(),
});

type GetRequestsParams = z.infer<typeof FilterSchema>;

export async function getRequests(params: GetRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  try {
    const requestsCollection = collection(db, 'requests');
    const countSnapshot = await getCountFromServer(requestsCollection);
    
    if (countSnapshot.data().count === 0) {
        console.log("Requests collection is empty, seeding initial data.");
        await seedInitialRequests();
    }
    
    const validatedParams = FilterSchema.safeParse(params);
    if (!validatedParams.success) {
      throw new Error('Invalid request parameters');
    }
    const { lastDocId, category, location, sort, specificFilters } = validatedParams.data;

    
    let q: Query = query(requestsCollection);

    if (category && category !== 'all') {
      q = query(
        q,
        where('category', '>=', category),
        where('category', '<=', category + '\uf8ff')
      );
    }
    if (location && location !== 'همه ایران') {
      q = query(q, where('location', '==', location));
    }

    if (specificFilters) {
      for (const key in specificFilters) {
        const value = specificFilters[key];
        if (value && typeof value === 'string' && value.trim() !== '') {
          q = query(q, where(`specifics.${key}`, '==', value));
        }
      }
    }

    const sortOrder = sort === 'oldest' ? 'asc' : 'desc';
    q = query(q, orderBy('timestamp', sortOrder));

    if (lastDocId && lastDocId !== 'mock-cursor') {
      const lastDocRef = doc(db, 'requests', lastDocId);
      const lastDocSnapshot = await getDoc(lastDocRef);
      if (lastDocSnapshot.exists()) {
        q = query(q, startAfter(lastDocSnapshot));
      }
    }

    q = query(q, limit(PAGE_SIZE));

    const querySnapshot = await getDocs(q);

    const requests = querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        id: docSnapshot.id,
        timestamp: data.timestamp.toMillis(),
        specifics: data.specifics || {},
      } as RequestData;
    });

    const nextCursor =
      querySnapshot.docs.length > 0
        ? querySnapshot.docs[querySnapshot.docs.length - 1].id
        : null;
    const hasMore = requests.length === PAGE_SIZE;

    return { requests, nextCursor, hasMore };
  } catch (error) {
    console.error("⛔️ Firestore connection failed. Please check your Firebase project setup and security rules. Error:", error);

    const paginatedMockRequests = mockRequestsData.slice(0, PAGE_SIZE).map((req, index) => ({
      ...req,
      id: `mock-id-${index}`,
      userId: mockUser.userId,
      userName: mockUser.userName,
      avatarImage: mockUser.avatarImage,
      avatarFallback: mockUser.avatarFallback,
      timestamp: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
    }));
    const hasMore = mockRequestsData.length > PAGE_SIZE;
    return {
      requests: paginatedMockRequests,
      nextCursor: hasMore ? 'mock-cursor' : null,
      hasMore: hasMore,
    };
  }
}

export async function getUserRequests(userId: string): Promise<RequestData[]> {
  if (!userId) {
    return [];
  }
  const requestsCollection = collection(db, 'requests');
  const q = query(requestsCollection, where('userId', '==', userId), orderBy('timestamp', 'desc'));

  const querySnapshot = await getDocs(q);

  const requests = querySnapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data();
    return {
      ...data,
      id: docSnapshot.id,
      timestamp: data.timestamp.toMillis(),
      specifics: data.specifics || {},
    } as RequestData;
  });
  
  return requests;
}

export async function getAdminDashboardStats(): Promise<{
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
}> {
  try {
    const requestsCollection = collection(db, 'requests');
    const usersCollection = collection(db, 'users');
    
    // Get total counts
    const requestsCountSnapshot = await getCountFromServer(requestsCollection);
    const usersCountSnapshot = await getCountFromServer(usersCollection);

    // Get active requests count (last 30 days)
    const thirtyDaysAgo = Timestamp.fromMillis(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeRequestsQuery = query(requestsCollection, where('timestamp', '>', thirtyDaysAgo));
    const activeRequestsCountSnapshot = await getCountFromServer(activeRequestsQuery);

    return {
      totalRequests: requestsCountSnapshot.data().count,
      totalUsers: usersCountSnapshot.data().count,
      activeRequests: activeRequestsCountSnapshot.data().count,
    };
  } catch (error) {
    console.error("Error getting admin dashboard stats:", error);
    // In a development or auth-less environment, it's better to return zeroed-out stats
    // than to crash the page. This could be due to Firestore API not being enabled.
    return {
      totalRequests: 0,
      totalUsers: 0,
      activeRequests: 0,
    };
  }
}

const getDocumentById = async (collectionName: string, id: string): Promise<QueryDocumentSnapshot | null> => {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap as QueryDocumentSnapshot) : null;
};

const UserPaginationSchema = z.object({
  pageSize: z.number().min(1).max(100).default(20),
  lastDocId: z.string().optional().nullable(),
});

type GetUsersParams = z.infer<typeof UserPaginationSchema>;

export async function getUsers(params: GetUsersParams): Promise<{
  users: UserProfile[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const { pageSize, lastDocId } = UserPaginationSchema.parse(params);
  
  const usersCollection = collection(db, 'users');
  let q: Query = query(usersCollection, orderBy('createdAt', 'desc'), limit(pageSize));

  if (lastDocId) {
    const lastDoc = await getDocumentById('users', lastDocId);
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
  }

  const querySnapshot = await getDocs(q);

  const users = querySnapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data();
    return {
      ...data,
      uid: docSnapshot.id,
      createdAt: data.createdAt?.toMillis() || Date.now(),
    } as UserProfile;
  });

  const nextCursor = querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1].id : null;
  const hasMore = users.length === pageSize;

  return { users, nextCursor, hasMore };
}

export async function updateUserRole(uid: string, role: 'admin' | 'user'): Promise<{ success: boolean; message: string }> {
  try {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, { role });
    return { success: true, message: `نقش کاربر با موفقیت به ${role} تغییر یافت.` };
  } catch (error) {
    console.error("Error updating user role:", error);
    return { success: false, message: "مشکلی در به‌روزرسانی نقش کاربر پیش آمد." };
  }
}

const RequestPaginationSchema = z.object({
    pageSize: z.number().min(1).max(100).default(20),
    lastDocId: z.string().optional().nullable(),
});

type GetAdminRequestsParams = z.infer<typeof RequestPaginationSchema>;

export async function getAdminRequests(params: GetAdminRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
    const { pageSize, lastDocId } = RequestPaginationSchema.parse(params);

    const requestsCollection = collection(db, 'requests');
    let q: Query = query(requestsCollection, orderBy('timestamp', 'desc'), limit(pageSize));

    if (lastDocId) {
        const lastDoc = await getDocumentById('requests', lastDocId);
        if (lastDoc) {
            q = query(q, startAfter(lastDoc));
        }
    }

    const querySnapshot = await getDocs(q);

    const requests = querySnapshot.docs.map((docSnapshot) => {
        const data = docSnapshot.data();
        return {
            ...data,
            id: docSnapshot.id,
            timestamp: data.timestamp.toMillis(),
        } as RequestData;
    });

    const nextCursor = querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1].id : null;
    const hasMore = requests.length === pageSize;

    return { requests, nextCursor, hasMore };
}

export async function deleteRequest(id: string): Promise<{ success: boolean, message: string }> {
    try {
        await deleteDoc(doc(db, 'requests', id));
        return { success: true, message: "درخواست با موفقیت حذف شد." };
    } catch (error) {
        console.error("Error deleting request:", error);
        return { success: false, message: "مشکلی در حذف درخواست پیش آمد." };
    }
}

const CreateRequestSchema = z.object({
    title: z.string().min(3, 'عنوان آگهی باید حداقل ۳ کاراکتر باشد.'),
    category: z.string(),
    categoryPath: z.string(),
    description: z.string().min(10, 'توضیحات آگهی باید حداقل ۱۰ کاراکتر باشد.'),
    specifics: z.record(z.any()),
    location: z.string(),
    jumps: z.number(),
});

export async function createRequest(data: z.infer<typeof CreateRequestSchema>): Promise<{ success: boolean; message: string }> {
    const validatedData = CreateRequestSchema.safeParse(data);
    if (!validatedData.success) {
        console.error("Invalid create request data:", validatedData.error);
        return { success: false, message: "اطلاعات ارسال شده نامعتبر است." };
    }
    
    const mockUser = {
      userId: 'mock-user-id-12345',
      userName: 'کاربر تستی',
      avatarImage: `https://placehold.co/100x100.png?text=${encodeURIComponent('کاربر')}`,
      avatarFallback: 'ک',
    };

    try {
        await addDoc(collection(db, 'requests'), {
            ...validatedData.data,
            userId: mockUser.userId,
            userName: mockUser.userName,
            avatarImage: mockUser.avatarImage,
            avatarFallback: mockUser.avatarFallback,
            timestamp: serverTimestamp(),
        });
        return { success: true, message: "درخواست شما با موفقیت در سامانه ثبت گردید." };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, message: "مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید." };
    }
}

// --- CATEGORY ACTIONS ---

const categoryCollection = collection(db, 'categories');

async function seedInitialRequests() {
    const batch = writeBatch(db);
    const requestsCollection = collection(db, 'requests');
    
    for (const reqData of mockRequestsData) {
        const docRef = doc(requestsCollection); // auto-generate ID
        batch.set(docRef, {
            ...reqData,
            userId: mockUser.userId,
            userName: mockUser.userName,
            avatarImage: mockUser.avatarImage,
            avatarFallback: mockUser.avatarFallback,
            timestamp: new Timestamp(Math.floor(Date.now() / 1000) - Math.floor(Math.random() * 30 * 24 * 60 * 60), 0), // Random timestamp in the last 30 days
        });
    }

    await batch.commit();
    console.log("Firestore requests seeded successfully.");
}

const initialCategories: Omit<Category, 'id' | 'value' | 'label'>[] = [
  {
    name: 'املاک',
    slug: 'real-estate',
    subCategories: [
      {
        name: 'فروش مسکونی',
        slug: 'residential-sale',
        subCategories: [
          { 
            name: 'آپارتمان',
            slug: 'apartment-sale',
            specificFields: [
              { name: 'area', label: 'متراژ (متر مربع)', type: 'number', placeholder: 'مثلاً: ۱۲۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' }, { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' }, { value: '4', label: 'چهار یا بیشتر' },
              ]},
              { name: 'year', label: 'سال ساخت', type: 'number', placeholder: 'مثلاً: ۱۳۹۵' },
              { name: 'floor', label: 'طبقه', type: 'number', placeholder: 'مثلاً: ۳'},
            ]
          },
          { 
            name: 'خانه و ویلا',
            slug: 'villa-sale',
            specificFields: [
              { name: 'buildingArea', label: 'متراژ بنا (متر)', type: 'number', placeholder: 'مثلاً: ۲۵۰' },
              { name: 'landArea', label: 'متراژ زمین (متر)', type: 'number', placeholder: 'مثلاً: ۱۰۰۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' }, { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' }, { value: '4', label: 'چهار یا بیشتر' },
              ]},
              { name: 'year', label: 'سال ساخت', type: 'number', placeholder: 'مثلاً: ۱۳۸۸' },
            ]
          },
          { 
            name: 'زمین و کلنگی',
            slug: 'land-sale',
            specificFields: [
              { name: 'area', label: 'متراژ (متر مربع)', type: 'number', placeholder: 'مثلاً: ۵۰۰' },
              { name: 'zoning', label: 'نوع کاربری', type: 'text', placeholder: 'مثلاً: مسکونی' },
            ]
          },
        ],
      },
      {
        name: 'اجاره مسکونی',
        slug: 'residential-rent',
        subCategories: [
          { 
            name: 'آپارتمان', 
            slug: 'apartment-rent',
            specificFields: [
              { name: 'area', label: 'متراژ (متر مربع)', type: 'number', placeholder: 'مثلاً: ۱۲۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' }, { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' }, { value: '4', label: 'چهار یا بیشتر' },
              ]},
              { name: 'floor', label: 'طبقه', type: 'number', placeholder: 'مثلاً: ۳'},
            ]
          },
          { 
            name: 'خانه و ویلا', 
            slug: 'villa-rent',
             specificFields: [
              { name: 'buildingArea', label: 'متراژ بنا (متر)', type: 'number', placeholder: 'مثلاً: ۲۵۰' },
              { name: 'landArea', label: 'متراژ زمین (متر)', type: 'number', placeholder: 'مثلاً: ۱۰۰۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' }, { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' }, { value: '4', label: 'چهار یا بیشتر' },
              ]},
            ]
          },
        ],
      },
    ],
  },
  {
    name: 'وسایل نقلیه',
    slug: 'vehicles',
    subCategories: [
        {
            name: 'خودرو',
            slug: 'car',
            subCategories: [
                { 
                  name: 'سواری',
                  slug: 'car-ride',
                  specificFields: [
                    { name: 'brand', label: 'برند', type: 'text', placeholder: 'مثلاً: پژو' },
                    { name: 'model', label: 'مدل', type: 'text', placeholder: 'مثلاً: پارس' },
                    { name: 'mileage', label: 'کارکرد (کیلومتر)', type: 'number', placeholder: 'مثلاً: ۱۰۰۰۰۰' },
                    { name: 'color', label: 'رنگ', type: 'text', placeholder: 'مثلاً: سفید' },
                  ]
                },
                { name: 'سنگین', slug: 'car-heavy' },
                { name: 'کلاسیک', slug: 'car-classic' },
            ]
        },
        { name: 'موتورسیکلت', slug: 'motorcycle' },
        { name: 'قطعات یدکی', slug: 'spare-parts' },
        { name: 'قایق', slug: 'boat' }
    ]
  },
  {
    name: 'لوازم الکترونیکی',
    slug: 'electronics',
    subCategories: [
        {
            name: 'موبایل و تبلت',
            slug: 'mobile-tablet',
            subCategories: [
                { 
                  name: 'گوشی موبایل',
                  slug: 'mobile-phone',
                  specificFields: [
                    { name: 'brand', label: 'برند', type: 'text', placeholder: 'مثلاً: Apple' },
                    { name: 'storage', label: 'حافظه داخلی', type: 'text', placeholder: 'مثلاً: 256GB' },
                    { name: 'ram', label: 'مقدار RAM', type: 'text', placeholder: 'مثلاً: 8GB' },
                    { name: 'color', label: 'رنگ', type: 'text', placeholder: 'مثلاً: Deep Purple' },
                  ]
                },
                { name: 'تبلت', slug: 'tablet' },
                { name: 'لوازم جانبی', slug: 'mobile-accessories' },
            ]
        },
        {
            name: 'رایانه',
            slug: 'computer',
            subCategories: [
                { name: 'رایانه رومیزی', slug: 'desktop-computer' },
                { 
                  name: 'لپ‌تاپ',
                  slug: 'laptop',
                  specificFields: [
                    { name: 'brand', label: 'برند', type: 'text', placeholder: 'مثلاً: Asus' },
                    { name: 'cpu', label: 'پردازنده', type: 'text', placeholder: 'مثلاً: Core i7' },
                    { name: 'ram', label: 'مقدار RAM', type: 'text', placeholder: 'مثلاً: 16GB' },
                    { name: 'storage', label: 'حافظه داخلی', type: 'text', placeholder: 'مثلاً: 1TB SSD' },
                  ]
                },
                { name: 'قطعات و لوازم جانبی', slug: 'computer-parts' },
            ]
        },
        { name: 'کنسول بازی', slug: 'game-console' },
    ]
  },
  { name: 'مربوط به خانه', slug: 'home-appliances' },
  {
    name: 'خدمات',
    slug: 'services',
    subCategories: [
        { name: 'نظافت', slug: 'cleaning' }
    ]
  },
  {
    name: 'وسایل شخصی',
    slug: 'personal-items',
    subCategories: [
        { name: 'کیف، کفش و لباس', slug: 'clothing' }
    ]
  },
  {
    name: 'سرگرمی و فراغت',
    slug: 'entertainment',
    subCategories: [
        { name: 'کتاب و مجله', slug: 'books' }
    ]
  },
  { name: 'اجتماعی', slug: 'social' },
  {
    name: 'استخدام و کاریابی',
    slug: 'jobs',
    subCategories: [
      { name: 'رایانه و فناوری اطلاعات', slug: 'it' }
    ]
  },
];

async function seedInitialCategories() {
  const batch = writeBatch(db);

  const addCategoryRecursive = (categoryData: any, parentId: string | null = null, parentSlug: string = '') => {
    const newDocRef = doc(categoryCollection); // Client-side ID generation
    const currentSlug = parentSlug ? `${parentSlug}-${categoryData.slug}` : categoryData.slug;

    const newCategory = {
      name: categoryData.name,
      label: categoryData.name,
      value: currentSlug,
      slug: currentSlug,
      parentId: parentId,
      description: categoryData.description || null,
      specificFields: categoryData.specificFields || [],
    };
    batch.set(newDocRef, newCategory);

    if (categoryData.subCategories) {
      categoryData.subCategories.forEach((subCat: any) => {
        addCategoryRecursive(subCat, newDocRef.id, currentSlug);
      });
    }
  };

  initialCategories.forEach(cat => addCategoryRecursive(cat));
  
  await batch.commit();
  console.log("Firestore categories seeded successfully.");
}


export async function getCategories(): Promise<Category[]> {
  try {
    // One-time check to seed the database if it's empty
    const countSnapshot = await getCountFromServer(categoryCollection);
    if (countSnapshot.data().count === 0) {
      console.log("Categories collection is empty, seeding initial data...");
      await seedInitialCategories();
    }
    
    // Proceed with fetching categories as usual
    const querySnapshot = await getDocs(query(categoryCollection, orderBy('name', 'asc')));
    const allCategories: Category[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Category));

    const categoryMap = new Map(allCategories.map(cat => [cat.id, { ...cat, subCategories: [] as Category[] }]));
    const nestedCategories: Category[] = [];

    allCategories.forEach(cat => {
      const catWithSubcategories = categoryMap.get(cat.id)!;
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        categoryMap.get(cat.parentId)?.subCategories.push(catWithSubcategories);
      } else {
        nestedCategories.push(catWithSubcategories);
      }
    });

    return nestedCategories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

const CreateCategorySchema = z.object({
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک فقط میتواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد.'),
  parentId: z.string().nullable().optional(),
  description: z.string().optional(),
});

export async function createCategory(data: z.infer<typeof CreateCategorySchema>): Promise<{ success: boolean; message: string }> {
  const validatedData = CreateCategorySchema.safeParse(data);
  if (!validatedData.success) {
    return { success: false, message: validatedData.error.errors.map(e => e.message).join('\n') };
  }
  
  const slugQuery = query(categoryCollection, where('slug', '==', validatedData.data.slug));
  const slugSnapshot = await getDocs(slugQuery);
  if (!slugSnapshot.empty) {
    return { success: false, message: 'این نامک قبلاً استفاده شده است.' };
  }
  
  try {
    await addDoc(categoryCollection, {
      name: validatedData.data.name,
      label: validatedData.data.name, 
      value: validatedData.data.slug, 
      slug: validatedData.data.slug,
      parentId: validatedData.data.parentId || null,
      description: validatedData.data.description || null,
      specificFields: [], 
    });
    return { success: true, message: 'دسته‌بندی با موفقیت ایجاد شد.' };
  } catch (error) {
    console.error("Error creating category:", error);
    return { success: false, message: 'خطایی در ایجاد دسته‌بندی رخ داد.' };
  }
}

const UpdateCategorySchema = CreateCategorySchema.extend({
  id: z.string()
});

export async function updateCategory(data: z.infer<typeof UpdateCategorySchema>): Promise<{ success: boolean; message: string }> {
  const validatedData = UpdateCategorySchema.safeParse(data);
  if (!validatedData.success) {
    return { success: false, message: validatedData.error.errors.map(e => e.message).join('\n') };
  }
  
  const { id, ...updateData } = validatedData.data;
  
  const slugQuery = query(categoryCollection, where('slug', '==', updateData.slug));
  const slugSnapshot = await getDocs(slugQuery);
  if (!slugSnapshot.empty && slugSnapshot.docs[0].id !== id) {
    return { success: false, message: 'این نامک قبلاً استفاده شده است.' };
  }
  
  try {
    const docRef = doc(db, 'categories', id);
    await updateDoc(docRef, {
      name: updateData.name,
      label: updateData.name,
      value: updateData.slug,
      slug: updateData.slug,
      parentId: updateData.parentId || null,
      description: updateData.description || null,
    });
    return { success: true, message: 'دسته‌بندی با موفقیت به‌روزرسانی شد.' };
  } catch (error) {
    console.error("Error updating category:", error);
    return { success: false, message: 'خطایی در به‌روزرسانی دسته‌بندی رخ داد.' };
  }
}

export async function deleteCategory(id: string): Promise<{ success: boolean; message: string }> {
  try {
    const childrenQuery = query(categoryCollection, where('parentId', '==', id));
    const childrenSnapshot = await getDocs(childrenQuery);
    if (!childrenSnapshot.empty) {
      return { success: false, message: 'نمی‌توانید دسته‌بندی‌ای که دارای فرزند است را حذف کنید.' };
    }
    
    await deleteDoc(doc(db, 'categories', id));
    return { success: true, message: "دسته‌بندی با موفقیت حذف شد." };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { success: false, message: "مشکلی در حذف دسته‌بندی پیش آمد." };
  }
}

// --- CHAT ACTIONS ---

const getChatDocId = (uid1: string, uid2: string) => [uid1, uid2].sort().join('_');

/**
 * Gets an existing chat between two users or creates a new one.
 */
export async function getOrCreateChat(uid1: string, uid2: string): Promise<string> {
    const chatId = getChatDocId(uid1, uid2);
    const chatRef = doc(db, 'chats', chatId);
    
    try {
        const chatSnap = await getDoc(chatRef);
        if (chatSnap.exists()) {
            return chatId;
        } else {
            // Create chat document
            await setDoc(chatRef, {
                users: [uid1, uid2],
                createdAt: serverTimestamp(),
                lastMessage: null,
            });
            // Also add chat references to both users subcollections for easier querying
            const user1ChatRef = doc(db, `users/${uid1}/chats`, chatId);
            const user2ChatRef = doc(db, `users/${uid2}/chats`, chatId);
            const batch = writeBatch(db);
            // Add lastMessage: null here to ensure the field exists for future queries/sorting
            batch.set(user1ChatRef, { companionId: uid2, lastMessage: null });
            batch.set(user2ChatRef, { companionId: uid1, lastMessage: null });
            await batch.commit();

            return chatId;
        }
    } catch (error) {
        console.error("Error getting or creating chat:", error);
        throw new Error("Could not initiate chat session.");
    }
}


/**
 * Sends a message in a specific chat.
 */
const SendMessageSchema = z.object({
  chatId: z.string(),
  senderId: z.string(),
  text: z.string().min(1),
  type: z.enum(['text', 'image', 'audio', 'video']).default('text'),
  mediaUrl: z.string().optional(),
  replyTo: z.object({
    messageId: z.string(),
    text: z.string(),
    senderName: z.string(),
  }).nullable().optional(),
});
type SendMessageData = z.infer<typeof SendMessageSchema>;

export async function sendMessage(data: SendMessageData): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const validation = SendMessageSchema.safeParse(data);
    if (!validation.success) {
        console.error("Invalid message data:", validation.error);
        return { success: false, error: "Invalid message data." };
    }
    
    const { chatId, ...messageData } = validation.data;
    
    // Get user IDs from chatId to update their respective subcollections
    const userIds = chatId.split('_');
    if (userIds.length !== 2) {
        return { success: false, error: "Invalid chat ID format." };
    }
    const [uid1, uid2] = userIds;

    const messagesColRef = collection(db, `chats/${chatId}/messages`);
    const chatDocRef = doc(db, 'chats', chatId);
    const user1ChatRef = doc(db, `users/${uid1}/chats`, chatId);
    const user2ChatRef = doc(db, `users/${uid2}/chats`, chatId);

    try {
        const batch = writeBatch(db);
        const timestamp = serverTimestamp();
        
        // 1. Add new message to the messages subcollection
        const newMessageRef = doc(messagesColRef);
        batch.set(newMessageRef, {
            ...messageData,
            timestamp,
        });

        // 2. Prepare the lastMessage payload
        const lastMessagePayload = {
            text: messageData.text,
            senderId: messageData.senderId,
            timestamp,
        };

        // 3. Update last message on the main chat doc and both user-chat docs
        batch.update(chatDocRef, { lastMessage: lastMessagePayload });
        batch.update(user1ChatRef, { lastMessage: lastMessagePayload });
        batch.update(user2ChatRef, { lastMessage: lastMessagePayload });

        await batch.commit();

        return { success: true, messageId: newMessageRef.id };
    } catch (error) {
        console.error("Error sending message:", error);
        return { success: false, error: "Failed to send message." };
    }
}

    
