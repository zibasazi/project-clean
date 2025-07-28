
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
  increment,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData, UserProfile } from '@/lib/mock-requests';
import { z } from 'zod';
import type { Category, Province, City, ThemeSettings, Call } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES_INITIAL_DATA } from '@/lib/iran-locations';
import type { Message } from '@/lib/chat-types';

const PAGE_SIZE = 15;
const FILTER_RESULT_LIMIT = 50; // When filtering, get a larger, single batch of results.

const FilterSchema = z.object({
  lastDocId: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  location: z.array(z.string()).optional().nullable(),
  neighborhood: z.string().optional().nullable(),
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

    const validatedParams = FilterSchema.safeParse(params);
    if (!validatedParams.success) {
      throw new Error('پارامترهای درخواست نامعتبر است.');
    }
    const { lastDocId, category, location, neighborhood, sort, specificFilters } = validatedParams.data;

    const isFilteringByCategory = category && category !== 'all';
    const isFilteringByLocation = location && location.length > 0;
    const isFilteringByNeighborhood = !!neighborhood;
    const hasSpecificFilters = specificFilters && Object.keys(specificFilters).length > 0;
    const isFiltering = isFilteringByCategory || isFilteringByLocation || hasSpecificFilters || isFilteringByNeighborhood;
    
    let dbQuery: Query;
    let filterConstraints: QueryConstraint[] = [];

    // --- Base constraint: only approved requests ---
    // NOTE: This was moved from in-memory filter to query constraint.
    // Ensure you have a composite index for any queries that also include ordering.
    // For this app, `(status, timestamp)` is the main one.
    filterConstraints.push(where('status', '==', 'approved'));

    if (isFiltering) {
      // --- Filtering Logic ---
      if (isFilteringByCategory) {
        filterConstraints.push(where('category', '==', category));
      }
      if (isFilteringByLocation && location.length > 0) {
        // Firestore 'in' queries are limited to 30 items.
        // If more are needed, multiple queries must be run.
        const locationsToFilter = location.map(loc => loc.replace(/\s+/g, ''));
        filterConstraints.push(where('city', 'in', locationsToFilter));
      }
      if (isFilteringByNeighborhood) {
        filterConstraints.push(where('neighborhood', '==', neighborhood));
      }
      
      if (hasSpecificFilters) {
          for (const [key, value] of Object.entries(specificFilters!)) {
              if (value) {
                  filterConstraints.push(where(`specifics.${key}`, '==', value));
              }
          }
      }
      
      // When filtering, we must also order by timestamp for consistent results.
      filterConstraints.push(orderBy('timestamp', sort === 'newest' ? 'desc' : 'asc'));
      
      // Pagination is disabled for simplicity when filtering.
      // This path is designed to avoid composite indexes that include ordering.
      // It fetches a larger batch and we sort in memory. Pagination is disabled.
      dbQuery = query(requestsCollection, ...filterConstraints, limit(FILTER_RESULT_LIMIT));

    } else {
      // --- Default Feed Logic (with pagination) ---
      filterConstraints.push(orderBy('timestamp', sort === 'newest' ? 'desc' : 'asc'));
      
      let paginatedQuery = query(requestsCollection, ...filterConstraints);
      
      if (lastDocId) {
        const lastDocRef = doc(db, 'requests', lastDocId);
        const lastDocSnapshot = await getDoc(lastDocRef);
        if (lastDocSnapshot.exists()) {
          paginatedQuery = query(paginatedQuery, startAfter(lastDocSnapshot));
        }
      }
      dbQuery = query(paginatedQuery, limit(PAGE_SIZE));
    }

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

    // Pagination is disabled when filtering.
    const hasMore = isFiltering ? false : querySnapshot.docs.length === PAGE_SIZE;
    const nextCursor = !hasMore || querySnapshot.docs.length === 0 
        ? null 
        : querySnapshot.docs[querySnapshot.docs.length - 1].id;
    
    return { requests, nextCursor, hasMore };

  } catch (error: any) {
    console.error("Error in getRequests:", error);
    if (error.code === 'unavailable') {
        throw new Error("خطا در اتصال به شبکه. لطفاً اینترنت خود را بررسی کنید.");
    }
    if(error.code === 'failed-precondition') {
        console.error("Firebase index missing for query:", error.message);
        throw new Error("برای اجرای این فیلتر، نیاز به ساخت یک ایندکس در پایگاه داده است. لطفاً با پشتیبانی تماس بگیرید.");
    }
    throw new Error("یک خطای پیش‌بینی نشده در بارگذاری آگهی‌ها رخ داد.");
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
    // Query without status to prevent index errors. We'll filter status in memory.
    const dbQuery: Query = query(
      requestsCollection,
      where('title', '>=', searchQuery),
      where('title', '<=', searchQuery + '\uf8ff'),
      orderBy('title'),
      limit(20) // Fetch a bit more to have enough approved items
    );

    const querySnapshot = await getDocs(dbQuery);

    const requests = querySnapshot.docs
      .map((docSnapshot) => {
        const data = docSnapshot.data();
        return {
          ...data,
          id: docSnapshot.id,
          timestamp: data.timestamp.toMillis(),
          specifics: data.specifics || {},
        } as RequestData;
      })
      .filter(req => req.status === 'approved') // Filter for approved status in memory
      .slice(0, 10); // Limit to final 10 results

    return requests;
  } catch (error: any) {
    console.error("Error searching requests:", error);
     if (error.code === 'unavailable') {
        throw new Error("جستجو به دلیل مشکل در اتصال به شبکه انجام نشد.");
    }
    throw new Error("خطایی در هنگام جستجو رخ داد.");
  }
}


