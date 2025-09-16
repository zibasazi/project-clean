'use client';

import { useState, useEffect } from 'react';

export function useIsOnline() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // navigator.onLine is not always reliable, but it's a good first indicator.
    // The events are more reliable.
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // This code only runs on the client.
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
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
