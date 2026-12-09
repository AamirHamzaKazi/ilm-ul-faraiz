'use client';

import Link from 'next/link';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ExhibitionHeaderBar } from '@/components/welcome/exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export default function ErrorPage({
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-ilf-midnight text-ilf-ivory">
      <header className="border-b border-ilf-olive/30 bg-ilf-deep">
        <ExhibitionHeaderBar />
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-4 md:px-8 xl:px-10">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <EightFoldStar className="size-6 shrink-0" />
            <span className="text-sm font-semibold tracking-[0.18em] text-ilf-ivory">
              ILM-UL-FARAIZ
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-16 text-center md:px-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-ilf-gold uppercase">
          Unexpected Error
        </p>
        <h1 className="font-display mt-4 text-3xl font-medium text-ilf-ivory md:text-4xl">
          Something went wrong on this screen
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ilf-grey">
          Your browser encountered an unexpected error while rendering this view.
          You can try reloading this screen or return to the home page.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center bg-ilf-gold px-7 text-sm font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center border border-ilf-gold/50 px-7 text-sm font-medium text-ilf-ivory transition-colors hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            Return Home
          </Link>
        </div>
      </main>
    </div>
  );
}
