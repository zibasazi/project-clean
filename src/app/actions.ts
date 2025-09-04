'use server';

// --- Firestore Imports ---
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
  serverTimestamp as firestoreServerTimestamp,
  setDoc,
  writeBatch,
  type QueryConstraint,
  increment,
  arrayUnion,
} from 'firebase/firestore';

// --- Firebase Initialization ---
import { db } from '@/lib/firebase';

// --- Other Imports ---
import type { Request as RequestData, UserProfile, Business, Category, BusinessCategory } from '@/lib/mock-requests';
import { z } from 'zod';
import type { Province, City } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES_INITIAL_DATA } from '@/lib/iran-locations';
import { initialBusinessCategories } from '@/lib/initial-business-categories';
import { revalidatePath } from 'next/cache';
import { USE_LOCAL_BACKEND, LOCAL_API_BASE } from '@/lib/runtime-config';

const PAGE_SIZE = 15;
const FILTER_RESULT_LIMIT = 50;

// ==============================================================================
// FIRESTORE FUNCTIONS (Requests, Users, Businesses, etc.)
// ==============================================================================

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
    const validatedParams = FilterSchema.parse(params);
    const { lastDocId, category, location, neighborhood, sort, specificFilters } = validatedParams;

    const requestsRef = collection(db, 'requests');
    const filterConstraints: QueryConstraint[] = [];

    // Category filter
    if (category) {
      filterConstraints.push(where('category', '>=', category));
      filterConstraints.push(where('category', '<=', category + '\uf8ff'));
    }
    
    // Location filter
    if (location && location.length > 0) {
      const locationsToFilter = location.length > 10 ? location.slice(0, 10) : location;
      filterConstraints.push(where('city', 'in', locationsToFilter));
    }
    
    // Neighborhood filter
    if (neighborhood) {
        filterConstraints.push(where('neighborhood', '==', neighborhood));
    }
    
    // Specific filters (traits)
    if (specificFilters) {
      Object.entries(specificFilters).forEach(([key, value]) => {
        if (value) {
                filterConstraints.push(where(`specifics.${key}`, '==', value));
            }
      });
    }
    
    // Sort order
    filterConstraints.push(orderBy('timestamp', sort === 'newest' ? 'desc' : 'asc'));
    filterConstraints.push(limit(PAGE_SIZE + 1));
    
    let q: Query = query(requestsRef, ...filterConstraints);
    
    // Handle pagination
    if (lastDocId) {
      const lastDocRef = doc(db, 'requests', lastDocId);
      const lastDocSnap = await getDoc(lastDocRef);
      if (lastDocSnap.exists()) {
        filterConstraints.pop(); // Remove limit
        filterConstraints.push(startAfter(lastDocSnap));
        filterConstraints.push(limit(PAGE_SIZE + 1));
        q = query(requestsRef, ...filterConstraints);
      }
    }

    const snapshot = await getDocs(q);
    const requests: RequestData[] = [];
    
    snapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() } as RequestData);
    });

    const hasMore = requests.length > PAGE_SIZE;
    const requestsToReturn = hasMore ? requests.slice(0, PAGE_SIZE) : requests;
    const nextCursor = hasMore ? requestsToReturn[requestsToReturn.length - 1]?.id || null : null;

        return {
      requests: requestsToReturn,
      nextCursor,
      hasMore,
    };
  } catch (error) {
    console.error('Error fetching requests:', error);
            return {
      requests: [],
      nextCursor: null,
      hasMore: false,
    };
  }
}

