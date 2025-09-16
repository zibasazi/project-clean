
'use server';

import type {
  Request as RequestData,
  UserProfile,
  Business,
  Category,
  BusinessCategory,
  ThemeSettings,
  CategoryTrait,
} from '@/lib/mock-requests';
import { z } from 'zod';
import type { Province, City } from '@/lib/mock-requests';
import { revalidatePath } from 'next/cache';
import { adminDb, adminRtdb } from '@/lib/firebase-admin/admin';
import { initialBusinessCategories } from '@/lib/initial-business-categories';
import { IRAN_PROVINCES_CITIES_INITIAL_DATA } from '@/lib/iran-locations';
import { mockRequests } from '@/lib/mock-data';
import { realRequests } from '@/lib/data/real-requests';
import type { FieldValue } from 'firebase-admin/firestore';

// NOTE: All functions in this file now run on the server with Admin privileges.
// Firestore rules do not apply here. Ensure all data access is properly validated and authorized.

function ensureAdminDb() {
  if (!adminDb) {
    console.warn("Firebase Admin SDK for Firestore is not initialized. Using mock data instead.");
    return null;
  }
  return adminDb;
}

function ensureAdminRtdb() {
    if (!adminRtdb) {
        console.warn("Firebase Admin SDK for Realtime DB is not initialized. Skipping RTDB operation.");
        return null;
    }
    return adminRtdb;
}

const PAGE_SIZE = 15;
const FILTER_RESULT_LIMIT = 50;

// ==============================================================================
// FIRESTORE FUNCTIONS (Requests, Users, Businesses, etc.)
// ==============================================================================
// تبدیل name → id
function slugify(text: string): string {
  const slug = text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")       // فاصله → -
    .replace(/[^\w\-]+/g, "")   // حذف کاراکتر غیرمجاز
    .replace(/\-\-+/g, "-");    // حذف چند - متوالی
    
  // Fallback for empty or invalid slugs to ensure a key is always present
  if (!slug) {
      return `id-${Math.random().toString(36).substring(2, 9)}`;
  }
  return slug;
}


export async function getLocations(): Promise<Province[]> {
  return IRAN_PROVINCES_CITIES_INITIAL_DATA.map((p) => {
    const provinceId = slugify(p.name);

    const cities: City[] = p.cities.map((c) => ({
      id: slugify(`${provinceId}-${c.name}`),
      name: c.name,
      neighborhoods: c.neighborhoods || [],
    }));

    return {
      id: provinceId,
      name: p.name,
      cities,
    };
  });
}


// --- Request Actions ---

export async function getRequestById(id: string): Promise<RequestData | null> {
    // Use real data first, then fallback to mock data
    const request = realRequests.find(req => req.id === id) || mockRequests.find(req => req.id === id);
    return request || null;
}


const SearchRequestSchema = z.object({
  query: z.string(),
});

export async function searchRequests(
  params: z.infer<typeof SearchRequestSchema>
): Promise<RequestData[]> {
  const { query: searchQuery } = SearchRequestSchema.parse(params);
  const db = ensureAdminDb();
  if (!db) return [];


  if (!searchQuery || searchQuery.trim().length < 2) {
    return [];
  }

  try {
    const dbQuery = db
      .collection('requests')
      .where('status', '==', 'approved')
      .where('title', '>=', searchQuery)
      .where('title', '<=', searchQuery + '\uf8ff')
      .orderBy('title')
      .limit(10);

    const querySnapshot = await dbQuery.get();

    const requests = querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        id: docSnapshot.id,
        timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
        specifics: data.specifics || {},
      } as RequestData;
    });

    return requests;
  } catch (error: any) {
    console.error('Error searching requests (Admin SDK):', error);
    throw new Error('خطایی در هنگام جستجو رخ داد.');
  }
}

export async function getUserRequests(userId: string): Promise<RequestData[]> {
  if (!userId) {
    return [];
  }
  const db = ensureAdminDb();
  if (!db) return [];

  try {
    const q = db
      .collection('requests')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc');

    const querySnapshot = await q.get();

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        id: docSnapshot.id,
        timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
        specifics: data.specifics || {},
      } as RequestData;
    });
  } catch (error: any) {
    console.error('Error fetching user requests (Admin SDK):', error);
    throw new Error('مشکلی در بارگذاری درخواست‌های شما پیش آمد.');
  }
}

const CreateRequestSchema = z.object({
  title: z.string().min(3, 'عنوان آگهی باید حداقل ۳ کاراکتر باشد.').max(100),
  category: z.string(),
  categoryPath: z.string(),
  description: z.string().min(10, 'توضیحات آگهی باید حداقل ۱۰ کاراکتر باشد.').max(5000),
  province: z.string().min(1, 'استان الزامی است.'),
  city: z.string().min(1, 'شهر الزامی است.'),
  neighborhood: z.string().optional(),
  specifics: z.record(z.any()),
  jumps: z.number().default(0),
  user: z.object({
    userId: z.string(),
    userName: z.string(),
    username: z.string(),
    avatarImage: z.string().url().optional().nullable(),
    email: z.string().email().optional().nullable(),
  }),
});

