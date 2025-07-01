
'use client';

import { 
  createContext, 
  useState, 
  useEffect, 
  ReactNode
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { UserProfile } from '@/lib/mock-requests';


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
        setUser(authUser); // Set Firebase user immediately
        const userDocRef = doc(db, 'users', authUser.uid);
        
        // Use a one-time getDoc for initial load and profile creation.
        // For real-time updates on role changes, a listener can be added here,
        // but for now, this simplifies the logic and reduces listener overhead.
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            const profile: UserProfile = {
              ...(data as any),
              uid: authUser.uid,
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

            // Generate a likely unique username
            const baseUsername = (authUser.email?.split('@')[0] || `user${Date.now()}`)
              .toLowerCase()
              .replace(/[^a-z0-9_]/g, '');

            const newUserProfileData = {
              uid: authUser.uid,
              email: authUser.email,
              phoneNumber: authUser.phoneNumber,
              displayName: defaultDisplayName,
              photoURL: authUser.photoURL,
              username: baseUsername, // Add username
              bio: '', // Add empty bio
              createdAt: serverTimestamp(),
              role: authUser.email === 'zibasazi.com@gmail.com' ? 'super-admin' : 'user',
            };
            await setDoc(userDocRef, newUserProfileData);
            
            // Set profile in state after creation
            setUserProfile({
              ...newUserProfileData,
              createdAt: Date.now(), // Use current time as a temporary value
            } as UserProfile);
          }
        } catch (error) {
            console.error("Error fetching or creating user profile:", error);
            // Handle error state if necessary
        }
        setLoading(false);

      } else {
        // User is signed out
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const value = { user, userProfile, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
