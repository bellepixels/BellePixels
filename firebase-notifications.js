
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore,
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    getMessaging,
    getToken,
    onMessage,
    isSupported
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const VAPID_KEY = "BL_Kc4f8Ftxw62PwHUQAijHBfkYw61ywQUdMxyUIABdpFCTt9mg8vAXjUHV-deB2Q3X98DME1WNotm3yu9DN80k";

const ADMIN_UID = "9ryxdZJpptWbU3Ci5FhrRv8M5ok2";

const SERVICE_WORKER_URL = "/BellePixels/firebase-messaging-sw.js";
const SERVICE_WORKER_SCOPE = "/BellePixels/";

const app = getApp();
const auth = getAuth(app);
const db = getFirestore(app);

let messaging = null;

export async function enableBellePixelsNotifications() {
    let step = "Starting notification setup";

    try {
        step = "Checking admin authentication";

        const user = auth.currentUser;

        if (!user || user.uid !== ADMIN_UID) {
            throw new Error("Unauthorized admin account.");
        }

        step = "Checking browser support";

        if (!("Notification" in window) ||
            !("serviceWorker" in navigator)) {
            throw new Error("Browser does not support notifications.");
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

        step = "Waiting for Service Worker";

        const readyRegistration = await navigator.serviceWorker.ready;

        if (!readyRegistration.active) {
            throw new Error("Service Worker is not active.");
        }

        if (readyRegistration.scope !== registration.scope) {
            throw new Error("Service Worker scope mismatch.");
        }

        step = "Initializing Firebase Messaging";

        messaging = getMessaging(app);

        step = "Generating FCM token";

        const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: registration
        });

        if (!token) {
            throw new Error("FCM token generation failed.");
        }

        step = "Saving secure device registration";

        await setDoc(
            doc(db, "admin_devices", user.uid),
            {
                userId: user.uid,
                fcmToken: token,
                deviceName: navigator.userAgent,
                platform: "Web",
                updatedAt: serverTimestamp()
            },
            { merge: true }
        );

        console.log("BellePixels device registration saved.");

        return token;

    } catch (error) {
        console.error(
            "Notification setup failed at:",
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

        messaging = messaging || getMessaging(app);

        return onMessage(messaging, (payload) => {
            console.log("BellePixels foreground message:", payload);
            callback(payload);
        });

    } catch (error) {
        console.error("Message listener error:", error);
        throw error;
    }
}