export async function createRequest(
  data: z.infer<typeof CreateRequestSchema>
): Promise<{ id: string } | null> {
  const db = ensureAdminDb();
  if (!db) return null;

  try {
    const validatedData = CreateRequestSchema.safeParse(data);
    if (!validatedData.success) {
      throw new Error(validatedData.error.errors.map((e) => e.message).join('\n'));
    }
    
    const { user, ...requestData } = validatedData.data;
    const displayName = user.userName || 'کاربر';
    const avatarFallback = displayName.match(/[a-zA-Z]/)
      ? displayName.replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase()
      : displayName.trim().charAt(0) || 'ک';

    const docRef = await db.collection('requests').add({
      ...requestData,
      userId: user.userId,
      userName: displayName,
      username: user.username,
      avatarImage: user.avatarImage || null,
      avatarFallback: avatarFallback,
      email: user.email || null,
      timestamp: Date.now(), // Use client-generated timestamp
      status: 'pending',
    });
    revalidatePath('/');
    return { id: docRef.id };
  } catch (error: any) {
    console.error('Error creating request (Admin SDK):', error);
    throw new Error('مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید.');
  }
}

export async function purchaseJump(requestId: string, userId: string): Promise<void> {
  const db = ensureAdminDb();
  if (!db) return;

  const { FieldValue } = await import('firebase-admin/firestore');
  const requestRef = db.collection('requests').doc(requestId);
  const userRef = db.collection('users').doc(userId);

  try {
    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const requestDoc = await transaction.get(requestRef);
      
      if (!userDoc.exists) throw new Error('کاربر یافت نشد.');
      if (!requestDoc.exists) throw new Error('درخواست یافت نشد.');
      
      const userJumps = userDoc.data()?.jumps || 0;
      if (userJumps < 1) throw new Error('تعداد پرش‌های شما کافی نیست.');
      
      transaction.update(userRef, { jumps: FieldValue.increment(-1) });
      transaction.update(requestRef, { jumps: FieldValue.increment(1) });
    });
    revalidatePath('/');
    revalidatePath(`/requests/${requestId}`);
  } catch (error: any) {
    console.error("Error purchasing jump:", error);
    throw error;
  }
}


// --- User Actions ---
export async function getUserProfileByUsername(username: string): Promise<UserProfile | null> {
    const db = ensureAdminDb();
    if (!db) return null;
    const usersCollection = db.collection('users');
    const q = usersCollection.where('username', '==', username).limit(1);
    
    try {
        const querySnapshot = await q.get();
        if (querySnapshot.empty) {
            return null;
        }
        
        const doc = querySnapshot.docs[0];
        const data = doc.data();
        
        return {
            ...data,
            uid: doc.id,
            createdAt: (data.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now(),
        } as UserProfile;

    } catch (error) {
        console.error("Error fetching user profile by username:", error);
        return null;
    }
}

const UpdateProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(3).max(50),
  username: z.string().min(3).max(20).regex(/^[a-z0-9_.]+$/),
  bio: z.string().max(160).optional(),
});

export async function updateUserProfile(data: z.infer<typeof UpdateProfileSchema>): Promise<void> {
    const { uid, username } = UpdateProfileSchema.parse(data);
    const db = ensureAdminDb();
    if (!db) return;
    
    try {
        const userRef = db.collection('users').doc(uid);
        
        const usernameQuery = db.collection('users').where('username', '==', username);
        const usernameSnapshot = await usernameQuery.get();
        if (!usernameSnapshot.empty && usernameSnapshot.docs[0].id !== uid) {
            throw new Error('این نام کاربری قبلاً توسط شخص دیگری انتخاب شده است.');
        }

        await userRef.update({
            displayName: data.displayName,
            username: data.username,
            bio: data.bio || '',
        });
        
        revalidatePath(`/profile/${username}`);

    } catch (error: any) {
        console.error('Error updating user profile (Admin SDK):', error);
        throw error;
    }
}


// --- Bookmark Actions ---

export async function getBookmarkStatus(userId: string, requestIds: string[]): Promise<Record<string, boolean>> {
  if (!userId || requestIds.length === 0) return {};
  
  const db = ensureAdminDb();
  if (!db) return {};
  
  const bookmarkCollection = db.collection(`users/${userId}/bookmarks`);
  const status: Record<string, boolean> = {};

  try {
    const chunks: string[][] = [];
    for (let i = 0; i < requestIds.length; i += 30) {
      chunks.push(requestIds.slice(i, i + 30));
    }

    for (const chunk of chunks) {
      if (chunk.length === 0) continue;
      const q = bookmarkCollection.where('requestId', 'in', chunk);
      const querySnapshot = await q.get();
      const bookmarkedIdsInChunk = new Set(querySnapshot.docs.map(doc => doc.data().requestId));
      
      for (const id of chunk) {
        status[id] = bookmarkedIdsInChunk.has(id);
      }
    }
    
    return status;
  } catch (error) {
    console.error("Error fetching bookmark statuses: ", error);
    return requestIds.reduce((acc, id) => ({ ...acc, [id]: false }), {});
  }
}

export async function toggleBookmark(userId: string, requestId: string): Promise<{ bookmarked: boolean } | null> {
  const db = ensureAdminDb();
  if (!db) return null;

  const { FieldValue } = await import('firebase-admin/firestore');
  const bookmarkDocRef = db.collection(`users/${userId}/bookmarks`).doc(requestId);

  try {
    const docSnap = await bookmarkDocRef.get();
    if (docSnap.exists) {
      await bookmarkDocRef.delete();
      revalidatePath('/profile');
      return { bookmarked: false };
    } else {
      await bookmarkDocRef.set({ 
        requestId,
        timestamp: FieldValue.serverTimestamp()
      });
      revalidatePath('/profile');
      return { bookmarked: true };
    }
  } catch (error: any) {
    console.error("Error toggling bookmark:", error);
    throw new Error('مشکلی در ذخیره کردن آگهی پیش آمد.');
  }
}

