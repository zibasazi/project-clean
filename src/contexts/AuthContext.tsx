
'use client';

import { 
  createContext, 
  useState, 
  useEffect, 
  ReactNode
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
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
      setLoading(true); // Ensure loading is true at the start of any auth change
      if (authUser) {
        setUser(authUser); // Set Firebase user immediately
        const userDocRef = doc(db, 'users', authUser.uid);
        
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
            } else if (authUser.email) {
              defaultDisplayName = authUser.email.split('@')[0];
            }

            const baseUsername = (authUser.email?.split('@')[0] || `user`)
              .toLowerCase()
              .replace(/[^a-z0-9_.]/g, '')
              .substring(0, 15);

            const usersCollection = collection(db, 'users');
            let finalUsername = baseUsername;
            let isUnique = false;
            let attempts = 0;
            // Ensure username is unique
            while (!isUnique && attempts < 10) {
                const usernameQuery = query(usersCollection, where('username', '==', finalUsername));
                const querySnapshot = await getDocs(usernameQuery);
                if (querySnapshot.empty) {
                    isUnique = true;
                } else {
                    finalUsername = `${baseUsername}${Math.floor(Math.random() * 1000)}`;
                }
                attempts++;
            }
            // As a final fallback, use UID which is guaranteed to be unique
            if (!isUnique) {
                finalUsername = authUser.uid;
            }

            const newUserProfileData = {
              uid: authUser.uid,
              email: authUser.email,
              phoneNumber: authUser.phoneNumber,
              displayName: defaultDisplayName,
              photoURL: authUser.photoURL,
              username: finalUsername, // Use the unique username
              bio: '',
              createdAt: serverTimestamp(),
              role: authUser.email === 'zibasazi.com@gmail.com' ? 'super-admin' : 'user',
            };
            await setDoc(userDocRef, newUserProfileData);
            
            setUserProfile({
              ...newUserProfileData,
              createdAt: Date.now(),
            } as UserProfile);
          }
        } catch (error) {
            console.error("Error fetching or creating user profile:", error);
            // On profile fetch failure, treat as logged out to maintain consistent state
            // This prevents the app from being in a broken state where auth user exists
            // but the profile data from Firestore is missing.
            auth.signOut(); // Sign out the user to clear the inconsistent state
            setUser(null);
            setUserProfile(null);
        } finally {
            setLoading(false);
        }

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
