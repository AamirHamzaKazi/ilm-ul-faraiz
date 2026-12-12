'use client';

import Link from 'next/link';
import { FloatingHeaderShell } from '@/components/layout/floating-header';

export default function ErrorPage({
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-ilf-midnight text-ilf-ivory">
      <FloatingHeaderShell />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-16 text-center md:px-8">
        <p className="rounded-full border border-ilf-gold/35 bg-ilf-gold/10 px-3.5 py-1 text-xs font-semibold tracking-[0.2em] text-ilf-gold uppercase">
          Unexpected Error
        </p>
        <h1 className="font-display mt-5 text-3xl font-medium text-ilf-ivory md:text-4xl">
          Something went wrong on this screen
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ilf-grey">
          Your browser encountered an unexpected error while rendering this view.
          You can try reloading this screen or return to the home page.
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-7 text-sm font-semibold text-ilf-deep transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-ilf-gold/50 px-7 text-sm font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            Return Home
          </Link>
        </div>
      </main>
    </div>
  );
}