export async function getBookmarkedRequests(userId: string): Promise<RequestData[]> {
  const db = ensureAdminDb();
  if (!db) return [];

  const { FieldValue } = await import('firebase-admin/firestore');
  const bookmarksCollection = db.collection(`users/${userId}/bookmarks`).orderBy('timestamp', 'desc');

  try {
    const snapshot = await bookmarksCollection.get();
    const requestIds = snapshot.docs.map(doc => doc.data().requestId);
    
    if (requestIds.length === 0) return [];
    
    const requestsRef = db.collection('requests');
    const requestsMap = new Map<string, RequestData>();
    
    for (let i = 0; i < requestIds.length; i += 30) {
      const chunk = requestIds.slice(i, i + 30);
      if (chunk.length > 0) {
          const requestsQuery = requestsRef.where(FieldValue.documentId(), 'in', chunk);
          const requestsSnapshot = await requestsQuery.get();
          requestsSnapshot.docs.forEach(doc => {
              const data = doc.data();
              requestsMap.set(doc.id, {
                  ...data,
                  id: doc.id,
                  timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
              } as RequestData);
          });
      }
    }

    const orderedRequests = requestIds.map(id => requestsMap.get(id)).filter(Boolean) as RequestData[];

    return orderedRequests;

  } catch (error) {
    console.error("Error fetching bookmarked requests:", error);
    return [];
  }
}


// --- Report Actions ---
const ReportSchema = z.object({
    requestId: z.string(),
    reporterId: z.string(),
    reason: z.string(),
});

export async function submitReport(data: z.infer<typeof ReportSchema>): Promise<void> {
    const validatedData = ReportSchema.parse(data);
    const db = ensureAdminDb();
    if (!db) return;

    const { FieldValue } = await import('firebase-admin/firestore');
    
    try {
        const reportRef = db.collection('reports').doc();
        await reportRef.set({
            ...validatedData,
            createdAt: FieldValue.serverTimestamp(),
            status: 'new'
        });
    } catch (error: any) {
        console.error("Error submitting report:", error);
        throw new Error("مشکلی در ثبت گزارش پیش آمد.");
    }
}


// ==============================================================================
// CATEGORY ACTIONS (Admin)
// ==============================================================================


export async function getCategoryDataBySlug(slug: string): Promise<{ category: Category; breadcrumbs: { name: string; slug: string }[] } | null> {
    const db = ensureAdminDb();
    if (!db) return null;

    try {
        const categoriesRef = db.collection('categories');
        const q = categoriesRef.where('slug', '==', slug).limit(1);
        const querySnapshot = await q.get();

        if (querySnapshot.empty) {
            return null;
        }

        const doc = querySnapshot.docs[0];
        const category = { id: doc.id, ...doc.data() } as Category;

        const breadcrumbs = [];
        let current: Category | undefined = category;
        while(current) {
            breadcrumbs.unshift({ name: current.name, slug: current.slug });
            if (!current.parentId) break;

            const parentDoc = await categoriesRef.doc(current.parentId).get();
            if (parentDoc.exists) {
                current = { id: parentDoc.id, ...parentDoc.data() } as Category;
            } else {
                current = undefined;
            }
        }
        
        return { category, breadcrumbs };
    } catch (error) {
        console.error('Error getting category by slug:', error);
        return null;
    }
}


// --- Business Actions ---

export async function getUserBusiness(userId: string): Promise<Business | null> {
    if (!userId) return null;
    const db = ensureAdminDb();
    if (!db) return null;

    try {
        const q = db.collection('businesses').where('userId', '==', userId).limit(1);
        const snapshot = await q.get();
        if (snapshot.empty) return null;
        const doc = snapshot.docs[0];
        const data = doc.data();
        return {
            ...data,
            id: doc.id,
            timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
        } as Business;
    } catch (error) {
        console.error('Error fetching user business:', error);
        return null;
    }
}

const CreateBusinessSchema = z.object({
  businessName: z.string().min(2).max(50),
  description: z.string().min(10).max(1000),
  category: z.string(),
  categoryPath: z.string(),
  province: z.string(),
  city: z.string(),
  user: z.object({
    userId: z.string(),
    userName: z.string(),
    username: z.string(),
    avatarImage: z.string().url().optional().nullable(),
  }),
});

export async function createBusiness(data: z.infer<typeof CreateBusinessSchema>): Promise<{ id: string } | null> {
    const db = ensureAdminDb();
    if (!db) return null;

    try {
        const validatedData = CreateBusinessSchema.parse(data);
        const { user, ...businessData } = validatedData;
        const displayName = user.userName || 'کاربر';
        const avatarFallback = displayName.charAt(0).toUpperCase();

        const { FieldValue } = await import('firebase-admin/firestore');
        const docRef = await db.collection('businesses').add({
            ...businessData,
            userId: user.userId,
            userName: displayName,
            username: user.username,
            avatarImage: user.avatarImage,
            avatarFallback,
            timestamp: FieldValue.serverTimestamp(),
            status: 'pending',
            traits: {},
        });
        
        await db.collection('users').doc(user.userId).update({ role: 'business' });
        
        revalidatePath('/profile');
        
        return { id: docRef.id };
    } catch (error: any) {
        console.error('Error creating business:', error);
        throw new Error('مشکلی در ثبت کسب‌وکار شما پیش آمد.');
    }
}


const UpdateBusinessSchema = z.object({
    businessId: z.string(),
    businessName: z.string().min(2),
    description: z.string().min(10),
    traits: z.record(z.any()),
});

