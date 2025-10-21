// src/firebase/index.ts
'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Re-export hooks and providers
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';


let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

export const firebaseConfig = {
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
            auth = getAuth(firebaseApp);
            firestore = getFirestore(firebaseApp);
        }
    } else {
        firebaseApp = getApps()[0];
        auth = getAuth(firebaseApp);
        firestore = getFirestore(firebaseApp);
    }
}

function getClientAuth(): Auth {
    if (!auth) {
        // This will only happen on the server, which is expected.
        // On the client, auth is guaranteed to be initialized by the check above.
        throw new Error("Firebase auth is not initialized. This should not happen on the client.");
    }
    return auth;
}

function getClientFirestore(): Firestore {
     if (!firestore) {
        // This will only happen on the server.
        throw new Error("Firebase firestore is not initialized. This should not happen on the client.");
    }
    return firestore;
}


// Export the initialized instances
export { firebaseApp, getClientAuth, getClientFirestore };