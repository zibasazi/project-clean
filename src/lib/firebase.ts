
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging } from 'firebase/messaging';
import { getDatabase } from 'firebase/database';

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

export { app, auth, db, rtdb, storage, messaging };