export async function updateBusiness(data: z.infer<typeof UpdateBusinessSchema>): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;

    try {
        const validatedData = UpdateBusinessSchema.parse(data);
        const { businessId, ...updateData } = validatedData;
        const businessRef = db.collection('businesses').doc(businessId);
        await businessRef.update(updateData);
        
        revalidatePath(`/business-panel/${businessId}/edit`);

    } catch (error: any) {
        console.error('Error updating business:', error);
        throw new Error('خطا در به‌روزرسانی اطلاعات کسب‌وکار.');
    }
}


// --- Notification Subscription Actions ---
export async function createNotificationSubscription(subscription: { userId: string; filters: any }): Promise<void> {
    const db = ensureAdminDb();
    if (!db) {
        console.warn('Admin DB not available, skipping notification subscription.');
        return;
    }

    try {
        const { FieldValue } = await import('firebase-admin/firestore');
        const collection = db.collection('notification_subscriptions');
        const filterString = JSON.stringify(subscription.filters, Object.keys(subscription.filters).sort());
        const docId = `${subscription.userId}_${Buffer.from(filterString).toString('base64')}`;

        const docRef = collection.doc(docId);
        const docSnap = await docRef.get();

        if (docSnap.exists) {
            throw new Error("شما قبلاً برای این مجموعه فیلترها اشتراک ثبت کرده‌اید.");
        }

        await docRef.set({
            ...subscription,
            createdAt: FieldValue.serverTimestamp()
        });
    } catch (error: any) {
        console.error("Error creating notification subscription:", error);
        throw error;
    }
}

export async function getUserNotificationSubscriptions(userId: string): Promise<string[]> {
    if (!userId) return [];
    const db = ensureAdminDb();
    if (!db) return [];

    try {
        const collection = db.collection('notification_subscriptions');
        const q = collection.where('userId', '==', userId);
        const snapshot = await q.get();
        if (snapshot.empty) return [];
        return snapshot.docs.map(doc => doc.data().filters.category);
    } catch (error) {
        console.error("Error fetching user subscriptions:", error);
        return [];
    }
}

export async function savePushSubscription(userId: string, token: string): Promise<void> {
    if (!userId || !token) return;
    const db = ensureAdminDb();
    if (!db) {
        console.warn('Admin DB not available, skipping push token save.');
        return;
    }

    try {
        const { FieldValue } = await import('firebase-admin/firestore');
        const userRef = db.collection('users').doc(userId);
        await userRef.update({
            pushTokens: FieldValue.arrayUnion(token)
        });
    } catch (error) {
        console.error("Error saving push subscription token:", error);
    }
}


// ==============================================================================
// ADMIN ACTIONS
// ==============================================================================

export async function getAdminDashboardStats(): Promise<{
  totalRequests: number;
  totalUsers: number;
  pendingRequests: number;
  recentPendingRequests: RequestData[];
  activeRequests: number;
}> {
    const db = ensureAdminDb();
    if (!db) {
      console.warn('Admin DB not available, returning zero stats.');
      return { totalRequests: 0, totalUsers: 0, pendingRequests: 0, recentPendingRequests: [], activeRequests: 0 };
    }

  try {
    const { FieldValue } = await import('firebase-admin/firestore');
    const requestsCollection = db.collection('requests');
    const usersCollection = db.collection('users');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      requestsCountSnapshot,
      usersCountSnapshot,
      pendingRequestsSnapshot,
      recentPendingRequestsSnapshot,
      activeRequestsSnapshot
    ] = await Promise.all([
      requestsCollection.count().get(),
      usersCollection.count().get(),
      requestsCollection.where('status', '==', 'pending').count().get(),
      requestsCollection.where('status', '==', 'pending').orderBy('timestamp', 'desc').limit(5).get(),
      requestsCollection.where('timestamp', '>=', thirtyDaysAgo.getTime()).count().get()
    ]);

    const recentPendingRequests = recentPendingRequestsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
      } as RequestData;
    });

    return {
      totalRequests: requestsCountSnapshot.data().count,
      totalUsers: usersCountSnapshot.data().count,
      pendingRequests: pendingRequestsSnapshot.data().count,
      recentPendingRequests,
      activeRequests: activeRequestsSnapshot.data().count
    };
  } catch (error: any) {
    console.error('Error getting admin dashboard stats (Admin SDK):', error);
    return {
        totalRequests: 0,
        totalUsers: 0,
        pendingRequests: 0,
        recentPendingRequests: [],
        activeRequests: 0,
    };
  }
}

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
  const { pageSize, lastDocId, searchQuery } =
    UserPaginationSchema.parse(params);
    
  const db = ensureAdminDb();
  if (!db) return { users: [], nextCursor: null, hasMore: false };

  try {
    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> =
      db.collection('users');

    const isSearching = !!(searchQuery && searchQuery.trim());

    if (isSearching) {
      const sq = searchQuery.trim();
      query = query
        .where('displayName', '>=', sq)
        .where('displayName', '<=', sq + '\uf8ff')
        .orderBy('displayName')
        .limit(100);
    } else {
      query = query.orderBy('createdAt', 'desc');
      if (lastDocId) {
        const lastDoc = await db.collection('users').doc(lastDocId).get();
        if (lastDoc.exists) {
          query = query.startAfter(lastDoc);
        }
      }
      query = query.limit(pageSize);
    }

    const querySnapshot = await query.get();

    let users = querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        uid: docSnapshot.id,
        createdAt: (data.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now(),
      } as UserProfile;
    });

    const hasMore = isSearching ? false : querySnapshot.docs.length === pageSize;
    const nextCursor =
      isSearching || !hasMore || querySnapshot.docs.length === 0
        ? null
        : querySnapshot.docs[querySnapshot.docs.length - 1].id;

    return { users, nextCursor, hasMore };
  } catch (error: any) {
    console.error('Error fetching users (Admin SDK):', error);
    throw new Error('مشکلی در دریافت لیست کاربران پیش آمد.');
  }
}

