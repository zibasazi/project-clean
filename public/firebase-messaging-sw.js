// This file must be named firebase-messaging-sw.js and be in the public folder.
// It will be picked up by the Firebase SDK.

importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-messaging-compat.js");

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsZeAgnvCShmKAc1L8nO7_wlr-QUwnVWU",
  authDomain: "niazfinder.firebaseapp.com",
  projectId: "niazfinder",
  storageBucket: "niazfinder.appspot.com",
  messagingSenderId: "412651770070",
  appId: "1:412651770070:web:c1cac28218cf4372c17977"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-96.png", // A smaller icon for the badge
    data: {
      url: payload.fcmOptions.link // Use the link from the payload for deep linking
    }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data.url;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((clientList) => {
      for (const client of clientList) {
        // If a window is already open to the target URL, focus it.
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise, open a new window.
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
