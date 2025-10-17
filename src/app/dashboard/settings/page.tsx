'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { mockUser } from '@/lib/data';
import { ClipboardCopy, KeyRound, Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
    const { toast } = useToast();

    const copyKey = () => {
        navigator.clipboard.writeText(mockUser.secretKey);
        toast({
          title: 'Key Copied!',
          description: 'Your secret key has been copied to the clipboard.',
        });
      };

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div>
          <h1 className="text-2xl font-bold font-headline flex items-center gap-2">
            <SettingsIcon /> Settings
          </h1>
          <p className="text-muted-foreground">Manage your account settings.</p>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6">
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><KeyRound /> Your Secret Key</CardTitle>
                <CardDescription>This key is required by others to send you encrypted emails, and for you to decrypt them. Keep it safe and do not share it publicly.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2">
                    <Input readOnly value={mockUser.secretKey} className="font-mono"/>
                    <Button variant="outline" size="icon" onClick={copyKey}>
                        <ClipboardCopy className="h-4 w-4"/>
                    </Button>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
