
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getMessaging,
    getToken,
    onMessage,
    isSupported
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const VAPID_KEY = "BL_Kc4f8Ftxw62PwHUQAijHBfkYw61ywQUdMxyUIABdpFCTt9mg8vAXjUHV-deB2Q3X98DME1WNotm3yu9DN80k";

const SERVICE_WORKER_URL = "/BellePixels/firebase-messaging-sw.js";
const SERVICE_WORKER_SCOPE = "/BellePixels/";

let messaging = null;

export async function enableBellePixelsNotifications() {
    try {
        if (!("Notification" in window)) {
            throw new Error("Browser notifications are not supported.");
        }

        if (!("serviceWorker" in navigator)) {
            throw new Error("Service Workers are not supported in this browser.");
        }

        if (!(await isSupported())) {
            throw new Error("Firebase Messaging is not supported in this browser.");
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            throw new Error(
                "Notification permission was not granted. Please allow notifications in your browser settings."
            );
        }

        // Register BellePixels Service Worker
        const registration = await navigator.serviceWorker.register(
            SERVICE_WORKER_URL,
            {
                scope: SERVICE_WORKER_SCOPE,
                updateViaCache: "none"
            }
        );

        // Wait until the Service Worker is active
       const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration
});

        if (!readyRegistration.active) {
            throw new Error(
                "Service Worker is not active yet. Please refresh and try again."
            );
        }

        // Initialize Firebase Messaging
        messaging = getMessaging(getApp());

        // Generate Firebase device token
        const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: readyRegistration
        });

        if (!token) {
            throw new Error(
                "No Firebase registration token was generated."
            );
        }

        console.log("BellePixels FCM Token:", token);

        return token;

    } catch (error) {
        console.error("BellePixels notification error:", error);
        throw error;
    }
}

export async function listenForBellePixelsMessages(callback) {
    try {
        if (!(await isSupported())) {
            throw new Error("Firebase Messaging is not supported.");
        }

        messaging = messaging || getMessaging(getApp());

        return onMessage(messaging, (payload) => {
            console.log("BellePixels foreground message:", payload);
            callback(payload);
        });

    } catch (error) {
        console.error("Message listener error:", error);
        throw error;
    }
}
