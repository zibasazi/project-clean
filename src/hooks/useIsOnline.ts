'use client';

import { useState, useEffect } from 'react';
import { useDebugStore } from '@/lib/debugger';

export function useIsOnline() {
  const [isOnline, setIsOnline] = useState(true);
  const setConnected = useDebugStore((s) => s.setConnected);

  useEffect(() => {
    // navigator.onLine is not always reliable, but it's a good first indicator.
    // The events are more reliable.
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // This code only runs on the client.
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine);
        setConnected(navigator.onLine);
        window.addEventListener('online', () => { handleOnline(); setConnected(true); });
        window.addEventListener('offline', () => { handleOffline(); setConnected(false); });
    }
    
    return () => {
        if (typeof window !== 'undefined') {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        }
    };
  }, []);

  return isOnline;
}
