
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
    let step = "Starting notification setup";

    try {
        step = "Checking browser support";

        if (!("Notification" in window)) {
            throw new Error("Notifications are not supported.");
        }

        if (!("serviceWorker" in navigator)) {
            throw new Error("Service Workers are not supported.");
        }

        if (!(await isSupported())) {
            throw new Error("Firebase Messaging is not supported.");
        }

        step = "Checking notification permission";

        let permission = Notification.permission;

        if (permission !== "granted") {
            permission = await Notification.requestPermission();
        }

        if (permission !== "granted") {
            throw new Error("Notification permission was denied.");
        }

        step = "Registering Service Worker";

        const registration = await navigator.serviceWorker.register(
            SERVICE_WORKER_URL,
            {
                scope: SERVICE_WORKER_SCOPE,
                updateViaCache: "none"
            }
        );

        step = "Waiting for active Service Worker";

        const readyRegistration = await navigator.serviceWorker.ready;

        if (!readyRegistration.active) {
            throw new Error("Service Worker is not active.");
        }

        if (readyRegistration.scope !== registration.scope) {
            throw new Error("Service Worker scope mismatch.");
        }

        step = "Initializing Firebase Messaging";

        messaging = getMessaging(getApp());

        step = "Generating Firebase registration token";

        const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: readyRegistration
        });

        if (!token) {
            throw new Error("Firebase returned an empty token.");
        }

        console.log("BellePixels FCM registration successful.");

        return token;

    } catch (error) {
        console.error(
            "BellePixels notification setup failed at:",
            step,
            error
        );

        throw new Error(step + ": " + error.message);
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
