import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 md:px-6">
        <Logo />
      </header>
      <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <div className="relative mb-8">
          <div className="absolute -inset-2">
            <div className="w-full h-full max-w-sm mx-auto lg:mx-0 opacity-30 blur-lg bg-gradient-to-r from-primary via-accent to-primary"></div>
          </div>
          <h1 className="relative font-headline text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-foreground/80 to-foreground">
            Secure Mail,
            <br />
            Simplified.
          </h1>
        </div>
        <p className="max-w-2xl mx-auto text-lg text-foreground/80 md:text-xl mb-8">
          Welcome to CryptMail. The future of email security with cutting-edge
          encryption and biometric protection. Your privacy, our priority.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Button asChild size="lg" className="font-bold">
            <Link href="/signup">
              Get Started <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="font-bold">
            <Link href="/login">
              Log In <LockKeyhole />
            </Link>
          </Button>
        </div>
      </main>
      <footer className="p-4 md:px-6 text-center text-foreground/60">
        <p>&copy; {new Date().getFullYear()} CryptMail. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
