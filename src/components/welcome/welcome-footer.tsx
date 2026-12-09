'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ESTATE_FORM_DRAFT_KEY } from '@/components/workflow/estate-form-state';
import { SESSION_DRAFT_KEY } from '@/components/workflow/workflow-draft';
import { EXHIBITION_INFO } from './exhibition-credit';

const footerLink =
  'inline-flex min-h-11 items-center text-ilf-grey transition-colors duration-150 hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold';

export function WelcomeFooter() {
  const router = useRouter();
  const [resetDone, setResetDone] = useState(false);

  function handleResetSession() {
    try {
      window.sessionStorage.removeItem(SESSION_DRAFT_KEY);
      window.sessionStorage.removeItem(ESTATE_FORM_DRAFT_KEY);
    } catch {
      // Ignore storage restrictions in private browsing modes.
    }
    setResetDone(true);
    router.push('/');
  }

  return (
    <footer className="border-t border-ilf-olive/30 bg-ilf-deep text-[13px] text-ilf-grey">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-1 px-5 py-6 md:px-8 xl:px-10">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-semibold tracking-[0.16em] text-ilf-ivory">ILM-UL-FARAIZ</span>
            <span aria-hidden="true" className="mx-2 text-ilf-olive">
              ·
            </span>
            <span lang="ar" dir="rtl" className="font-arabic text-base text-ilf-ivory">
              علم الفرائض
            </span>
          </p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5">
            <Link href="/methodology" className={footerLink}>
              Methodology &amp; Sources
            </Link>
            <Link href="/samples" className={footerLink}>
              Sample Cases
            </Link>
            <button
              type="button"
              onClick={handleResetSession}
              className={`${footerLink} cursor-pointer`}
            >
              {resetDone ? 'Session Cleared' : 'Reset'}
            </button>
          </nav>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-ilf-ivory/10 pt-3 md:mt-1 md:flex-row md:items-center md:justify-between">
          <p>
            An educational tool. See{' '}
            <Link
              href="/methodology"
              className="text-ilf-ivory underline underline-offset-4 transition-colors duration-150 hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Methodology &amp; Sources
            </Link>{' '}
            for how rulings are derived and verified.
          </p>
          <p className="text-xs text-ilf-grey">
            {EXHIBITION_INFO.event} · {EXHIBITION_INFO.school} (
            {EXHIBITION_INFO.department}) · Mentor:{' '}
            <span className="text-ilf-ivory">{EXHIBITION_INFO.mentor}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
