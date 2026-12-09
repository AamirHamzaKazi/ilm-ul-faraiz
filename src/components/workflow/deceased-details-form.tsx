'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type {
  DeceasedGender,
  HeirInputEntry,
  SpecialCaseFlags,
} from '@/domain';
import { DEFAULT_SPECIAL_CASE_FLAGS } from '@/modules/eligibility-engine';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ExhibitionHeaderBar } from '@/components/welcome/exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { SpecialCircumstances } from './special-circumstances';
import type {
  SpecialCircumstanceDetails,
  VisibleSpecialCaseKey,
} from './special-circumstance-types';
import { ESTATE_FORM_DRAFT_KEY } from './estate-form-state';
import {
  DEFAULT_RELATIONSHIP_PATH_COUNTS,
  createWorkflowDraft,
  restoreWorkflowDraft,
  SESSION_DRAFT_KEY,
} from './workflow-draft';
import type { RelationshipPathCounts } from './workflow-draft';
import { DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS } from './special-circumstance-types';

const stepItems = [
  'Deceased',
  'Family Tree',
  'Estate',
  'Review',
] as const;

export function DeceasedDetailsForm() {
  const router = useRouter();
  const [deceasedGender, setDeceasedGender] =
    useState<DeceasedGender | null>(null);
  const [estateLabel, setEstateLabel] = useState('');
  const [heirs, setHeirs] = useState<readonly HeirInputEntry[]>([]);
  const [relationshipPaths, setRelationshipPaths] =
    useState<RelationshipPathCounts>(DEFAULT_RELATIONSHIP_PATH_COUNTS);
  const [specialCases, setSpecialCases] = useState<SpecialCaseFlags>({
    ...DEFAULT_SPECIAL_CASE_FLAGS,
    waqfUniversalBequest: false,
  });
  const [specialCircumstanceDetails, setSpecialCircumstanceDetails] =
    useState<SpecialCircumstanceDetails>({
      ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
    });
  const [hasUniversalWaqfBequest, setHasUniversalWaqfBequest] =
    useState(false);
  const [saved, setSaved] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [storageError, setStorageError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let storedDraft: string | null;
    try {
      storedDraft = window.sessionStorage.getItem(SESSION_DRAFT_KEY);
    } catch {
      setStorageError(
        'This browser could not access session storage. You can continue, but your details may not be retained.'
      );
      return;
    }

    if (!storedDraft) {
      return;
    }

    let parsedDraft: unknown;
    try {
      parsedDraft = JSON.parse(storedDraft);
    } catch {
      setStorageError(
        'The saved session details could not be read. You can replace them by saving this form again.'
      );
      return;
    }

    const restoredDraft = restoreWorkflowDraft(parsedDraft);
    if (!restoredDraft) {
      setStorageError(
        'The saved session details are incomplete or outdated. Review and save this form to replace them.'
      );
      return;
    }

    setDeceasedGender(restoredDraft.deceasedGender);
    setEstateLabel(restoredDraft.estateLabel);
    setHeirs(restoredDraft.heirs);
    setRelationshipPaths(restoredDraft.relationshipPaths);
    setSpecialCases(restoredDraft.specialCases);
    setSpecialCircumstanceDetails(restoredDraft.specialCircumstanceDetails);
    setHasUniversalWaqfBequest(
      restoredDraft.wasiyyah.hasUniversalWaqfBequest
    );
    setSaved(true);
    setStatusMessage(
      restoredDraft.wasiyyah.hasUniversalWaqfBequest
        ? 'Your deceased details are saved. A previous waqf/trust bequest selection has been carried forward for the Estate / Wasiyyah step.'
        : 'Your deceased details are saved for this browser session.'
    );
  }, []);

  function markUnsaved() {
    setSaved(false);
    setStatusMessage('');
    setStorageError('');
  }

  function changeDeceasedGender(nextGender: DeceasedGender) {
    if (deceasedGender === nextGender) {
      return;
    }

    const incompatibleSpouseId = nextGender === 'male' ? 'husband' : 'wife';
    const hasIncompatibleSpouse = heirs.some(
      (entry) => entry.heirId === incompatibleSpouseId && entry.count > 0
    );
    if (
      hasIncompatibleSpouse &&
      !window.confirm(
        'Changing the deceased’s gender will remove the selected spouse from the family tree. Continue?'
      )
    ) {
      return;
    }

    if (hasIncompatibleSpouse) {
      setHeirs((current) =>
        current.filter((entry) => entry.heirId !== incompatibleSpouseId)
      );
    }
    markUnsaved();
    setDeceasedGender(nextGender);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deceasedGender) {
      setStatusMessage('Select the deceased’s gender before saving.');
      return;
    }

    const draft = createWorkflowDraft({
      deceasedGender,
      estateLabel,
      specialCases,
      specialCircumstanceDetails,
      wasiyyah: { hasUniversalWaqfBequest },
      heirs,
      relationshipPaths,
    });
    try {
      window.sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      setStorageError(
        'Your details could not be saved in this browser session. Please check the browser’s storage settings and try again.'
      );
      return;
    }

    setEstateLabel(draft.estateLabel);
    setSaved(true);
    setStatusMessage(
      'Your deceased details are saved for this browser session. The Family Tree is the next step.'
    );
    setStorageError('');
    router.push('/family-tree');
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    try {
      window.sessionStorage.removeItem(SESSION_DRAFT_KEY);
      window.sessionStorage.removeItem(ESTATE_FORM_DRAFT_KEY);
    } catch {
      setStorageError(
        'The saved session could not be cleared from this browser. You can still replace it by saving new details.'
      );
      setConfirmReset(false);
      return;
    }

    setDeceasedGender(null);
    setEstateLabel('');
    setHeirs([]);
    setRelationshipPaths(DEFAULT_RELATIONSHIP_PATH_COUNTS);
    setSpecialCases({
      ...DEFAULT_SPECIAL_CASE_FLAGS,
      waqfUniversalBequest: false,
    });
    setSpecialCircumstanceDetails({
      ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
    });
    setHasUniversalWaqfBequest(false);
    setSaved(false);
    setStatusMessage('The deceased details have been cleared.');
    setStorageError('');
    setConfirmReset(false);
  }

  function updateSpecialCase(key: VisibleSpecialCaseKey, checked: boolean) {
    markUnsaved();
    setSpecialCases((current) => ({ ...current, [key]: checked }));
  }

  function updateSpecialCircumstanceDetail(
    key: keyof SpecialCircumstanceDetails,
    value: string
  ) {
    markUnsaved();
    setSpecialCircumstanceDetails((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="flex min-h-screen flex-col bg-ilf-midnight text-ilf-ivory">
      <header className="sticky top-0 z-30 border-b border-ilf-olive/30 bg-ilf-deep">
        <ExhibitionHeaderBar />
        <div className="mx-auto flex min-h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-5 md:h-16 md:px-8 xl:px-10">
          <Link
            href="/"
            aria-label="ILM-UL-FARAIZ home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <span className="flex size-8 items-center justify-center border border-ilf-gold text-ilf-gold sm:size-9">
              <EightFoldStar className="size-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.16em] text-ilf-ivory sm:text-[13px] sm:tracking-[0.22em]">
              ILM-UL-FARAIZ
            </span>
          </Link>

          <nav
            aria-label="Calculation progress"
            className="hidden items-center gap-2 lg:flex"
          >
            {stepItems.map((step, index) => (
              <span key={step} className="inline-flex items-center gap-2">
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="h-px w-5 bg-ilf-olive/60"
                  />
                ) : null}
                <span
                  aria-current={index === 0 ? 'step' : undefined}
                  className={`inline-flex items-center gap-2 text-sm ${
                    index === 0 ? 'font-semibold text-ilf-gold' : 'text-ilf-grey'
                  }`}
                >
                  <span
                    className={`flex size-7 items-center justify-center border text-xs ${
                      index === 0
                        ? 'border-ilf-gold text-ilf-gold'
                        : 'border-ilf-olive/60 text-ilf-grey'
                    }`}
                  >
                    {index + 1}
                  </span>
                  {step}
                </span>
              </span>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <details className="group relative">
              <summary className="flex min-h-11 cursor-pointer list-none items-center px-2 text-xs font-medium text-ilf-ivory hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3 sm:text-sm [&::-webkit-details-marker]:hidden">
                <span className="hidden sm:inline">Methodology &amp; </span>
                Sources
              </summary>
              <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] border border-ilf-olive/50 bg-ilf-deep p-4 text-left text-sm leading-relaxed text-ilf-grey">
                This is an educational tool. Calculation rules remain subject
                to source verification and qualified scholarly review. Cases
                requiring review will not receive automatic shares.
              </div>
            </details>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-11 border border-ilf-olive/50 px-2.5 text-xs font-medium text-ilf-ivory hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3 sm:text-sm"
            >
              {confirmReset ? 'Confirm reset' : 'Reset'}
            </button>
            {confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-11 px-2 text-xs text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:text-sm"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </div>

        <nav
          aria-label="Calculation progress"
          className="border-t border-ilf-ivory/10 px-4 py-2 lg:hidden"
        >
          <ol className="mx-auto flex max-w-[1360px] items-center justify-between gap-1">
            {stepItems.map((step, index) => (
              <li
                key={step}
                aria-current={index === 0 ? 'step' : undefined}
                className={`inline-flex min-h-8 items-center gap-1.5 text-[11px] ${
                  index === 0 ? 'font-semibold text-ilf-gold' : 'text-ilf-grey'
                }`}
              >
                <span
                  className={`flex size-6 items-center justify-center border text-[10px] ${
                    index === 0
                      ? 'border-ilf-gold text-ilf-gold'
                      : 'border-ilf-olive/60 text-ilf-grey'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="hidden min-[380px]:inline">{step}</span>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[880px] flex-1 px-5 pb-32 pt-8 sm:px-8 sm:pt-12 md:pb-12 md:pt-14">
        <section aria-labelledby="deceased-title">
          <p
            lang="ar"
            dir="rtl"
            className="font-arabic text-xl leading-[1.5] text-ilf-gold"
          >
            بيانات المتوفى
          </p>
          <h1
            id="deceased-title"
            className="font-display mt-2 text-[28px] font-semibold leading-tight tracking-[-0.015em] text-ilf-ivory sm:text-[34px]"
          >
            About the Deceased
          </h1>
          <p className="mt-4 max-w-[48rem] text-[15px] leading-[1.7] text-ilf-grey sm:text-base">
            Begin by selecting the deceased’s gender. This determines which
            surviving spouse relationship can be included in the family tree.
          </p>

          <form
            id="deceased-details-form"
            onSubmit={handleSubmit}
            className="mt-8 space-y-7"
          >
            <fieldset>
              <legend className="mb-3 text-sm font-medium text-ilf-ivory">
                Deceased’s gender
                <span className="ml-1 text-ilf-gold" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <label
                  className={`relative flex min-h-28 cursor-pointer items-start gap-4 border p-5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ilf-gold sm:min-h-32 sm:p-6 ${
                    deceasedGender === 'male'
                      ? 'border-2 border-ilf-gold bg-ilf-gold/5'
                      : 'border-ilf-olive/50 bg-ilf-deep hover:border-ilf-gold/70'
                  }`}
                >
                  <input
                    type="radio"
                    name="deceasedGender"
                    value="male"
                    checked={deceasedGender === 'male'}
                    onChange={() => changeDeceasedGender('male')}
                    className="sr-only"
                  />
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border border-ilf-gold">
                    {deceasedGender === 'male' ? (
                      <span className="size-2.5 rounded-full bg-ilf-gold" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold text-ilf-ivory">
                      Male deceased
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-ilf-grey">
                      The Family Tree will include wife or wives (0–4).
                    </span>
                  </span>
                  {deceasedGender === 'male' ? (
                    <span className="absolute right-4 top-4 text-sm font-semibold text-ilf-gold">
                      Selected
                    </span>
                  ) : null}
                </label>

                <label
                  className={`relative flex min-h-28 cursor-pointer items-start gap-4 border p-5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ilf-gold sm:min-h-32 sm:p-6 ${
                    deceasedGender === 'female'
                      ? 'border-2 border-ilf-gold bg-ilf-gold/5'
                      : 'border-ilf-olive/50 bg-ilf-deep hover:border-ilf-gold/70'
                  }`}
                >
                  <input
                    type="radio"
                    name="deceasedGender"
                    value="female"
                    checked={deceasedGender === 'female'}
                    onChange={() => changeDeceasedGender('female')}
                    className="sr-only"
                  />
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border border-ilf-gold">
                    {deceasedGender === 'female' ? (
                      <span className="size-2.5 rounded-full bg-ilf-gold" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold text-ilf-ivory">
                      Female deceased
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-ilf-grey">
                      The Family Tree will include a husband (0–1).
                    </span>
                  </span>
                  {deceasedGender === 'female' ? (
                    <span className="absolute right-4 top-4 text-sm font-semibold text-ilf-gold">
                      Selected
                    </span>
                  ) : null}
                </label>
              </div>
              {!deceasedGender ? (
                <p className="mt-3 text-sm text-ilf-grey">
                  Select Male or Female deceased to configure the family
                  lineage.
                </p>
              ) : null}
            </fieldset>

            <div className="border-t border-ilf-ivory/10 pt-6">
              <label
                htmlFor="estate-label"
                className="block text-sm font-medium text-ilf-ivory"
              >
                Optional estate label
              </label>
              <p id="estate-label-help" className="mt-1 text-sm text-ilf-grey">
                A private reference for this browser session, such as an
                exhibition case number.
              </p>
              <input
                id="estate-label"
                name="estateLabel"
                type="text"
                autoComplete="off"
                maxLength={100}
                value={estateLabel}
                onChange={(event) => {
                  markUnsaved();
                  setEstateLabel(event.target.value);
                }}
                aria-describedby="estate-label-help"
                className="mt-3 min-h-12 w-full rounded-[4px] border border-ilf-olive/50 bg-ilf-deep px-4 text-base text-ilf-ivory placeholder:text-ilf-grey/80 focus:border-ilf-gold focus:outline-2 focus:outline-offset-2 focus:outline-ilf-gold"
                placeholder="e.g., Exhibition Case #4"
              />
            </div>

            <SpecialCircumstances
              values={specialCases}
              details={specialCircumstanceDetails}
              onToggle={updateSpecialCase}
              onDetailChange={updateSpecialCircumstanceDetail}
            />
            {hasUniversalWaqfBequest ? (
              <p className="border-l border-ilf-gold/60 pl-3 text-sm leading-relaxed text-ilf-grey">
                A saved waqf or trust bequest selection has been carried forward
                for the Estate / Wasiyyah step.
              </p>
            ) : null}

          </form>

          {statusMessage ? (
            <p
              role="status"
              className="mt-5 border-l-2 border-ilf-gold bg-ilf-deep px-4 py-3 text-sm leading-relaxed text-ilf-ivory"
            >
              {statusMessage}
            </p>
          ) : null}
          {storageError ? (
            <p
              role="alert"
              className="mt-3 border border-ilf-gold/70 bg-ilf-deep px-4 py-3 text-sm leading-relaxed text-ilf-ivory"
            >
              {storageError}
            </p>
          ) : null}
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-ilf-olive/40 bg-ilf-deep/95 pb-[env(safe-area-inset-bottom)] md:static md:border-t-0 md:bg-transparent md:pb-8">
        <div className="mx-auto flex min-h-16 max-w-[880px] items-center justify-between gap-3 px-4 sm:px-8 md:px-0">
          <Link
            href="/"
            className="inline-flex min-h-[52px] items-center gap-2 px-2 text-sm font-medium text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3"
          >
            <span aria-hidden="true">←</span>
            Back
          </Link>
          <button
            type="submit"
            form="deceased-details-form"
            disabled={!deceasedGender}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-[2px] bg-ilf-gold px-5 text-sm font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold disabled:cursor-not-allowed disabled:border disabled:border-ilf-olive/70 disabled:bg-transparent disabled:text-ilf-grey sm:flex-none sm:min-w-[240px] sm:text-base"
          >
            {saved ? 'Continue to Family Tree' : 'Build Family Tree'}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
