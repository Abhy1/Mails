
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

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};


// Initialize Firebase only on the client side, and only if it hasn't been initialized yet.
// This is a more robust way to handle initialization in Next.js
if (typeof window !== 'undefined' && getApps().length === 0) {
    if (!firebaseConfig.apiKey) {
        console.error("Firebase API Key is missing. Please check your .env file.");
    } else {
        firebaseApp = initializeApp(firebaseConfig);
    }
} else if (getApps().length > 0) {
    firebaseApp = getApps()[0];
}

// Ensure auth and firestore are initialized only if firebaseApp exists
// @ts-ignore
if (firebaseApp) {
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
}


// Export the initialized instances
export { firebaseApp, auth, firestore };
