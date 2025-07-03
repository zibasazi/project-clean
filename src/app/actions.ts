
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
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData, UserProfile } from '@/lib/mock-requests';
import { z } from 'zod';
import type { Category, Province, City } from '@/lib/constants';
import type { Message, Chat } from '@/lib/chat-types';
import { IRAN_PROVINCES_CITIES_INITIAL_DATA } from '@/lib/iran-locations';

const PAGE_SIZE = 15;

const mockUser = {
  userId: 'mock-user-id-12345',
  userName: 'کاربر تستی',
  avatarImage: `https://placehold.co/100x100.png?text=${encodeURIComponent('کاربر')}`,
  avatarFallback: 'ک',
};

const FilterSchema = z.object({
  lastDocId: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  q: z.string().optional(),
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

    const validatedParams = FilterSchema.safeParse(params);
    if (!validatedParams.success) {
      throw new Error('Invalid request parameters');
    }
    const { lastDocId, category, location, sort, q, specificFilters } = validatedParams.data;

    
    let dbQuery: Query = query(requestsCollection, where('status', '==', 'approved'));
    
    // Base sorting: Jumps first, then by timestamp.
    // This requires composite indexes for every filter combination.
    // Firestore will prompt to create them in the console upon first use.
    const sortOrder = sort === 'oldest' ? 'asc' : 'desc';
    let baseQuery = query(dbQuery);

    if (category && category !== 'all') {
      // Technical Compromise: To avoid needing too many composite indexes, when a category is selected,
      // we won't sort by 'jumps'. The primary sort will be by timestamp.
      baseQuery = query(
        baseQuery,
        where('category', '>=', category),
        where('category', '<=', category + '\uf8ff'),
        orderBy('category'), // First orderBy must be on the inequality field
        orderBy('timestamp', sortOrder)
      );
      if (specificFilters) {
        for (const key in specificFilters) {
          const value = specificFilters[key];
          if (value && typeof value === 'string' && value.trim() !== '') {
            baseQuery = query(baseQuery, where(`specifics.${key}`, '==', value));
          }
        }
      }
    } else if (location && location !== 'کل ایران') {
        baseQuery = query(
          baseQuery,
          where('location', '==', location),
          orderBy('jumps', 'desc'),
          orderBy('timestamp', sortOrder)
        );
    } else {
       baseQuery = query(dbQuery, orderBy('jumps', 'desc'), orderBy('timestamp', sortOrder));
    }


    if (lastDocId) {
      const lastDocRef = doc(db, 'requests', lastDocId);
      const lastDocSnapshot = await getDoc(lastDocRef);
      if (lastDocSnapshot.exists()) {
        baseQuery = query(baseQuery, startAfter(lastDocSnapshot));
      }
    }

    dbQuery = query(baseQuery, limit(PAGE_SIZE));

    const querySnapshot = await getDocs(dbQuery);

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
    console.error("⛔️ Firestore connection failed. Please check your Firebase project setup and security rules. Error in getRequests:", error);
    throw error;
  }
}

const SearchRequestSchema = z.object({
  query: z.string(),
});

export async function searchRequests(params: z.infer<typeof SearchRequestSchema>): Promise<RequestData[]> {
  const { query: searchQuery } = SearchRequestSchema.parse(params);

  if (!searchQuery || searchQuery.trim().length < 2) {
    return [];
  }

  try {
    const requestsCollection = collection(db, 'requests');
    const dbQuery: Query = query(
      requestsCollection,
      where('status', '==', 'approved'),
      where('title', '>=', searchQuery),
      where('title', '<=', searchQuery + '\uf8ff'),
      orderBy('title'),
      limit(10) // Limit to 10 results for the dialog
    );

    const querySnapshot = await getDocs(dbQuery);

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
  } catch (error) {
    console.error("⛔️ Error searching requests:", error);
    throw error;
  }
}


export async function getUserRequests(userId: string): Promise<RequestData[]> {
    if (!userId) {
        return [];
    }
    try {
        const requestsCollection = collection(db, 'requests');
        const q = query(
          requestsCollection, 
          where('userId', '==', userId), 
          orderBy('timestamp', 'desc')
        );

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
    } catch (error) {
        console.error("Error fetching user requests:", error);
        throw error;
    }
}

