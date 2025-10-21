'use client';

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Re-export hooks and providers
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';


let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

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


// Initialize Firebase only on the client side, and only if it hasn't been initialized yet.
if (typeof window !== 'undefined') {
  if (getApps().length === 0) {
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("AIza")) {
        firebaseApp = initializeApp(firebaseConfig);
    } else {
        console.error("Firebase API Key is missing or invalid. Please check your configuration in src/firebase/index.ts");
    }
  } else {
    firebaseApp = getApps()[0];
  }
}

// Ensure auth and firestore are initialized only if firebaseApp exists
// @ts-ignore
if (firebaseApp) {
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
}


// Export the initialized instances
export { firebaseApp, auth, firestore };
