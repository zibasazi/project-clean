'use client';

import { useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onDisconnect, set, serverTimestamp, onValue, off } from 'firebase/database';
import { useAuth } from '@/hooks/useAuth';

export function PresenceListener() {
  const { userProfile } = useAuth();

  useEffect(() => {
    if (!userProfile?.uid) return;
    const uid = userProfile.uid;
    const statusRef = ref(rtdb, `status/${uid}`);
    const connectedRef = ref(rtdb, '.info/connected');

    const unsub = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        onDisconnect(statusRef).set({ state: 'offline', lastChanged: serverTimestamp() });
        set(statusRef, { state: 'online', lastChanged: serverTimestamp() });
      }
    });

    return () => {
      off(connectedRef, 'value', unsub);
      set(statusRef, { state: 'offline', lastChanged: serverTimestamp() });
    };
  }, [userProfile?.uid]);

  return null;
}


