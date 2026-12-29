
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

let messaging = null;

function getFirebaseServices() {
    const app = getApp();

    return {
        auth: getAuth(app),
        db: getFirestore(app),
        messaging: getMessaging(app)
    };
}

export async function enableBellePixelsNotifications() {
    let step = "Starting notification setup";

    try {
        step = "Checking admin authentication";

        const { auth, db, messaging: firebaseMessaging } =
            getFirebaseServices();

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

console.log("Current permission:", Notification.permission);

let permission = Notification.permission;

if (permission === "default") {
    permission = await Notification.requestPermission();
}

console.log("Permission after request:", permission);

if (permission !== "granted") {
    throw new Error(
        "Notification permission status: " + permission +
        ". Please allow notifications in Chrome Site Settings."
    );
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

        if (!readyRegistration.active ||
            readyRegistration.scope !== registration.scope) {
            throw new Error("Service Worker is not active or scope does not match.");
        }

        step = "Generating FCM token";

        messaging = firebaseMessaging;

        const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: registration
        });

        if (!token) {
            throw new Error("FCM token generation failed.");
        }

        step = "Saving device registration";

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

        return true;

    } catch (error) {
        console.error("Notification setup failed at:", step, error);
        throw new Error(step + ": " + error.message);
    }
}

export async function listenForBellePixelsMessages(callback) {
    try {
        if (!(await isSupported())) {
            throw new Error("Firebase Messaging is not supported.");
        }

        const app = getApp();
        messaging = messaging || getMessaging(app);

        return onMessage(messaging, callback);

    } catch (error) {
        console.error("Message listener error:", error);
        throw error;
    }
}
