'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/dashboard-nav';
import { useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If loading is finished and there's no user, redirect to login
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // While loading, show a skeleton layout
  if (loading || !user) {
    return (
      <div className="flex min-h-svh w-full bg-background">
        <div className="hidden md:flex flex-col w-64 border-r p-2">
            <div className="flex flex-col gap-2 p-2">
                <Skeleton className="h-10 w-40" />
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-auto p-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
            <div className="flex flex-col gap-2 p-2">
                <Skeleton className="h-[1px] w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-14 w-full" />
            </div>
        </div>
        <main className="flex-1 p-4">
            <Skeleton className="h-full w-full" />
        </main>
      </div>
    );
  }

  // Once loaded and user is confirmed, show the real layout
  return (
    <SidebarProvider>
      <Sidebar>
        <DashboardNav />
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
