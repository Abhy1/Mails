'use client';

import { Button } from '@/components/ui/button';
import { EmailList } from '@/components/email-list';
import { FilePenLine } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore } from '@/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Email } from '@/lib/data';

export default function InboxPage() {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const emailsRef = firestore ? collection(firestore, 'emails') : null;
  const emailsQuery = user && emailsRef ? query(emailsRef, where('recipient.email', '==', user.email), orderBy('date', 'desc')) : null;
  const [emailsSnapshot, loading, error] = useCollection(emailsQuery);

  const emails = emailsSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() } as Email)) || [];
  const unreadCount = emails.filter(e => !e.isRead).length;

  const showLoading = userLoading || loading;

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div>
          <h1 className="text-2xl font-bold font-headline">Inbox</h1>
          {showLoading ? (
            <Skeleton className="h-5 w-48 mt-1" />
          ) : (
            <p className="text-muted-foreground">
              You have {unreadCount} unread message{unreadCount !== 1 && 's'}.
            </p>
          )}
        </div>
        <Button asChild>
          <Link href="/dashboard/compose">
            <FilePenLine className="mr-2" />
            Compose
          </Link>
        </Button>
      </header>
      <div className="flex-1 overflow-y-auto">
        {showLoading ? (
            <div className="p-4 space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
        ) : error ? (
            <div className="p-4 text-destructive">Error loading emails: {error.message}</div>
        ) : (
            <EmailList emails={emails} />
        )}
      </div>
    </div>
  );
}