export async function getRequestById(id: string): Promise<RequestData | null> {
  try {
    const requestRef = doc(db, 'requests', id);
    const requestSnap = await getDoc(requestRef);
    
    if (requestSnap.exists()) {
      return { id: requestSnap.id, ...requestSnap.data() } as RequestData;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching request by ID:', error);
    return null;
  }
}

export async function createRequest(requestData: Omit<RequestData, 'id' | 'timestamp'>): Promise<string> {
  try {
    const requestsRef = collection(db, 'requests');
    const docRef = await addDoc(requestsRef, {
            ...requestData,
            timestamp: firestoreServerTimestamp(),
    });
    
    revalidatePath('/');
    return docRef.id;
  } catch (error) {
    console.error('Error creating request:', error);
    throw new Error('خطا در ایجاد آگهی');
  }
}

export async function updateRequest(id: string, updates: Partial<RequestData>): Promise<void> {
  try {
    const requestRef = doc(db, 'requests', id);
    await updateDoc(requestRef, {
      ...updates,
      updatedAt: firestoreServerTimestamp(),
    });
    
    revalidatePath('/');
    } catch (error) {
    console.error('Error updating request:', error);
    throw new Error('خطا در به‌روزرسانی آگهی');
  }
}

export async function deleteRequest(id: string): Promise<void> {
  try {
    const requestRef = doc(db, 'requests', id);
    await deleteDoc(requestRef);
    
    revalidatePath('/');
    } catch (error) {
    console.error('Error deleting request:', error);
    throw new Error('خطا در حذف آگهی');
  }
}

export async function getBookmarkStatus(userId: string | undefined, requestIds: string[]): Promise<Record<string, boolean>> {
  if (!userId || requestIds.length === 0) return {};
  
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return empty status for now
      return {};
    }
    
  const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
  const status: Record<string, boolean> = {};

    const chunks: string[][] = [];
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
    return {};
  }
}

export async function toggleBookmark(userId: string, requestId: string): Promise<boolean> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return false for now
      return false;
    }
    
    const bookmarkRef = doc(db, `users/${userId}/bookmarks`, requestId);
    const bookmarkSnap = await getDoc(bookmarkRef);
    
    if (bookmarkSnap.exists()) {
      await deleteDoc(bookmarkRef);
      return false;
    } else {
      await setDoc(bookmarkRef, {
        requestId,
      createdAt: firestoreServerTimestamp(),
    });
      return true;
    }
  } catch (error: any) {
    console.error("Error toggling bookmark:", error);
    throw new Error("مشکلی در ذخیره کردن آگهی پیش آمد.");
    }
}

// ==============================================================================
// CHAT FUNCTIONS - MOVED TO LOCAL BACKEND
// ==============================================================================

// All chat functions are now handled by the local backend server
// See backend/server.js for implementation

export async function sendMessage(messageData: any): Promise<{ success: boolean; error?: string; id?: string }> {
  throw new Error("Chat functionality moved to local backend");
}

export async function editMessage(data: any): Promise<void> {
  throw new Error("Chat functionality moved to local backend");
}

export async function markConversationAsRead(conversationId: string, userId: string): Promise<void> {
  console.log("Chat functionality moved to local backend");
}

export async function setTypingStatus(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
  console.log("Chat functionality moved to local backend");
}

export async function createCallOffer(callerId: string, calleeId: string, conversationId: string, offer: any): Promise<string> {
  throw new Error("Call functionality moved to local backend");
}

export async function answerCall(callId: string, answer: any): Promise<void> {
  throw new Error("Call functionality moved to local backend");
}

export async function addIceCandidate(callId: string, candidate: any, userType: 'caller' | 'callee'): Promise<void> {
  throw new Error("Call functionality moved to local backend");
}

export async function hangUp(callId: string): Promise<void> {
  throw new Error("Call functionality moved to local backend");
}

// ==============================================================================
// ADDITIONAL FUNCTIONS NEEDED BY OTHER COMPONENTS
// ==============================================================================