export async function getUserRequests(userId: string): Promise<RequestData[]> {
    if (!userId) {
        return [];
    }
    try {
        const requestsCollection = collection(db, 'requests');
        // Query without orderBy to prevent needing a composite index.
        const q = query(
          requestsCollection, 
          where('userId', '==', userId)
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
        
        // Sort in memory after fetching.
        requests.sort((a, b) => b.timestamp - a.timestamp);
        
        return requests;
    } catch (error: any) {
        console.error("Error fetching user requests:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای دریافت درخواست‌های شما برقرار نشد.");
        }
        if (error.code === 'failed-precondition') {
            console.error("Firebase index missing for getUserRequests:", error.message);
            throw new Error("برای اجرای این کوئری، نیاز به ساخت یک ایندکس در پایگاه داده است. لطفاً با پشتیبانی تماس بگیرید یا منتظر آپدیت بعدی بمانید.");
        }
        throw new Error("مشکلی در بارگذاری درخواست‌های شما پیش آمد.");
    }
}

export async function getAdminDashboardStats(): Promise<{
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
  pendingRequests: number;
  recentPendingRequests: RequestData[];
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

    // Fetch without ordering to prevent index errors, then sort in memory.
    const recentPendingUnorderedQuery = query(requestsCollection, where('status', '==', 'pending'));
    const recentPendingSnapshot = await getDocs(recentPendingUnorderedQuery);
    let recentPendingRequests = recentPendingSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp.toMillis()
    } as RequestData));

    // Sort in-memory and take the top 5
    recentPendingRequests.sort((a, b) => b.timestamp - a.timestamp);
    recentPendingRequests = recentPendingRequests.slice(0, 5);

    return {
      totalRequests: requestsCountSnapshot.data().count,
      totalUsers: usersCountSnapshot.data().count,
      activeRequests: activeRequestsCountSnapshot.data().count,
      pendingRequests: pendingRequestsCountSnapshot.data().count,
      recentPendingRequests: recentPendingRequests,
    };
  } catch (error: any) {
    console.error("Error getting admin dashboard stats:", error);
    if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد. آمار قابل بارگذاری نیست.");
    }
     if (error.code === 'failed-precondition') {
        console.error("Firebase index missing for admin dashboard query:", error.message);
        throw new Error("برای اجرای این کوئری، نیاز به ساخت یک ایندکس در پایگاه داده است.");
    }
    throw new Error("متاسفانه در بارگذاری آمار مشکلی پیش آمد.");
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
        let constraints: QueryConstraint[] = [];

        const isSearching = !!(searchQuery && searchQuery.trim());

        if (isSearching) {
            // Must order by the search field. We'll sort by createdAt in memory later.
            const sq = searchQuery.trim();
            constraints.push(where('displayName', '>=', sq), where('displayName', '<=', sq + '\uf8ff'));
            constraints.push(orderBy('displayName'));
            constraints.push(limit(100)); // Fetch more to sort, assuming not too many users with same name.
        } else {
            // Default paginated view
            constraints.push(orderBy('createdAt', 'desc'));
            if (lastDocId) {
                const lastDoc = await getDocumentById('users', lastDocId);
                if (lastDoc) {
                    constraints.push(startAfter(lastDoc));
                }
            }
            constraints.push(limit(pageSize));
        }

        const finalQuery = query(usersCollection, ...constraints);
        const querySnapshot = await getDocs(finalQuery);

        let users = querySnapshot.docs.map((docSnapshot) => {
            const data = docSnapshot.data();
            return {
                ...data,
                uid: docSnapshot.id,
                createdAt: data.createdAt?.toMillis() || Date.now(),
            } as UserProfile;
        });

        // If searching, re-sort by creation date
        if (isSearching) {
            users.sort((a, b) => b.createdAt - a.createdAt);
        }

        const hasMore = isSearching ? false : querySnapshot.docs.length === pageSize;
        const nextCursor = isSearching || !hasMore || querySnapshot.docs.length === 0
            ? null
            : querySnapshot.docs[querySnapshot.docs.length - 1].id;

        return { users, nextCursor, hasMore };
    } catch (error: any) {
        console.error("Error fetching users:", error);
        if (error.code === 'unavailable') {
            throw new Error("عدم اتصال به سرور. لطفاً اینترنت خود را بررسی کنید.");
        }
        if (error.code === 'failed-precondition') {
             console.error("Firebase index missing for users query:", error.message);
             throw new Error("برای اجرای این فیلتر، نیاز به ساخت یک ایندکس در پایگاه داده است. لطفاً با پشتیبانی تماس بگیرید.");
        }
        throw new Error("مشکلی در دریافت لیست کاربران پیش آمد.");
    }
}


