
import * as admin from 'firebase-admin';

// Check if Firebase is properly configured
const isFirebaseConfigured = () => {
    return !!(
        process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY
    );
};

// Ensure the service account JSON is parsed correctly.
// The private key needs newlines restored.
const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
let serviceAccount: admin.ServiceAccount | null = null;

if (serviceAccountKey && isFirebaseConfigured()) {
    try {
        const parsedKey = JSON.parse(serviceAccountKey);
        // Ensure private_key has the correct newline characters.
        parsedKey.private_key = parsedKey.private_key.replace(/\\n/g, '\n');
        serviceAccount = parsedKey;
    } catch (error) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:", error);
    }
} else if (!isFirebaseConfigured()) {
    console.warn("Firebase environment variables not configured. Using mock data instead.");
}


// Initialize Firebase Admin SDK only once.
if (!admin.apps.length) {
  if (serviceAccount) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
      });
      console.log('Firebase Admin SDK initialized successfully.');
    } catch (error) {
      console.error('Firebase Admin SDK initialization error:', error);
    }
  } else {
    console.warn(
      'Firebase Admin credentials not found in environment variables. Server-side features requiring admin privileges will be disabled.'
    );
  }
}

const adminDb = admin.apps.length > 0 ? admin.firestore() : null;
const adminAuth = admin.apps.length > 0 ? admin.auth() : null;
const adminRtdb = admin.apps.length > 0 ? admin.database() : null;

export { adminDb, adminAuth, adminRtdb };
