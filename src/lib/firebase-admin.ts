import { initializeApp, getApps, cert, type ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { getDatabase } from 'firebase-admin/database';
import { firebaseAdminConfig, isFirebaseAdminConfigured } from './firebase/config';

let app: any = null;
let auth: any = null;
let db: any = null;
let storage: any = null;
let rtdb: any = null;

// Initialize Firebase Admin SDK
const initializeFirebaseAdmin = () => {
  if (isFirebaseAdminConfigured()) {
    try {
      const serviceAccount: ServiceAccount = {
        projectId: firebaseAdminConfig.projectId,
        clientEmail: firebaseAdminConfig.clientEmail,
        privateKey: firebaseAdminConfig.privateKey,
      };

      app = !getApps().length ? initializeApp({
        credential: cert(serviceAccount),
        projectId: firebaseAdminConfig.projectId,
      }) : getApps()[0];

      auth = getAuth(app);
      db = getFirestore(app);
      storage = getStorage(app);
      rtdb = getDatabase(app);

      console.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      console.error('Firebase Admin SDK initialization failed:', error);
      // Fallback to mock services
      initializeMockServices();
    }
  } else {
    console.warn('Firebase Admin credentials not found. Using mock services.');
    initializeMockServices();
  }
};

// Mock services for development
const initializeMockServices = () => {
  console.warn("Firebase Admin not configured. Using mock services.");
  
  db = {
    collection: (name: string) => ({
      doc: (id: string) => ({
        get: async () => ({
          exists: false,
          data: () => null,
        }),
        set: async (data: any) => {
          console.log(`Mock: Setting document ${id} in collection ${name}`, data);
          return { id };
        },
        update: async (data: any) => {
          console.log(`Mock: Updating document ${id} in collection ${name}`, data);
          return { id };
        },
        delete: async () => {
          console.log(`Mock: Deleting document ${id} from collection ${name}`);
          return { id };
        },
      }),
      add: async (data: any) => {
        const id = `mock-${Date.now()}`;
        console.log(`Mock: Adding document to collection ${name}`, data);
        return { id };
      },
      where: (field: string, operator: string, value: any) => ({
        get: async () => {
          console.log(`Mock: Querying collection ${name} where ${field} ${operator} ${value}`);
          return {
            docs: [],
            empty: true,
            size: 0,
          };
        },
      }),
    }),
  };

  auth = {
    verifyIdToken: async (token: string) => {
      console.log('Mock: Verifying ID token', token);
      return { uid: 'mock-user-id' };
    },
    createUser: async (userData: any) => {
      console.log('Mock: Creating user', userData);
      return { uid: 'mock-user-id' };
    },
    updateUser: async (uid: string, userData: any) => {
      console.log('Mock: Updating user', uid, userData);
      return { uid };
    },
    deleteUser: async (uid: string) => {
      console.log('Mock: Deleting user', uid);
      return { uid };
    },
  };

  rtdb = {
    ref: (path: string) => ({
      set: async (data: any) => {
        console.log(`Mock: Setting RTDB data at ${path}`, data);
        return data;
      },
      get: async () => {
        console.log(`Mock: Getting RTDB data from ${path}`);
        return { val: () => null };
      },
      on: (event: string, callback: Function) => {
        console.log(`Mock: Listening to RTDB event ${event} at ${path}`);
        return () => console.log(`Mock: Unsubscribed from ${path}`);
      },
      off: () => {
        console.log(`Mock: Unsubscribed from ${path}`);
      },
    }),
  };
};

// Initialize on module load
initializeFirebaseAdmin();

export { app, auth, db, storage, rtdb, isFirebaseAdminConfigured };
export default db;
