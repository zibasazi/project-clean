
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, browserLocalPersistence, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging } from 'firebase/messaging';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsZeAgnvCShmKAc1L8nO7_wlr-QUwnVWU",
  authDomain: "niazfinder.firebaseapp.com",
  projectId: "niazfinder",
  storageBucket: "niazfinder.appspot.com",
  messagingSenderId: "412651770070",
  appId: "1:412651770070:web:c1cac28218cf4372c17977"
};

const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

// Use a function to get auth instance to ensure it's initialized only once on the client
let authInstance: Auth | null = null;

function getFirebaseAuth() {
    if (typeof window === 'undefined') {
        // On the server, we don't need a full auth instance.
        // Return null to avoid errors. The client-side logic will handle the real auth.
        return null;
    }

    if (!authInstance) {
        // On the client, initialize auth with persistence. This will run only once.
        authInstance = initializeAuth(app, {
            persistence: browserLocalPersistence
        });
    }

    return authInstance;
}

// Export a single auth instance. It will be null on the server and a valid Auth object on the client.
// Components that use it must be client components.
const auth = getFirebaseAuth();

// Conditionally get messaging instance only on the client
const messaging = typeof window !== 'undefined' ? getMessaging(app) : null;

export { app, auth, db, storage, messaging };
