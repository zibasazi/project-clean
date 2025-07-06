// This file must be in the public folder

// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here, other Firebase libraries
// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
const firebaseApp = firebase.initializeApp({
  apiKey: "AIzaSyCsZeAgnvCShmKAc1L8nO7_wlr-QUwnVWU",
  authDomain: "niazfinder.firebaseapp.com",
  projectId: "niazfinder",
  storageBucket: "niazfinder.appspot.com",
  messagingSenderId: "412651770070",
  appId: "1:412651770070:web:c1cac28218cf4372c17977"
});

const messaging = firebase.messaging();

// If you would like to customize notifications that are received in the
// background (Web app is closed or not in browser focus) then you should
// implement this optional method.
messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon || '/icons/icon-192.png',
    badge: '/icons/badge-72.png', // A small monochrome icon
    data: {
      url: payload.fcmOptions.link || '/', // Use deep link from payload
    },
    actions: [
      { action: 'reply', title: 'پاسخ' }
    ]
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});


// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('On notification click: ', event.notification);
  event.notification.close();

  // This looks for an existing window and focuses it.
  event.waitUntil(clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  }).then((clientList) => {
    const urlToOpen = new URL(event.notification.data.url, self.location.origin).href;

    for (const client of clientList) {
      if (client.url === urlToOpen && 'focus' in client) {
        return client.focus();
      }
    }
    
    if (clients.openWindow) {
      return clients.openWindow(urlToOpen);
    }
  }));
});
