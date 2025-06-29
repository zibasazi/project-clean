
'use client';

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, onSnapshot, type Timestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'user' | 'admin' | 'super-admin';
  createdAt: Timestamp;
};

export function useUserRole() {
  const [user, authLoading] = useAuthState(auth);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
        setRoleLoading(true);
        return;
    }
    if (!user) {
      setUserProfile(null);
      setRoleLoading(false);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserProfile({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
      } else {
        setUserProfile(null); 
      }
      setRoleLoading(false);
    }, (error) => {
        console.error("Error fetching user role:", error);
        setUserProfile(null);
        setRoleLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading]);

  return { user: user as FirebaseUser | null, userProfile, loading: authLoading || roleLoading };
}
