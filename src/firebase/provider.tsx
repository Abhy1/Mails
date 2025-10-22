'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState } from 'react';
import { getFirebaseApp } from '@/firebase';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

interface FirebaseContextType {
  auth: Auth;
  firestore: Firestore;
  firebaseApp: FirebaseApp;
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useAuth() {
  return useFirebase().auth;
}

export function useFirestore() {
  return useFirebase().firestore;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  // Use state to hold the initialized services
  const [services, setServices] = useState<FirebaseContextType | null>(null);

  useEffect(() => {
    // Initialize services on the client side
    const app = getFirebaseApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    setServices({ auth, firestore, firebaseApp: app });
  }, []);

  // Render a loading state or null until services are initialized
  if (!services) {
    return null; // Or a loading spinner
  }

  // Once initialized, provide the services to the rest of the app
  return (
    <FirebaseContext.Provider value={services}>
      {children}
    </FirebaseContext.Provider>
  );
}
