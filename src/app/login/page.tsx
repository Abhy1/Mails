import Link from 'next/link';
import { Logo } from '@/components/logo';
import { LoginForm } from '@/components/login-form';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button
          variant="ghost"
          asChild
          className="absolute top-4 left-4 md:top-8 md:left-8"
        >
          <Link href="/">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Home
          </Link>
        </Button>
        <div className="mb-8 flex justify-center">
          <Logo isLink />
        </div>
        <h2 className="font-headline text-3xl font-bold text-center mb-2">
          Welcome Back
        </h2>
        <p className="text-center text-foreground/70 mb-8">
          Enter your credentials to access your secure inbox.
        </p>
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground mt-8">
          Don&apos;t have an account?{' '}
          <Button variant="link" asChild className="p-0 font-bold text-primary">
            <Link href="/signup">Sign up</Link>
          </Button>
        </p>
      </div>
    </div>
  );
}
