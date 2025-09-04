
'use client';

import { useEffect } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { savePushSubscription } from '@/app/actions';
import { app } from '@/lib/firebase';

export function FcmInitializer() {
  const { userProfile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Only initialize FCM in production with active service worker and when user is logged in
    if (
      typeof window !== 'undefined' &&
      process.env.NODE_ENV === 'production' &&
      'serviceWorker' in navigator &&
      userProfile
    ) {
      const initFcm = async () => {
        try {
          const messaging = getMessaging(app);
          // Ensure a service worker is active and ready before attempting push subscription
          const registration = await navigator.serviceWorker.ready;
          const permission = await Notification.requestPermission();
          
          if (permission === 'granted') {
            console.log('Notification permission granted.');
            // Get token. Replace with your VAPID key.
            const currentToken = await getToken(messaging, {
              vapidKey: 'BMw_eL-u1r4E7fG7d1qL8c1z9Y2b6V4k-Jp3H_s5o8O7a_i9G0n_p2Q-R1m_c7X_k4V-b8H_i6O_e1A',
              serviceWorkerRegistration: registration,
            });

            if (currentToken) {
              console.log('FCM Token:', currentToken);
              // Send the token to your server
              await savePushSubscription(userProfile.uid, currentToken);
            } else {
              console.log('No registration token available. Request permission to generate one.');
            }
          } else {
            console.log('Unable to get permission to notify.');
          }

          // Handle foreground messages
          onMessage(messaging, (payload) => {
            console.log('Message received. ', payload);
            toast({
                title: payload.notification?.title || "پیام جدید",
                description: payload.notification?.body || "",
            });
          });

        } catch (err) {
          console.error('An error occurred while retrieving token. ', err);
        }
      };

      initFcm();
    }
  }, [userProfile, toast]);

  return null;
}
