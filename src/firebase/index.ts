
'use client';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Re-export hooks and providers for convenience
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';
export * from './provider';

// Your web app's Firebase configuration
export const firebaseConfig = {
  projectId: 'studio-1108289499-2d9c8',
  appId: '1:681131686035:web:1ebd46af3fedeb09e6b566',
  apiKey: 'AIzaSyAzZjAxFHorSoBV6Nj3uaZI9CrPcQ5GFxc',
  authDomain: 'studio-1108289499-2d9c8.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '681131686035',
};

// Initialize Firebase for client-side
function getClientFirebaseApp(): FirebaseApp {
    if (getApps().length) {
        return getApp();
    }
    
    const app = initializeApp(firebaseConfig);
    return app;
}

// Getter functions for client-side services
export function getClientAuth(): Auth {
    return getAuth(getClientFirebaseApp());
}

export function getClientFirestore(): Firestore {
    return getFirestore(getClientFirebaseApp());
}
