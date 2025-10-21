// IMPORTANT: This file is client-side only. Do not import it into server-side code.
'use client';

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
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
// This function ensures that Firebase is initialized only once.
function getClientFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp();
  }

  const app = initializeApp(firebaseConfig);
  return app;
}

let auth: Auth | null = null;
let firestore: Firestore | null = null;
let firebaseApp: FirebaseApp | null = null;

// Getter functions for client-side services
// These functions ensure that services are created only once and only on the client.
export function getClientAuth(): Auth {
  if (!auth) {
    auth = getAuth(getClientFirebaseApp());
  }
  return auth;
}

export function getClientFirestore(): Firestore {
  if (!firestore) {
    firestore = getFirestore(getClientFirebaseApp());
  }
  return firestore;
}
