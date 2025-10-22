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
  AlertTriangle,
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

const MAX_ATTEMPTS_MANUAL = 1; // Give one manual try if auto-decrypt fails.

export function EmailViewClient({ email }: { email: Email }) {
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const [decryptedBody, setDecryptedBody] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(!email.isEncrypted);
  const [isDestroyed, setIsDestroyed] = useState(false);
  const [decryptionFailed, setDecryptionFailed] = useState(false);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [attachmentUnlocked, setAttachmentUnlocked] = useState(false);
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

  useEffect(() => {
    // Auto-decrypt if the user's secret key is available and the email is encrypted.
    // This is the primary decryption logic using the recipient's (the logged-in user's) own key.
    if (userProfile?.secretKey && email.isEncrypted && !isDecrypted && !isDestroyed && !decryptionFailed) {
        try {
            const plainText = simpleCipher(email.body, userProfile.secretKey);
            setDecryptedBody(plainText);
            setIsDecrypted(true);
            setDecryptionFailed(false);
            toast({
                title: 'Decryption Successful',
                description: 'Email content is now visible.',
            });
        } catch (e) {
            console.error("Automatic decryption failed:", e);
            setDecryptionFailed(true);
            toast({ 
                variant: 'destructive', 
                title: 'Automatic Decryption Failed', 
                description: 'The message may be corrupted or your stored key is incorrect.' 
            });
        }
    }
  }, [userProfile, email, isDecrypted, isDestroyed, toast, decryptionFailed]);


  const DecryptionGate = () => (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/50">
      <div className="w-full max-w-sm">
        <FileLock2 className="h-16 w-16 mx-auto text-primary mb-4" />
        <h2 className="text-2xl font-bold font-headline mb-2">
          This Email is Encrypted
        </h2>
        <p className="text-muted-foreground mb-6">
          Your secret key is being automatically applied to decrypt this message. Please wait.
        </p>
         <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="ml-4 text-muted-foreground">Decrypting...</p>
        </div>
      </div>
    </div>
  );

  const DecryptionFailedView = () => (
     <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-destructive/10">
      <div className="w-full max-w-sm">
        <AlertTriangle className="h-16 w-16 mx-auto text-destructive mb-4" />
        <h2 className="text-2xl font-bold font-headline text-destructive mb-2">
          Decryption Failed
        </h2>
        <p className="text-destructive/80 mb-6">
            We could not decrypt this message using the secret key stored in your profile. The message may be corrupted, or your key may be incorrect.
        </p>
        <Button variant="secondary" onClick={() => router.push('/dashboard/settings')}>
            Check Your Secret Key
        </Button>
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

  const router = require('next/navigation').useRouter();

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
      ) : decryptionFailed ? (
        <DecryptionFailedView />
      ) : (
        <DecryptionGate />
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
