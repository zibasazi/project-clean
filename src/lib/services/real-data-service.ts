// Real Data Service for Production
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
  type QuerySnapshot
} from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { realUsers } from '@/lib/data/real-users';
import { realRequests } from '@/lib/data/real-requests';
import { realAds } from '@/lib/data/real-ads';
import { realConversations } from '@/lib/data/real-conversations';

export interface RealDataService {
  // Users
  getUsers: (limit?: number, lastDoc?: DocumentSnapshot) => Promise<QuerySnapshot>;
  getUser: (uid: string) => Promise<DocumentSnapshot>;
  createUser: (userData: any) => Promise<DocumentSnapshot>;
  updateUser: (uid: string, userData: any) => Promise<void>;
  deleteUser: (uid: string) => Promise<void>;
  
  // Requests
  getRequests: (filters?: any, limit?: number, lastDoc?: DocumentSnapshot) => Promise<QuerySnapshot>;
  getRequest: (id: string) => Promise<DocumentSnapshot>;
  createRequest: (requestData: any) => Promise<DocumentSnapshot>;
  updateRequest: (id: string, requestData: any) => Promise<void>;
  deleteRequest: (id: string) => Promise<void>;
  
  // Ads
  getAds: (filters?: any, limit?: number, lastDoc?: DocumentSnapshot) => Promise<QuerySnapshot>;
  getAd: (id: string) => Promise<DocumentSnapshot>;
  createAd: (adData: any) => Promise<DocumentSnapshot>;
  updateAd: (id: string, adData: any) => Promise<void>;
  deleteAd: (id: string) => Promise<void>;
  
  // Conversations
  getConversations: (userId: string, limit?: number, lastDoc?: DocumentSnapshot) => Promise<QuerySnapshot>;
  getConversation: (id: string) => Promise<DocumentSnapshot>;
  createConversation: (conversationData: any) => Promise<DocumentSnapshot>;
  updateConversation: (id: string, conversationData: any) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  
  // Real-time listeners
  subscribeToUsers: (callback: (snapshot: QuerySnapshot) => void) => () => void;
  subscribeToRequests: (callback: (snapshot: QuerySnapshot) => void) => () => void;
  subscribeToAds: (callback: (snapshot: QuerySnapshot) => void) => () => void;
  subscribeToConversations: (userId: string, callback: (snapshot: QuerySnapshot) => void) => () => void;
}

class RealDataServiceImpl implements RealDataService {
  // Users
  async getUsers(limitCount = 20, lastDoc?: DocumentSnapshot) {
    let q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    return getDocs(q);
  }

  async getUser(uid: string) {
    return getDoc(doc(db, 'users', uid));
  }

  async createUser(userData: any) {
    return addDoc(collection(db, 'users'), {
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async updateUser(uid: string, userData: any) {
    return updateDoc(doc(db, 'users', uid), {
      ...userData,
      updatedAt: new Date()
    });
  }

  async deleteUser(uid: string) {
    return deleteDoc(doc(db, 'users', uid));
  }

  // Requests
  async getRequests(filters: any = {}, limitCount = 20, lastDoc?: DocumentSnapshot) {
    let q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
    
    if (filters.category) {
      q = query(q, where('category', '==', filters.category));
    }
    if (filters.city) {
      q = query(q, where('city', '==', filters.city));
    }
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    return getDocs(q);
  }

  async getRequest(id: string) {
    return getDoc(doc(db, 'requests', id));
  }

  async createRequest(requestData: any) {
    return addDoc(collection(db, 'requests'), {
      ...requestData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async updateRequest(id: string, requestData: any) {
    return updateDoc(doc(db, 'requests', id), {
      ...requestData,
      updatedAt: new Date()
    });
  }

  async deleteRequest(id: string) {
    return deleteDoc(doc(db, 'requests', id));
  }

  // Ads
  async getAds(filters: any = {}, limitCount = 20, lastDoc?: DocumentSnapshot) {
    let q = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
    
    if (filters.category) {
      q = query(q, where('category', '==', filters.category));
    }
    if (filters.city) {
      q = query(q, where('city', '==', filters.city));
    }
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    return getDocs(q);
  }

  async getAd(id: string) {
    return getDoc(doc(db, 'ads', id));
  }

  async createAd(adData: any) {
    return addDoc(collection(db, 'ads'), {
      ...adData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async updateAd(id: string, adData: any) {
    return updateDoc(doc(db, 'ads', id), {
      ...adData,
      updatedAt: new Date()
    });
  }

  async deleteAd(id: string) {
    return deleteDoc(doc(db, 'ads', id));
  }

  // Conversations
  async getConversations(userId: string, limitCount = 20, lastDoc?: DocumentSnapshot) {
    let q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc')
    );
    
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    return getDocs(q);
  }

  async getConversation(id: string) {
    return getDoc(doc(db, 'conversations', id));
  }

  async createConversation(conversationData: any) {
    return addDoc(collection(db, 'conversations'), {
      ...conversationData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async updateConversation(id: string, conversationData: any) {
    return updateDoc(doc(db, 'conversations', id), {
      ...conversationData,
      updatedAt: new Date()
    });
  }

  async deleteConversation(id: string) {
    return deleteDoc(doc(db, 'conversations', id));
  }

  // Real-time listeners
  subscribeToUsers(callback: (snapshot: QuerySnapshot) => void) {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, callback);
  }

  subscribeToRequests(callback: (snapshot: QuerySnapshot) => void) {
    const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, callback);
  }

  subscribeToAds(callback: (snapshot: QuerySnapshot) => void) {
    const q = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, callback);
  }

  subscribeToConversations(userId: string, callback: (snapshot: QuerySnapshot) => void) {
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc')
    );
    return onSnapshot(q, callback);
  }
}

// Export singleton instance
export const realDataService = new RealDataServiceImpl();

// Migration helper to populate Firebase with real data
export const migrateRealDataToFirebase = async () => {
  try {
    console.log('Starting migration of real data to Firebase...');
    
    // Migrate users
    for (const user of realUsers) {
      await realDataService.createUser(user);
    }
    console.log(`Migrated ${realUsers.length} users`);
    
    // Migrate requests
    for (const request of realRequests) {
      await realDataService.createRequest(request);
    }
    console.log(`Migrated ${realRequests.length} requests`);
    
    // Migrate ads
    for (const ad of realAds) {
      await realDataService.createAd(ad);
    }
    console.log(`Migrated ${realAds.length} ads`);
    
    // Migrate conversations
    for (const conversation of realConversations) {
      await realDataService.createConversation(conversation);
    }
    console.log(`Migrated ${realConversations.length} conversations`);
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};
