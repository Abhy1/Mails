'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ClipboardCopy, KeyRound, Settings as SettingsIcon, Eye, EyeOff } from 'lucide-react';
import { useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserProfile } from '@/hooks/use-user-profile';
import { useState } from 'react';

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  
  const isLoading = userLoading || profileLoading;

  const copyKey = () => {
    if (userProfile?.secretKey) {
      navigator.clipboard.writeText(userProfile.secretKey);
      toast({
        title: 'Key Copied!',
        description: 'Your secret key has been copied to the clipboard.',
      });
    }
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
                {isLoading ? (
                    <div className="flex gap-2">
                        <Skeleton className="h-10 flex-1" />
                        <Skeleton className="h-10 w-10" />
                        <Skeleton className="h-10 w-10" />
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <Input 
                          readOnly 
                          value={userProfile?.secretKey || 'No key found'} 
                          className="font-mono"
                          type={isKeyVisible ? 'text' : 'password'}
                        />
                        <Button variant="outline" size="icon" onClick={() => setIsKeyVisible(!isKeyVisible)} disabled={!userProfile?.secretKey}>
                            {isKeyVisible ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                            <span className="sr-only">{isKeyVisible ? 'Hide key' : 'Show key'}</span>
                        </Button>
                        <Button variant="outline" size="icon" onClick={copyKey} disabled={!userProfile?.secretKey}>
                            <ClipboardCopy className="h-4 w-4"/>
                            <span className="sr-only">Copy key</span>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
