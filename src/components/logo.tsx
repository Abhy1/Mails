// src/components/logo.tsx
import Link from 'next/link';
import type { SVGProps } from 'react';

function ShieldCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function Logo({
  withText = true,
  isLink = false,
}: {
  withText?: boolean;
  isLink?: boolean;
}) {
  const content = (
    <div className="flex items-center gap-3" aria-label="CryptMail Home">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-10 w-10 animate-pulse rounded-full bg-primary/30 blur-md"></div>
        <div className="relative rounded-lg bg-primary p-2">
          <ShieldCheckIcon className="h-6 w-6 text-primary-foreground" />
        </div>
      </div>
      {withText && (
        <h1 className="font-headline text-2xl font-bold text-primary">
          CryptMail
        </h1>
      )}
    </div>
  );

  if (isLink) {
    return <Link href="/">{content}</Link>;
  }

  return content;
}
