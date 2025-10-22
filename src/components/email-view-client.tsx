'use client';

import { useState, useEffect } from 'react';
import type { Email } from '@/lib/data';
import { format, toDate } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Lock,
  Unlock,
  Paperclip,
  Flame,
  FileLock2,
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

const MAX_ATTEMPTS = 3;

export function EmailViewClient({ email }: { email: Email }) {
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const [decryptedBody, setDecryptedBody] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(!email.isEncrypted);
  const [isDestroyed, setIsDestroyed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [attachmentUnlocked, setAttachmentUnlocked] = useState(false);
  const { toast } = useToast();
  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');

  const isLoading = userLoading || profileLoading;

  useEffect(() => {
    if (email && !email.isEncrypted) {
      setDecryptedBody(email.body);
      setIsDecrypted(true);
    }
  }, [email]);

  useEffect(() => {
    // Auto-decrypt if the user's secret key is available and the email is encrypted
    if (userProfile?.secretKey && email.isEncrypted && !isDecrypted && !isDestroyed) {
        handleDecrypt(userProfile.secretKey, true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile, email, isDecrypted, isDestroyed]);


  const handleDecrypt = (key: string, isAutoDecrypt = false) => {
    if (!key) {
      if (!isAutoDecrypt) {
        toast({ variant: 'destructive', title: 'Cannot decrypt', description: 'Your secret key is required.' });
      }
      return;
    }

    try {
      const plainText = simpleCipher(email.body, key);
      setDecryptedBody(plainText);
      setIsDecrypted(true);
      if (!isAutoDecrypt) {
        toast({
            title: 'Decryption Successful',
            description: 'Email content is now visible.',
        });
      }
    } catch (e) {
        setAttempts(attempts + 1);
        if (!isAutoDecrypt) {
            toast({ variant: 'destructive', title: 'Decryption Failed', description: 'The secret key is incorrect or the message is corrupted.' });
        }
        if (attempts + 1 >= MAX_ATTEMPTS) {
            setIsDestroyed(true);
            toast({
                variant: 'destructive',
                title: 'Email Destroyed',
                description: 'Too many failed decryption attempts. This email has been permanently deleted.',
            });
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
        <p className="text-muted-foreground mb-6">
          Your secret key is required to view this message. It is being automatically applied. If decryption fails, you may be prompted to enter it manually.
        </p>
         <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="ml-4 text-muted-foreground">Decrypting...</p>
        </div>
        <p className="text-sm text-destructive mt-4 h-5">
          {attempts > 0 && `Failed attempts: ${attempts}/${MAX_ATTEMPTS}`}
        </p>
      </div>
    </div>
  );

  const ManualDecryptionGate = () => (
     <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/50">
      <div className="w-full max-w-sm">
        <FileLock2 className="h-16 w-16 mx-auto text-primary mb-4" />
        <h2 className="text-2xl font-bold font-headline mb-2">
          Manual Decryption Required
        </h2>
        <p className="text-muted-foreground mb-6">
            Automatic decryption failed. Please enter your secret key to view this message.
        </p>
        <div className="flex gap-2">
          <Input
            type="password"
            placeholder="Your secret key..."
            value={userProfile?.secretKey || ''}
            onChange={(e) => handleDecrypt(e.target.value)}
            className="flex-1"
            readOnly // Making this read-only as we use a button to trigger decryption with the profile key.
          />
          <Button onClick={() => userProfile && handleDecrypt(userProfile.secretKey)}>
            <Unlock className="mr-2" />
            Decrypt
          </Button>
        </div>
        <p className="text-sm text-destructive mt-4 h-5">
          {`Failed attempts: ${attempts}/${MAX_ATTEMPTS}`}
        </p>
      </div>
    </div>
  )

  const DestroyedView = () => (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-destructive/10">
      <Flame className="h-16 w-16 mx-auto text-destructive mb-4" />
      <h2 className="text-2xl font-bold font-headline text-destructive mb-2">
        Email Destroyed
      </h2>
      <p className="text-destructive/80">
        This email was permanently deleted due to multiple failed decryption
        attempts.
      </p>
    </div>
  );

  if (isDestroyed) {
    return <DestroyedView />;
  }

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
                <Button onClick={() => setShowBiometrics(true)}>
                    <Lock className="mr-2 h-4 w-4" />
                    Scan Face to Unlock Attachment
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        attempts > 0 ? <ManualDecryptionGate /> : <DecryptionGate />
      )}
      <AlertDialog open={showBiometrics} onOpenChange={setShowBiometrics}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Biometric Verification</AlertDialogTitle>
            <AlertDialogDescription>
              A face scan is required to access this secure attachment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <BiometricScanner
            onComplete={() => {
              setAttachmentUnlocked(true);
              setShowBiometrics(false);
              toast({ title: 'Attachment Unlocked!' });
            }}
          />
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