export async function updateUserRole(
  uid: string,
  role: 'admin' | 'user'
): Promise<void> {
  const db = ensureAdminDb();
  if (!db) return;

  try {
    const userDocRef = db.collection('users').doc(uid);
    await userDocRef.update({ role });
    revalidatePath('/admin/users');
  } catch (error: any) {
    console.error('Error updating user role (Admin SDK):', error);
    throw new Error('مشکلی در به‌روزرسانی نقش کاربر پیش آمد.');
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
  const { pageSize, lastDocId, status, searchQuery } =
    RequestPaginationSchema.parse(params);
  
  const db = ensureAdminDb();
  if (!db) return { requests: [], nextCursor: null, hasMore: false };

  try {
    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> =
      db.collection('requests');

    const isSearching = !!(searchQuery && searchQuery.trim());

    if (status !== 'all') {
      query = query.where('status', '==', status);
    }

    if (isSearching) {
      const sq = searchQuery.trim();
      query = query
        .where('title', '>=', sq)
        .where('title', '<=', sq + '\uf8ff')
        .orderBy('title')
        .limit(FILTER_RESULT_LIMIT);
    } else {
      query = query.orderBy('timestamp', 'desc');
      if (lastDocId) {
        const lastDoc = await db.collection('requests').doc(lastDocId).get();
        if (lastDoc.exists) {
          query = query.startAfter(lastDoc);
        }
      }
      query = query.limit(pageSize);
    }

    const querySnapshot = await query.get();

    let requests = querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        id: docSnapshot.id,
        timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
      } as RequestData;
    });

    const hasMore = isSearching ? false : querySnapshot.docs.length === pageSize;
    const nextCursor =
      isSearching || !hasMore || querySnapshot.docs.length === 0
        ? null
        : querySnapshot.docs[querySnapshot.docs.length - 1].id;

    return { requests, nextCursor, hasMore };
  } catch (error: any) {
    if (error.code === 'failed-precondition') {
        console.error("Firestore index missing error:", error.message);
        throw new Error(`خطای پایگاه داده: ایندکس مورد نیاز برای این کوئری وجود ندارد. لطفاً از طریق کنسول Firebase ایندکس را بسازید. جزئیات در لاگ سرور موجود است.`);
    }
    console.error('Error fetching admin requests (Admin SDK):', error);
    throw new Error('مشکلی در دریافت درخواست‌ها پیش آمد.');
  }
}

export async function deleteRequest(id: string): Promise<void> {
  const db = ensureAdminDb();
  if (!db) return;

  try {
    await db.collection('requests').doc(id).delete();
    revalidatePath('/admin/requests');
  } catch (error: any) {
    console.error('Error deleting request (Admin SDK):', error);
    throw new Error('مشکلی در حذف درخواست پیش آمد.');
  }
}

export async function updateRequestStatus(
  id: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const db = ensureAdminDb();
  if (!db) return;

  try {
    const requestDocRef = db.collection('requests').doc(id);
    await requestDocRef.update({ status });
    revalidatePath('/admin/requests');
  } catch (error: any) {
    console.error('Error updating request status (Admin SDK):', error);
    throw new Error('مشکلی در به‌روزرسانی وضعیت درخواست پیش آمد.');
  }
}

export async function getAdminBusinesses(statusFilter: 'pending' | 'approved' | 'rejected' | 'all'): Promise<Business[]> {
    const db = ensureAdminDb();
    if (!db) return [];

    try {
        let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = db.collection('businesses');
        if (statusFilter !== 'all') {
            query = query.where('status', '==', statusFilter);
        }
        const snapshot = await query.orderBy('timestamp', 'desc').get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toMillis(),
            } as Business;
        });
    } catch (error) {
        console.error("Error fetching admin businesses:", error);
        throw new Error('مشکلی در دریافت کسب‌وکارها پیش آمد.');
    }
}

export async function updateBusinessStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
  const db = ensureAdminDb();
  if (!db) return;
  
  try {
    const businessDocRef = db.collection('businesses').doc(id);
    await businessDocRef.update({ status });
    revalidatePath('/admin/businesses');
  } catch (error: any) {
    console.error('Error updating business status (Admin SDK):', error);
    throw new Error('مشکلی در به‌روزرسانی وضعیت کسب‌وکار پیش آمد.');
  }
}

export async function getReportsForAdmin(): Promise<any[]> {
    const db = ensureAdminDb();
    if (!db) return [];

    try {
        const reportsRef = db.collection('reports').orderBy('createdAt', 'desc');
        const snapshot = await reportsRef.get();
        
        const reports = await Promise.all(snapshot.docs.map(async (doc) => {
            const reportData = doc.data();
            const requestRef = db.collection('requests').doc(reportData.requestId);
            const requestSnap = await requestRef.get();
            const requestTitle = requestSnap.exists() ? requestSnap.data()?.title : 'حذف شده';

            return {
                id: doc.id,
                ...reportData,
                createdAt: (reportData.createdAt as FirebaseFirestore.Timestamp).toMillis(),
                requestTitle,
            };
        }));
        
        return reports;
    } catch (error) {
        console.error("Error fetching reports for admin:", error);
        throw new Error("مشکلی در بارگذاری گزارش‌ها پیش آمد.");
    }
}

