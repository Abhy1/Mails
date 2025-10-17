'use client';

import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { EmailViewClient } from '@/components/email-view-client';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useDocument } from 'react-firebase-hooks/firestore';
import type { Email } from '@/lib/data';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function EmailViewPage() {
  const { id } = useParams() as { id: string };
  const firestore = useFirestore();
  const emailRef = firestore ? doc(firestore, 'emails', id) : null;

  const [emailSnapshot, loading, error] = useDocument(emailRef);

  const email = emailSnapshot?.exists() ? { id: emailSnapshot.id, ...emailSnapshot.data() } as Email : null;

  useEffect(() => {
    if (emailSnapshot && email && !email.isRead) {
      // It's safe to update here because emailSnapshot.ref is available
      updateDoc(emailSnapshot.ref, { isRead: true });
    }
  }, [email, emailSnapshot]);

  if (loading) {
    return (
        <div className="h-full flex flex-col">
            <header className="flex items-center p-4 border-b">
                <Skeleton className="h-10 w-10" />
                <div className="flex-1 min-w-0 ml-4">
                    <Skeleton className="h-6 w-3/4" />
                </div>
            </header>
            <div className="p-6 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-40 w-full" />
            </div>
      </div>
    );
  }

  if (!email || error) {
    if (error) {
      console.error("Error loading email:", error);
    }
    notFound();
  }

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/inbox">
            <ArrowLeft />
          </Link>
        </Button>
        <div className="flex-1 min-w-0 ml-4">
          <h1 className="text-lg font-bold font-headline truncate">
            {email.subject}
          </h1>
        </div>
      </header>
      <EmailViewClient email={email} />
    </div>
  );
}
