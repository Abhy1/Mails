'use client';

import { useEffect, useState } from 'react';
import type { UserProfile } from '@/lib/data';
import { doc, onSnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

export function useUserProfile(uid: string | undefined) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      setUserProfile(null);
      return;
    }

    setLoading(true);
    const userDocRef = doc(firestore, 'users', uid);

    const unsubscribe = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          setUserProfile(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching user profile:', error);
        setUserProfile(null);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [uid, firestore]);

  return { userProfile, loading };
}