export async function updateUserRole(uid: string, role: 'admin' | 'user'): Promise<void> {
    try {
        const userDocRef = doc(db, 'users', uid);
        await updateDoc(userDocRef, { role });
    } catch (error: any) {
        console.error("Error updating user role:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در به‌روزرسانی نقش کاربر پیش آمد.");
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
        let constraints: QueryConstraint[] = [];
        
        const isSearching = !!(searchQuery && searchQuery.trim());

        if (isSearching) {
            // If searching, we must order by the search field.
            // We'll sort by timestamp and filter by status in-memory later.
            const sq = searchQuery.trim();
            constraints.push(where('title', '>=', sq), where('title', '<=', sq + '\uf8ff'));
            constraints.push(orderBy('title'));
            constraints.push(limit(FILTER_RESULT_LIMIT));
        } else {
            // Default, paginated view. Order by timestamp for a consistent feed.
            constraints.push(orderBy('timestamp', 'desc'));
            if (lastDocId) {
                const lastDoc = await getDocumentById('requests', lastDocId);
                if (lastDoc) {
                    constraints.push(startAfter(lastDoc));
                }
            }
            constraints.push(limit(pageSize));
        }
        
        const finalQuery = query(requestsCollection, ...constraints);
        const querySnapshot = await getDocs(finalQuery);

        const allFetchedRequests = querySnapshot.docs.map((docSnapshot) => {
            const data = docSnapshot.data();
            return {
                ...data,
                id: docSnapshot.id,
                timestamp: data.timestamp.toMillis(),
            } as RequestData;
        });

        // Always filter by status in-memory to avoid composite index errors.
        let requests = status === 'all' 
            ? allFetchedRequests
            : allFetchedRequests.filter(req => req.status === status);
        
        // If we were searching, results are ordered by title from DB,
        // so we must re-sort by timestamp in-memory.
        if (isSearching) {
            requests.sort((a, b) => b.timestamp - a.timestamp); // Sort newest first
        }
        
        const hasMore = isSearching ? false : querySnapshot.docs.length === pageSize;
        const nextCursor = isSearching || !hasMore || querySnapshot.docs.length === 0
            ? null
            : querySnapshot.docs[querySnapshot.docs.length - 1].id;

        return { requests, nextCursor, hasMore };
    } catch (error: any) {
        console.error("Error fetching admin requests:", error);
        if (error.code === 'unavailable') {
            throw new Error("عدم اتصال به سرور. لطفاً اینترنت خود را بررسی کنید.");
        }
        if (error.code === 'failed-precondition') {
            console.error("Firebase index missing for admin query:", error.message);
            throw new Error("برای اجرای این فیلتر، نیاز به ساخت یک ایندکس در پایگاه داده است. لطفاً با پشتیبانی تماس بگیرید.");
        }
        throw new Error("مشکلی در دریافت درخواست‌ها پیش آمد.");
    }
}


export async function deleteRequest(id: string): Promise<void> {
    try {
        await deleteDoc(doc(db, 'requests', id));
    } catch (error: any) {
        console.error("Error deleting request:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در حذف درخواست پیش آمد.");
    }
}

export async function updateRequestStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
  try {
    const requestDocRef = doc(db, 'requests', id);
    await updateDoc(requestDocRef, { status });
  } catch (error: any) {
    console.error("Error updating request status:", error);
     if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد.");
    }
    throw new Error("مشکلی در به‌روزرسانی وضعیت درخواست پیش آمد.");
  }
}


const CreateRequestSchema = z.object({
    title: z.string().min(3, 'عنوان آگهی باید حداقل ۳ کاراکتر باشد.'),
    category: z.string(),
    categoryPath: z.string(),
    description: z.string().min(10, 'توضیحات آگهی باید حداقل ۱۰ کاراکتر باشد.'),
    province: z.string().min(1, 'استان الزامی است.'),
    city: z.string().min(1, 'شهر الزامی است.'),
    neighborhood: z.string().optional(),
    specifics: z.record(z.any()),
    jumps: z.number(),
    user: z.object({
        userId: z.string(),
        userName: z.string(),
        username: z.string(), // The @username
        avatarImage: z.string().url().optional().nullable(),
        avatarFallback: z.string(),
        email: z.string().email().optional().nullable(),
    }),
});


export async function createRequest(data: z.infer<typeof CreateRequestSchema>): Promise<void> {
    try {
        const validatedData = CreateRequestSchema.safeParse(data);
        if (!validatedData.success) {
            throw new Error(validatedData.error.errors.map(e => e.message).join('\n'));
        }
        
        const { user, ...requestData } = validatedData.data;
        const displayName = user.userName || 'کاربر';
        const avatarFallback = displayName.match(/[a-zA-Z]/) 
            ? displayName.replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase() 
            : 'ک';


        await addDoc(collection(db, 'requests'), {
            ...requestData,
            userId: user.userId,
            userName: displayName,
            username: user.username,
            avatarImage: user.avatarImage || null,
            avatarFallback: avatarFallback,
            email: user.email || null,
            timestamp: serverTimestamp(),
            status: 'pending', // New requests need approval
        });
    } catch (error: any) {
        console.error("Error creating request:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
        }
        throw new Error("مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید.");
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
    const countSnapshot = await getCountFromServer(categoryCollection);
    if (countSnapshot.data().count === 0) {
      console.log("Categories collection is empty, attempting to seed...");
      try {
        await seedInitialCategories();
      } catch (seedError: any) {
        console.warn("Seeding categories failed (this is expected for non-authenticated users). Returning empty. Error:", seedError.message);
        return []; // Gracefully return empty array
      }
    }
    
    const querySnapshot = await getDocs(query(categoryCollection, orderBy('name', 'asc')));
    const allCategories: Category[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Category));
    
    const orderedTopLevelSlugs = initialCategories.map(cat => cat.slug);

    const categoryMap = new Map(allCategories.map(cat => [cat.id, { ...cat, subCategories: [] as Category[] }]));
    
    let nestedCategories: Category[] = [];

    allCategories.forEach(cat => {
      const catWithSubcategories = categoryMap.get(cat.id)!;
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        const parent = categoryMap.get(cat.parentId)!;
        parent.subCategories.push(catWithSubcategories);
        // Sort subcategories by name
        parent.subCategories.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
      } else {
        nestedCategories.push(catWithSubcategories);
      }
    });
    
    nestedCategories.sort((a, b) => {
        const indexA = orderedTopLevelSlugs.indexOf(a.slug);
        const indexB = orderedTopLevelSlugs.indexOf(b.slug);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return nestedCategories;
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    if (error.code === 'unavailable') {
      throw new Error("اتصال به سرور برای دریافت دسته‌بندی‌ها برقرار نشد.");
    }
    throw new Error("مشکلی در بارگذاری دسته‌بندی‌ها پیش آمد. لطفاً صفحه را رفرش کنید.");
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
    } catch (error: any) {
        console.error("Error fetching category data by slug:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در دریافت اطلاعات دسته‌بندی پیش آمد.");
    }
}


const CreateCategorySchema = z.object({
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک فقط میتواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد.'),
  parentId: z.string().nullable().optional(),
  description: z.string().optional(),
});