export async function getAdminDashboardStats(): Promise<{
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
  pendingRequests: number;
}> {
  try {
    const requestsCollection = collection(db, 'requests');
    const usersCollection = collection(db, 'users');
    
    const requestsCountSnapshot = await getCountFromServer(requestsCollection);
    const usersCountSnapshot = await getCountFromServer(usersCollection);

    const thirtyDaysAgo = Timestamp.fromMillis(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeRequestsQuery = query(requestsCollection, where('timestamp', '>', thirtyDaysAgo));
    const activeRequestsCountSnapshot = await getCountFromServer(activeRequestsQuery);
      
    const pendingRequestsQuery = query(requestsCollection, where('status', '==', 'pending'));
    const pendingRequestsCountSnapshot = await getCountFromServer(pendingRequestsQuery);

    return {
      totalRequests: requestsCountSnapshot.data().count,
      totalUsers: usersCountSnapshot.data().count,
      activeRequests: activeRequestsCountSnapshot.data().count,
      pendingRequests: pendingRequestsCountSnapshot.data().count,
    };
  } catch (error) {
    console.error("Error getting admin dashboard stats:", error);
    throw error;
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
  searchQuery: z.string().optional().nullable(),
});

type GetUsersParams = z.infer<typeof UserPaginationSchema>;

export async function getUsers(params: GetUsersParams): Promise<{
  users: UserProfile[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
    const { pageSize, lastDocId, searchQuery } = UserPaginationSchema.parse(params);
    try {
        const usersCollection = collection(db, 'users');
        let q: Query = query(usersCollection, orderBy('createdAt', 'desc'));

        if (searchQuery && searchQuery.trim()) {
            const sq = searchQuery.trim();
            q = query(q, where('displayName', '>=', sq), where('displayName', '<=', sq + '\uf8ff'));
        }

        if (lastDocId) {
            const lastDoc = await getDocumentById('users', lastDocId);
            if (lastDoc) {
                q = query(q, startAfter(lastDoc));
            }
        }

        q = query(q, limit(pageSize));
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
    } catch (error) {
        console.error("Error fetching users:", error);
        throw error;
    }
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
    status: z.enum(['pending', 'approved', 'rejected', 'all']).default('all'),
    searchQuery: z.string().optional().nullable(),
});

type GetAdminRequestsParams = z.infer<typeof RequestPaginationSchema>;

export async function getAdminRequests(params: GetAdminRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
    const { pageSize, lastDocId, status, searchQuery } = RequestPaginationSchema.parse(params);
    try {
        const requestsCollection = collection(db, 'requests');
        let finalQuery: Query = query(requestsCollection);

        if (searchQuery && searchQuery.trim()) {
            // Search query ignores status and sorts by title
            const sq = searchQuery.trim();
            finalQuery = query(
                requestsCollection,
                where('title', '>=', sq),
                where('title', '<=', sq + '\uf8ff'),
                orderBy('title')
            );
        } else {
            // No search query, handle status tabs
            if (status && status !== 'all') {
                // Filtering by a specific status.
                // To avoid a composite index error, we CANNOT sort by timestamp here.
                // The correct long-term fix is to create the index suggested by Firebase.
                finalQuery = query(requestsCollection, where('status', '==', status));
            } else {
                // "All" tab, sort by timestamp is allowed.
                finalQuery = query(requestsCollection, orderBy('timestamp', 'desc'));
            }
        }

        // Apply pagination
        if (lastDocId) {
            const lastDoc = await getDocumentById('requests', lastDocId);
            if (lastDoc) {
                finalQuery = query(finalQuery, startAfter(lastDoc));
            }
        }
        
        finalQuery = query(finalQuery, limit(pageSize));

        const querySnapshot = await getDocs(finalQuery);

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
    } catch (error) {
        console.error("Error fetching admin requests:", error);
        throw error;
    }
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

export async function updateRequestStatus(id: string, status: 'approved' | 'rejected'): Promise<{ success: boolean; message: string }> {
  try {
    const requestDocRef = doc(db, 'requests', id);
    await updateDoc(requestDocRef, { status });
    const statusText = status === 'approved' ? 'تایید شده' : 'رد شده';
    return { success: true, message: `وضعیت درخواست با موفقیت به '${statusText}' تغییر یافت.` };
  } catch (error) {
    console.error("Error updating request status:", error);
    return { success: false, message: "مشکلی در به‌روزرسانی وضعیت درخواست پیش آمد." };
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
    user: z.object({
        userId: z.string(),
        userName: z.string(),
        username: z.string(), // The @username
        avatarImage: z.string().url().optional().nullable(),
        avatarFallback: z.string(),
    }),
});


export async function createRequest(data: z.infer<typeof CreateRequestSchema>): Promise<{ success: boolean; message: string }> {
    const validatedData = CreateRequestSchema.safeParse(data);
    if (!validatedData.success) {
        console.error("Invalid create request data:", validatedData.error);
        return { success: false, message: "اطلاعات ارسال شده نامعتبر است." };
    }
    
    const { user, ...requestData } = validatedData.data;

    try {
        await addDoc(collection(db, 'requests'), {
            ...requestData,
            userId: user.userId,
            userName: user.userName,
            username: user.username,
            avatarImage: user.avatarImage || null,
            avatarFallback: user.avatarFallback,
            timestamp: serverTimestamp(),
            status: 'pending', // New requests need approval
        });
        return { success: true, message: "درخواست شما با موفقیت ثبت شد و پس از تایید مدیر، در سایت نمایش داده خواهد شد." };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, message: "مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید." };
    }
}

// --- CATEGORY ACTIONS ---
const categoryCollection = collection(db, 'categories');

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
            ]
          },
          { 
            name: 'خانه و ویلا', 
            slug: 'villa-rent',
             specificFields: [
              { name: 'buildingArea', label: 'متراژ بنا (متر)', type: 'number', placeholder: 'مثلاً: ۲۵۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' }, { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' }, { value: '4', label: 'چهار یا بیشتر' },
              ]},
            ]
          },
        ],
      },
      {
        name: 'فروش اداری و تجاری',
        slug: 'commercial-sale',
        subCategories: [
            { name: 'دفتر کار، اتاق اداری و مطب', slug: 'office-sale' },
            { name: 'مغازه و غرفه', slug: 'shop-sale' },
            { name: 'صنعتی، کشاورزی و تجاری', slug: 'industrial-sale' }
        ]
      },
      {
        name: 'اجاره اداری و تجاری',
        slug: 'commercial-rent',
        subCategories: [
            { name: 'دفتر کار، اتاق اداری و مطب', slug: 'office-rent' },
            { name: 'مغازه و غرفه', slug: 'shop-rent' },
            { name: 'صنعتی، کشاورزی و تجاری', slug: 'industrial-rent' }
        ]
      },
      {
        name: 'خدمات املاک',
        slug: 'real-estate-services',
        subCategories: [
            { name: 'آژانس املاک', slug: 'agency' },
            { name: 'مشارکت در ساخت', slug: 'construction-partnership' },
            { name: 'پیش‌فروش', slug: 'pre-sale' }
        ]
      }
    ],
  },
  {
    name: 'استخدام و کاریابی',
    slug: 'jobs',
    subCategories: [
      { name: 'اداری و مدیریت', slug: 'admin-management' },
      { name: 'رایانه و فناوری اطلاعات', slug: 'it' },
      { name: 'مالی و حسابداری و حقوقی', slug: 'finance-legal' },
      { name: 'بازاریابی و فروش', slug: 'marketing-sales' },
      { name: 'فنی و مهندسی', slug: 'engineering' },
      { name: 'هنر و رسانه', slug: 'art-media' },
      { name: 'درمانی، زیبایی و بهداشتی', slug: 'health-beauty' },
    ]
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
                { name: 'اجاره‌ای', slug: 'car-rental' },
            ]
        },
        { 
            name: 'موتورسیکلت', 
            slug: 'motorcycle',
            specificFields: [
                { name: 'brand', label: 'برند', type: 'text', placeholder: 'مثلاً: هوندا' },
                { name: 'model', label: 'مدل', type: 'text', placeholder: 'مثلاً: کلیک' },
                { name: 'mileage', label: 'کارکرد (کیلومتر)', type: 'number', placeholder: 'مثلاً: ۲۰۰۰۰' },
            ]
        },
        { name: 'قطعات یدکی و لوازم جانبی', slug: 'spare-parts' },
        { name: 'قایق و لوازم جانبی', slug: 'boat' }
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
                  ]
                },
                { name: 'قطعات و لوازم جانبی', slug: 'computer-parts' },
            ]
        },
        { 
            name: 'کنسول، بازی‌ ویدئویی و آنلاین', 
            slug: 'game-console',
            specificFields: [
                { name: 'platform', label: 'پلتفرم', type: 'select', options: [
                    { value: 'ps5', label: 'PlayStation 5' },
                    { value: 'ps4', label: 'PlayStation 4' },
                    { value: 'xbox', label: 'Xbox' },
                    { value: 'nintendo', label: 'Nintendo Switch' },
                    { value: 'pc', label: 'PC' },
                ]}
            ]
        },
        { name: 'صوتی و تصویری', slug: 'audio-video' },
        { name: 'دوربین عکاسی و فیلم‌برداری', slug: 'camera' },
    ]
  },
  {
    name: 'مربوط به خانه',
    slug: 'home-appliances',
    subCategories: [
        {
            name: 'وسایل آشپزخانه',
            slug: 'kitchen-appliances',
            subCategories: [
                { name: 'یخچال و فریزر', slug: 'refrigerator' },
                { name: 'ماشین لباسشویی و ظرفشویی', slug: 'washing-machine' },
                { name: 'اجاق گاز و مایکروویو', slug: 'stove-microwave' },
                { name: 'لوازم پخت و پز', slug: 'cooking-utensils' },
            ]
        },
        {
            name: 'مبلمان و دکوراسیون',
            slug: 'furniture-decor',
            subCategories: [
                { name: 'مبل و صندلی', slug: 'sofa-chair' },
                { name: 'میز و کمد', slug: 'table-closet' },
                { name: 'نور و روشنایی', slug: 'lighting' },
                { name: 'تزیینی و آثار هنری', slug: 'decorative-art' },
            ]
        },
        { name: 'فرش و موکت', slug: 'rugs' },
        { name: 'لوازم ساختمانی و صنعتی', slug: 'building-industrial' }
    ]
  },
  {
    name: 'خدمات',
    slug: 'services',
    subCategories: [
        { name: 'نظافت', slug: 'cleaning' },
        { name: 'تعمیرات', slug: 'repairs' },
        { name: 'حمل و نقل', slug: 'transportation' },
        { name: 'زیبایی و سلامت', slug: 'beauty-health' },
        { name: 'مراسم و پذیرایی', slug: 'events-catering' },
        { name: 'آموزش', slug: 'education' },
    ]
  },
  {
    name: 'وسایل شخصی',
    slug: 'personal-items',
    subCategories: [
        { name: 'کیف، کفش و لباس', slug: 'clothing' },
        { name: 'زیورآلات و ساعت', slug: 'jewelry-watches' },
        { name: 'آرایشی، بهداشتی و درمانی', slug: 'cosmetics-health' },
        { name: 'کودک و نوزاد', slug: 'kids-baby' },
    ]
  },
  {
    name: 'سرگرمی و فراغت',
    slug: 'entertainment',
    subCategories: [
        { name: 'کتاب و مجله', slug: 'books' },
        { name: 'بلیط (کنسرت، سینما و...)' , slug: 'tickets' },
        { name: 'تور و چارتر', slug: 'tours' },
        { name: 'ورزش و تناسب اندام', slug: 'sports-fitness' },
        { name: 'حیوانات خانگی', slug: 'pets' },
        { name: 'آلات موسیقی', slug: 'musical-instruments' },
    ]
  },
  { 
    name: 'اجتماعی', 
    slug: 'social',
    subCategories: [
        { name: 'رویداد', slug: 'events',
          subCategories: [
            { name: 'فرهنگی و هنری', slug: 'cultural-artistic' },
            { name: 'همایش و کنفرانس', slug: 'conference' },
            { name: 'ورزشی', slug: 'sporting' },
          ]
        },
        { name: 'داوطلبانه', slug: 'volunteering' },
        { name: 'گم‌شده‌ها', slug: 'lost-found' },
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
    // Check if the data is corrupt or missing, and re-seed if necessary.
    const countSnapshot = await getCountFromServer(categoryCollection);
    const realEstateQuery = query(categoryCollection, where('slug', '==', 'real-estate'), limit(1));
    const realEstateSnapshot = await getDocs(realEstateQuery);
    
    // If the collection is empty OR if the main 'real-estate' slug doesn't exist,
    // assume the data is either missing or corrupt, and perform a one-time reset.
    if (countSnapshot.data().count === 0 || realEstateSnapshot.empty) {
      console.log("Categories collection is empty or seems corrupt, re-seeding all initial data...");
      
      // Destructive operation: clear all existing categories to ensure a clean slate.
      if (countSnapshot.data().count > 0) {
        const existingDocsSnapshot = await getDocs(categoryCollection);
        const deleteBatch = writeBatch(db);
        existingDocsSnapshot.forEach(doc => deleteBatch.delete(doc.ref));
        await deleteBatch.commit();
        console.log("All existing categories have been deleted before re-seeding.");
      }

      await seedInitialCategories();
      
      // Also seed locations if they are empty
      const locationsCountSnapshot = await getCountFromServer(collection(db, 'locations'));
      if (locationsCountSnapshot.data().count === 0) {
        await seedInitialLocations();
      }
      console.log("Data re-seeding complete.");
    }
    
    // Proceed with fetching categories as usual
    const querySnapshot = await getDocs(query(categoryCollection, orderBy('name', 'asc')));
    const allCategories: Category[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Category));
    
    // This part is crucial: we get the defined order from our initialCategories array
    const orderedTopLevelSlugs = initialCategories.map(cat => cat.slug);

    const categoryMap = new Map(allCategories.map(cat => [cat.id, { ...cat, subCategories: [] as Category[] }]));
    
    let nestedCategories: Category[] = [];

    allCategories.forEach(cat => {
      const catWithSubcategories = categoryMap.get(cat.id)!;
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        const parent = categoryMap.get(cat.parentId)!;
        if (!parent.subCategories) {
            parent.subCategories = [];
        }
        parent.subCategories.push(catWithSubcategories);
      } else {
        nestedCategories.push(catWithSubcategories);
      }
    });
    
    // Sort top-level categories based on our predefined order
    nestedCategories.sort((a, b) => {
        const indexA = orderedTopLevelSlugs.indexOf(a.slug);
        const indexB = orderedTopLevelSlugs.indexOf(b.slug);
        // If a slug is not in our order list, push it to the end
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return nestedCategories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}

export async function getCategoryDataBySlug(slug: string): Promise<{ category: Category; breadcrumbs: { name: string; slug: string }[] } | null> {
    try {
        const categoriesCollection = collection(db, 'categories');
        const q = query(categoriesCollection, where('slug', '==', slug), limit(1));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const categoryDoc = querySnapshot.docs[0];
        const category = { id: categoryDoc.id, ...categoryDoc.data() } as Category;

        const breadcrumbs: { name: string; slug: string }[] = [];
        let current: Category | null = category;

        // Create a map of all categories for efficient lookup
        const allCategoriesSnapshot = await getDocs(collection(db, 'categories'));
        const allCategoriesMap = new Map(allCategoriesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Category]));


        while (current) {
            breadcrumbs.unshift({ name: current.name, slug: current.slug });
            if (current.parentId) {
                 current = allCategoriesMap.get(current.parentId) || null;
            } else {
                current = null;
            }
        }
        
        return { category, breadcrumbs };
    } catch (error) {
        console.error("Error fetching category data by slug:", error);
        throw error;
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
  
  const { name, slug, parentId, description } = validatedData.data;

  let finalSlug = slug;
  if (parentId && parentId !== 'none') {
    const parentDoc = await getDoc(doc(db, 'categories', parentId));
    if (parentDoc.exists()) {
      const parentSlug = parentDoc.data().slug;
      finalSlug = `${parentSlug}-${slug}`;
    } else {
      return { success: false, message: 'دسته والد انتخاب شده معتبر نیست.' };
    }
  }
  
  const slugQuery = query(categoryCollection, where('slug', '==', finalSlug));
  const slugSnapshot = await getDocs(slugQuery);
  if (!slugSnapshot.empty) {
    return { success: false, message: 'این نامک قبلاً در این مسیر استفاده شده است.' };
  }
  
  try {
    await addDoc(categoryCollection, {
      name: name,
      label: name, 
      value: finalSlug, 
      slug: finalSlug,
      parentId: parentId || null,
      description: description || null,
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
  
  const { id, name, slug, parentId, description } = validatedData.data;
  
  const docRef = doc(db, 'categories', id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    return { success: false, message: 'دسته مورد نظر برای ویرایش یافت نشد.' };
  }
  const oldData = docSnap.data() as Category;
  
  // 1. Calculate the new full slug
  let newFinalSlug = slug;
  if (parentId && parentId !== 'none') {
    if (parentId === id) {
        return { success: false, message: 'یک دسته‌بندی نمی‌تواند والد خودش باشد.' };
    }
    const parentDoc = await getDoc(doc(db, 'categories', parentId));
    if (parentDoc.exists()) {
      const parentSlug = parentDoc.data().slug;
      newFinalSlug = `${parentSlug}-${slug}`;
    } else {
      return { success: false, message: 'دسته والد انتخاب شده معتبر نیست.' };
    }
  }

  // 2. Check for slug uniqueness if it has changed
  if (newFinalSlug !== oldData.slug) {
      const slugQuery = query(categoryCollection, where('slug', '==', newFinalSlug));
      const slugSnapshot = await getDocs(slugQuery);
      if (!slugSnapshot.empty) {
          // It's okay if the found doc is the one we're editing, but this check is for a completely different doc.
          const conflictingDoc = slugSnapshot.docs[0];
          if (conflictingDoc.id !== id) {
              return { success: false, message: 'این نامک قبلاً در این مسیر استفاده شده است.' };
          }
      }
  }
  
  try {
    const batch = writeBatch(db);

    // 3. Update the category itself
    batch.update(docRef, {
      name: name,
      label: name,
      value: newFinalSlug,
      slug: newFinalSlug,
      parentId: parentId || null,
      description: description || null,
    });
    
    // 4. If slug has changed, update all descendants
    if (newFinalSlug !== oldData.slug) {
        const descendantsQuery = query(categoryCollection, where('slug', '>=', oldData.slug), where('slug', '<', oldData.slug + '\uf8ff'));
        const descendantsSnapshot = await getDocs(descendantsQuery);

        for (const childDoc of descendantsSnapshot.docs) {
            if (childDoc.id === id) continue; // Skip the document we just updated
            const childData = childDoc.data();
            // Replace the old prefix with the new prefix
            const newChildSlug = childData.slug.replace(oldData.slug, newFinalSlug);
            batch.update(childDoc.ref, { slug: newChildSlug, value: newChildSlug });
        }
    }

    await batch.commit();
    return { success: true, message: 'دسته‌بندی و تمام زیرشاخه‌های آن با موفقیت به‌روزرسانی شدند.' };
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


// --- LOCATION ACTIONS ---

const locationsCollection = collection(db, 'locations');

async function seedInitialLocations() {
    console.log("Seeding initial locations into Firestore...");
    const batch = writeBatch(db);
    
    for (const provinceData of IRAN_PROVINCES_CITIES_INITIAL_DATA) {
        const provinceRef = doc(locationsCollection);
        batch.set(provinceRef, { name: provinceData.name, type: 'province' });
        
        for (const cityData of provinceData.cities) {
            const cityRef = doc(collection(db, `locations/${provinceRef.id}/cities`));
            batch.set(cityRef, { name: cityData.name });
        }
    }
    
    await batch.commit();
    console.log("Firestore locations seeded successfully.");
}

export async function getLocations(): Promise<Province[]> {
  try {
    const countSnapshot = await getCountFromServer(locationsCollection);
    if (countSnapshot.data().count === 0) {
      console.log("Locations collection is empty, seeding initial data...");
      await seedInitialLocations();
    }

    const provincesQuery = query(locationsCollection, where('type', '==', 'province'), orderBy('name', 'asc'));
    const provincesSnapshot = await getDocs(provincesQuery);

    const provinces: Province[] = await Promise.all(
      provincesSnapshot.docs.map(async (provinceDoc) => {
        const citiesQuery = query(collection(db, `locations/${provinceDoc.id}/cities`), orderBy('name', 'asc'));
        const citiesSnapshot = await getDocs(citiesQuery);
        const cities: City[] = citiesSnapshot.docs.map(cityDoc => ({
          id: cityDoc.id,
          name: cityDoc.data().name,
          provinceId: provinceDoc.id,
        }));
        return {
          id: provinceDoc.id,
          name: provinceDoc.data().name,
          cities: cities,
        };
      })
    );
    
    return provinces;
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
}

export async function addProvince(name: string): Promise<{ success: boolean; message: string }> {
    try {
        await addDoc(locationsCollection, { name, type: 'province' });
        return { success: true, message: 'استان با موفقیت اضافه شد.' };
    } catch (error) {
        console.error("Error adding province:", error);
        return { success: false, message: 'خطایی در افزودن استان رخ داد.' };
    }
}

export async function addCity(provinceId: string, name: string): Promise<{ success: boolean; message: string }> {
    try {
        const citiesColRef = collection(db, `locations/${provinceId}/cities`);
        await addDoc(citiesColRef, { name });
        return { success: true, message: 'شهر با موفقیت اضافه شد.' };
    } catch (error) {
        console.error("Error adding city:", error);
        return { success: false, message: 'خطایی در افزودن شهر رخ داد.' };
    }
}

export async function updateLocation(id: string, name: string): Promise<{ success: boolean; message: string }> {
    try {
        // This is a bit tricky since we don't know if it's a province or city.
        // We can try to update it as a province first.
        const provinceRef = doc(db, 'locations', id);
        const provinceSnap = await getDoc(provinceRef);

        if (provinceSnap.exists()) {
            await updateDoc(provinceRef, { name });
            return { success: true, message: 'استان با موفقیت به‌روزرسانی شد.' };
        }
        
        // If not a province, we have to find which province it belongs to. This is inefficient.
        // A better data model would store cities in the same collection with a provinceId field.
        // For now, the UI should handle passing the provinceId for city updates.
        // This server action assumes the UI will call a more specific update function if needed.
        // For simplicity, we'll just update the top-level collection.
        // This logic is simplified based on the new UI which will determine the type.
        
        // The UI will likely call this for a province. For a city, it needs a different path.
        // Let's find the city in all subcollections.
        const allProvincesSnap = await getDocs(query(locationsCollection, where('type', '==', 'province')));
        for (const pDoc of allProvincesSnap.docs) {
             const cityRef = doc(db, `locations/${pDoc.id}/cities`, id);
             const citySnap = await getDoc(cityRef);
             if (citySnap.exists()) {
                 await updateDoc(cityRef, { name });
                 return { success: true, message: 'شهر با موفقیت به‌روزرسانی شد.' };
             }
        }
       
        return { success: false, message: 'موقعیت مورد نظر یافت نشد.' };

    } catch (error) {
        console.error("Error updating location:", error);
        return { success: false, message: 'خطایی در به‌روزرسانی موقعیت رخ داد.' };
    }
}


export async function deleteLocation(id: string): Promise<{ success: boolean; message: string }> {
     try {
        // Check if it's a province
        const provinceRef = doc(db, 'locations', id);
        const provinceSnap = await getDoc(provinceRef);

        if (provinceSnap.exists()) {
            // It's a province, check if it has cities
            const citiesColRef = collection(db, `locations/${id}/cities`);
            const citiesSnap = await getDocs(query(citiesColRef, limit(1)));
            if (!citiesSnap.empty) {
                return { success: false, message: 'نمی‌توانید استانی که دارای شهر است را حذف کنید.' };
            }
            await deleteDoc(provinceRef);
            return { success: true, message: 'استان با موفقیت حذف شد.' };
        }

        // If not a province, it must be a city. Find its parent province.
        const allProvincesSnap = await getDocs(query(locationsCollection, where('type', '==', 'province')));
        for (const pDoc of allProvincesSnap.docs) {
             const cityRef = doc(db, `locations/${pDoc.id}/cities`, id);
             const citySnap = await getDoc(cityRef);
             if (citySnap.exists()) {
                 await deleteDoc(cityRef);
                 return { success: true, message: 'شهر با موفقیت حذف شد.' };
             }
        }
        
        return { success: false, message: 'موقعیت مورد نظر یافت نشد.' };
    } catch (error) {
        console.error("Error deleting location:", error);
        return { success: false, message: "مشکلی در حذف موقعیت پیش آمد." };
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


// --- NOTIFICATION ACTIONS ---

const NotificationSubscriptionSchema = z.object({
    userId: z.string(),
    filters: FilterSchema.omit({ lastDocId: true }),
});
type NotificationSubscriptionData = z.infer<typeof NotificationSubscriptionSchema>;

export async function createNotificationSubscription(data: NotificationSubscriptionData): Promise<{ success: boolean; message: string }> {
    const validation = NotificationSubscriptionSchema.safeParse(data);
    if (!validation.success) {
        console.error("Invalid notification subscription data:", validation.error);
        return { success: false, message: "اطلاعات ارسال شده برای ثبت اعلان نامعتبر است." };
    }

    const { userId, filters } = validation.data;
    const subscriptionsCollection = collection(db, 'notification_subscriptions');

    try {
        // Check for existing identical subscription for this user
        const q = query(
            subscriptionsCollection, 
            where('userId', '==', userId), 
            where('filters', '==', filters)
        );
        const existingSubscription = await getDocs(q);

        if (!existingSubscription.empty) {
            return { success: false, message: "شما قبلاً برای این مجموعه فیلتر، اعلان ثبت کرده‌اید." };
        }

        // Add new subscription
        await addDoc(subscriptionsCollection, {
            userId,
            filters,
            createdAt: serverTimestamp(),
        });

        return { success: true, message: "اشتراک شما برای دریافت اعلان ثبت شد. به محض یافتن آگهی جدید، به شما اطلاع داده خواهد شد." };

    } catch (error) {
        console.error("Error creating notification subscription:", error);
        return { success: false, message: "مشکلی در فرآیند ثبت اعلان شما پیش آمد." };
    }
}

export async function getUserNotificationSubscriptions(userId: string): Promise<string[]> {
    if (!userId) {
        return [];
    }
    try {
        const subscriptionsCollection = collection(db, 'notification_subscriptions');
        const q = query(subscriptionsCollection, where('userId', '==', userId));

        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return [];
        }
        
        // Extract just the category from the filters
        const subscribedCategories = querySnapshot.docs
            .map(doc => doc.data().filters?.category)
            .filter(Boolean); // Filter out any undefined/null categories

        return subscribedCategories;
    } catch (error) {
        console.error("Error fetching user notification subscriptions:", error);
        throw error;
    }
}


// --- USER PROFILE ACTIONS ---

export async function getUserProfileByUsername(username: string): Promise<UserProfile | null> {
    if (!username) return null;
    try {
        const usersCollection = collection(db, 'users');
        // Note: This requires a Firestore index on the 'username' field.
        // Firestore will provide a link in the console to create it upon first query.
        const q = query(usersCollection, where('username', '==', username), limit(1));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        const data = userDoc.data();
        
        return {
            ...data,
            uid: userDoc.id,
            createdAt: data.createdAt?.toMillis() || Date.now(),
        } as UserProfile;

    } catch (error) {
        console.error("Error fetching user profile by username:", error);
        throw error;
    }
}


const UpdateProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(3, 'نام باید حداقل ۳ کاراکتر باشد.').max(50),
  username: z.string().min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد.').max(20).regex(/^[a-z0-9_.]+$/, 'نام کاربری فقط می‌تواند شامل حروف کوچک انگلیسی، اعداد، نقطه و زیرخط باشد.'),
  bio: z.string().max(160, 'بیوگرافی نمی‌تواند بیشتر از ۱۶۰ کاراکتر باشد.').optional(),
});

export async function updateUserProfile(data: z.infer<typeof UpdateProfileSchema>): Promise<{ success: boolean; message: string }> {
  const validation = UpdateProfileSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: validation.error.errors.map(e => e.message).join('\n') };
  }
  
  const { uid, username, ...profileData } = validation.data;
  
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      return { success: false, message: 'کاربر یافت نشد.' };
    }
    
    // Check for username uniqueness if it has changed
    if (userDoc.data().username !== username) {
      const usernameQuery = query(collection(db, 'users'), where('username', '==', username));
      const querySnapshot = await getDocs(usernameQuery);
      if (!querySnapshot.empty) {
        return { success: false, message: 'این نام کاربری قبلاً توسط شخص دیگری انتخاب شده است.' };
      }
    }
    
    // Update the document
    await updateDoc(userDocRef, {
      username,
      ...profileData,
    });
    
    return { success: true, message: 'پروفایل شما با موفقیت به‌روزرسانی شد.' };
  } catch (error) {
    console.error("Error updating user profile:", error);
    return { success: false, message: 'خطایی در به‌روزرسانی پروفایل رخ داد.' };
  }
}

// --- BOOKMARK ACTIONS ---

export async function getBookmarkedRequests(userId: string): Promise<RequestData[]> {
    if (!userId) return [];
    try {
        const bookmarksColRef = collection(db, `users/${userId}/bookmarks`);
        const bookmarksSnapshot = await getDocs(query(bookmarksColRef, orderBy('bookmarkedAt', 'desc')));
        
        if (bookmarksSnapshot.empty) return [];
        
        const requestIds = bookmarksSnapshot.docs.map(doc => doc.id);
        
        // Fetch the actual request documents. Firestore 'in' queries are limited to 30 items.
        // We fetch in chunks to handle more bookmarks.
        const requestPromises: Promise<RequestData | null>[] = [];
        for (let i = 0; i < requestIds.length; i += 30) {
            const chunkIds = requestIds.slice(i, i + 30);
            const requestsQuery = query(collection(db, 'requests'), where('__name__', 'in', chunkIds));
            const chunkPromise = getDocs(requestsQuery).then(snapshot => 
                snapshot.docs.map(docSnap => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                    timestamp: docSnap.data().timestamp.toMillis(),
                } as RequestData))
            );
            requestPromises.push(...(await chunkPromise).map(p => Promise.resolve(p)));
        }
        
        const requests = (await Promise.all(requestPromises)).filter(Boolean) as RequestData[];
        
        // Order requests based on bookmark timestamp
        const orderedRequests = requests.sort((a, b) => {
            const aIndex = requestIds.indexOf(a.id);
            const bIndex = requestIds.indexOf(b.id);
            return aIndex - bIndex;
        });

        return orderedRequests;
    } catch (error) {
        console.error("Error fetching bookmarked requests:", error);
        throw error;
    }
}


