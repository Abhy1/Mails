import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { getEmailById } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';
import { EmailViewClient } from '@/components/email-view-client';

export default function EmailViewPage({ params }: { params: { id: string } }) {
  const email = getEmailById(params.id);

  if (!email) {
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