export async function resolveReport(reportId: string, action: 'dismiss' | 'delete-request'): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;
    
    try {
        const reportRef = db.collection('reports').doc(reportId);
        const reportSnap = await reportRef.get();
        
        if (!reportSnap.exists) {
            throw new Error("گزارش مورد نظر یافت نشد.");
        }
        
        if (action === 'delete-request') {
            const requestId = reportSnap.data()?.requestId;
            if (requestId) {
                await db.collection('requests').doc(requestId).delete();
            }
        }
        
        await reportRef.update({ status: 'resolved' });
        revalidatePath('/admin/reports');

    } catch (error: any) {
        console.error("Error resolving report:", error);
        throw error;
    }
}

const CategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد.'),
  parentId: z.string().optional().nullable(),
  description: z.string().optional(),
});

export async function createCategory(data: z.infer<typeof CategorySchema>): Promise<void> {
    const { name, slug, parentId, description } = CategorySchema.parse(data);
    const db = ensureAdminDb();
    if (!db) return;

    try {
        let finalSlug = slug;
        if (parentId) {
            const parentDoc = await db.collection('categories').doc(parentId).get();
            if (parentDoc.exists()) {
                finalSlug = `${parentDoc.data()?.slug}-${slug}`;
            }
        }
        await db.collection('categories').add({ name, slug: finalSlug, parentId, description });
        revalidatePath('/admin/settings');
    } catch (error) {
        console.error("Error creating category:", error);
        throw new Error('خطا در ایجاد دسته‌بندی.');
    }
}

export async function updateCategory(data: z.infer<typeof CategorySchema>): Promise<void> {
    const { id, name, slug, parentId, description } = CategorySchema.parse(data);
    if (!id) throw new Error('ID الزامی است.');
    const db = ensureAdminDb();
    if (!db) return;

    try {
        let finalSlug = slug;
        if (parentId) {
            const parentDoc = await db.collection('categories').doc(parentId).get();
            if (parentDoc.exists()) {
                finalSlug = `${parentDoc.data()?.slug}-${slug}`;
            }
        }
        await db.collection('categories').doc(id).update({ name, slug: finalSlug, parentId, description });
        revalidatePath('/admin/settings');
    } catch (error) {
        console.error("Error updating category:", error);
        throw new Error('خطا در به‌روزرسانی دسته‌بندی.');
    }
}

export async function deleteCategory(id: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;

    try {
        await db.collection('categories').doc(id).delete();
        revalidatePath('/admin/settings');
    } catch (error) {
        console.error("Error deleting category:", error);
        throw new Error('خطا در حذف دسته‌بندی.');
    }
}

const BusinessCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  parentId: z.string().optional().nullable(),
  description: z.string().optional(),
  traits: z.array(z.any()).optional(),
});

export async function getBusinessCategories(): Promise<BusinessCategory[]> {
    const db = ensureAdminDb();
    if (!db) return [];

    try {
        const snapshot = await db.collection('business_categories').orderBy('name', 'asc').get();
        if (snapshot.empty) {
             const batch = db.batch();
             const seedData = (categories: any[], parentId: string | null = null) => {
                categories.forEach(cat => {
                    const docRef = db.collection('business_categories').doc();
                    batch.set(docRef, { 
                        name: cat.name,
                        slug: cat.slug,
                        description: cat.description || null,
                        traits: cat.traits || [],
                        parentId,
                     });
                    if (cat.subCategories) {
                        seedData(cat.subCategories, docRef.id);
                    }
                });
             };
             seedData(initialBusinessCategories);
             await batch.commit();
             return getBusinessCategories(); 
        }

        const allCategories: BusinessCategory[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BusinessCategory));

        const categoryMap = new Map(allCategories.map(cat => [cat.id, { ...cat, subCategories: [] as BusinessCategory[] }]));
        const nestedCategories: BusinessCategory[] = [];
        allCategories.forEach(cat => {
            const catWithSubcategories = categoryMap.get(cat.id)!;
            if (cat.parentId && categoryMap.has(cat.parentId)) {
                const parent = categoryMap.get(cat.parentId)!;
                parent.subCategories.push(catWithSubcategories);
            } else {
                nestedCategories.push(catWithSubcategories);
            }
        });

        return nestedCategories;
    } catch (error) {
        console.error('Error fetching business categories:', error);
        return [];
    }
}

export async function createBusinessCategory(data: z.infer<typeof BusinessCategorySchema>): Promise<void> {
    const validatedData = BusinessCategorySchema.parse(data);
    const db = ensureAdminDb();
    if (!db) return;

    try {
        await db.collection('business_categories').add(validatedData);
        revalidatePath('/admin/settings');
    } catch (error) {
        throw new Error('خطا در ایجاد دسته‌بندی کسب‌وکار.');
    }
}

export async function updateBusinessCategory(data: z.infer<typeof BusinessCategorySchema>): Promise<void> {
    const { id, ...updateData } = BusinessCategorySchema.parse(data);
    if (!id) throw new Error('ID الزامی است.');
    const db = ensureAdminDb();
    if (!db) return;

    try {
        await db.collection('business_categories').doc(id).update(updateData);
        revalidatePath('/admin/settings');
    } catch (error) {
        throw new Error('خطا در به‌روزرسانی دسته‌بندی کسب‌وکار.');
    }
}

export async function deleteBusinessCategory(id: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;

    try {
        await db.collection('business_categories').doc(id).delete();
        revalidatePath('/admin/settings');
    } catch (error) {
        throw new Error('خطا در حذف دسته‌بندی کسب‌وکار.');
    }
}


