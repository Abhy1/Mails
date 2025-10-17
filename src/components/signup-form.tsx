'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCopy,
  KeyRound,
  Mail,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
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
import { Progress } from '@/components/ui/progress';
import { BiometricScanner } from '@/components/biometric-scanner';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters.' }),
});

type Step = 'details' | 'key' | 'biometrics' | 'complete';

const stepOrder: Step[] = ['details', 'key', 'biometrics', 'complete'];
const totalSteps = stepOrder.length - 1;

// Simple key generation for demonstration. Replace with a secure method.
const generateSimpleKey = () => 'secret-' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);

export function SignupForm() {
  const [step, setStep] = useState<Step>('details');
  const [secretKey, setSecretKey] = useState('');
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', password: '' },
    mode: 'onChange',
  });

  const generateKey = () => {
    const newKey = generateSimpleKey();
    setSecretKey(newKey);
    toast({
      title: 'Secret Key Generated!',
      description: 'Your unique secret key has been created.',
    });
  };

  const copyKey = () => {
    navigator.clipboard.writeText(secretKey);
    toast({
      title: 'Key Copied!',
      description: 'Your secret key has been copied to the clipboard.',
    });
  };

  const onNextStep = async () => {
    if (step === 'details') {
      const isValid = await form.trigger();
      if (!isValid) return;
    }
    const currentStepIndex = stepOrder.indexOf(step);
    if (currentStepIndex < totalSteps) {
      if (step === 'details' && !secretKey) {
        generateKey();
      }
      setStep(stepOrder[currentStepIndex + 1]);
    }
  };

  const onPrevStep = () => {
    const currentStepIndex = stepOrder.indexOf(step);
    if (currentStepIndex > 0) {
      setStep(stepOrder[currentStepIndex - 1]);
    }
  };

  const onComplete = async () => {
    const values = form.getValues();
    if (!secretKey) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please generate a secret key before completing setup.',
      });
      return;
    }
    
    try {
      form.formState.isSubmitting = true;
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;

      // 2. Update Auth profile display name
      await updateProfile(user, { displayName: values.name });

      // 3. Store user profile in Firestore
      const userProfile = {
        uid: user.uid,
        name: values.name,
        email: values.email,
        secretKey: secretKey,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(firestore, 'users', user.uid), userProfile);

      toast({
        title: 'Setup Complete!',
        description: 'Welcome to CryptMail. Redirecting to your dashboard...',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Signup failed:', error);
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description:
          error.code === 'auth/email-already-in-use'
            ? 'This email is already registered.'
            : 'An error occurred. Please try again.',
      });
       // If signup fails, go back to the details step to allow user to correct info
      setStep('details');
    } finally {
        form.formState.isSubmitting = false;
    }
  };

  const currentStepIndex = stepOrder.indexOf(step);
  const progressValue = ((currentStepIndex + 1) / (totalSteps+1)) * 100;

  const formVariants: Variants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <div className="space-y-6">
      <Progress value={progressValue} className="h-2" />
      <div className="relative min-h-[350px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {step === 'details' && (
              <Form {...form}>
                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onNextStep(); }}>
                   <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <div className="relative">
                          <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <FormControl>
                            <Input placeholder="Alex Doe" {...field} className="pl-10" />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <FormControl>
                            <Input
                              placeholder="you@example.com"
                              {...field}
                              className="pl-10"
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <div className="relative">
                          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                              className="pl-10"
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            )}

            {step === 'key' && (
              <div className="text-center space-y-4">
                <h3 className="font-headline text-2xl font-bold">
                  Your Secret Key
                </h3>
                <p className="text-muted-foreground">
                  This key is essential for decrypting your emails. Store it
                  safely.
                </p>
                {secretKey ? (
                  <div className="p-4 bg-muted rounded-lg font-mono text-center break-all relative">
                    {secretKey}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={copyKey}
                      className="absolute top-2 right-2 h-8 w-8"
                    >
                      <ClipboardCopy className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button onClick={generateKey} className="w-full" size="lg">
                    <Sparkles className="mr-2" />
                    Generate My Key
                  </Button>
                )}
                 <Button onClick={generateKey} variant="link" size="sm">
                    Generate New Key
                </Button>
              </div>
            )}

            {step === 'biometrics' && (
              <div className="text-center space-y-4">
                <h3 className="font-headline text-2xl font-bold">
                  Biometric Setup
                </h3>
                <p className="text-muted-foreground">
                  For an extra layer of security when accessing attachments.
                </p>
                <BiometricScanner onComplete={() => onNextStep()} />
              </div>
            )}

            {step === 'complete' && (
              <div className="text-center space-y-4 flex flex-col items-center">
                <h3 className="font-headline text-2xl font-bold">
                  You&apos;re All Set!
                </h3>
                <p className="text-muted-foreground">
                  Your CryptMail account is ready.
                </p>
                <Button
                  onClick={onComplete}
                  className="w-full max-w-xs"
                  size="lg"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? 'Finalizing...' : 'Go to Dashboard'}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={onPrevStep}
          disabled={currentStepIndex === 0 || step === 'complete' || form.formState.isSubmitting}
        >
          <ArrowLeft className="mr-2" />
          Back
        </Button>
        {step !== 'complete' && step !== 'biometrics' && (
          <Button
            onClick={onNextStep}
            disabled={(step === 'key' && !secretKey) || (step === 'details' && !form.formState.isValid) || form.formState.isSubmitting}
          >
            Next <ArrowRight className="ml-2" />
          </Button>
        )}
         {step === 'biometrics' && (
             <Button
                onClick={onNextStep}
                variant="secondary"
                disabled={form.formState.isSubmitting}
            >
                Skip for now <ArrowRight className="ml-2" />
            </Button>
         )}
      </div>
    </div>
  );
}
