'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useMemo } from 'react';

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
  if (!context || !context.auth) {
    throw new Error('Auth not initialized. Make sure you are within a FirebaseProvider.');
  }
  return context.auth;
}

export function useFirestore() {
  const context = useFirebase();
  if (!context || !context.firestore) {
    throw new Error('Firestore not initialized. Make sure you are within a FirebaseProvider.');
  }
  return context.firestore;
}


interface FirebaseProviderProps {
  children: React.ReactNode;
  firebaseApp: FirebaseApp | undefined;
  auth: Auth | undefined;
  firestore: Firestore | undefined;
}

export function FirebaseProvider({
  children,
  firebaseApp,
  auth,
  firestore,
}: FirebaseProviderProps) {
  const value = useMemo(
    () => ({
      firebaseApp: firebaseApp || null,
      auth: auth || null,
      firestore: firestore || null,
    }),
    [firebaseApp, auth, firestore]
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}
