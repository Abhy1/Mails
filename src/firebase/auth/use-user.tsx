'use client';

import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';

const AUTH_ROUTES = ['/login', '/signup'];
const PUBLIC_ROUTES = ['/'];

export function useUser() {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (loading) return;

    const isAuthRoute = AUTH_ROUTES.includes(pathname);
    const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

    if (!user && !isAuthRoute && !isPublicRoute) {
      // If user is not logged in and not on a public/auth page, redirect to login.
      router.push('/login');
    } else if (user && isAuthRoute) {
      // If user is logged in and on an auth page, redirect to dashboard.
      router.push('/dashboard');
    }
  }, [user, loading, router, pathname]);

  return { user, loading };
}
