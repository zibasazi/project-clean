// Firebase Performance Optimization
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  onSnapshot,
  type DocumentSnapshot,
  type QuerySnapshot,
  type Unsubscribe
} from 'firebase/firestore';
import { db } from '@/lib/firebase/client';

// Cache for frequently accessed data
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Performance monitoring
const performanceMetrics = {
  queryCount: 0,
  cacheHits: 0,
  cacheMisses: 0,
  averageQueryTime: 0,
  totalQueryTime: 0
};

// Cache management
export class FirebaseCache {
  static set(key: string, data: any, ttl: number = CACHE_TTL) {
    cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  static get(key: string): any | null {
    const cached = cache.get(key);
    if (!cached) {
      performanceMetrics.cacheMisses++;
      return null;
    }

    if (Date.now() - cached.timestamp > cached.ttl) {
      cache.delete(key);
      performanceMetrics.cacheMisses++;
      return null;
    }

    performanceMetrics.cacheHits++;
    return cached.data;
  }

  static clear() {
    cache.clear();
  }

  static getStats() {
    return {
      size: cache.size,
      hitRate: performanceMetrics.cacheHits / (performanceMetrics.cacheHits + performanceMetrics.cacheMisses),
      ...performanceMetrics
    };
  }
}

// Optimized query functions
export class OptimizedFirebaseService {
  // Cached get document
  static async getDocument(collectionName: string, docId: string, useCache = true) {
    const cacheKey = `${collectionName}/${docId}`;
    
    if (useCache) {
      const cached = FirebaseCache.get(cacheKey);
      if (cached) return cached;
    }

    const startTime = Date.now();
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    const queryTime = Date.now() - startTime;

    performanceMetrics.queryCount++;
    performanceMetrics.totalQueryTime += queryTime;
    performanceMetrics.averageQueryTime = performanceMetrics.totalQueryTime / performanceMetrics.queryCount;

    if (docSnap.exists()) {
      const data = { id: docSnap.id, ...docSnap.data() };
      FirebaseCache.set(cacheKey, data);
      return data;
    }

    return null;
  }

  // Cached get collection
  static async getCollection(
    collectionName: string, 
    constraints: any[] = [], 
    useCache = true,
    limitCount?: number
  ) {
    const cacheKey = `${collectionName}/${JSON.stringify(constraints)}/${limitCount || 'all'}`;
    
    if (useCache) {
      const cached = FirebaseCache.get(cacheKey);
      if (cached) return cached;
    }

    const startTime = Date.now();
    let q = query(collection(db, collectionName), ...constraints);
    
    if (limitCount) {
      q = query(q, limit(limitCount));
    }

    const querySnapshot = await getDocs(q);
    const queryTime = Date.now() - startTime;

    performanceMetrics.queryCount++;
    performanceMetrics.totalQueryTime += queryTime;
    performanceMetrics.averageQueryTime = performanceMetrics.totalQueryTime / performanceMetrics.queryCount;

    const data = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    FirebaseCache.set(cacheKey, data);
    return data;
  }

  // Paginated queries
  static async getPaginatedCollection(
    collectionName: string,
    constraints: any[] = [],
    pageSize: number = 20,
    lastDoc?: DocumentSnapshot
  ) {
    const startTime = Date.now();
    let q = query(collection(db, collectionName), ...constraints, limit(pageSize));
    
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const querySnapshot = await getDocs(q);
    const queryTime = Date.now() - startTime;

    performanceMetrics.queryCount++;
    performanceMetrics.totalQueryTime += queryTime;
    performanceMetrics.averageQueryTime = performanceMetrics.totalQueryTime / performanceMetrics.queryCount;

    return {
      data: querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })),
      lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1],
      hasMore: querySnapshot.docs.length === pageSize
    };
  }

  // Batch operations
  static async batchGetDocuments(collectionName: string, docIds: string[]) {
    const promises = docIds.map(id => this.getDocument(collectionName, id));
    return Promise.all(promises);
  }

  // Optimized real-time listeners with connection management
  private static listeners = new Map<string, Unsubscribe>();

  static subscribeToCollection(
    collectionName: string,
    constraints: any[] = [],
    callback: (snapshot: QuerySnapshot) => void,
    listenerId?: string
  ): string {
    const id = listenerId || `${collectionName}_${Date.now()}`;
    
    // Unsubscribe existing listener if exists
    if (this.listeners.has(id)) {
      this.listeners.get(id)?.();
    }

    const q = query(collection(db, collectionName), ...constraints);
    const unsubscribe = onSnapshot(q, callback);
    
    this.listeners.set(id, unsubscribe);
    return id;
  }

  static unsubscribeFromCollection(listenerId: string) {
    const unsubscribe = this.listeners.get(listenerId);
    if (unsubscribe) {
      unsubscribe();
      this.listeners.delete(listenerId);
    }
  }

  static unsubscribeAll() {
    this.listeners.forEach(unsubscribe => unsubscribe());
    this.listeners.clear();
  }

  // Connection pooling and retry logic
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
      }
    }
    
    throw lastError!;
  }

  // Performance monitoring
  static getPerformanceMetrics() {
    return {
      ...performanceMetrics,
      cacheStats: FirebaseCache.getStats()
    };
  }

  static resetMetrics() {
    performanceMetrics.queryCount = 0;
    performanceMetrics.cacheHits = 0;
    performanceMetrics.cacheMisses = 0;
    performanceMetrics.averageQueryTime = 0;
    performanceMetrics.totalQueryTime = 0;
  }
}

// Query optimization helpers
export const QueryOptimizer = {
  // Common query patterns
  getUsersByRole: (role: string) => [
    where('role', '==', role),
    orderBy('createdAt', 'desc')
  ],

  getRequestsByStatus: (status: string) => [
    where('status', '==', status),
    orderBy('createdAt', 'desc')
  ],

  getRequestsByCategory: (category: string) => [
    where('category', '==', category),
    orderBy('createdAt', 'desc')
  ],

  getRequestsByLocation: (city: string) => [
    where('city', '==', city),
    orderBy('createdAt', 'desc')
  ],

  getRecentRequests: (days: number = 7) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return [
      where('createdAt', '>=', date),
      orderBy('createdAt', 'desc')
    ];
  },

  getActiveUsers: () => [
    where('isOnline', '==', true),
    orderBy('lastSeen', 'desc')
  ]
};

// Index recommendations
export const IndexRecommendations = {
  users: [
    'role',
    'isOnline',
    'lastSeen',
    'createdAt'
  ],
  requests: [
    'status',
    'category',
    'city',
    'createdAt',
    'userId'
  ],
  ads: [
    'status',
    'category',
    'city',
    'createdAt',
    'userId'
  ],
  conversations: [
    'participants',
    'lastMessageAt',
    'createdAt'
  ]
};

// Export optimized service
export const optimizedFirebase = OptimizedFirebaseService;
