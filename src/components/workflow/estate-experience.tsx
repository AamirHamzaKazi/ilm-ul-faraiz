'use client';

import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { formatFraction } from '@/lib/math';
import {
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
} from '@/domain';
import {
  estateService,
  type DetailedEstateResult,
  type EstateDebtCategory,
  type WasiyyahBeneficiaryType,
} from '@/modules/estate-management';
import {
  DEFAULT_ESTATE_FORM_STATE,
  ESTATE_FORM_DRAFT_KEY,
  buildDetailedEstateInput,
  isEstateFormState,
} from './estate-form-state';
import type {
  EstateAssetFormRow,
  EstateDebtFormRow,
  EstateFormIssue,
  EstateFormState,
  SecuredClaimFormRow,
  WasiyyahFormRow,
} from './estate-form-state';
import {
  SESSION_DRAFT_KEY,
  restoreWorkflowDraft,
  type WorkflowDraft,
} from './workflow-draft';
import {
  FloatingHeaderShell,
  MobileWorkflowStepperBar,
  WorkflowStepperBar,
  type WorkflowStepItem,
} from '@/components/layout/floating-header';
import { DistributionWorkingModel } from './distribution-working-model';
import { CalculationReport } from './calculation-report';
import { MoneyValue } from './exact-money';
import { calculateWorkflowDistribution } from './workflow-calculation';
import type { WorkflowCalculationOutcome } from './workflow-calculation';

const PANEL =
  'ilf-editorial-card rounded-2xl border border-ilf-olive/30 bg-ilf-deep/85 p-4 sm:p-5 lg:p-6';
const INPUT =
  'min-h-11 w-full rounded-xl border border-ilf-olive/45 bg-ilf-midnight px-3.5 text-sm text-ilf-ivory outline-none placeholder:text-ilf-grey/70 focus:border-ilf-gold focus:ring-1 focus:ring-ilf-gold/50';
const LABEL = 'mb-1.5 block text-xs font-medium text-ilf-grey';

let fallbackRowCounter = 0;