export async function createCategory(data: z.infer<typeof CreateCategorySchema>): Promise<void> {
  try {
    const validatedData = CreateCategorySchema.parse(data);
    
    const { name, slug, parentId, description } = validatedData;

    let finalSlug = slug;
    if (parentId && parentId !== 'none') {
      const parentDoc = await getDoc(doc(db, 'categories', parentId));
      if (parentDoc.exists()) {
        const parentSlug = parentDoc.data().slug;
        finalSlug = `${parentSlug}-${slug}`;
      } else {
        throw new Error('دسته والد انتخاب شده معتبر نیست.');
      }
    }
    
    const slugQuery = query(categoryCollection, where('slug', '==', finalSlug));
    const slugSnapshot = await getDocs(slugQuery);
    if (!slugSnapshot.empty) {
      throw new Error('این نامک قبلاً در این مسیر استفاده شده است.');
    }
    
    await addDoc(categoryCollection, {
      name: name,
      label: name, 
      value: finalSlug, 
      slug: finalSlug,
      parentId: parentId || null,
      description: description || null,
      specificFields: [], 
    });
  } catch (error: any) {
      console.error("Error creating category:", error);
      if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد.");
      }
      throw error; // Re-throw Zod validation errors or other specific errors
  }
}

const UpdateCategorySchema = CreateCategorySchema.extend({
  id: z.string()
});

export async function updateCategory(data: z.infer<typeof UpdateCategorySchema>): Promise<void> {
  try {
    const validatedData = UpdateCategorySchema.parse(data);
    
    const { id, name, slug, parentId, description } = validatedData;
    
    const docRef = doc(db, 'categories', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new Error('دسته مورد نظر برای ویرایش یافت نشد.');
    }
    const oldData = docSnap.data() as Category;
    
    let newFinalSlug = slug;
    if (parentId && parentId !== 'none') {
      if (parentId === id) {
          throw new Error('یک دسته‌بندی نمی‌تواند والد خودش باشد.');
      }
      const parentDoc = await getDoc(doc(db, 'categories', parentId));
      if (parentDoc.exists()) {
        const parentSlug = parentDoc.data().slug;
        newFinalSlug = `${parentSlug}-${slug}`;
      } else {
        throw new Error('دسته والد انتخاب شده معتبر نیست.');
      }
    }

    if (newFinalSlug !== oldData.slug) {
        const slugQuery = query(categoryCollection, where('slug', '==', newFinalSlug));
        const slugSnapshot = await getDocs(slugQuery);
        if (!slugSnapshot.empty) {
            const conflictingDoc = slugSnapshot.docs[0];
            if (conflictingDoc.id !== id) {
                throw new Error('این نامک قبلاً در این مسیر استفاده شده است.');
            }
        }
    }
    
    const batch = writeBatch(db);

    batch.update(docRef, {
      name: name,
      label: name,
      value: newFinalSlug,
      slug: newFinalSlug,
      parentId: parentId || null,
      description: description || null,
    });
    
    if (newFinalSlug !== oldData.slug) {
        const descendantsQuery = query(categoryCollection, where('slug', '>=', oldData.slug), where('slug', '<', oldData.slug + '\uf8ff'));
        const descendantsSnapshot = await getDocs(descendantsQuery);

        for (const childDoc of descendantsSnapshot.docs) {
            if (childDoc.id === id) continue;
            const childData = childDoc.data();
            const newChildSlug = childData.slug.replace(oldData.slug, newFinalSlug);
            batch.update(childDoc.ref, { slug: newChildSlug, value: newChildSlug });
        }
    }

    await batch.commit();
  } catch (error: any) {
      console.error("Error updating category:", error);
      if (error.code === 'unavailable') {
          throw new Error("اتصال به سرور برقرار نشد.");
      }
      throw error;
  }
}

export async function deleteCategory(id: string): Promise<void> {
    try {
        const childrenQuery = query(categoryCollection, where('parentId', '==', id));
        const childrenSnapshot = await getDocs(childrenQuery);
        if (!childrenSnapshot.empty) {
            throw new Error('نمی‌توانید دسته‌بندی‌ای که دارای فرزند است را حذف کنید.');
        }
        await deleteDoc(doc(db, 'categories', id));
    } catch (error: any) {
        console.error("Error deleting category:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در حذف دسته‌بندی پیش آمد.");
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
            const cityPayload = {
              name: cityData.name,
              neighborhoods: cityData.neighborhoods || []
            };
            batch.set(cityRef, cityPayload);
        }
    }
    
    await batch.commit();
    console.log("Firestore locations seeded successfully.");
}

export async function getLocations(): Promise<Province[]> {
  try {
    const countSnapshot = await getCountFromServer(locationsCollection);
    if (countSnapshot.data().count === 0) {
      console.log("Locations collection is empty, attempting to seed...");
      try {
        await seedInitialLocations();
      } catch (seedError: any) {
        console.warn("Seeding locations failed (this is expected for non-authenticated users). Returning empty. Error:", seedError.message);
        return []; // Gracefully return empty array
      }
    }
    
    const provinceQuery = query(locationsCollection, where('type', '==', 'province'));
    const provinceDocsSnapshot = await getDocs(provinceQuery);
    
    const provinceDocs = provinceDocsSnapshot.docs.sort((a, b) => {
        const nameA = a.data().name || '';
        const nameB = b.data().name || '';
        return nameA.localeCompare(nameB, 'fa');
    });

    const provinces: Province[] = await Promise.all(
      provinceDocs.map(async (provinceDoc) => {
        const citiesQuery = query(collection(db, `locations/${provinceDoc.id}/cities`), orderBy('name', 'asc'));
        const citiesSnapshot = await getDocs(citiesQuery);
        const cities: City[] = citiesSnapshot.docs.map(cityDoc => ({
          id: cityDoc.id,
          name: cityDoc.data().name,
          provinceId: provinceDoc.id,
          neighborhoods: cityDoc.data().neighborhoods || [],
        }));
        return {
          id: provinceDoc.id,
          name: provinceDoc.data().name,
          cities: cities,
        };
      })
    );
    
    return provinces;
  } catch (error: any) {
    console.error("Error fetching locations:", error);
    if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برای دریافت موقعیت‌ها برقرار نشد.");
    }
    if (error.code === 'failed-precondition') {
        console.error("Firebase index missing for getLocations query:", error.message);
        throw new Error("برای بارگذاری موقعیت‌ها، نیاز به ساخت یک ایندکس در پایگاه داده است. لطفاً با پشتیبانی تماس بگیرید.");
    }
    throw new Error("مشکلی در بارگذاری موقعیت‌ها پیش آمد. لطفاً صفحه را رفرش کنید.");
  }
}

