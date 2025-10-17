'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
import { mockUser } from '@/lib/data';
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

const formSchema = z.object({
  recipient: z.string().email(),
  subject: z.string().min(1, 'Subject cannot be empty.'),
  body: z.string(),
  isEncrypted: z.boolean(),
});

type RecipientStatus = {
  hasKey: boolean;
  prompt: string;
} | null;

export function ComposeForm() {
  const [isPending, startTransition] = useTransition();
  const [recipientStatus, setRecipientStatus] = useState<RecipientStatus>(null);
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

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
    if (form.getValues('isEncrypted') && recipientEmail) {
      startTransition(async () => {
        const status = await checkRecipientKey({
          recipientEmail,
          senderEmail: mockUser.email,
        });
        setRecipientStatus(status);
        if (!status.hasKey) {
          setShowDialog(true);
        }
      });
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log('Sending email:', values);
    toast({
      title: 'Email Sent!',
      description: `Your message to ${values.recipient} is on its way.`,
    });
    router.push('/dashboard/sent');
  }
  
  const handleDialogAction = (sendUnencrypted: boolean) => {
    if (sendUnencrypted) {
      form.setValue('isEncrypted', false);
    }
    setShowDialog(false);
  }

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
                    <AlertTitle>Recipient is Secure</AlertTitle>
                    <AlertDescription>
                      This recipient has a CryptMail key. Your message will be sent encrypted.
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
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel>Encrypt Message</FormLabel>
                  </FormItem>
                )}
              />
              <Button type="button" variant="outline" size="icon">
                <Paperclip className="h-4 w-4" />
                <span className="sr-only">Attach file</span>
              </Button>
            </div>
            <Button type="submit" disabled={isPending}>
              <Send className="mr-2" />
              Send Message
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
