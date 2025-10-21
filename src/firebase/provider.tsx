'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useMemo } from 'react';
import { firebaseApp as app, getClientAuth, getClientFirestore } from '@/firebase';

// Define the context shape
interface FirebaseContextType {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
}

// Create the context with a default value of null
const FirebaseContext = createContext<FirebaseContextType | null>(null);

// Custom hook to use the Firebase context
export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useFirebaseApp() {
  const context = useFirebase();
  return context?.firebaseApp ?? null;
}

export function useAuth() {
  const context = useFirebase();
  const auth = context?.auth;
  if (!auth) {
    throw new Error('Auth not initialized. Make sure you are within a FirebaseProvider and that Firebase is configured correctly.');
  }
  return auth;
}

export function useFirestore() {
  const context = useFirebase();
  const firestore = context?.firestore;
  if (!firestore) {
    throw new Error('Firestore not initialized. Make sure you are within a FirebaseProvider and that Firebase is configured correctly.');
  }
  return context.firestore;
}


interface FirebaseProviderProps {
  children: React.ReactNode;
}

export function FirebaseProvider({
  children,
}: FirebaseProviderProps) {
  
  const value = useMemo(
    () => {
      // app, getClientAuth, and getClientFirestore are already initialized/available on client-side
      const appInstance = app; 
      return {
        firebaseApp: appInstance,
        auth: appInstance ? getClientAuth() : null,
        firestore: appInstance ? getClientFirestore() : null,
      }
    },
    []
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}
