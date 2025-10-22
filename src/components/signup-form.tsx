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
  KeyRound,
  Mail,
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

const formSchema = z
  .object({
    name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
    email: z.string().email({ message: 'Please enter a valid email.' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters.' }),
    secretKey: z
      .string()
      .min(12, { message: 'Secret Key must be at least 12 characters.' }),
    confirmSecretKey: z.string(),
  })
  .refine((data) => data.secretKey === data.confirmSecretKey, {
    message: "Secret keys don't match",
    path: ['confirmSecretKey'],
  });

type Step = 'details' | 'key' | 'biometrics' | 'complete';

const stepOrder: Step[] = ['details', 'key', 'biometrics', 'complete'];
const totalSteps = stepOrder.length - 1;

export function SignupForm() {
  const [step, setStep] = useState<Step>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      secretKey: '',
      confirmSecretKey: '',
    },
    mode: 'onChange',
  });

  const onNextStep = async () => {
    const currentStepIndex = stepOrder.indexOf(step);
    if (step === 'details') {
      const isValid = await form.trigger(['name', 'email', 'password']);
      if (!isValid) return;
    }
    if (step === 'key') {
      const isValid = await form.trigger(['secretKey', 'confirmSecretKey']);
      if (!isValid) return;
    }
    if (currentStepIndex < totalSteps) {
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
    setIsSubmitting(true);
    const values = form.getValues();
    
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;

      // Now update the profile and create the Firestore document
      await updateProfile(user, { displayName: values.name });

      const userProfile = {
        uid: user.uid,
        name: values.name,
        email: values.email,
        secretKey: values.secretKey, // Use the user-provided key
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
      let description = 'An unexpected error occurred. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'This email address is already in use. Please try logging in instead.';
      } else if (error.message) {
        description = error.message;
      }
      
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: description,
      });
      setStep('details');
    } finally {
      setIsSubmitting(false);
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
            className="w-full absolute"
          >
            <Form {...form}>
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onNextStep(); }}>
                {step === 'details' && (
                  <>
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
                  </>
                )}

                {step === 'key' && (
                  <div className="space-y-4">
                    <div className="text-center">
                      <h3 className="font-headline text-2xl font-bold">
                        Create Your Secret Key
                      </h3>
                      <p className="text-muted-foreground">
                        This key is essential for decrypting your emails.
                        Choose something secure and memorable.
                      </p>
                    </div>
                     <FormField
                      control={form.control}
                      name="secretKey"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Secret Key</FormLabel>
                           <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Enter your secret key"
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
                      name="confirmSecretKey"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Secret Key</FormLabel>
                           <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Confirm your secret key"
                                {...field}
                                className="pl-10"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </form>
            </Form>

            {step === 'biometrics' && (
              <div className="text-center space-y-4">
                <h3 className="font-headline text-2xl font-bold">
                  Biometric Setup
                </h3>
                <p className="text-muted-foreground">
                  For an extra layer of security when accessing attachments.
                </p>
                <BiometricScanner onComplete={onNextStep} />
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
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Finalizing...' : 'Go to Dashboard'}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-between pt-2">
        <Button
          variant="outline"
          onClick={onPrevStep}
          disabled={currentStepIndex === 0 || step === 'complete' || isSubmitting}
        >
          <ArrowLeft className="mr-2" />
          Back
        </Button>
        {step !== 'complete' && step !== 'biometrics' && (
          <Button
            onClick={onNextStep}
            disabled={isSubmitting}
          >
            Next <ArrowRight className="ml-2" />
          </Button>
        )}
         {step === 'biometrics' && (
             <Button
                onClick={onNextStep}
                variant="secondary"
                disabled={isSubmitting}
            >
                Skip for now <ArrowRight className="ml-2" />
            </Button>
         )}
      </div>
    </div>
  );
}
