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
import { notifySenderOfFailedAttempt } from '@/app/actions';

const MAX_DECRYPTION_ATTEMPTS = 3;

export function EmailViewClient({ email }: { email: Email }) {
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const [decryptedBody, setDecryptedBody] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(!email.isEncrypted);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [decryptionAttempts, setDecryptionAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [manualKey, setManualKey] = useState('');
  const [isAwaitingBiometrics, setIsAwaitingBiometrics] = useState(false);
  
  const { toast } = useToast();

  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');

  const isLoading = userLoading || profileLoading;

  useEffect(() => {
    // If the email is not encrypted, just show the body.
    if (email && !email.isEncrypted) {
      setDecryptedBody(email.body);
      setIsDecrypted(true);
    }
  }, [email]);

  const handleFailedAttempt = async (attemptType: 'key' | 'biometric') => {
    const newAttempts = decryptionAttempts + 1;
    setDecryptionAttempts(newAttempts);

    if (newAttempts >= MAX_DECRYPTION_ATTEMPTS) {
      setIsLocked(true);
      toast({
        variant: 'destructive',
        title: 'Access Locked',
        description: 'Too many failed decryption attempts. This email has been locked.',
      });
    }

    // Notify the sender of the failed attempt
    if (userProfile) {
        await notifySenderOfFailedAttempt({
            senderEmail: email.sender.email,
            recipientProfile: userProfile,
            emailSubject: email.subject,
            attemptType: attemptType,
        });
    }
  };

  const handleDecryptionAttempt = async () => {
    if (isLocked) {
      toast({ variant: 'destructive', title: 'Email Locked', description: 'You have exceeded the maximum number of attempts.' });
      return;
    }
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
        // This is a simple check. If the key is wrong, it will likely throw an error or produce gibberish.
        // A more robust system would include a checksum or marker in the original encrypted text.
        // For our purposes, we'll check for non-printable characters as a failure heuristic.
        if (/[^\x20-\x7E\n\r\t]/.test(plainText) && plainText.length > 0) {
           throw new Error('Decryption resulted in non-printable characters.');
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
            description: `The secret key is incorrect. ${MAX_DECRYPTION_ATTEMPTS - (decryptionAttempts + 1)} attempts remaining.`
        });
        await handleFailedAttempt('key');
    }
  }

  const handleScanComplete = async (success: boolean) => {
    if (success) {
        setShowBiometrics(false);
        if(isAwaitingBiometrics) {
            setIsDecrypted(true); // Show the decrypted body
            toast({
                title: 'Decryption Successful',
                description: 'Email content is now visible.',
            });
        }
    } else {
        // Biometric scan failed. Parent component handles notification.
        await handleFailedAttempt('biometric');
        if (decryptionAttempts + 1 < MAX_DECRYPTION_ATTEMPTS) {
            // Do not close the dialog if there are attempts left
        } else {
            // Close dialog if locked
            setShowBiometrics(false);
        }
    }
  };


  const DecryptionGate = () => (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/50">
      <div className="w-full max-w-sm">
        <FileLock2 className="h-16 w-16 mx-auto text-primary mb-4" />
        <h2 className="text-2xl font-bold font-headline mb-2">
          This Email is Encrypted
        </h2>
        
        {isLocked ? (
            <>
                <p className="text-destructive font-semibold mb-6">
                    Too many failed attempts. This email has been permanently locked for security reasons.
                </p>
                <Lock className="h-12 w-12 mx-auto text-destructive" />
            </>
        ) : (
             <>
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
                        disabled={isLocked}
                    />
                    <Button onClick={handleDecryptionAttempt} disabled={isLocked}>
                        <KeyRound className="mr-2" />
                        Decrypt
                    </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                    {MAX_DECRYPTION_ATTEMPTS - decryptionAttempts} attempts remaining.
                </p>
             </>
        )}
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
                <Button disabled>
                    <Lock className="mr-2 h-4 w-4" />
                    Attachment Unlocking Coming Soon
                </Button>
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
              Secret key accepted. Please complete the face scan to view the message.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <BiometricScanner
            onComplete={handleScanComplete}
            maxAttempts={MAX_DECRYPTION_ATTEMPTS}
          />
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
