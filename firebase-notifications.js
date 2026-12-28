
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getMessaging,
    getToken,
    onMessage,
    isSupported
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const VAPID_KEY = "BL_Kc4f8Ftxw62PwHUQAijHBfkYw61ywQUdMxyUIABdpFCTt9mg8vAXjUHV-deB2Q3X98DME1WNotm3yu9DN80k";

let messaging = null;

export async function enableBellePixelsNotifications() {
    try {
        if (!("Notification" in window)) {
            throw new Error("Browser notifications are not supported.");
        }

        if (!(await isSupported())) {
            throw new Error("Firebase Messaging is not supported in this browser.");
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            throw new Error("Notification permission was not granted.");
        }

        const registration = await navigator.serviceWorker.register(
            "/BellePixels/firebase-messaging-sw.js"
        );

        const app = getApp();
        messaging = getMessaging(app);

        const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: registration
        });

        if (!token) {
            throw new Error("No Firebase registration token was generated.");
        }

        console.log("BellePixels FCM Token:", token);

        return token;

    } catch (error) {
        console.error("Notification setup error:", error);
        throw error;
    }
}

export async function listenForBellePixelsMessages(callback) {
    if (!(await isSupported())) return;

    messaging = messaging || getMessaging(getApp());

    onMessage(messaging, (payload) => {
        callback(payload);
    });
}