export async function getCategories(): Promise<Category[]> {
  try {
    const categoriesRef = collection(db, 'categories');
    const q = query(categoriesRef, orderBy('name'));
        const snapshot = await getDocs(q);
        
    const categories: Category[] = [];
    snapshot.forEach((doc) => {
      categories.push({ id: doc.id, ...doc.data() } as Category);
    });
    
    return categories;
    } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function getLocations(): Promise<{ provinces: Province[]; cities: City[] }> {
  try {
    const locationsRef = collection(db, 'locations');
    const snapshot = await getDocs(locationsRef);
    
    const provinces: Province[] = [];
    const cities: City[] = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.type === 'province') {
        provinces.push({ name: data.name, cities: [] });
      } else if (data.type === 'city') {
        cities.push({
          name: data.name,
          province: data.province,
          neighborhoods: data.neighborhoods || [],
        });
      }
    });
    
    return { provinces, cities };
    } catch (error) {
    console.error('Error fetching locations:', error);
    return { provinces: [], cities: [] };
  }
}

export async function getThemeSettings(): Promise<any> {
  // Mock theme settings for now
  return {
    theme: 'light',
    primaryColor: '#3b82f6',
    secondaryColor: '#64748b'
  };
}

export async function searchRequests(query: string): Promise<RequestData[]> {
  try {
    const requestsRef = collection(db, 'requests');
    const q = query(
      requestsRef,
      where('title', '>=', query),
      where('title', '<=', query + '\uf8ff'),
      orderBy('title'),
      limit(10)
    );
    
    const snapshot = await getDocs(q);
    const requests: RequestData[] = [];
    
    snapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() } as RequestData);
    });
    
    return requests;
  } catch (error) {
    console.error('Error searching requests:', error);
    return [];
  }
}

export async function getBusinessCategories(): Promise<BusinessCategory[]> {
  try {
    const categoriesRef = collection(db, 'businessCategories');
    const q = query(categoriesRef, orderBy('name'));
    const snapshot = await getDocs(q);
    
    const categories: BusinessCategory[] = [];
    snapshot.forEach((doc) => {
      categories.push({ id: doc.id, ...doc.data() } as BusinessCategory);
    });
    
    return categories;
  } catch (error) {
    console.error('Error fetching business categories:', error);
    return [];
  }
}

export async function getBusinesses(filters: {
  category?: string;
  status?: 'active' | 'inactive' | 'pending';
  searchQuery?: string;
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot;
}): Promise<{
  businesses: Business[];
  nextCursor: QueryDocumentSnapshot | null;
  hasMore: boolean;
}> {
  try {
    const businessesRef = collection(db, 'businesses');
    const constraints: QueryConstraint[] = [];
    
    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }
    
    if (filters.searchQuery) {
      const sq = filters.searchQuery.trim();
      constraints.push(where('title', '>=', sq), where('title', '<=', sq + '\uf8ff'));
      constraints.push(orderBy('title'));
      constraints.push(limit(FILTER_RESULT_LIMIT));
        } else {
      constraints.push(orderBy('timestamp', 'desc'));
      if (filters.lastDoc) {
        constraints.push(startAfter(filters.lastDoc));
      }
      constraints.push(limit(filters.pageSize || PAGE_SIZE));
    }
    
    const q = query(businessesRef, ...constraints);
    const snapshot = await getDocs(q);
    
    const businesses: Business[] = [];
    snapshot.forEach((doc) => {
      businesses.push({ id: doc.id, ...doc.data() } as Business);
    });
    
    const hasMore = snapshot.size === (filters.pageSize || PAGE_SIZE);
    const nextCursor = hasMore ? snapshot.docs[snapshot.docs.length - 1] : null;
    
    return { businesses, nextCursor, hasMore };
  } catch (error) {
    console.error('Error fetching businesses:', error);
    return { businesses: [], nextCursor: null, hasMore: false };
  }
}

export async function submitReport(data: {
  type: 'spam' | 'inappropriate' | 'fake' | 'other';
  targetId: string;
  targetType: 'request' | 'business' | 'user';
  description?: string;
  reporterId: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const reportsRef = collection(db, 'reports');
    const reportData = {
      ...data,
      status: 'pending',
      createdAt: firestoreServerTimestamp(),
      updatedAt: firestoreServerTimestamp(),
    };
    
    await addDoc(reportsRef, reportData);
    
    revalidatePath('/');
    return { success: true };
    } catch (error) {
    console.error('Error submitting report:', error);
    return { success: false, error: 'خطا در ارسال گزارش' };
  }
}

