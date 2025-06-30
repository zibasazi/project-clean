
'use client';

import { 
  createContext, 
  useState, 
  useEffect, 
  ReactNode
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, onSnapshot, type Timestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export interface UserProfile {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  displayName: string | null;
  photoURL?: string | null;
  createdAt: number; // Changed to number for serialization
  role: 'user' | 'business' | 'admin' | 'super-admin';
}

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        // User is signed in
        const userDocRef = doc(db, 'users', authUser.uid);
        
        // Listen for real-time updates to the user's profile
        const unsubSnapshot = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
             const data = docSnap.data();
             // Convert timestamp to number before setting state for serialization safety
             const profile: UserProfile = {
               ...(data as any),
               createdAt: data.createdAt?.toMillis() || Date.now(),
             };
            setUserProfile(profile);
          } else {
            // First time login, create user document
            let defaultDisplayName = 'کاربر جدید';
            if (authUser.displayName) {
              defaultDisplayName = authUser.displayName;
            } else if (authUser.phoneNumber) {
              defaultDisplayName = `کاربر ${authUser.phoneNumber.slice(-4)}`;
            } else if (authUser.email) {
              defaultDisplayName = authUser.email.split('@')[0];
            }

            const newUserProfileData = {
              uid: authUser.uid,
              email: authUser.email,
              phoneNumber: authUser.phoneNumber,
              displayName: defaultDisplayName,
              photoURL: authUser.photoURL,
              createdAt: serverTimestamp(),
              // Assign role based on email for the super-admin
              role: authUser.email === 'zibasazi.com@gmail.com' ? 'super-admin' : 'user',
            };
            await setDoc(userDocRef, newUserProfileData);
            // The snapshot listener will automatically pick up the new doc,
            // so we don't need to call setUserProfile here.
          }
          setUser(authUser);
          setLoading(false);
        });

        return () => unsubSnapshot(); // Cleanup snapshot listener

      } else {
        // User is signed out
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe(); // Cleanup auth listener
  }, []);

  const value = { user, userProfile, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