export async function toggleBookmark(userId: string, requestId: string): Promise<{ success: boolean; bookmarked: boolean }> {
  const bookmarkRef = doc(db, `users/${userId}/bookmarks`, requestId);
  
  try {
    const docSnap = await getDoc(bookmarkRef);
    if (docSnap.exists()) {
      // It exists, so we delete it (unbookmark)
      await deleteDoc(bookmarkRef);
      return { success: true, bookmarked: false };
    } else {
      // It doesn't exist, so we create it (bookmark)
      await setDoc(bookmarkRef, { bookmarkedAt: serverTimestamp() });
      return { success: true, bookmarked: true };
    }
  } catch (error) {
    console.error("Error toggling bookmark:", error);
    return { success: false, bookmarked: false };
  }
}

export async function getBookmarkStatus(userId: string | undefined, requestIds: string[]): Promise<Record<string, boolean>> {
  if (!userId || requestIds.length === 0) return {};
  const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
  const status: Record<string, boolean> = {};

  try {
    // Firestore 'in' query is limited to 30 items per query
    const chunks = [];
    for (let i = 0; i < requestIds.length; i += 30) {
        chunks.push(requestIds.slice(i, i + 30));
    }
    
    for (const chunk of chunks) {
        if (chunk.length === 0) continue;
        const q = query(bookmarksRef, where('__name__', 'in', chunk));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(doc => {
            status[doc.id] = true;
        });
    }
    
    return status;
  } catch (error) {
    console.error("Error getting bookmark status:", error);
    throw error;
  }
}