const provinceSchema = z.string().min(2, 'نام استان باید حداقل ۲ کاراکتر باشد.');
export async function addProvince(name: string): Promise<void> {
    provinceSchema.parse(name);
    try {
        await addDoc(locationsCollection, { name, type: 'province' });
    } catch (error: any) {
        console.error("Error adding province:", error);
        throw new Error("مشکلی در افزودن استان پیش آمد.");
    }
}

const citySchema = z.string().min(2, 'نام شهر باید حداقل ۲ کاراکتر باشد.');
export async function addCity(provinceId: string, name: string): Promise<void> {
    citySchema.parse(name);
    if (!provinceId) throw new Error("برای افزودن شهر، انتخاب استان الزامی است.");
    try {
        const citiesColRef = collection(db, `locations/${provinceId}/cities`);
        await addDoc(citiesColRef, { name, neighborhoods: [] });
    } catch (error: any) {
        console.error("Error adding city:", error);
        throw new Error("مشکلی در افزودن شهر پیش آمد.");
    }
}

export async function updateProvince(provinceId: string, name: string): Promise<void> {
    provinceSchema.parse(name);
    try {
        await updateDoc(doc(db, 'locations', provinceId), { name });
    } catch (error) {
         console.error("Error updating province:", error);
         throw new Error("مشکلی در به‌روزرسانی استان پیش آمد.");
    }
}

const UpdateCitySchema = z.object({
  provinceId: z.string(),
  cityId: z.string(),
  name: z.string().min(2, 'نام شهر باید حداقل ۲ کاراکتر باشد.'),
  neighborhoods: z.array(z.object({ name: z.string().min(2, 'نام محله نمی‌تواند خالی باشد.') })),
});

export async function updateCity(data: z.infer<typeof UpdateCitySchema>): Promise<void> {
    const validation = UpdateCitySchema.parse(data);
    const { provinceId, cityId, name, neighborhoods } = validation;
    try {
        const cityRef = doc(db, `locations/${provinceId}/cities`, cityId);
        // Ensure neighborhoods are unique
        const uniqueNeighborhoods = neighborhoods.filter((n, i, self) => i === self.findIndex(t => t.name === n.name));
        await updateDoc(cityRef, { name, neighborhoods: uniqueNeighborhoods });
    } catch (error) {
        console.error("Error updating city:", error);
        throw new Error("مشکلی در به‌روزرسانی شهر و محله‌های آن پیش آمد.");
    }
}

export async function deleteProvince(provinceId: string): Promise<void> {
    try {
        const citiesColRef = collection(db, `locations/${provinceId}/cities`);
        const citiesSnap = await getDocs(query(citiesColRef, limit(1)));
        if (!citiesSnap.empty) {
            throw new Error('برای حذف استان، ابتدا باید تمام شهرهای آن را حذف کنید.');
        }
        await deleteDoc(doc(db, 'locations', provinceId));
    } catch (error: any) {
        console.error("Error deleting province:", error);
        if (error instanceof Error) throw error;
        throw new Error("مشکلی در حذف استان پیش آمد.");
    }
}

export async function deleteCity(provinceId: string, cityId: string): Promise<void> {
    try {
        const cityRef = doc(db, `locations/${provinceId}/cities`, cityId);
        await deleteDoc(cityRef);
    } catch (error: any) {
        console.error("Error deleting city:", error);
        throw new Error('مشکلی در حذف شهر پیش آمد.');
    }
}


// --- CONVERSATION ACTIONS (Refactored Chat System) ---

export async function getOrCreateConversation(
  currentUserId: string, 
  companionId: string, 
  adContext?: { requestId: string; requestTitle: string }
): Promise<string> {
  const participants = [currentUserId, companionId].sort();
  const conversationId = adContext?.requestId 
    ? `${participants[0]}_${participants[1]}_${adContext.requestId}`
    : `${participants[0]}_${participants[1]}`;

  const conversationRef = doc(db, 'conversations', conversationId);
  
  try {
    const docSnap = await getDoc(conversationRef);
    
    if (docSnap.exists()) {
      return conversationId;
    } else {
      // Create a new conversation
      const conversationPayload: any = {
        participantIds: participants,
        participantsInfo: {}, // Will be populated below
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessage: null,
        requestId: adContext?.requestId || null,
        requestTitle: adContext?.requestTitle || null,
        unreadCount: { [currentUserId]: 0, [companionId]: 0 },
        typing: { [currentUserId]: false, [companionId]: false },
      };
      
      // Fetch participant info to store denormalized data for easier access
      const userDocs = await Promise.all(participants.map(uid => getDoc(doc(db, 'users', uid))));
      userDocs.forEach(userDoc => {
        if (userDoc.exists()) {
          const userData = userDoc.data();
          conversationPayload.participantsInfo[userDoc.id] = {
            displayName: userData.displayName,
            photoURL: userData.photoURL || null,
            username: userData.username,
          };
        }
      });

      await setDoc(conversationRef, conversationPayload);
      return conversationId;
    }
  } catch (error: any) {
    console.error("Error getting or creating conversation:", error);
    if (error.code === 'unavailable') {
      throw new Error("اتصال به سرور برقرار نشد.");
    }
     if (error.code === 'failed-precondition') {
        console.error("Firebase index missing for getOrCreateConversation:", error.message);
        throw new Error("برای اجرای این کوئری، نیاز به ساخت یک ایندکس در پایگاه داده است.");
    }
    throw new Error("مشکلی در شروع گفتگو پیش آمد.");
  }
}

