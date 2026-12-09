'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ESTATE_FORM_DRAFT_KEY } from '@/components/workflow/estate-form-state';
import { SESSION_DRAFT_KEY } from '@/components/workflow/workflow-draft';
import {
  SAMPLE_CASES,
  buildSampleWorkflowDraft,
  type SampleCaseDefinition,
} from './sample-cases-data';

export function SampleCasesView() {
  const router = useRouter();
  const [storageError, setStorageError] = useState('');

  function loadSample(
    sample: SampleCaseDefinition,
    destination: '/family-tree' | '/estate'
  ) {
    const draft = buildSampleWorkflowDraft(sample);

    try {
      window.sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(draft));
      window.sessionStorage.setItem(
        ESTATE_FORM_DRAFT_KEY,
        JSON.stringify(sample.estateForm)
      );
      setStorageError('');
      router.push(destination);
    } catch {
      setStorageError(
        'Your browser blocked session storage, so this sample case could not be loaded automatically. You can enter it manually from the Start screen.'
      );
    }
  }

  return (
    <div className="space-y-8">
      {storageError ? (
        <div
          role="alert"
          className="border border-ilf-gold bg-ilf-deep p-4 text-sm text-ilf-ivory"
        >
          {storageError}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        {SAMPLE_CASES.map((sample) => (
          <article
            key={sample.id}
            className="flex flex-col justify-between border border-ilf-olive/35 bg-ilf-deep p-6"
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold tracking-[0.14em] text-ilf-gold">
                  CASE {sample.numeral}
                </span>
                <span className="text-xs text-ilf-grey">{sample.concept}</span>
              </div>

              <h2 className="font-display mt-3 text-xl font-medium text-ilf-ivory">
                {sample.title}
              </h2>
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic mt-1 text-right text-lg text-ilf-gold/90"
              >
                {sample.arabicTitle}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-ilf-grey">
                {sample.summary}
              </p>

              <ul className="mt-4 space-y-1.5 border-t border-ilf-olive/25 pt-4 text-xs leading-relaxed text-ilf-ivory/90">
                {sample.highlights.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-ilf-olive/25 pt-5">
              <button
                type="button"
                onClick={() => loadSample(sample, '/estate')}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center bg-ilf-gold px-4 text-xs font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Load &amp; See Results →
              </button>
              <button
                type="button"
                onClick={() => loadSample(sample, '/family-tree')}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center border border-ilf-gold/50 px-4 text-xs font-medium text-ilf-ivory transition-colors hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Inspect Family Tree
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ilf-olive/30 pt-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm text-ilf-grey transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          ← Back to Welcome
        </Link>
        <Link
          href="/start"
          className="inline-flex min-h-12 items-center bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          Start Your Own Case →
        </Link>
      </div>
    </div>
  );
}