// --- JUMP ACTIONS ---
export async function purchaseJump(requestId: string, userId: string): Promise<{ success: boolean; message: string }> {
  try {
    const requestRef = doc(db, 'requests', requestId);
    const requestSnap = await getDoc(requestRef);
    if (!requestSnap.exists() || requestSnap.data().userId !== userId) {
      return { success: false, message: 'شما فقط می‌توانید آگهی‌های خودتان را پرش دهید.' };
    }

    const currentJumps = requestSnap.data().jumps || 0;
    await updateDoc(requestRef, {
      jumps: currentJumps + 1,
    });

    return { success: true, message: 'آگهی شما با موفقیت پرش داده شد!' };
  } catch (error) {
    console.error("Error purchasing jump:", error);
    return { success: false, message: 'مشکلی در اعمال پرش پیش آمد.' };
  }
}


// --- REPORT ACTIONS ---

const SubmitReportSchema = z.object({
  requestId: z.string(),
  reporterId: z.string(),
  reason: z.string().min(1, "دلیل گزارش الزامی است."),
});

type ReportData = {
    id: string;
    requestId: string;
    reporterId: string;
    reason: string;
    status: 'new' | 'resolved';
    createdAt: number;
    requestTitle?: string; // For display in admin panel
};


export async function submitReport(data: z.infer<typeof SubmitReportSchema>): Promise<{ success: boolean; message: string }> {
  const validation = SubmitReportSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: validation.error.errors.map(e => e.message).join('\n') };
  }
  try {
    const reportsCollection = collection(db, 'reports');
    await addDoc(reportsCollection, {
      ...validation.data,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return { success: true, message: 'گزارش شما با موفقیت ثبت شد و توسط مدیران بررسی خواهد شد.' };
  } catch (error) {
    console.error("Error submitting report:", error);
    return { success: false, message: 'مشکلی در ثبت گزارش پیش آمد.' };
  }
}


export async function getReportsForAdmin(): Promise<ReportData[]> {
    try {
        const reportsQuery = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
        const reportsSnapshot = await getDocs(reportsQuery);

        const reports: ReportData[] = await Promise.all(reportsSnapshot.docs.map(async (reportDoc) => {
            const reportData = reportDoc.data();
            const requestDoc = await getDoc(doc(db, 'requests', reportData.requestId));
            
            return {
                id: reportDoc.id,
                requestId: reportData.requestId,
                reporterId: reportData.reporterId,
                reason: reportData.reason,
                status: reportData.status,
                createdAt: reportData.createdAt.toMillis(),
                requestTitle: requestDoc.exists() ? requestDoc.data().title : "آگهی حذف شده",
            } as ReportData;
        }));

        return reports;
    } catch (error) {
        console.error("Error fetching reports for admin:", error);
        throw error;
    }
}

export async function resolveReport(reportId: string, action: 'dismiss' | 'delete-request'): Promise<{ success: boolean; message: string }> {
    try {
        const reportRef = doc(db, 'reports', reportId);
        const reportSnap = await getDoc(reportRef);

        if (!reportSnap.exists()) {
            return { success: false, message: "گزارش مورد نظر یافت نشد." };
        }

        if (action === 'delete-request') {
            const requestId = reportSnap.data().requestId;
            await deleteDoc(doc(db, 'requests', requestId));
            await updateDoc(reportRef, { status: 'resolved' });
            return { success: true, message: "آگهی متخلف حذف و گزارش بسته شد." };
        } else { // dismiss
            await updateDoc(reportRef, { status: 'resolved' });
            return { success: true, message: "گزارش بسته شد." };
        }
    } catch (error) {
        console.error("Error resolving report:", error);
        return { success: false, message: "مشکلی در پردازش گزارش پیش آمد." };
    }
}
