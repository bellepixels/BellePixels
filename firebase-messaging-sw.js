
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCarfmeJtkt0XN8tnBJd5K3yHtT-MLQLSU",
  authDomain: "bellepixels.firebaseapp.com",
  projectId: "bellepixels",
  storageBucket: "bellepixels.firebasestorage.app",
  messagingSenderId: "357010143127",
  appId: "1:357010143127:web:65c6ffeab99843f16976d2",
  measurementId: "G-XL41RXFY2D"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "New BellePixels Order";

  const options = {
    body: payload.notification?.body || "You have received a new order!",
    icon: "/BellePixels/bellepixels-logo.png",
    data: {
      url: "/BellePixels/"
    }
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/BellePixels/")
  );
});
