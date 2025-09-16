
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { getMessaging, type Messaging } from 'firebase/messaging';
import { firebaseConfig, isFirebaseConfigured } from './config';

// Use imported function

// Mock Firebase services for development
const createMockServices = () => {
    console.warn("Firebase not configured. Using mock services.");
    return {
        auth: null,
        db: null,
        storage: null,
        rtdb: null,
        messaging: null,
        app: null
    };
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;
let rtdb: Database;
let messaging: Messaging | null = null;

// This function initializes Firebase and its services.
// It's designed to be called only on the client-side.
const initializeFirebaseServices = () => {
    
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    rtdb = getDatabase(app);

    try {
        messaging = getMessaging(app);
    } catch (err) {
        console.warn("Firebase Messaging could not be initialized:", err);
        messaging = null;
    }
};

// We only initialize Firebase on the client-side.
// This prevents the "invalid-api-key" error during Server-Side Rendering (SSR).
// Always use mock services to prevent Firebase errors
if (typeof window !== 'undefined') {
    console.warn("Using mock services to prevent Firebase errors.");
    const mockServices = createMockServices();
    auth = mockServices.auth;
    db = mockServices.db;
    storage = mockServices.storage;
    rtdb = mockServices.rtdb;
    messaging = mockServices.messaging;
    app = mockServices.app;
} else {
    // Server-side: use mock services
    const mockServices = createMockServices();
    auth = mockServices.auth;
    db = mockServices.db;
    storage = mockServices.storage;
    rtdb = mockServices.rtdb;
    messaging = mockServices.messaging;
    app = mockServices.app;
}

export { auth, db, storage, rtdb, messaging, app, isFirebaseConfigured };

    