
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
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

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Conditionally get messaging instance only on the client
const messaging = typeof window !== 'undefined' ? getMessaging(app) : null;

export { app, auth, db, storage, messaging };
