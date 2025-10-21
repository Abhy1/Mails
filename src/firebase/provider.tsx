// src/firebase/provider.tsx
'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useMemo } from 'react';
// Import the already initialized instances
import { firebaseApp, auth as initializedAuth, firestore as initializedFirestore } from '@/firebase';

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
    // This error should now realistically never be hit on the client
    // because the auth object is initialized before the provider renders.
    throw new Error('Auth not initialized. Make sure you are within a FirebaseProvider.');
  }
  return auth;
}

export function useFirestore() {
  const context = useFirebase();
  const firestore = context?.firestore;
  if (!firestore) {
    // This error should also not be hit on the client.
    throw new Error('Firestore not initialized. Make sure you are within a FirebaseProvider.');
  }
  return context.firestore;
}


interface FirebaseProviderProps {
  children: React.ReactNode;
}

export function FirebaseProvider({
  children,
}: FirebaseProviderProps) {
  
  // The value now simply uses the pre-initialized instances.
  // The `useMemo` with an empty dependency array ensures this is created only once.
  const value = useMemo(
    () => ({
        firebaseApp: firebaseApp,
        auth: initializedAuth,
        firestore: initializedFirestore,
      }),
    []
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}