export async function addProvince(name: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;
    try {
        await db.collection('locations').add({ name, cities: [] });
        revalidatePath('/admin/settings');
    } catch (error) { throw new Error('خطا در افزودن استان.'); }
}
export async function updateProvince(id: string, name: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;
    try {
        await db.collection('locations').doc(id).update({ name });
        revalidatePath('/admin/settings');
    } catch (error) { throw new Error('خطا در به‌روزرسانی استان.'); }
}
export async function deleteProvince(id: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;
    try {
        await db.collection('locations').doc(id).delete();
        revalidatePath('/admin/settings');
    } catch (error) { throw new Error('خطا در حذف استان.'); }
}

const CitySchema = z.object({
    provinceId: z.string(),
    cityId: z.string().optional(),
    name: z.string().min(2),
    neighborhoods: z.array(z.object({ name: z.string() })).optional(),
});

export async function addCity(provinceId: string, name: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;

    const { FieldValue } = await import('firebase-admin/firestore');
    const provinceRef = db.collection('locations').doc(provinceId);
    try {
        await provinceRef.update({
            cities: FieldValue.arrayUnion({ id: db.collection('locations').doc().id, name, neighborhoods: [] })
        });
        revalidatePath('/admin/settings');
    } catch (error) { throw new Error('خطا در افزودن شهر.'); }
}

export async function updateCity(data: z.infer<typeof CitySchema>): Promise<void> {
    const { provinceId, cityId, name, neighborhoods } = CitySchema.parse(data);
    const db = ensureAdminDb();
    if (!db) return;

    const provinceRef = db.collection('locations').doc(provinceId);
    try {
        const provinceDoc = await provinceRef.get();
        if (!provinceDoc.exists) throw new Error('استان یافت نشد.');
        const cities = (provinceDoc.data() as Province).cities;
        const cityIndex = cities.findIndex(c => c.id === cityId);
        if (cityIndex === -1) throw new Error('شهر یافت نشد.');
        cities[cityIndex] = { ...cities[cityIndex], id: cities[cityIndex].id, name, neighborhoods: neighborhoods || [] };
        await provinceRef.update({ cities });
        revalidatePath('/admin/settings');
    } catch (error: any) { throw new Error(error.message || 'خطا در به‌روزرسانی شهر.'); }
}

export async function deleteCity(provinceId: string, cityId: string): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;

    const provinceRef = db.collection('locations').doc(provinceId);
    try {
        const provinceDoc = await provinceRef.get();
        if (!provinceDoc.exists) throw new Error('استان یافت نشد.');
        const cities = (provinceDoc.data() as Province).cities;
        const updatedCities = cities.filter(c => c.id !== cityId);
        await provinceRef.update({ cities: updatedCities });
        revalidatePath('/admin/settings');
    } catch (error) { throw new Error('خطا در حذف شهر.'); }
}


export async function getThemeSettings(): Promise<ThemeSettings | null> {
    const db = ensureAdminDb();
    if (!db) return null;

    try {
        const docRef = db.collection('settings').doc('theme');
        const docSnap = await docRef.get();
        return docSnap.exists() ? docSnap.data() as ThemeSettings : null;
    } catch (error) {
        console.error("Error fetching theme settings:", error);
        return null;
    }
}

export async function updateThemeSettings(settings: ThemeSettings): Promise<void> {
    const db = ensureAdminDb();
    if (!db) return;
    
    try {
        await db.collection('settings').doc('theme').set(settings, { merge: true });
        revalidatePath('/');
    } catch (error) {
        throw new Error('خطا در ذخیره تنظیمات ظاهر.');
    }
}


// ==============================================================================
// REALTIME DATABASE FUNCTIONS (Chat System)
// ==============================================================================