const SendMessageSchema = z.object({
  conversationId: z.string(),
  senderId: z.string(),
  text: z.string(),
  type: z.enum(['text', 'image', 'audio', 'video']).default('text'),
  mediaUrl: z.string().url().optional().nullable(),
  replyTo: z.object({
    messageId: z.string(),
    text: z.string(),
    senderName: z.string(),
  }).nullable().optional(),
});
type SendMessageData = z.infer<typeof SendMessageSchema>;

export async function sendMessage(data: SendMessageData): Promise<{ messageId: string }> {
    try {
        const validation = SendMessageSchema.parse(data);
        const { conversationId, senderId, ...messageData } = validation;

        const messagesColRef = collection(db, `conversations/${conversationId}/messages`);
        const conversationDocRef = doc(db, 'conversations', conversationId);
        
        const conversationSnap = await getDoc(conversationDocRef);
        if(!conversationSnap.exists()) {
            throw new Error("مکالمه مورد نظر یافت نشد.");
        }
        const conversationData = conversationSnap.data();
        const recipientId = conversationData.participantIds.find((p: string) => p !== senderId);

        if (!recipientId) {
             throw new Error("دریافت کننده پیام یافت نشد.");
        }

        const batch = writeBatch(db);
        const timestamp = serverTimestamp();
        
        const newMessageRef = doc(messagesColRef);
        batch.set(newMessageRef, { 
            ...messageData, 
            senderId, 
            timestamp,
            readBy: [senderId] // Sender has implicitly "read" it
        });

        const lastMessageText =
            messageData.type === 'text'
                ? messageData.text
                : messageData.type === 'image'
                ? '🖼️ تصویر'
                : messageData.type === 'video'
                ? '📹 ویدیو'
                : '🎤 پیام صوتی';

        const lastMessagePayload = {
            text: lastMessageText,
            senderId: senderId,
            timestamp,
        };
        
        // Atomically update last message and increment unread count for the recipient
        batch.update(conversationDocRef, { 
            lastMessage: lastMessagePayload,
            updatedAt: timestamp,
            [`unreadCount.${recipientId}`]: increment(1),
            [`typing.${senderId}`]: false, // Stop typing indicator on send
        });
        
        await batch.commit();

        return { messageId: newMessageRef.id };
    } catch (error: any) {
        console.error("Error sending message:", error);
         if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد. پیام شما ارسال نشد.");
        }
        throw new Error("مشکلی در ارسال پیام پیش آمد.");
    }
}

const EditMessageSchema = z.object({
    conversationId: z.string(),
    messageId: z.string(),
    newText: z.string().min(1, "متن پیام نمی‌تواند خالی باشد."),
});
type EditMessageData = z.infer<typeof EditMessageSchema>;

export async function editMessage(data: EditMessageData): Promise<void> {
    try {
        const validation = EditMessageSchema.parse(data);
        const { conversationId, messageId, newText } = validation;

        const messageDocRef = doc(db, `conversations/${conversationId}/messages`, messageId);
        
        // Check if message exists (optional but good practice)
        const messageSnap = await getDoc(messageDocRef);
        if (!messageSnap.exists()) {
            throw new Error("پیام مورد نظر یافت نشد.");
        }
        
        // Update the message
        await updateDoc(messageDocRef, {
            text: newText,
            editedAt: serverTimestamp(),
        });

        // Optionally, update the lastMessage in the conversation if this is the last message
        const conversationDocRef = doc(db, "conversations", conversationId);
        const conversationSnap = await getDoc(conversationDocRef);
        if (conversationSnap.exists() && conversationSnap.data().lastMessage?.id === messageId) {
            await updateDoc(conversationDocRef, {
                "lastMessage.text": newText
            });
        }

    } catch (error: any) {
        console.error("Error editing message:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد. پیام شما ویرایش نشد.");
        }
        throw new Error("مشکلی در ویرایش پیام پیش آمد.");
    }
}


export async function markConversationAsRead(conversationId: string, userId: string): Promise<void> {
    try {
        const conversationRef = doc(db, 'conversations', conversationId);
        await updateDoc(conversationRef, {
            [`unreadCount.${userId}`]: 0
        });
    } catch (error: any) {
        console.error("Error marking conversation as read:", error);
        // This is a background task, so we don't throw an error to the user
    }
}

export async function setTypingStatus(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    try {
        const conversationRef = doc(db, 'conversations', conversationId);
        await updateDoc(conversationRef, {
            [`typing.${userId}`]: isTyping
        });
    } catch (error) {
        // This is a non-critical, fire-and-forget operation.
        // We don't want to show errors to the user for this.
        console.warn("Could not set typing status:", error);
    }
}

// --- NOTIFICATION ACTIONS ---

const NotificationSubscriptionSchema = z.object({
    userId: z.string(),
    filters: FilterSchema.omit({ lastDocId: true }),
});
type NotificationSubscriptionData = z.infer<typeof NotificationSubscriptionSchema>;

