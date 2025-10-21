// src/firebase/index.ts
import { type FirebaseOptions } from 'firebase/app';

// Re-export hooks and providers
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';

export const firebaseConfig: FirebaseOptions = {
  projectId: 'studio-1108289499-2d9c8',
  appId: '1:681131686035:web:1ebd46af3fedeb09e6b566',
  apiKey: 'AIzaSyAzZjAxFHorSoBV6Nj3uaZI9CrPcQ5GFxc',
  authDomain: 'studio-1108289499-2d9c8.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '681131686035',
};
