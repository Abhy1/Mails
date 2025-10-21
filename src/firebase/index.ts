'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth as getFirebaseAuth, type Auth } from 'firebase/auth';
import { getFirestore as getFirebaseFirestore, type Firestore } from 'firebase/firestore';

// Re-export hooks and providers
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';


let firebaseApp: FirebaseApp;

// --- IMPORTANT ---
// This configuration is automatically generated for your Firebase project.
const firebaseConfig = {
  "projectId": "studio-1108289499-2d9c8",
  "appId": "1:681131686035:web:1ebd46af3fedeb09e6b566",
  "apiKey": "AIzaSyAzZjAxFHorSoBV6Nj3uaZI9CrPcQ5GFxc",
  "authDomain": "studio-1108289499-2d9c8.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "681131686035"
};

// Initialize Firebase only on the client side
if (typeof window !== 'undefined') {
    if (getApps().length === 0) {
        if (!firebaseConfig.apiKey) {
            console.error("Firebase API Key is missing. Please check your configuration in src/firebase/index.ts");
        } else {
            firebaseApp = initializeApp(firebaseConfig);
        }
    } else {
        firebaseApp = getApps()[0];
    }
}

function getAuth(): Auth {
    if (!firebaseApp) {
        throw new Error("Firebase has not been initialized. Please check your configuration.");
    }
    return getFirebaseAuth(firebaseApp);
}

function getFirestore(): Firestore {
    if (!firebaseApp) {
        throw new Error("Firebase has not been initialized. Please check your configuration.");
    }
    return getFirebaseFirestore(firebaseApp);
}

// Export the initialized instances
export { firebaseApp, getAuth, getFirestore };