export async function createNotificationSubscription(data: NotificationSubscriptionData): Promise<void> {
    try {
        const validation = NotificationSubscriptionSchema.parse(data);
        const { userId, filters } = validation;
        const subscriptionsCollection = collection(db, 'notification_subscriptions');

        const q = query(
            subscriptionsCollection, 
            where('userId', '==', userId), 
            where('filters', '==', filters)
        );
        const existingSubscription = await getDocs(q);

        if (!existingSubscription.empty) {
            throw new Error("شما قبلاً برای این مجموعه فیلتر، اعلان ثبت کرده‌اید.");
        }

        await addDoc(subscriptionsCollection, {
            userId,
            filters,
            createdAt: serverTimestamp(),
        });
    } catch (error: any) {
        console.error("Error creating notification subscription:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
         if (error.code === 'failed-precondition') {
            console.error("Firebase index missing for notification subscription:", error.message);
            throw new Error("برای اجرای این کوئری، نیاز به ساخت یک ایندکس در پایگاه داده است.");
        }
        throw error;
    }
}

export async function getUserNotificationSubscriptions(userId: string): Promise<string[]> {
    if (!userId) return [];
    try {
        const subscriptionsCollection = collection(db, 'notification_subscriptions');
        const q = query(subscriptionsCollection, where('userId', '==', userId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) return [];
        
        return querySnapshot.docs
            .map(doc => doc.data().filters?.category)
            .filter(Boolean);

    } catch (error: any) {
        console.error("Error fetching user notification subscriptions:", error);
         if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای دریافت اعلان‌ها برقرار نشد.");
        }
        throw new Error("مشکلی در دریافت اعلان‌ها پیش آمد.");
    }
}


// --- USER PROFILE ACTIONS ---

export async function getUserProfileByUsername(username: string): Promise<UserProfile | null> {
    if (!username) return null;
    try {
        const usersCollection = collection(db, 'users');
        const q = query(usersCollection, where('username', '==', username), limit(1));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) return null;

        const userDoc = querySnapshot.docs[0];
        const data = userDoc.data();
        
        return {
            ...data,
            uid: userDoc.id,
            createdAt: data.createdAt?.toMillis() || Date.now(),
        } as UserProfile;

    } catch (error: any) {
        console.error("Error fetching user profile by username:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای دریافت پروفایل برقرار نشد.");
        }
        throw new Error("مشکلی در دریافت پروفایل کاربر پیش آمد.");
    }
}


const UpdateProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(3, 'نام باید حداقل ۳ کاراکتر باشد.').max(50),
  username: z.string().min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد.').max(20).regex(/^[a-z0-9_.]+$/, 'نام کاربری فقط می‌تواند شامل حروف کوچک انگلیسی، اعداد، نقطه و زیرخط باشد.'),
  bio: z.string().max(160, 'بیوگرافی نمی‌تواند بیشتر از ۱۶۰ کاراکتر باشد.').optional(),
});

export async function updateUserProfile(data: z.infer<typeof UpdateProfileSchema>): Promise<void> {
  try {
    const validation = UpdateProfileSchema.parse(data);
    const { uid, username, ...profileData } = validation;
    
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) throw new Error('کاربر یافت نشد.');
    
    if (userDoc.data().username !== username) {
      const usernameQuery = query(collection(db, 'users'), where('username', '==', username));
      const querySnapshot = await getDocs(usernameQuery);
      if (!querySnapshot.empty) {
        throw new Error('این نام کاربری قبلاً توسط شخص دیگری انتخاب شده است.');
      }
    }
    
    await updateDoc(userDocRef, { username, ...profileData });
  } catch (error: any) {
      console.error("Error updating user profile:", error);
      if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد.");
      }
      throw error;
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
        
        if (requestIds.length === 0) return [];

        const requestPromises: Promise<RequestData[]>[] = [];

        for (let i = 0; i < requestIds.length; i += 30) {
            const chunkIds = requestIds.slice(i, i + 30);
            if (chunkIds.length === 0) continue;
            const requestsQuery = query(collection(db, 'requests'), where('__name__', 'in', chunkIds));
            const chunkPromise = getDocs(requestsQuery).then(snapshot => 
                snapshot.docs.map(docSnap => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                    timestamp: docSnap.data().timestamp.toMillis(),
                } as RequestData))
            );
            requestPromises.push(chunkPromise);
        }
        
        const chunkResults = await Promise.all(requestPromises);
        const requests = chunkResults.flat();
        
        const orderedRequests = requests.sort((a, b) => requestIds.indexOf(a.id) - requestIds.indexOf(b.id));

        return orderedRequests;
    } catch (error: any) {
        console.error("Error fetching bookmarked requests:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای دریافت آگهی‌های ذخیره شده برقرار نشد.");
        }
        throw new Error("مشکلی در بارگذاری آگهی‌های ذخیره شده پیش آمد.");
    }
}


export async function toggleBookmark(userId: string, requestId: string): Promise<{ bookmarked: boolean }> {
  try {
    const bookmarkRef = doc(db, `users/${userId}/bookmarks`, requestId);
  
    const docSnap = await getDoc(bookmarkRef);
    if (docSnap.exists()) {
      await deleteDoc(bookmarkRef);
      return { bookmarked: false };
    } else {
      await setDoc(bookmarkRef, { bookmarkedAt: serverTimestamp() });
      return { bookmarked: true };
    }
  } catch (error: any) {
    console.error("Error toggling bookmark:", error);
     if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد.");
    }
    throw new Error("مشکلی در ذخیره کردن آگهی پیش آمد.");
  }
}

export async function getBookmarkStatus(userId: string | undefined, requestIds: string[]): Promise<Record<string, boolean>> {
  if (!userId || requestIds.length === 0) return {};
  const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
  const status: Record<string, boolean> = {};

  try {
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
  } catch (error: any) {
    console.error("Error getting bookmark status:", error);
    // This is a non-critical background operation, so we don't throw an error to the user.
    return {};
  }
}

