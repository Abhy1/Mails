'use client';

import { useState, useEffect } from 'react';
import type { Email } from '@/lib/data';
import { format, toDate } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Lock,
  Paperclip,
  FileLock2,
  ScanFace,
  KeyRound,
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';
import { BiometricScanner } from './biometric-scanner';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog';
import { useUser } from '@/firebase';
import { simpleCipher } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';
import { useUserProfile } from '@/hooks/use-user-profile';
import { useRouter } from 'next/navigation';

export function EmailViewClient({ email }: { email: Email }) {
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const [decryptedBody, setDecryptedBody] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(!email.isEncrypted);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [attachmentUnlocked, setAttachmentUnlocked] = useState(false);
  const [decryptionPurpose, setDecryptionPurpose] = useState<'body' | 'attachment'>('body');
  const [manualKey, setManualKey] = useState('');
  const [isAwaitingBiometrics, setIsAwaitingBiometrics] = useState(false);
  
  const { toast } = useToast();
  const router = useRouter();

  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');

  const isLoading = userLoading || profileLoading;

  useEffect(() => {
    // If the email is not encrypted, just show the body.
    if (email && !email.isEncrypted) {
      setDecryptedBody(email.body);
      setIsDecrypted(true);
    }
  }, [email]);


  const handleDecryptionAttempt = () => {
    if (!manualKey) {
        toast({
            variant: 'destructive',
            title: 'No Key Entered',
            description: 'Please enter your secret key to decrypt the message.',
        });
        return;
    }

    try {
        const plainText = simpleCipher(email.body, manualKey);

        // This is a simple check to see if decryption was successful.
        // A more robust implementation might look for specific plaintext markers.
        // If the output is gibberish, it probably failed. This simple check
        // for non-printable characters is a heuristic.
        if (plainText.includes('')) {
             throw new Error('Decryption resulted in invalid characters.');
        }

        // Key is correct, now wait for biometrics
        setDecryptedBody(plainText); // Store the decrypted text temporarily
        setIsAwaitingBiometrics(true);
        setShowBiometrics(true);

    } catch (e) {
        console.error("Decryption failed:", e);
        toast({ 
            variant: 'destructive', 
            title: 'Decryption Failed', 
            description: 'The secret key is incorrect or the message is corrupted.' 
        });
    }
  }

  const handleScanComplete = () => {
    setShowBiometrics(false);
    if (decryptionPurpose === 'body') {
        if(isAwaitingBiometrics) {
            setIsDecrypted(true); // Show the decrypted body
            toast({
                title: 'Decryption Successful',
                description: 'Email content is now visible.',
            });
        }
    } else {
        setAttachmentUnlocked(true);
        toast({ title: 'Attachment Unlocked!' });
    }
  };


  const DecryptionGate = () => (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/50">
      <div className="w-full max-w-sm">
        <FileLock2 className="h-16 w-16 mx-auto text-primary mb-4" />
        <h2 className="text-2xl font-bold font-headline mb-2">
          This Email is Encrypted
        </h2>
        <p className="text-muted-foreground mb-6">
          Enter your secret key to begin decryption. A biometric scan will be required as a second step.
        </p>
         <div className="flex w-full max-w-sm items-center space-x-2">
            <Input
              type="password"
              placeholder="Enter your secret key..."
              value={manualKey}
              onChange={(e) => setManualKey(e.target.value)}
              className="font-mono"
            />
            <Button onClick={handleDecryptionAttempt}>
                <KeyRound className="mr-2" />
                Decrypt
            </Button>
        </div>
      </div>
    </div>
  );

  const displayDate = email.date ? (email.date as any).toDate ? (email.date as any).toDate() : new Date(email.date) : new Date();

  return (
    <>
      <div className="p-6 border-b flex items-center gap-4">
        <Avatar className="h-12 w-12">
          {userAvatar && (
            <AvatarImage
              src={userAvatar.imageUrl}
              alt={email.sender.name}
              data-ai-hint={userAvatar.imageHint}
            />
          )}
          <AvatarFallback>
            {email.sender.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-semibold">{email.sender.name}</p>
          <p className="text-sm text-muted-foreground">
            From: {email.sender.email}
          </p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <p>{format(displayDate, 'PPpp')}</p>
        </div>
      </div>
      {isLoading ? (
        <div className="p-6 space-y-4">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-8 w-1/2" />
        </div>
      ) : isDecrypted ? (
        <div className="flex-1 p-6 prose max-w-none dark:prose-invert">
          <p>{decryptedBody}</p>
          {email.attachment && (
            <div className="mt-8 border-t pt-4">
              <h3 className="font-semibold mb-2">Attachment</h3>
              {attachmentUnlocked ? (
                 <a href="#" className="flex items-center gap-2 text-primary hover:underline">
                    <Paperclip className="h-4 w-4" />
                    <span>{email.attachment.name} ({email.attachment.size})</span>
                 </a>
              ): (
                <Button onClick={() => {
                  setDecryptionPurpose('attachment');
                  setShowBiometrics(true);
                }}>
                    <Lock className="mr-2 h-4 w-4" />
                    Scan Face to Unlock Attachment
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        <DecryptionGate />
      )}
      <AlertDialog open={showBiometrics} onOpenChange={setShowBiometrics}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Biometric Verification</AlertDialogTitle>
            <AlertDialogDescription>
             {decryptionPurpose === 'body' 
                ? "Secret key accepted. Please complete the face scan to view the message."
                : "A face scan is required to access this secure attachment."
             }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <BiometricScanner
            onComplete={handleScanComplete}
          />
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