function rowId(prefix: string): string {
  const randomUuid = globalThis.crypto?.randomUUID?.();
  if (randomUuid) {
    return `${prefix}-${randomUuid}`;
  }
  fallbackRowCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${fallbackRowCounter}`;
}

function wasiyyahMeterWidth(
  requested: { numerator: bigint; denominator: bigint },
  limit: { numerator: bigint; denominator: bigint }
): string {
  if (requested.numerator <= 0n || limit.numerator <= 0n) return '0%';
  const scaled =
    (requested.numerator * limit.denominator * 10_000n) /
    (requested.denominator * limit.numerator);
  const basisPoints = scaled > 10_000n ? 10_000n : scaled;
  return `${basisPoints / 100n}.${(basisPoints % 100n)
    .toString()
    .padStart(2, '0')}%`;
}

function FormField({
  label,
  htmlFor,
  issue,
  children,
}: {
  label: string;
  htmlFor?: string;
  issue?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={LABEL} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {issue ? (
        <p className="mt-1 text-xs leading-relaxed text-ilf-gold" role="alert">
          {issue}
        </p>
      ) : null}
    </div>
  );
}

function SectionHeading({
  id,
  number,
  title,
  arabic,
}: {
  id?: string;
  number: string;
  title: string;
  arabic: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-ilf-gold/45 bg-ilf-gold/10 text-xs font-semibold text-ilf-gold">
        {number}
      </span>
      <div>
        <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
          {arabic}
        </p>
        <h2 id={id} className="mt-1 text-lg font-semibold text-ilf-ivory">
          {title}
        </h2>
      </div>
    </div>
  );
}

function IosSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-ilf-olive/30 bg-ilf-midnight/40 px-3.5 py-2.5 text-sm text-ilf-ivory transition-colors hover:border-ilf-gold/45">
      <span className="leading-snug">{label}</span>
      <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`h-6 w-11 rounded-full border transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ilf-gold ${
            checked
              ? 'border-ilf-gold bg-ilf-gold'
              : 'border-ilf-olive/50 bg-ilf-deep'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0.5 size-5 rounded-full transition-transform duration-200 ${
            checked
              ? 'translate-x-5 bg-ilf-deep'
              : 'translate-x-0 bg-ilf-grey'
          }`}
        />
      </span>
    </label>
  );
}

function ratioPct(
  part: { numerator: bigint; denominator: bigint },
  whole: { numerator: bigint; denominator: bigint }
): number {
  if (part.numerator <= 0n || whole.numerator <= 0n) return 0;
  const scaled =
    (part.numerator * whole.denominator * 10_000n) /
    (part.denominator * whole.numerator);
  const clamped = scaled > 10_000n ? 10_000n : scaled;
  return Number(clamped) / 100;
}

function issueFor(issues: readonly EstateFormIssue[], path: string) {
  return issues.find((issue) => issue.path === path)?.message;
}

const subscribeClient = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );
}

interface InitialEstateSession {
  readonly workflowDraft: WorkflowDraft | null;
  readonly form: EstateFormState;
  readonly loadError: string | null;
  readonly storageError: string | null;
}

function readInitialEstateSession(): InitialEstateSession {
  try {
    const savedWorkflow = window.sessionStorage.getItem(SESSION_DRAFT_KEY);
    const restored = savedWorkflow
      ? restoreWorkflowDraft(JSON.parse(savedWorkflow))
      : null;
    if (!restored) {
      return {
        workflowDraft: null,
        form: DEFAULT_ESTATE_FORM_STATE,
        loadError:
          'Start with the deceased details and family tree before recording the estate.',
        storageError: null,
      };
    }

    const savedEstate = window.sessionStorage.getItem(ESTATE_FORM_DRAFT_KEY);
    if (savedEstate) {
      const parsed: unknown = JSON.parse(savedEstate);
      if (isEstateFormState(parsed)) {
        return {
          workflowDraft: restored,
          form: parsed,
          loadError: null,
          storageError: null,
        };
      }
      return {
        workflowDraft: restored,
        form: DEFAULT_ESTATE_FORM_STATE,
        loadError: null,
        storageError:
          'The saved estate details could not be read. You can enter them again.',
      };
    }

    if (restored.wasiyyah.hasUniversalWaqfBequest) {
      return {
        workflowDraft: restored,
        form: {
          ...DEFAULT_ESTATE_FORM_STATE,
          wasiyyah: [
            {
              id: 'universal-waqf',
              beneficiaryLabel: 'Universal Waqf / Trust',
              beneficiaryType: 'CHARITABLE_WAQF_OR_TRUST',
              assignmentKind: 'FIXED_MINOR_UNITS',
              amount: '0',
              fractionNumerator: '0',
              fractionDenominator: '1',
            },
          ],
        },
        loadError: null,
        storageError: null,
      };
    }

    return {
      workflowDraft: restored,
      form: DEFAULT_ESTATE_FORM_STATE,
      loadError: null,
      storageError: null,
    };
  } catch {
    return {
      workflowDraft: null,
      form: DEFAULT_ESTATE_FORM_STATE,
      loadError:
        'Session storage is unavailable. Estate details cannot be saved in this browser session.',
      storageError: null,
    };
  }
}

export function EstateExperience() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ilf-midnight px-6 text-sm text-ilf-grey">
        Loading your estate details…
      </main>
    );
  }

  return <EstateExperienceClient />;
}

function EstateExperienceClient() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [initialSession] = useState<InitialEstateSession>(() =>
    readInitialEstateSession()
  );
  const [form, setForm] = useState<EstateFormState>(initialSession.form);
  const workflowDraft = initialSession.workflowDraft;
  const loadError = initialSession.loadError;
  const [storageError, setStorageError] = useState<string | null>(
    initialSession.storageError
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [calculation, setCalculation] =
    useState<WorkflowCalculationOutcome | null>(null);
  const [distributionRunId, setDistributionRunId] = useState(0);
  const [reportVisible, setReportVisible] = useState(false);
  const calculationPanelRef = useRef<HTMLDivElement>(null);
  const built = useMemo(() => buildDetailedEstateInput(form), [form]);
  const outcome = useMemo(
    () =>
      built.issues.length === 0
        ? estateService.tryComputeDetailedTarikah(built.input)
        : null,
    [built]
  );
  const domainIssues =
    outcome && !outcome.ok
      ? outcome.errors.map((error) => ({
          path: error.path,
          message: error.message,
        }))
      : [];
  const visibleIssues = [...built.issues, ...domainIssues];
  const result: DetailedEstateResult | null =
    outcome?.ok === true ? outcome.result : null;

  useEffect(() => {
    if (reportVisible) {
      document.getElementById('calculation-report')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    } else if (calculation) {
      calculationPanelRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [calculation, reduceMotion, reportVisible]);

  function persistSession(nextForm: EstateFormState) {
    if (!workflowDraft || loadError) return;
    try {
      sessionStorage.setItem(ESTATE_FORM_DRAFT_KEY, JSON.stringify(nextForm));
      const hasUniversalWaqf = nextForm.wasiyyah.some(
        (item) => item.beneficiaryType === 'CHARITABLE_WAQF_OR_TRUST'
      );
      const updatedWorkflow = {
        ...workflowDraft,
        wasiyyah: { hasUniversalWaqfBequest: hasUniversalWaqf },
      };
      sessionStorage.setItem(
        SESSION_DRAFT_KEY,
        JSON.stringify(updatedWorkflow)
      );
      setStorageError(null);
    } catch {
      setStorageError(
        'Your changes could not be saved to this browser session. Keep this page open until you finish.'
      );
    }
  }

  function updateForm(patch: Partial<EstateFormState>) {
    const nextForm = { ...form, ...patch };
    setCalculation(null);
    setReportVisible(false);
    setForm(nextForm);
    persistSession(nextForm);
  }

  function calculateAndDistribute() {
    setReportVisible(false);
    if (!result || !workflowDraft) {
      setCalculation({
        ok: false,
        stage: 'ESTATE',
        messages:
          visibleIssues.length > 0
            ? visibleIssues.map((issue) => issue.message)
            : ['Complete and validate the estate ledger before calculation.'],
      });
      return;
    }
    setCalculation(calculateWorkflowDistribution(workflowDraft, result));
    setDistributionRunId((current) => current + 1);
  }

  function addAsset() {
    const asset: EstateAssetFormRow = {
      id: rowId('asset'),
      label: `Asset ${form.assets.length + 1}`,
      category: 'PROPRIETARY_MAL',
      grossValue: '0',
      isJointlyOwned: false,
      ownershipNumerator: '',
      ownershipDenominator: '',
    };
    updateForm({ assets: [...form.assets, asset] });
  }

  function updateAsset(id: string, patch: Partial<EstateAssetFormRow>) {
    updateForm({
      assets: form.assets.map((asset) =>
        asset.id === id ? { ...asset, ...patch } : asset
      ),
    });
  }

  function removeAsset(id: string) {
    updateForm({
      assets: form.assets.filter((asset) => asset.id !== id),
      securedClaims: form.securedClaims.filter(
        (claim) => claim.attachedAssetId !== id
      ),
    });
  }

  function addSecuredClaim() {
    const firstHeritable = form.assets.find(
      (asset) => asset.category === 'PROPRIETARY_MAL'
    );
    const claim: SecuredClaimFormRow = {
      id: rowId('rahn'),
      label: `Secured claim ${form.securedClaims.length + 1}`,
      attachedAssetId: firstHeritable?.id ?? '',
      amount: '0',
    };
    updateForm({ securedClaims: [...form.securedClaims, claim] });
  }

  function updateSecuredClaim(
    id: string,
    patch: Partial<SecuredClaimFormRow>
  ) {
    updateForm({
      securedClaims: form.securedClaims.map((claim) =>
        claim.id === id ? { ...claim, ...patch } : claim
      ),
    });
  }

  function addDebt() {
    const debt: EstateDebtFormRow = {
      id: rowId('debt'),
      creditorLabel: `Creditor ${form.debts.length + 1}`,
      category: 'HUMAN_DEBT',
      amount: '0',
    };
    updateForm({ debts: [...form.debts, debt] });
  }

  function updateDebt(id: string, patch: Partial<EstateDebtFormRow>) {
    updateForm({
      debts: form.debts.map((debt) =>
        debt.id === id ? { ...debt, ...patch } : debt
      ),
    });
  }

  function addWasiyyah(type: WasiyyahBeneficiaryType = 'NON_HEIR') {
    const item: WasiyyahFormRow = {
      id: rowId('wasiyyah'),
      beneficiaryLabel:
        type === 'CHARITABLE_WAQF_OR_TRUST'
          ? 'Charitable Waqf / Trust'
          : `Beneficiary ${form.wasiyyah.length + 1}`,
      beneficiaryType: type,
      assignmentKind: 'FIXED_MINOR_UNITS',
      amount: '0',
      fractionNumerator: '0',
      fractionDenominator: '1',
    };
    updateForm({ wasiyyah: [...form.wasiyyah, item] });
  }

  function updateWasiyyah(id: string, patch: Partial<WasiyyahFormRow>) {
    updateForm({
      wasiyyah: form.wasiyyah.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    try {
      sessionStorage.removeItem(SESSION_DRAFT_KEY);
      sessionStorage.removeItem(ESTATE_FORM_DRAFT_KEY);
    } catch {
      // Ignore storage restrictions in private browsing modes.
    }
    router.push('/start');
  }

  if (loadError || !workflowDraft) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ilf-midnight px-5 text-ilf-ivory">
        <div className="max-w-lg border border-ilf-olive/40 bg-ilf-deep p-6">
          <h1 className="font-display text-2xl">Estate details unavailable</h1>
          <p className="mt-3 text-sm leading-relaxed text-ilf-grey">
            {loadError ?? 'Complete the earlier workflow steps first.'}
          </p>
          <Link
            href="/family-tree"
            className="mt-5 inline-flex min-h-11 items-center border border-ilf-gold px-4 text-sm text-ilf-gold"
          >
            Return to the Family Tree
          </Link>
        </div>
      </main>
    );
  }

  const totalAssets = form.assets.length;
  const heritableAssetOptions = form.assets.filter(
    (asset) => asset.category === 'PROPRIETARY_MAL'
  );
  const funeralIssue = issueFor(visibleIssues, 'funeralExpensesMinorUnits');

  const estateSteps: readonly WorkflowStepItem[] = [
    { label: 'Deceased', mobileLabel: 'Deceased', href: '/start', status: 'completed' },
    { label: 'Family Tree', mobileLabel: 'Tree', href: '/family-tree', status: 'completed' },
    {
      label: 'Estate',
      mobileLabel: 'Estate',
      status: reportVisible ? 'completed' : 'current',
    },
    {
      label: 'Report',
      mobileLabel: 'Report',
      status: reportVisible ? 'current' : 'upcoming',
    },
  ];

  const netPct = result
    ? ratioPct(result.netDistributableTarikah, result.deceasedGrossTarikah)
    : 0;
  const deductedPct = result
    ? Math.max(0, 100 - netPct)
    : 0;

  return (
    <div className="min-h-screen bg-ilf-midnight text-ilf-ivory">
      <FloatingHeaderShell
        centerSlot={<WorkflowStepperBar steps={estateSteps} />}
        mobileBottomSlot={<MobileWorkflowStepperBar steps={estateSteps} />}
        rightSlot={
          <div className="flex items-center gap-1.5">
            {confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-10 cursor-pointer rounded-full px-2.5 text-xs text-ilf-grey hover:text-ilf-ivory"
              >
                Cancel
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleReset}
              className="min-h-10 cursor-pointer rounded-full border border-ilf-olive/40 px-3 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
            >
              {confirmReset ? 'Confirm' : 'Reset'}
            </button>
          </div>
        }
      />

      <main className={reportVisible ? 'hidden' : 'mx-auto grid w-full max-w-[1440px] gap-6 px-4 pb-36 pt-6 sm:px-6 sm:pt-8 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-10 xl:px-10'}>
        <div className="space-y-5 lg:col-span-7">
          <div className="mb-7">
            <p lang="ar" dir="rtl" className="font-arabic text-xl text-ilf-gold">
              التركة والحقوق
            </p>
            <h1 className="font-display mt-2 text-[28px] font-semibold leading-tight sm:text-[34px]">
              Record the Estate
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ilf-grey sm:text-base">
              Enter what belonged to the deceased and the obligations settled
              before inheritance. Amounts are handled as exact integer minor
              units; this ledger does not calculate heirs’ shares.
            </p>
          </div>

          <section className={PANEL} aria-labelledby="estate-controls-heading">
            <h2 id="estate-controls-heading" className="mb-4 text-sm font-semibold">
              Ledger settings
            </h2>
            <div className="grid items-end gap-4 sm:grid-cols-2">
              <FormField label="Currency" htmlFor="estate-currency">
                <select
                  id="estate-currency"
                  className={INPUT}
                  value={form.currency}
                  onChange={(event) =>
                    updateForm({ currency: event.target.value as CurrencyCode })
                  }
                >
                  {SUPPORTED_CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </FormField>
              <IosSwitch
                checked={form.ratioOnlyMode}
                onChange={(checked) => updateForm({ ratioOnlyMode: checked })}
                label="Ratio-only educational mode"
              />
            </div>
            {form.ratioOnlyMode ? (
              <p className="mt-3 text-xs leading-relaxed text-ilf-grey">
                This allows a zero-value ledger for later educational fraction
                work. No monetary distribution will be inferred from this step.
              </p>
            ) : null}
          </section>

          <section className={PANEL} aria-labelledby="assets-heading">
            <SectionHeading
              id="assets-heading"
              number="0"
              title="Assets & ownership"
              arabic="الأموال والملكية"
            />
            <p className="mb-4 text-xs leading-relaxed text-ilf-grey">
              Record only the deceased’s property. Jointly owned assets require
              the deceased’s exact ownership fraction; lease or usufruct rights
              are excluded from the heritable estate.
            </p>
            <div className="space-y-4">
              {form.assets.map((asset, index) => (
                  <div key={asset.id} className="border-l-2 border-ilf-olive/60 pl-3 sm:pl-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold tracking-wide text-ilf-gold">
                        Asset {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeAsset(asset.id)}
                        className="min-h-9 px-2 text-xs text-ilf-grey hover:text-ilf-gold"
                        aria-label={`Remove asset ${index + 1}`}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField
                        label="Asset description"
                        htmlFor={`${asset.id}-label`}
                        issue={issueFor(visibleIssues, `assets[${index}].label`)}
                      >
                        <input
                          id={`${asset.id}-label`}
                          className={INPUT}
                          value={asset.label}
                          onChange={(event) => updateAsset(asset.id, { label: event.target.value })}
                          placeholder="e.g. Savings account"
                        />
                      </FormField>
                      <FormField label="Gross value" htmlFor={`${asset.id}-value`}>
                        <div className="flex">
                          <span className="flex min-h-11 items-center rounded-l-xl border border-r-0 border-ilf-olive/45 bg-ilf-midnight/60 px-3 text-xs font-medium text-ilf-grey">
                            {form.currency}
                          </span>
                          <input
                            id={`${asset.id}-value`}
                            className={`${INPUT} rounded-l-none tabular-nums`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            value={asset.grossValue}
                            onFocus={(event) => {
                              if (event.currentTarget.value === '0') {
                                event.currentTarget.select();
                              }
                            }}
                            onChange={(event) => updateAsset(asset.id, { grossValue: event.target.value })}
                            aria-label="Gross asset value"
                          />
                        </div>
                        {issueFor(visibleIssues, `assets[${index}].grossValueMinorUnits`) ? (
                          <p className="mt-1 text-xs text-ilf-gold" role="alert">
                            {issueFor(visibleIssues, `assets[${index}].grossValueMinorUnits`)}
                          </p>
                        ) : null}
                      </FormField>
                      <FormField label="Property category" htmlFor={`${asset.id}-category`}>
                        <select
                          id={`${asset.id}-category`}
                          className={INPUT}
                          value={asset.category}
                          onChange={(event) =>
                            updateAsset(asset.id, {
                              category: event.target.value as EstateAssetFormRow['category'],
                            })
                          }
                        >
                          <option value="PROPRIETARY_MAL">Heritable property (Mal)</option>
                          <option value="NON_HERITABLE_MANFAAH_OR_IJARAH">
                            Non-heritable lease / usufruct
                          </option>
                        </select>
                      </FormField>
                      <div className="flex items-end">
                        <div className="w-full">
                          <IosSwitch
                            checked={asset.isJointlyOwned}
                            onChange={(checked) =>
                              updateAsset(asset.id, {
                                isJointlyOwned: checked,
                                ownershipNumerator: '',
                                ownershipDenominator: '',
                              })
                            }
                            label="Jointly owned"
                          />
                        </div>
                      </div>
                    </div>
                    {asset.isJointlyOwned ? (
                      <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
                        <FormField
                          label="Deceased’s share — numerator"
                          htmlFor={`${asset.id}-ownership-numerator`}
                          issue={issueFor(visibleIssues, `assets[${index}].deceasedOwnershipShare.numerator`)}
                        >
                          <input
                            id={`${asset.id}-ownership-numerator`}
                            className={INPUT}
                            inputMode="numeric"
                            value={asset.ownershipNumerator}
                            onChange={(event) => updateAsset(asset.id, { ownershipNumerator: event.target.value })}
                          />
                        </FormField>
                        <FormField
                          label="Share — denominator"
                          htmlFor={`${asset.id}-ownership-denominator`}
                        >
                          <input
                            id={`${asset.id}-ownership-denominator`}
                            className={INPUT}
                            inputMode="numeric"
                            value={asset.ownershipDenominator}
                            onChange={(event) => updateAsset(asset.id, { ownershipDenominator: event.target.value })}
                          />
                        </FormField>
                        {issueFor(visibleIssues, `assets[${index}].deceasedOwnershipShare.denominator`) ||
                        issueFor(visibleIssues, `assets[${index}].deceasedOwnershipShare`) ? (
                          <p className="col-span-2 text-xs text-ilf-gold" role="alert">
                            {issueFor(visibleIssues, `assets[${index}].deceasedOwnershipShare.denominator`) ||
                              issueFor(visibleIssues, `assets[${index}].deceasedOwnershipShare`)}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    {asset.category === 'NON_HERITABLE_MANFAAH_OR_IJARAH' ? (
                      <p className="mt-2 text-xs text-ilf-grey">
                        This item is recorded for transparency and excluded from the heritable estate.
                      </p>
                    ) : null}
                  </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addAsset}
              className="mt-4 min-h-11 cursor-pointer rounded-full border border-ilf-olive/45 px-5 text-sm font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
            >
              + Add asset
            </button>
            {totalAssets === 0 ? (
              <p className="mt-3 text-xs text-ilf-grey">No assets recorded yet.</p>
            ) : null}

            <div className="mt-7 border-t border-ilf-olive/25 pt-5">
              <SectionHeading
                number="1"
                title="Asset-attached claims (Rahn)"
                arabic="الرهن"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="mt-1 text-xs leading-relaxed text-ilf-grey">
                    A secured claim must identify the heritable asset it encumbers and is settled before funeral costs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSecuredClaim}
                  className="min-h-10 cursor-pointer rounded-full border border-ilf-olive/45 px-4 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
                >
                  + Add claim
                </button>
              </div>
              {form.securedClaims.map((claim, index) => (
                <div key={claim.id} className="mt-4 grid gap-3 border-l-2 border-ilf-gold/50 pl-3 sm:grid-cols-2">
                  <FormField
                    label="Claim description"
                    htmlFor={`${claim.id}-label`}
                    issue={issueFor(visibleIssues, `securedClaims[${index}].label`)}
                  >
                    <input
                      id={`${claim.id}-label`}
                      className={INPUT}
                      value={claim.label}
                      onChange={(event) => updateSecuredClaim(claim.id, { label: event.target.value })}
                      placeholder="Mortgage or secured loan"
                    />
                  </FormField>
                  <FormField label="Amount" htmlFor={`${claim.id}-amount`}>
                    <input
                      id={`${claim.id}-amount`}
                      className={INPUT}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={claim.amount}
                      onChange={(event) => updateSecuredClaim(claim.id, { amount: event.target.value })}
                    />
                    {issueFor(visibleIssues, `securedClaims[${index}].amountMinorUnits`) ? (
                      <p className="mt-1 text-xs text-ilf-gold" role="alert">{issueFor(visibleIssues, `securedClaims[${index}].amountMinorUnits`)}</p>
                    ) : null}
                  </FormField>
                  <FormField
                    label="Attached heritable asset"
                    htmlFor={`${claim.id}-asset`}
                    issue={issueFor(visibleIssues, `securedClaims[${index}].attachedAssetId`)}
                  >
                    <select
                      id={`${claim.id}-asset`}
                      className={INPUT}
                      value={claim.attachedAssetId}
                      onChange={(event) => updateSecuredClaim(claim.id, { attachedAssetId: event.target.value })}
                    >
                      <option value="">Select an asset</option>
                      {heritableAssetOptions.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.label || 'Unnamed asset'}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => updateForm({ securedClaims: form.securedClaims.filter((entry) => entry.id !== claim.id) })}
                      className="min-h-11 px-2 text-xs text-ilf-grey hover:text-ilf-gold"
                    >
                      Remove claim
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={PANEL} aria-labelledby="funeral-heading">
            <SectionHeading
              id="funeral-heading"
              number="2"
              title="Funeral & burial expenses"
              arabic="مؤنة التجهيز"
            />
            <p className="mb-4 text-xs leading-relaxed text-ilf-grey">
              Enter moderate, customary preparation and burial expenses (bi-la tabdhir wa la taqtir).
            </p>
            <FormField label={`Funeral expenses (${form.currency})`} htmlFor="funeral-expenses" issue={funeralIssue}>
              <input
                id="funeral-expenses"
                className={INPUT}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.funeralExpenses}
                onChange={(event) => updateForm({ funeralExpenses: event.target.value })}
              />
            </FormField>
          </section>

          <section className={PANEL} aria-labelledby="debts-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <SectionHeading
                id="debts-heading"
                number="3"
                title="Outstanding debts"
                arabic="الديون"
              />
              <button
                type="button"
                onClick={addDebt}
                className="min-h-10 cursor-pointer rounded-full border border-ilf-olive/45 px-4 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
              >
                + Add debt
              </button>
            </div>
            {form.debts.length === 0 ? (
              <p className="text-xs text-ilf-grey">No debts recorded.</p>
            ) : null}
            <div className="space-y-4">
              {form.debts.map((debt, index) => (
                <div key={debt.id} className="grid gap-3 border-l-2 border-ilf-olive/60 pl-3 sm:grid-cols-2">
                  <FormField
                    label="Creditor / description"
                    htmlFor={`${debt.id}-creditor`}
                    issue={issueFor(visibleIssues, `debts[${index}].creditorLabel`)}
                  >
                    <input
                      id={`${debt.id}-creditor`}
                      className={INPUT}
                      value={debt.creditorLabel}
                      onChange={(event) => updateDebt(debt.id, { creditorLabel: event.target.value })}
                      placeholder="Creditor or obligation"
                    />
                  </FormField>
                  <FormField
                    label="Debt category"
                    htmlFor={`${debt.id}-category`}
                    issue={issueFor(visibleIssues, `debts[${index}].category`)}
                  >
                    <select
                      id={`${debt.id}-category`}
                      className={INPUT}
                      value={debt.category}
                      onChange={(event) => updateDebt(debt.id, { category: event.target.value as EstateDebtCategory })}
                    >
                      <option value="HUMAN_DEBT">Human debt</option>
                      <option value="UNPAID_MAHR">Unpaid mahr (dower)</option>
                      <option value="HUQUQ_ALLAH_UNBEQUEATHED">Unbequeathed Huquq Allah</option>
                      <option value="MARAD_AL_MAWT_DEBT">Marad al-mawt acknowledgment</option>
                    </select>
                  </FormField>
                  <FormField label={`Amount (${form.currency})`} htmlFor={`${debt.id}-amount`}>
                    <input
                      id={`${debt.id}-amount`}
                      className={INPUT}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={debt.amount}
                      onChange={(event) => updateDebt(debt.id, { amount: event.target.value })}
                    />
                    {issueFor(visibleIssues, `debts[${index}].amountMinorUnits`) ? (
                      <p className="mt-1 text-xs text-ilf-gold" role="alert">{issueFor(visibleIssues, `debts[${index}].amountMinorUnits`)}</p>
                    ) : null}
                  </FormField>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => updateForm({ debts: form.debts.filter((entry) => entry.id !== debt.id) })}
                      className="min-h-11 px-2 text-xs text-ilf-grey hover:text-ilf-gold"
                    >
                      Remove debt
                    </button>
                  </div>
                  {debt.category === 'HUQUQ_ALLAH_UNBEQUEATHED' ? (
                    <p className="sm:col-span-2 border-l border-ilf-gold/60 pl-3 text-xs leading-relaxed text-ilf-grey">
                      Unbequeathed claims such as unpaid zakah, hajj or kaffarat are not deducted automatically by this module; the domain rules preserve them as a safeguard record.
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-ilf-olive/25 pt-4">
              <IosSwitch
                checked={form.hasDisputedDebtPriority}
                onChange={(checked) =>
                  updateForm({ hasDisputedDebtPriority: checked })
                }
                label="Disputed priority or competing claim requiring scholarly review"
              />
            </div>
          </section>

          <section className={PANEL} aria-labelledby="wasiyyah-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <SectionHeading
                id="wasiyyah-heading"
                number="4"
                title="Voluntary bequests (Wasiyyah)"
                arabic="الوصية"
              />
              <button
                type="button"
                onClick={() => addWasiyyah()}
                className="min-h-10 cursor-pointer rounded-full border border-ilf-olive/45 px-4 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
              >
                + Add bequest
              </button>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-ilf-grey">
              Bequests are evaluated after secured rights, funeral expenses and debts. The module applies the one-third limit and consent safeguards.
            </p>
            {form.wasiyyah.map((item, index) => (
              <div key={item.id} className="mb-5 border-l-2 border-ilf-gold/50 pl-3 sm:pl-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ilf-gold">Bequest {index + 1}</p>
                  <button
                    type="button"
                    onClick={() => updateForm({ wasiyyah: form.wasiyyah.filter((entry) => entry.id !== item.id) })}
                    className="min-h-9 px-2 text-xs text-ilf-grey hover:text-ilf-gold"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    label="Beneficiary"
                    htmlFor={`${item.id}-label`}
                    issue={issueFor(visibleIssues, `wasiyyah[${index}].beneficiaryLabel`)}
                  >
                    <input
                      id={`${item.id}-label`}
                      className={INPUT}
                      value={item.beneficiaryLabel}
                      onChange={(event) => updateWasiyyah(item.id, { beneficiaryLabel: event.target.value })}
                      placeholder="Name or description"
                    />
                  </FormField>
                  <FormField
                    label="Beneficiary type"
                    htmlFor={`${item.id}-type`}
                    issue={issueFor(visibleIssues, `wasiyyah[${index}].beneficiaryType`)}
                  >
                    <select
                      id={`${item.id}-type`}
                      className={INPUT}
                      value={item.beneficiaryType}
                      onChange={(event) => updateWasiyyah(item.id, { beneficiaryType: event.target.value as WasiyyahBeneficiaryType })}
                    >
                      <option value="NON_HEIR">Non-heir</option>
                      <option value="EXISTING_HEIR">Existing heir</option>
                      <option value="BEQUEATHED_HUQUQ_ALLAH">Bequeathed Huquq Allah</option>
                      <option value="CHARITABLE_WAQF_OR_TRUST">Charitable Waqf / Trust</option>
                    </select>
                  </FormField>
                  <FormField label="Amount basis" htmlFor={`${item.id}-kind`}>
                    <select
                      id={`${item.id}-kind`}
                      className={INPUT}
                      value={item.assignmentKind}
                      onChange={(event) => updateWasiyyah(item.id, { assignmentKind: event.target.value as WasiyyahFormRow['assignmentKind'] })}
                    >
                      <option value="FIXED_MINOR_UNITS">Fixed amount</option>
                      <option value="POST_DEBT_FRACTION">Fraction of post-debt estate</option>
                    </select>
                  </FormField>
                  {item.assignmentKind === 'FIXED_MINOR_UNITS' ? (
                    <FormField label={`Requested amount (${form.currency})`} htmlFor={`${item.id}-amount`}>
                      <input
                        id={`${item.id}-amount`}
                        className={INPUT}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={item.amount}
                        onChange={(event) => updateWasiyyah(item.id, { amount: event.target.value })}
                      />
                      {issueFor(visibleIssues, `wasiyyah[${index}].assignment.amountMinorUnits`) ? (
                        <p className="mt-1 text-xs text-ilf-gold" role="alert">{issueFor(visibleIssues, `wasiyyah[${index}].assignment.amountMinorUnits`)}</p>
                      ) : null}
                    </FormField>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        label="Fraction numerator"
                        htmlFor={`${item.id}-fraction-numerator`}
                        issue={issueFor(visibleIssues, `wasiyyah[${index}].assignment.fraction.numerator`)}
                      >
                        <input
                          id={`${item.id}-fraction-numerator`}
                          className={INPUT}
                          inputMode="numeric"
                          value={item.fractionNumerator}
                          onChange={(event) => updateWasiyyah(item.id, { fractionNumerator: event.target.value })}
                        />
                      </FormField>
                      <FormField
                        label="Fraction denominator"
                        htmlFor={`${item.id}-fraction-denominator`}
                        issue={
                          issueFor(visibleIssues, `wasiyyah[${index}].assignment.fraction.denominator`) ||
                          issueFor(visibleIssues, `wasiyyah[${index}].assignment.fraction`)
                        }
                      >
                        <input
                          id={`${item.id}-fraction-denominator`}
                          className={INPUT}
                          inputMode="numeric"
                          value={item.fractionDenominator}
                          onChange={(event) => updateWasiyyah(item.id, { fractionDenominator: event.target.value })}
                        />
                      </FormField>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <FormField
              label="Heir consent status"
              htmlFor="heir-consent"
              issue={issueFor(visibleIssues, 'heirConsent')}
            >
              <select
                id="heir-consent"
                className={INPUT}
                value={form.heirConsent}
                onChange={(event) => updateForm({ heirConsent: event.target.value as EstateFormState['heirConsent'] })}
              >
                <option value="NONE">No consent</option>
                <option value="PRE_DEATH_CONSENT_ONLY">Pre-death consent only (not post-mortem consent)</option>
                <option value="UNANIMOUS_POST_MORTEM_ADULT_SANE">Unanimous post-mortem consent by adult, sane heirs</option>
                <option value="PARTIAL_OR_DISPUTED_HEIR_CONSENT">Partial or disputed consent</option>
              </select>
            </FormField>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <FormField
                label="Surviving heirs in supported tiers"
                htmlFor="surviving-heirs"
                issue={issueFor(visibleIssues, 'survivingHeirsStatus')}
              >
                <select
                  id="surviving-heirs"
                  className={INPUT}
                  value={form.survivingHeirsStatus}
                  onChange={(event) =>
                    updateForm({
                      survivingHeirsStatus: event.target.value as EstateFormState['survivingHeirsStatus'],
                    })
                  }
                >
                  <option value="HAS_SURVIVING_HEIRS">Yes / not yet confirmed otherwise</option>
                  <option value="NO_SURVIVING_HEIRS_TIERS_1_TO_8">No surviving heirs in tiers 1–8</option>
                </select>
              </FormField>
              <button
                type="button"
                onClick={() => addWasiyyah('CHARITABLE_WAQF_OR_TRUST')}
                className="min-h-11 self-end cursor-pointer rounded-full border border-ilf-olive/45 px-4 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95"
              >
                + Add charitable Waqf / Trust bequest
              </button>
            </div>
          </section>

          {visibleIssues.length > 0 ? (
            <section
              className="rounded-2xl border border-ilf-gold/60 bg-ilf-deep p-4 sm:p-5"
              aria-live="polite"
            >
              <h2 className="text-sm font-semibold text-ilf-gold">
                Some entries need attention
              </h2>
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ilf-ivory">
                {visibleIssues.map((issue, index) => (
                  <li key={`${issue.path}-${index}`}>{issue.message}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="lg:col-span-5 lg:self-start">
          <div className="ilf-editorial-card rounded-2xl border border-ilf-olive/35 bg-ilf-deep p-5 sm:p-6 lg:sticky lg:top-24">
            <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
              ميزان التركة
            </p>
            <h2 className="font-display mt-1 text-xl font-medium">Tarikah waterfall</h2>
            {!result ? (
              <p className="mt-5 border-l-2 border-ilf-gold pl-3 text-sm leading-relaxed text-ilf-grey">
                Complete or correct the marked fields to calculate the estate ledger.
              </p>
            ) : (
              <>
                {result.deceasedGrossTarikah.numerator > 0n ? (
                  <div className="mt-4 rounded-xl border border-ilf-olive/25 bg-ilf-midnight/50 p-3">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-ilf-grey">Remaining for Mirath</span>
                      <span className="font-mono font-semibold text-ilf-gold">
                        {netPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-ilf-deep">
                      <div
                        className="h-full bg-ilf-gold transition-all duration-300"
                        style={{ width: `${netPct}%` }}
                      />
                      <div
                        className="h-full bg-ilf-olive/60 transition-all duration-300"
                        style={{ width: `${deductedPct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-ilf-grey">
                      <span>Gold: Net Estate</span>
                      <span>Olive: Obligations &amp; Wasiyyah</span>
                    </div>
                  </div>
                ) : null}
                <div className="mt-5 space-y-3">
                  {[
                    ['Gross assets', result.totalGrossAssets],
                    ['Ownership / non-heritable exclusions', {
                      numerator: result.totalOwnershipExclusions.numerator,
                      denominator: result.totalOwnershipExclusions.denominator,
                    }],
                    ['Secured claims (Rahn)', result.stages.rahn.deducted],
                    ['Funeral expenses', result.stages.funeral.deducted],
                    ['Debts', result.stages.debts.deducted],
                    ['Executable Wasiyyah', result.executableWasiyyahDeduction],
                  ].map(([label, amount]) => (
                    <div key={label as string} className="flex items-start justify-between gap-4 border-b border-ilf-ivory/10 pb-2 text-xs">
                      <span className="text-ilf-grey">{label as string}</span>
                      <MoneyValue amount={amount as { numerator: bigint; denominator: bigint }} currency={form.currency} />
                    </div>
                  ))}
                </div>
                <div className="mt-5 border-t border-ilf-gold/50 pt-4">
                  <p className="text-xs text-ilf-grey">Net distributable Tarikah</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-ilf-gold">
                    {form.currency} {result.netDistributableProjection.formattedMajorUnits}
                  </p>
                  <p className="mt-2 text-xs text-ilf-grey">
                    Exact minor-unit amount:{' '}
                    <span className="font-mono text-ilf-ivory">
                      {formatFraction(result.netDistributableTarikah)}
                    </span>
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-ilf-midnight px-3.5 py-3">
                  <div className="text-xs text-ilf-grey">
                    <p>Wasiyyah requested</p>
                    <p className="mt-1">One-third limit</p>
                  </div>
                  <div className="space-y-1">
                    <MoneyValue amount={result.stages.wasiyyah.totalRequested} currency={form.currency} />
                    <MoneyValue amount={result.stages.wasiyyah.oneThirdLimit} currency={form.currency} />
                  </div>
                </div>
                <div className="mt-3" aria-label="Wasiyyah request relative to one-third limit">
                  <div className="h-2 overflow-hidden bg-ilf-ivory/10">
                    <div
                      aria-hidden="true"
                      className="h-full bg-ilf-gold transition-[width] duration-300"
                      style={{
                        width: wasiyyahMeterWidth(
                          result.stages.wasiyyah.totalRequested,
                          result.stages.wasiyyah.oneThirdLimit
                        ),
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-ilf-grey">
                    Requested amount compared with the one-third limit
                  </p>
                </div>
                {result.wasiyyahCappedAtOneThird ? (
                  <p className="mt-3 border-l-2 border-ilf-gold pl-3 text-xs leading-relaxed text-ilf-grey">
                    The requested bequest exceeds the one-third limit. The estate module has capped the executable amount; it has not assumed additional consent.
                  </p>
                ) : null}
                {result.lapsedHuquqAllahTotal.numerator > 0n ? (
                  <p className="mt-3 border-l-2 border-ilf-olive pl-3 text-xs leading-relaxed text-ilf-grey">
                    Unbequeathed Huquq Allah not deducted:{' '}
                    <MoneyValue amount={result.lapsedHuquqAllahTotal} currency={form.currency} />
                  </p>
                ) : null}
                {(
                  [
                    { stage: 'Rahn', amount: result.stages.rahn.shortfall },
                    {
                      stage: 'Funeral expenses',
                      amount: result.stages.funeral.shortfall,
                    },
                    { stage: 'Debts', amount: result.stages.debts.shortfall },
                  ] as const
                )
                  .filter(({ amount }) => amount.numerator > 0n)
                  .map(({ stage, amount }) => (
                    <p
                      key={stage}
                      className="mt-3 border-l-2 border-ilf-gold pl-3 text-xs leading-relaxed text-ilf-grey"
                    >
                      {stage} shortfall:{' '}
                      <MoneyValue amount={amount} currency={form.currency} />
                    </p>
                  ))}
                <div className="mt-4 flex items-center gap-2 text-xs">
                  <span className={`size-2 rounded-full ${result.status === 'REQUIRES_SCHOLAR_REVIEW' ? 'bg-ilf-gold' : result.status === 'ZERO_NET_ESTATE' ? 'bg-ilf-grey' : 'bg-ilf-olive'}`} />
                  <span>
                    {result.status === 'REQUIRES_SCHOLAR_REVIEW'
                      ? 'Scholar review required'
                      : result.status === 'ZERO_NET_ESTATE'
                        ? 'No net distributable estate'
                        : 'Ledger calculated'}
                  </span>
                </div>
                {result.safeguardNotices.length > 0 ? (
                  <div className="mt-4 space-y-2">
                    {result.safeguardNotices.map((notice, index) => (
                      <div key={`${notice.code}-${index}`} className="border-l-2 border-ilf-gold pl-3 text-xs leading-relaxed text-ilf-grey">
                        <strong className="text-ilf-gold">{notice.code}</strong>
                        <p>{notice.message}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            )}
            {storageError ? (
              <p role="alert" className="mt-4 text-xs leading-relaxed text-ilf-gold">
                {storageError}
              </p>
            ) : null}
            <div className="mt-5 hidden border-t border-ilf-olive/25 pt-4 lg:block">
              <button
                type="button"
                onClick={calculateAndDistribute}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Calculate &amp; distribute
                <span aria-hidden="true" className="ml-2">→</span>
              </button>
            </div>
          </div>
        </aside>
      </main>

      {calculation ? (
        <div
          id="distribution-result"
          ref={calculationPanelRef}
          className={reportVisible ? 'hidden' : 'mx-auto max-w-[1440px] scroll-mt-24 px-4 pb-32 sm:px-6 lg:px-8 xl:px-10'}
        >
          {calculation.ok ? (
            <DistributionWorkingModel
              key={distributionRunId}
              result={calculation.result}
            />
          ) : (
            <section
              aria-labelledby="calculation-error-heading"
              className="rounded-2xl border border-ilf-gold/60 bg-ilf-deep p-5 sm:p-6"
              aria-live="polite"
            >
              <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
                لم يتم التوزيع
              </p>
              <h2
                id="calculation-error-heading"
                className="mt-1 text-lg font-semibold"
              >
                {calculation.stage === 'ESTATE'
                  ? 'Estate review required'
                  : calculation.stage === 'ELIGIBILITY'
                    ? 'Family eligibility needs attention'
                    : 'Calculation could not be completed'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
                No heir shares were calculated. Review the messages below; no
                estimated or candidate shares are shown.
              </p>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ilf-ivory">
                {calculation.messages.map((message, index) => (
                  <li
                    key={`${calculation.stage}-${index}`}
                    className="border-l-2 border-ilf-gold pl-3"
                  >
                    {message}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {calculation.ok ? (
            <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-ilf-olive/35 bg-ilf-deep p-4 sm:flex-row sm:items-center sm:px-5">
              <p className="max-w-2xl text-sm leading-relaxed text-ilf-grey">
                Review the completed distribution, then generate a detailed
                report with the estate ledger, eligibility, methodology, and
                research sources.
              </p>
              <button
                type="button"
                onClick={() => setReportVisible(true)}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Generate detailed report →
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {reportVisible && calculation?.ok && result ? (
        <CalculationReport
          draft={workflowDraft}
          estate={result}
          calculation={calculation.result}
          onBack={() => setReportVisible(false)}
        />
      ) : null}

      <div className={reportVisible ? 'hidden' : 'fixed inset-x-0 bottom-0 z-20 pointer-events-none px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] lg:hidden'}>
        <div className="ilf-floating-bar pointer-events-auto mx-auto max-w-[700px] rounded-2xl px-3.5 py-2.5">
          <details>
            <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-xs sm:text-sm [&::-webkit-details-marker]:hidden">
              <span className="text-ilf-grey">Live Tarikah</span>
              <span className="font-semibold tabular-nums text-ilf-gold">
                {result
                  ? `${form.currency} ${result.netDistributableProjection.formattedMajorUnits}`
                  : 'Complete required fields'}
              </span>
            </summary>
            {result ? (
              <div className="border-t border-ilf-olive/20 pb-2 pt-2.5 text-xs text-ilf-grey">
                One-third Wasiyyah limit:{' '}
                <MoneyValue amount={result.stages.wasiyyah.oneThirdLimit} currency={form.currency} />
              </div>
            ) : null}
          </details>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-ilf-olive/20 pt-2">
            <Link href="/family-tree" className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium text-ilf-ivory sm:text-sm">
              ← Family Tree
            </Link>
            <button
              type="button"
              onClick={calculateAndDistribute}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-5 text-xs font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:text-sm"
            >
              Calculate &amp; distribute →
            </button>
          </div>
        </div>
      </div>

      <footer className={reportVisible ? 'hidden' : 'mx-auto hidden max-w-[1440px] items-center justify-between px-10 pb-8 lg:flex'}>
        <Link href="/family-tree" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-ilf-ivory transition-colors hover:text-ilf-gold">
          ← Back to Family Tree
        </Link>
        <button
          type="button"
          onClick={calculateAndDistribute}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-ilf-gold px-7 text-sm font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          Calculate &amp; distribute
          <span aria-hidden="true" className="ml-2">→</span>
        </button>
      </footer>
    </div>
  );
}
