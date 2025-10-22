
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Paperclip, Send, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useState, useTransition } from 'react';
import { checkRecipientKey } from '@/app/actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser, useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { UserProfile } from '@/lib/data';
import { simpleCipher } from '@/lib/utils';
import { useUserProfile } from '@/hooks/use-user-profile';

const formSchema = z.object({
  recipient: z.string().email(),
  subject: z.string().min(1, 'Subject cannot be empty.'),
  body: z.string(),
  isEncrypted: z.boolean(),
});

type RecipientStatus = {
  hasKey: boolean;
  prompt: string;
  recipientProfile?: UserProfile | null;
} | null;

export function ComposeForm() {
  const [isPending, startTransition] = useTransition();
  const [recipientStatus, setRecipientStatus] = useState<RecipientStatus>(null);
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: userLoading } = useUser();
  const { userProfile, loading: profileLoading } = useUserProfile(user?.uid);
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipient: '',
      subject: '',
      body: '',
      isEncrypted: true,
    },
  });

  const handleRecipientBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const recipientEmail = e.target.value;
    if (form.getValues('isEncrypted') && recipientEmail && user?.email) {
      startTransition(async () => {
        setRecipientStatus(null);
        const status = await checkRecipientKey({
          recipientEmail,
          senderEmail: user.email!,
        });
        setRecipientStatus(status);
        if (!status.hasKey) {
          setShowDialog(true);
        }
      });
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !user.email) {
      toast({ variant: 'destructive', title: 'You must be logged in to send an email.' });
      return;
    }
    
    if (values.isEncrypted && !userProfile?.secretKey) {
      toast({ variant: 'destructive', title: 'Cannot send encrypted email', description: 'You do not have a secret key configured.' });
      return;
    }
  
    // Encrypt with the SENDER's key. The recipient will decrypt with their own key.
    const bodyToSave = values.isEncrypted && userProfile
      ? simpleCipher(values.body, userProfile.secretKey)
      : values.body;

    try {
      const emailsCollection = collection(firestore, 'emails');
      await addDoc(emailsCollection, {
        sender: {
          name: userProfile?.name || user.displayName || user.email,
          email: user.email,
        },
        recipient: {
          name: recipientStatus?.recipientProfile?.name || values.recipient, 
          email: values.recipient,
        },
        subject: values.subject,
        body: bodyToSave,
        date: serverTimestamp(),
        isRead: false,
        isEncrypted: values.isEncrypted,
        attachment: null,
      });

      toast({
        title: 'Email Sent!',
        description: `Your message to ${values.recipient} is on its way.`,
      });
      router.push('/dashboard/sent');
    } catch (error) {
      console.error("Error sending email:", error);
      toast({ variant: 'destructive', title: 'Failed to send email', description: 'Please try again.' });
    }
  }
  
  const handleDialogAction = (sendUnencrypted: boolean) => {
    if (sendUnencrypted) {
      form.setValue('isEncrypted', false);
    }
    setShowDialog(false);
  }

  const isLoading = isPending || userLoading || profileLoading || form.formState.isSubmitting;

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="recipient"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recipient</FormLabel>
                <FormControl>
                  <Input
                    placeholder="friend@example.com"
                    {...field}
                    onBlur={handleRecipientBlur}
                  />
                </FormControl>
                <FormMessage />
                {isPending && <p className='text-sm text-muted-foreground'>Checking recipient status...</p>}
                {recipientStatus && recipientStatus.hasKey && (
                  <Alert variant="default" className="mt-2 border-green-500 text-green-700">
                    <ShieldCheck className="h-4 w-4 !text-green-500" />
                    <AlertTitle>Recipient is Ready for Encryption</AlertTitle>
                    <AlertDescription>
                      This recipient has a CryptMail account. The message will be encrypted.
                    </AlertDescription>
                  </Alert>
                )}
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <Input placeholder="Project Update" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="body"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Type your secure message here..."
                    className="min-h-[200px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <FormField
                control={form.control}
                name="isEncrypted"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={(checked) => {
                            field.onChange(checked);
                            if (!checked) {
                                setRecipientStatus(null);
                            } else {
                                const recipientEmail = form.getValues('recipient');
                                if (recipientEmail && user?.email) {
                                    handleRecipientBlur({ target: { value: recipientEmail } } as React.FocusEvent<HTMLInputElement>);
                                }
                            }
                        }}
                        disabled={profileLoading}
                      />
                    </FormControl>
                    <FormLabel>Encrypt Message</FormLabel>
                  </FormItem>
                )}
              />
              <Button type="button" variant="outline" size="icon" disabled>
                <Paperclip className="h-4 w-4" />
                <span className="sr-only">Attach file (coming soon)</span>
              </Button>
            </div>
            <Button type="submit" disabled={isLoading}>
              {form.formState.isSubmitting ? 'Sending...' : <><Send className="mr-2" /> Send Message</>}
            </Button>
          </div>
        </form>
      </Form>
      
      {recipientStatus && !recipientStatus.hasKey && (
        <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="text-amber-500" />
                Recipient Not Secure
              </AlertDialogTitle>
              <AlertDialogDescription>
                {recipientStatus.prompt}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => handleDialogAction(false)}>Invite & Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDialogAction(true)}>Send Unencrypted</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}
