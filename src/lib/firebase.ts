
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getMessaging } from 'firebase/messaging';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsZeAgnvCShmKAc1L8nO7_wlr-QUwnVWU",
  authDomain: "niazfinder.firebaseapp.com",
  projectId: "niazfinder",
  storageBucket: "niazfinder.appspot.com",
  messagingSenderId: "412651770070",
  appId: "1:412651770070:web:c1cac28218cf4372c17977",
  databaseURL: "https://niazfinder-default-rtdb.firebaseio.com"
};

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

const db = getFirestore(app);
const rtdb = getDatabase(app);
const storage = getStorage(app);
const auth: Auth = getAuth(app);
const messaging = typeof window !== 'undefined' ? getMessaging(app) : null;

// Connect to Firebase Emulators if enabled
if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
  try {
    // Auth Emulator
    if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST) {
      connectAuthEmulator(auth, `http://${process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true });
    }
    
    // Firestore Emulator
    if (process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST) {
      connectFirestoreEmulator(db, 'localhost', 8080);
    }
    
    // Database Emulator
    if (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_EMULATOR_HOST) {
      connectDatabaseEmulator(rtdb, 'localhost', 9000);
    }
    
    // Storage Emulator
    if (process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST) {
      connectStorageEmulator(storage, 'localhost', 9199);
    }
    
    console.log('✅ Firebase Emulators connected successfully');
  } catch (error) {
    console.log('⚠️ Firebase Emulators already connected or error:', error);
  }
}

export { app, auth, db, rtdb, storage, messaging };
