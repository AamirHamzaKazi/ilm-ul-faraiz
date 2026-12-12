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
            className="ilf-editorial-card flex flex-col justify-between rounded-2xl border border-ilf-olive/30 bg-ilf-deep p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-ilf-gold/55 sm:p-6"
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="rounded-full border border-ilf-gold/35 bg-ilf-gold/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-ilf-gold">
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

            <div className="mt-6 flex flex-col gap-2.5 border-t border-ilf-olive/20 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={() => loadSample(sample, '/estate')}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-4 text-xs font-semibold text-ilf-deep transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Load &amp; See Results →
              </button>
              <button
                type="button"
                onClick={() => loadSample(sample, '/family-tree')}
                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-ilf-gold/50 px-4 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Inspect Family Tree
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ilf-olive/25 pt-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm text-ilf-grey transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          ← Back to Welcome
        </Link>
        <Link
          href="/start"
          className="inline-flex min-h-12 items-center rounded-full bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          Start Your Own Case →
        </Link>
      </div>
    </div>
  );
}
