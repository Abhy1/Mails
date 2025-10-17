import { EmailList } from '@/components/email-list';
import { mockSentEmails } from '@/lib/data';
import { Send } from 'lucide-react';

export default function SentPage() {
  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div>
          <h1 className="text-2xl font-bold font-headline flex items-center gap-2">
            <Send /> Sent
          </h1>
          <p className="text-muted-foreground">
            A record of your outgoing mail.
          </p>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        <EmailList emails={mockSentEmails} />
      </div>
    </div>
  );
}
