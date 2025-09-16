// Firebase Connection Pool Management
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

interface ConnectionConfig {
  maxConnections: number;
  idleTimeout: number;
  retryAttempts: number;
  retryDelay: number;
}

interface Connection {
  id: string;
  createdAt: number;
  lastUsed: number;
  isActive: boolean;
  queries: number;
}

class FirebaseConnectionPool {
  private connections: Map<string, Connection> = new Map();
  private config: ConnectionConfig;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: Partial<ConnectionConfig> = {}) {
    this.config = {
      maxConnections: config.maxConnections || 10,
      idleTimeout: config.idleTimeout || 300000, // 5 minutes
      retryAttempts: config.retryAttempts || 3,
      retryDelay: config.retryDelay || 1000
    };

    this.startCleanup();
  }

  private startCleanup() {
    this.cleanupInterval = setInterval(() => {
      this.cleanupIdleConnections();
    }, 60000); // Check every minute
  }

  private cleanupIdleConnections() {
    const now = Date.now();
    const idleConnections: string[] = [];

    this.connections.forEach((conn, id) => {
      if (now - conn.lastUsed > this.config.idleTimeout) {
        idleConnections.push(id);
      }
    });

    idleConnections.forEach(id => {
      this.connections.delete(id);
    });

    if (idleConnections.length > 0) {
      console.log(`Cleaned up ${idleConnections.length} idle connections`);
    }
  }

  private createConnection(): Connection {
    const id = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    
    return {
      id,
      createdAt: now,
      lastUsed: now,
      isActive: true,
      queries: 0
    };
  }

  private getConnection(): Connection {
    // Find an available connection
    for (const [id, conn] of this.connections) {
      if (conn.isActive && conn.queries < 5) { // Max 5 queries per connection
        conn.lastUsed = Date.now();
        conn.queries++;
        return conn;
      }
    }

    // Create new connection if under limit
    if (this.connections.size < this.config.maxConnections) {
      const newConn = this.createConnection();
      this.connections.set(newConn.id, newConn);
      return newConn;
    }

    // Reuse oldest connection
    let oldestConn: Connection | null = null;
    let oldestTime = Date.now();

    for (const [id, conn] of this.connections) {
      if (conn.lastUsed < oldestTime) {
        oldestTime = conn.lastUsed;
        oldestConn = conn;
      }
    }

    if (oldestConn) {
      oldestConn.lastUsed = Date.now();
      oldestConn.queries = 1;
      return oldestConn;
    }

    // Fallback: create new connection anyway
    const newConn = this.createConnection();
    this.connections.set(newConn.id, newConn);
    return newConn;
  }

  private releaseConnection(connId: string) {
    const conn = this.connections.get(connId);
    if (conn) {
      conn.queries = Math.max(0, conn.queries - 1);
      if (conn.queries === 0) {
        conn.isActive = false;
      }
    }
  }

  async executeQuery<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    const conn = this.getConnection();
    const startTime = Date.now();

    try {
      const result = await this.withRetry(operation, this.config.retryAttempts);
      const duration = Date.now() - startTime;
      
      console.log(`Query ${operationName} completed in ${duration}ms using connection ${conn.id}`);
      return result;
    } catch (error) {
      console.error(`Query ${operationName} failed:`, error);
      throw error;
    } finally {
      this.releaseConnection(conn.id);
    }
  }

  private async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number
  ): Promise<T> {
    let lastError: Error;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        if (i < maxRetries - 1) {
          const delay = this.config.retryDelay * Math.pow(2, i);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError!;
  }

  // Optimized query methods
  async getDocument(collectionName: string, docId: string) {
    return this.executeQuery(
      async () => {
        const docRef = doc(db, collectionName, docId);
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
      },
      `getDocument(${collectionName}/${docId})`
    );
  }

  async getCollection(
    collectionName: string,
    constraints: any[] = [],
    limitCount?: number
  ) {
    return this.executeQuery(
      async () => {
        let q = query(collection(db, collectionName), ...constraints);
        if (limitCount) {
          q = query(q, limit(limitCount));
        }
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      },
      `getCollection(${collectionName})`
    );
  }

  async addDocument(collectionName: string, data: any) {
    return this.executeQuery(
      async () => {
        const docRef = await addDoc(collection(db, collectionName), {
          ...data,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return docRef.id;
      },
      `addDocument(${collectionName})`
    );
  }

  async updateDocument(collectionName: string, docId: string, data: any) {
    return this.executeQuery(
      async () => {
        const docRef = doc(db, collectionName, docId);
        await updateDoc(docRef, {
          ...data,
          updatedAt: new Date()
        });
        return docId;
      },
      `updateDocument(${collectionName}/${docId})`
    );
  }

  async deleteDocument(collectionName: string, docId: string) {
    return this.executeQuery(
      async () => {
        const docRef = doc(db, collectionName, docId);
        await deleteDoc(docRef);
        return docId;
      },
      `deleteDocument(${collectionName}/${docId})`
    );
  }

  // Real-time subscription with connection management
  subscribeToCollection(
    collectionName: string,
    constraints: any[] = [],
    callback: (snapshot: QuerySnapshot) => void
  ): Unsubscribe {
    const q = query(collection(db, collectionName), ...constraints);
    return onSnapshot(q, callback);
  }

  // Connection statistics
  getStats() {
    const activeConnections = Array.from(this.connections.values())
      .filter(conn => conn.isActive).length;
    
    const totalQueries = Array.from(this.connections.values())
      .reduce((sum, conn) => sum + conn.queries, 0);

    return {
      totalConnections: this.connections.size,
      activeConnections,
      totalQueries,
      maxConnections: this.config.maxConnections,
      config: this.config
    };
  }

  // Cleanup
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.connections.clear();
  }
}

// Singleton instance
export const connectionPool = new FirebaseConnectionPool({
  maxConnections: 10,
  idleTimeout: 300000, // 5 minutes
  retryAttempts: 3,
  retryDelay: 1000
});

// Export for cleanup on app unmount
export const cleanupConnectionPool = () => {
  connectionPool.destroy();
};
