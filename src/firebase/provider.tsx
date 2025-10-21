'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useMemo } from 'react';
import { firebaseApp, auth as initializedAuth, firestore as initializedFirestore } from '@/firebase';

interface FirebaseContextType {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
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
  const app = useFirebase().firebaseApp;
  if (!app) throw new Error('Firebase App not initialized.');
  return app;
}

export function useAuth() {
  const { auth } = useFirebase();
  if (!auth) throw new Error('Auth not initialized.');
  return auth;
}

export function useFirestore() {
  const { firestore } = useFirebase();
  if (!firestore) throw new Error('Firestore not initialized.');
  return firestore;
}

interface FirebaseProviderProps {
  children: React.ReactNode;
}

export function FirebaseProvider({ children }: FirebaseProviderProps) {
  const value = useMemo(
    () => ({
      firebaseApp,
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
