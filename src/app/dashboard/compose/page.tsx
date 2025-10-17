import { ComposeForm } from '@/components/compose-form';
import { FilePenLine } from 'lucide-react';

export default function ComposePage() {
  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <h1 className="text-2xl font-bold font-headline flex items-center gap-2">
          <FilePenLine /> New Message
        </h1>
      </header>
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <ComposeForm />
      </div>
    </div>
  );
}
