import { Button } from '@/components/ui/button';
import { EmailList } from '@/components/email-list';
import { mockEmails } from '@/lib/data';
import { FilePenLine } from 'lucide-react';
import Link from 'next/link';

export default function InboxPage() {
  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div>
          <h1 className="text-2xl font-bold font-headline">Inbox</h1>
          <p className="text-muted-foreground">
            You have {mockEmails.filter((e) => !e.isRead).length} unread
            messages.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/compose">
            <FilePenLine className="mr-2" />
            Compose
          </Link>
        </Button>
      </header>
      <div className="flex-1 overflow-y-auto">
        <EmailList emails={mockEmails} />
      </div>
    </div>
  );
}
