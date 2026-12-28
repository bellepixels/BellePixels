
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getMessaging,
  getToken,
  onMessage
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyCarfmeJtkt0XN8tnBJd5K3yHtT-MLQLSU",
  authDomain: "bellepixels.firebaseapp.com",
  projectId: "bellepixels",
  storageBucket: "bellepixels.firebasestorage.app",
  messagingSenderId: "357010143127",
  appId: "1:357010143127:web:65c6ffeab99843f16976d2"
};

const VAPID_KEY = "BL_Kc4f8Ftxw62PwHUQAijHBfkYw61ywQUdMxyUIABdpFCTt9mg8vAXjUHV-deB2Q3X98DME1WNotm3yu9DN80k";

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export async function enableBellePixelsNotifications() {
  try {
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      alert("Notification permission was not granted.");
      return;
    }

    const registration = await navigator.serviceWorker.register(
      "/BellePixels/firebase-messaging-sw.js"
    );

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    if (token) {
      console.log("BellePixels FCM Token:", token);
      alert("Notifications enabled successfully!");
      return token;
    }

    console.log("No registration token available.");
  } catch (error) {
    console.error("Notification setup error:", error);
    alert("Unable to enable notifications. Please try again.");
  }
}

onMessage(messaging, (payload) => {
  const title = payload.notification?.title || "New BellePixels Order";
  const body = payload.notification?.body || "You have a new order!";

  new Notification(title, { body });
});