export async function createBusiness(businessData: Omit<Business, 'id' | 'timestamp'>): Promise<string> {
  try {
    const businessesRef = collection(db, 'businesses');
    const docRef = await addDoc(businessesRef, {
      ...businessData,
      timestamp: firestoreServerTimestamp(),
    });
    
    revalidatePath('/businesses');
    return docRef.id;
  } catch (error) {
    console.error('Error creating business:', error);
    throw new Error('خطا در ایجاد کسب‌وکار');
  }
}

export async function getBookmarkedRequests(userId: string): Promise<Request[]> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return empty array for now
      return [];
    }
    
    const bookmarksRef = collection(db, 'bookmarks');
    const q = query(
      bookmarksRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    const bookmarkedRequestIds = snapshot.docs.map(doc => doc.data().requestId);
    
    if (bookmarkedRequestIds.length === 0) {
      return [];
    }
    
    const requestsRef = collection(db, 'requests');
    const requestsQuery = query(
      requestsRef,
      where('__name__', 'in', bookmarkedRequestIds)
    );
    
    const requestsSnapshot = await getDocs(requestsQuery);
    const requests: Request[] = [];
    
    requestsSnapshot.forEach((doc) => {
      const data = doc.data();
      requests.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toMillis?.() || data.timestamp?.seconds * 1000 || Date.now(),
      } as Request);
    });
    
    return requests;
  } catch (error) {
    console.error('Error getting bookmarked requests:', error);
    return [];
  }
}

export async function getUserRequests(userId: string): Promise<Request[]> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return empty array for now
      return [];
    }
    
    const requestsRef = collection(db, 'requests');
    const q = query(
      requestsRef,
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    );
    
    const snapshot = await getDocs(q);
    const requests: Request[] = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      requests.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toMillis?.() || data.timestamp?.seconds * 1000 || Date.now(),
      } as Request);
    });
    
    return requests;
  } catch (error) {
    console.error('Error getting user requests:', error);
    return [];
  }
}

export async function purchaseJump(requestId: string, userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return success for now
      return { success: true };
    }
    
    const requestRef = doc(db, 'requests', requestId);
    const requestSnap = await getDoc(requestRef);
    
    if (!requestSnap.exists()) {
      return { success: false, error: 'درخواست یافت نشد' };
    }
    
    const requestData = requestSnap.data();
    const currentJumps = requestData.jumps || 0;
    
    await updateDoc(requestRef, {
      jumps: currentJumps + 1,
      updatedAt: firestoreServerTimestamp(),
    });
    
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error purchasing jump:', error);
    return { success: false, error: 'خطا در خرید جهش' };
  }
}

export async function getUserBusiness(userId: string): Promise<Business | null> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return null for now
      return null;
    }
    
    const businessesRef = collection(db, 'businesses');
    const q = query(
      businessesRef,
      where('userId', '==', userId),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }
    
    const doc = snapshot.docs[0];
    const data = doc.data();
    
    return {
      id: doc.id,
      ...data,
      timestamp: data.timestamp?.toMillis?.() || data.timestamp?.seconds * 1000 || Date.now(),
    } as Business;
  } catch (error) {
    console.error('Error getting user business:', error);
    return null;
  }
}

export async function updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> {
  try {
    if (USE_LOCAL_BACKEND) {
      // In local backend mode, return success for now
      return { success: true };
    }
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...profileData,
      updatedAt: firestoreServerTimestamp(),
    });
    
    revalidatePath('/profile');
    return { success: true };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return { success: false, error: 'خطا در به‌روزرسانی پروفایل' };
  }
}