// --- JUMP ACTIONS ---
export async function purchaseJump(requestId: string, userId: string): Promise<void> {
    try {
        const requestRef = doc(db, 'requests', requestId);
        const requestSnap = await getDoc(requestRef);
        if (!requestSnap.exists() || requestSnap.data().userId !== userId) {
            throw new Error('شما فقط می‌توانید آگهی‌های خودتان را پرش دهید.');
        }

        const currentJumps = requestSnap.data().jumps || 0;
        await updateDoc(requestRef, { jumps: currentJumps + 1 });
    } catch (error: any) {
        console.error("Error purchasing jump:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در اعمال پرش پیش آمد.");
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
    requestTitle?: string;
};


export async function submitReport(data: z.infer<typeof SubmitReportSchema>): Promise<void> {
  try {
    const validation = SubmitReportSchema.parse(data);
    
    const reportsCollection = collection(db, 'reports');
    await addDoc(reportsCollection, {
      ...validation,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error("Error submitting report:", error);
    if (error.code === 'unavailable') {
        throw new Error("اتصال به سرور برقرار نشد.");
    }
    throw new Error("مشکلی در ثبت گزارش پیش آمد.");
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
    } catch (error: any) {
        console.error("Error fetching reports for admin:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای دریافت گزارش‌ها برقرار نشد.");
        }
        throw new Error("مشکلی در بارگذاری گزارش‌ها پیش آمد.");
    }
}

export async function resolveReport(reportId: string, action: 'dismiss' | 'delete-request'): Promise<void> {
    try {
        const reportRef = doc(db, 'reports', reportId);
        const reportSnap = await getDoc(reportRef);

        if (!reportSnap.exists()) throw new Error("گزارش مورد نظر یافت نشد.");

        const batch = writeBatch(db);
        if (action === 'delete-request') {
            const requestId = reportSnap.data().requestId;
            batch.delete(doc(db, 'requests', requestId));
        }
        batch.update(reportRef, { status: 'resolved' });
        await batch.commit();

    } catch (error: any) {
        console.error("Error resolving report:", error);
         if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در پردازش گزارش پیش آمد.");
    }
}


// --- THEME SETTINGS ACTIONS ---

export type ThemeSettings = {
    primary?: string;
    background?: string;
    accent?: string;
};

export async function getThemeSettings(): Promise<ThemeSettings | null> {
    try {
        const settingsRef = doc(db, 'settings', 'theme');
        const docSnap = await getDoc(settingsRef);
        if (docSnap.exists()) {
            return docSnap.data() as ThemeSettings;
        }
        return null;
    } catch (error) {
        console.error("Error getting theme settings:", error);
        // Don't throw to user, just return null and use default theme
        return null;
    }
}

export async function updateThemeSettings(settings: ThemeSettings): Promise<void> {
    try {
        const settingsRef = doc(db, 'settings', 'theme');
        await setDoc(settingsRef, settings, { merge: true });
    } catch (error: any) {
        console.error("Error updating theme settings:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برقرار نشد.");
        }
        throw new Error("مشکلی در ذخیره تنظیمات پیش آمد.");
    }
}


// --- WebRTC Call Actions ---

const callsCollection = collection(db, 'calls');

export async function createCallOffer(callerId: string, calleeId: string, conversationId: string, offer: any): Promise<string> {
    try {
        const callDocRef = await addDoc(callsCollection, {
            callerId,
            calleeId,
            conversationId,
            offer,
            status: 'ringing',
            createdAt: serverTimestamp(),
        });

        // Initialize sub-collections for ICE candidates
        await addDoc(collection(db, `calls/${callDocRef.id}/callerCandidates`), {});
        await addDoc(collection(db, `calls/${callDocRef.id}/calleeCandidates`), {});

        return callDocRef.id;
    } catch (error) {
        console.error('Error creating call offer:', error);
        throw new Error('مشکلی در ایجاد تماس پیش آمد.');
    }
}

export async function answerCall(callId: string, answer: any): Promise<void> {
    try {
        const callDocRef = doc(db, 'calls', callId);
        await updateDoc(callDocRef, { answer, status: 'connected' });
    } catch (error) {
        console.error('Error answering call:', error);
        throw new Error('مشکلی در پاسخ به تماس پیش آمد.');
    }
}

export async function addIceCandidate(callId: string, candidate: any, userType: 'caller' | 'callee'): Promise<void> {
    try {
        const candidatesCollection = collection(db, `calls/${callId}/${userType}Candidates`);
        await addDoc(candidatesCollection, candidate);
    } catch (error) {
        console.error(`Error adding ${userType} ICE candidate:`, error);
        // This is often a non-critical error, so we don't throw to the user
    }
}

export async function hangUp(callId: string): Promise<void> {
    try {
        const callDocRef = doc(db, 'calls', callId);
        const callDoc = await getDoc(callDocRef);
        if (callDoc.exists()) {
            await updateDoc(callDocRef, { status: 'ended' });
            // Optionally, delete after a timeout to ensure all clients get the 'ended' status
            setTimeout(async () => {
                await deleteDoc(callDocRef);
            }, 5000); 
        }
    } catch (error) {
        console.error('Error hanging up call:', error);
        // This is a cleanup operation, so we don't throw to the user
    }
}

// --- PUSH NOTIFICATION ACTIONS ---
export async function savePushSubscription(userId: string, token: string): Promise<void> {
    if (!userId || !token) {
        throw new Error("User ID and token are required.");
    }
    try {
        const pushTokenDocRef = doc(db, 'pushTokens', userId);
        // Use set with merge to create or update the document
        // Use arrayUnion to add the token only if it doesn't already exist in the array.
        await setDoc(pushTokenDocRef, {
            tokens: arrayUnion(token)
        }, { merge: true });
    } catch (error: any) {
        console.error("Error saving push subscription token:", error);
        if (error.code === 'unavailable') {
            throw new Error("اتصال به سرور برای ذخیره توکن برقرار نشد.");
        }
        throw new Error("مشکلی در ذخیره اطلاعات نوتیفیکیشن پیش آمد.");
    }
}
