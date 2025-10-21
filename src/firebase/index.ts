// src/firebase/index.ts
'use client';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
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

// Initialize Firebase App and services
let firebaseApp: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

// This code will only run on the client
if (typeof window !== 'undefined' && getApps().length === 0) {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  firestore = getFirestore(firebaseApp);
} else if (typeof window !== 'undefined') {
  firebaseApp = getApps()[0];
  auth = getAuth(firebaseApp);
  firestore = getFirestore(firebaseApp);
}

export { firebaseApp, auth, firestore };