export async function getOrCreateConversation(
  currentUserId: string,
  companionId: string,
  adContext?: { requestId: string; requestTitle: string }
): Promise<string | null> {
    try {
        // Use API endpoint instead of direct Firebase Admin
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:9002';
        const response = await fetch(`${baseUrl}/api/chat/conversations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                participants: [companionId],
                type: 'direct',
                requestId: adContext?.requestId,
                requestTitle: adContext?.requestTitle,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success && result.data?.conversationId) {
            return result.data.conversationId;
        } else {
            throw new Error(result.message || 'Failed to create conversation');
        }
    } catch (error: any) {
        console.error("Error in getOrCreateConversation:", error);
        
        // Fallback: create a simple conversation ID
        const participants = [currentUserId, companionId].sort();
        const conversationId = `${participants[0]}_${participants[1]}`;
        
        console.warn("Using fallback conversation ID:", conversationId);
        return conversationId;
    }
}


const SendMessageSchema = z.object({
  conversationId: z.string(),
  senderId: z.string(),
  text: z.string().optional(),
  type: z.enum(['text', 'image', 'video', 'audio']).default('text'),
  mediaUrl: z.string().optional(),
  replyTo: z.any().optional(), 
});

export async function sendMessage(data: z.infer<typeof SendMessageSchema>): Promise<void> {
    const { conversationId, senderId, text, type, mediaUrl, replyTo } = SendMessageSchema.parse(data);
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;
    
    const { ServerValue } = await import('firebase-admin/database');

    const messageRef = rtdb.ref(`messages/${conversationId}`).push();
    const conversationRef = rtdb.ref(`conversations/${conversationId}`);
    const message = {
        senderId,
        text,
        type,
        mediaUrl: mediaUrl || null,
        replyTo: replyTo || null,
        timestamp: ServerValue.TIMESTAMP,
        readBy: { [senderId]: true },
    };

    try {
        await messageRef.set(message);
        await conversationRef.update({
            lastMessage: { text, senderId, timestamp: ServerValue.TIMESTAMP },
            updatedAt: ServerValue.TIMESTAMP,
        });
        
        const convSnap = await conversationRef.child('participantIds').get();
        if (convSnap.exists()) {
            const participants = Object.keys(convSnap.val());
            const otherParticipantId = participants.find(p => p !== senderId);
            if (otherParticipantId) {
                await conversationRef.child(`unreadCount/${otherParticipantId}`).set(ServerValue.increment(1));
            }
        }
    } catch (error: any) {
        console.error("Error sending message:", error);
        throw new Error("پیام شما ارسال نشد.");
    }
}

const EditMessageSchema = z.object({
  conversationId: z.string(),
  messageId: z.string(),
  newText: z.string().min(1),
});

export async function editMessage(data: z.infer<typeof EditMessageSchema>): Promise<void> {
    const { conversationId, messageId, newText } = EditMessageSchema.parse(data);
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;

    const { ServerValue } = await import('firebase-admin/database');

    const messageRef = rtdb.ref(`messages/${conversationId}/${messageId}`);
    try {
        await messageRef.update({
            text: newText,
            editedAt: ServerValue.TIMESTAMP,
        });
    } catch (error: any) {
        console.error("Error editing message:", error);
        throw new Error("خطا در ویرایش پیام.");
    }
}

export async function markConversationAsRead(conversationId: string, userId: string): Promise<void> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;
    
    try {
        const unreadCountRef = rtdb.ref(`conversations/${conversationId}/unreadCount/${userId}`);
        await unreadCountRef.set(0);
    } catch (error) {
        console.error("Error marking conversation as read:", error);
    }
}

export async function setTypingStatus(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;

    const typingRef = rtdb.ref(`typingStatus/${conversationId}/${userId}`);
    try {
        if (isTyping) {
            await typingRef.set(true);
        } else {
            await typingRef.remove();
        }
    } catch (error) {
        console.error("Error setting typing status:", error);
    }
}

export async function createCallOffer(callerId: string, calleeId: string, conversationId: string, offer: any): Promise<string | null> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return null;

    const { ServerValue } = await import('firebase-admin/database');
    const callRef = rtdb.ref('calls').push();
    const callData = {
        callerId,
        calleeId,
        conversationId,
        offer,
        status: 'ringing',
        createdAt: ServerValue.TIMESTAMP,
    };
    await callRef.set(callData);
    return callRef.key!;
}

export async function answerCall(callId: string, answer: any): Promise<void> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;

    const callRef = rtdb.ref(`calls/${callId}`);
    await callRef.update({
        status: 'connected',
        answer,
    });
}

export async function hangUp(callId: string): Promise<void> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;

    const callRef = rtdb.ref(`calls/${callId}`);
    await callRef.update({ status: 'ended' });
}

export async function addIceCandidate(callId: string, candidate: any, type: 'caller' | 'callee'): Promise<void> {
    const rtdb = ensureAdminRtdb();
    if (!rtdb) return;

    const candidatesRef = rtdb.ref(`calls/${callId}/${type}Candidates`);
    await candidatesRef.push(candidate);
}

export async function getBusinesses(params: any): Promise<Business[]> {
    return [];
}

export async function getBusinessById(id: string): Promise<Business | null> {
    const db = ensureAdminDb();
    if (!db) return null;

    try {
        const docRef = db.collection('businesses').doc(id);
        const docSnap = await docRef.get();
        if (docSnap.exists) {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                timestamp: (data!.timestamp as FirebaseFirestore.Timestamp).toMillis(),
            } as Business;
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error fetching business by ID:", error);
        return null;
    }
}

export async function getRequests(params: any): Promise<{ requests: RequestData[], nextCursor: any, hasMore: boolean }> {
  const { lastDoc, sort, location, category, neighborhood, specificFilters } = params;
  
  // Use real data first, then fallback to mock data (avoid duplicates)
  const allRequests = [...realRequests];
  const mockRequestIds = new Set(realRequests.map(req => req.id));
  const uniqueMockRequests = mockRequests.filter(req => !mockRequestIds.has(req.id));
  let filteredRequests = [...allRequests, ...uniqueMockRequests];
  
  // Apply filters
  if (category && category !== 'all') {
    filteredRequests = filteredRequests.filter(req => req.category === category);
  }
  
  if (location && location.length > 0) {
    filteredRequests = filteredRequests.filter(req => location.includes(req.city));
  }
  
  if (neighborhood) {
    filteredRequests = filteredRequests.filter(req => req.neighborhood === neighborhood);
  }
  
  if (specificFilters && Object.keys(specificFilters).length > 0) {
    filteredRequests = filteredRequests.filter(req => {
      return Object.entries(specificFilters).every(([key, value]) => {
        if (!value) return true;
        return req.specifics?.[key] === value;
      });
    });
  }
  
  // Sort requests
  filteredRequests.sort((a, b) => {
    if (sort === 'newest') {
      return b.timestamp - a.timestamp;
    } else {
      return a.timestamp - b.timestamp;
    }
  });
  
  // Apply pagination
  const startIndex = lastDoc ? parseInt(lastDoc) : 0;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedRequests = filteredRequests.slice(startIndex, endIndex);
  
  const hasMore = endIndex < filteredRequests.length;
  const newLastDoc = hasMore ? endIndex.toString() : null;
  
  return { 
    requests: paginatedRequests, 
    nextCursor: newLastDoc, 
    hasMore 
  };
}
