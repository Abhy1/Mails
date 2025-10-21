
'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useMemo } from 'react';
import { getClientAuth, getClientFirestore } from '@/firebase';
import { getApp } from 'firebase/app';

interface FirebaseContextType {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useFirebaseApp() {
  return useFirebase().firebaseApp;
}

export function useAuth() {
  const { auth } = useFirebase();
  if (!auth) {
    // This check is mostly for safety; with the new setup, it shouldn't be hit.
    throw new Error('Auth not initialized. Make sure you are within a FirebaseProvider.');
  }
  return auth;
}

export function useFirestore() {
  const { firestore } = useFirebase();
  if (!firestore) {
    // This check is mostly for safety; with the new setup, it shouldn't be hit.
    throw new Error('Firestore not initialized. Make sure you are within a FirebaseProvider.');
  }
  return firestore;
}

interface FirebaseProviderProps {
  children: React.ReactNode;
}

export function FirebaseProvider({ children }: FirebaseProviderProps) {
  // These functions will now reliably return the initialized services.
  const auth = getClientAuth();
  const firestore = getClientFirestore();
  const firebaseApp = getApp();

  const value = useMemo(
    () => ({
      firebaseApp,
      auth,
      firestore,
    }),
    [auth, firestore, firebaseApp]
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}
