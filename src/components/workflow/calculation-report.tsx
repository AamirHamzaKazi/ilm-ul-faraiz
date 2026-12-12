'use client';

import type { ReactNode } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { HEIR_DEFINITIONS, RULE_REGISTRY } from '@/domain';
import { formatFraction, toPercentageString } from '@/lib/math';
import type { Rational } from '@/lib/math';
import type { DetailedEstateResult } from '@/modules/estate-management';
import type { FaraizCalculationResult } from '@/modules/faraiz-engine';
import { MoneyValue } from './exact-money';
import type { WorkflowDraft } from './workflow-draft';

const DEBT_LABELS = {
  HUMAN_DEBT: 'Creditor debt',
  UNPAID_MAHR: 'Unpaid mahr',
  HUQUQ_ALLAH_UNBEQUEATHED: 'Unbequeathed Huquq Allah',
  MARAD_AL_MAWT_DEBT: 'Death-illness debt',
} as const;

const ASSET_LABELS = {
  PROPRIETARY_MAL: 'Heritable property',
  NON_HERITABLE_MANFAAH_OR_IJARAH: 'Non-heritable benefit / usufruct',
} as const;

const SPECIAL_CASE_LABELS = [
  ['unbornFetusHaml', 'Unborn fetus'],
  ['missingPersonMafqud', 'Missing person'],
  ['ambiguousSexKhuntha', 'Ambiguous sex'],
  ['deathbedDivorceTalaqAlFarar', 'Deathbed divorce'],
  ['simultaneousDeathsGharqaHadma', 'Simultaneous deaths'],
  ['chainedDeathsMunasakhah', 'Successive estates'],
  ['homicideBoundaryDispute', 'Disputed homicide'],
] as const;

function ReportSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="report-section border-t border-ilf-olive/30 py-6">
      <h2 className="mb-4 text-lg font-semibold text-ilf-gold">{title}</h2>
      {children}
    </section>
  );
}

function ExactAmount({
  amount,
  currency,
}: {
  amount: Rational;
  currency: DetailedEstateResult['currency'];
}) {
  return <MoneyValue amount={amount} currency={currency} />;
}

function OptionalAmount({
  amount,
  currency,
}: {
  amount: Rational | null;
  currency: DetailedEstateResult['currency'];
}) {
  return amount ? (
    <ExactAmount amount={amount} currency={currency} />
  ) : (
    <span>Not calculated</span>
  );
}

export function CalculationReport({
  draft,
  estate,
  calculation,
  onBack,
}: {
  draft: WorkflowDraft;
  estate: DetailedEstateResult;
  calculation: FaraizCalculationResult;
  onBack: () => void;
}) {
  const eligibility = calculation.eligibilityReport;
  const ruleIds = [
    ...new Set([
      ...estate.triggeredRuleIds,
      ...eligibility.triggeredRuleIds,
      ...calculation.trace.flatMap((step) => step.ruleIds),
    ]),
  ];
  const evidence = calculation.trace.flatMap((step) => step.ruleEvidence);
  const safeguardNotices = [
    ...estate.safeguardNotices,
    ...eligibility.safeguardNotices,
    ...(calculation.status === 'BLOCKED_SAFEGUARD'
      ? calculation.safeguardNotices
      : []),
  ];
  const sourceReferences = [
    ...new Set([
      ...ruleIds.map((ruleId) => RULE_REGISTRY[ruleId].phase1Doc),
      ...eligibility.records.flatMap((record) => record.sourceReferences),
      ...evidence.flatMap((item) => item.sourceReferences),
      ...safeguardNotices.flatMap(
        (notice) => notice.sourceReferences ?? []
      ),
    ]),
  ];
  const complete = calculation.status === 'COMPLETED';
  const selectedSpecialCases = SPECIAL_CASE_LABELS.filter(([key]) =>
    draft.specialCases[key]
  );
  const estateRows: readonly { label: string; amount: Rational }[] = [
    { label: 'Gross recorded assets', amount: estate.totalGrossAssets },
    { label: 'Non-heritable exclusions', amount: estate.nonHeritableExclusions },
    { label: 'Co-owner exclusions', amount: estate.coOwnerExclusions },
    { label: 'Deceased-owned estate', amount: estate.deceasedGrossTarikah },
    { label: 'Secured claims deducted', amount: estate.stages.rahn.deducted },
    { label: 'Funeral expenses deducted', amount: estate.stages.funeral.deducted },
    { label: 'Debts deducted', amount: estate.stages.debts.deducted },
    { label: 'Wasiyyah deducted', amount: estate.executableWasiyyahDeduction },
    { label: 'Net distributable estate', amount: estate.netDistributableTarikah },
  ];
  const settlementStages = [
    { title: 'Secured rights (Rahn)', ...estate.stages.rahn },
    { title: 'Funeral expenses', ...estate.stages.funeral },
    { title: 'Debts', ...estate.stages.debts },
  ];

  return (
    <main
      id="calculation-report"
      className="report-print mx-auto max-w-[1120px] px-4 pb-16 pt-6 sm:px-6 lg:px-8"
    >
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ilf-olive/50 px-4 text-sm text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to calculation
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-ilf-grey">
            In the print dialog, choose “Save as PDF”.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-ilf-gold bg-ilf-gold px-5 text-sm font-semibold text-ilf-deep transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <Printer className="size-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      </div>

      <header className="rounded-2xl border border-ilf-gold/50 bg-ilf-deep p-5 sm:p-8">
        <p lang="ar" dir="rtl" className="font-arabic text-lg text-ilf-gold">
          تقرير قسمة التركة
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ilf-ivory">
          Inheritance Calculation Report
        </h1>
        <p className="mt-2 text-sm text-ilf-grey">
          {draft.estateLabel || 'Estate calculation'} · Deceased: {draft.deceasedGender}
        </p>
        <p className="mt-4 border-l-2 border-ilf-gold pl-3 text-sm leading-relaxed text-ilf-ivory">
          Educational calculation based on the Hanafi research and sources
          documented in this project. This report is not a fatwa or external
          scholarly certification. Before applying it to an actual estate,
          consult a qualified Islamic inheritance scholar.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
          <span className="rounded-full border border-ilf-olive/50 px-3 py-1.5">
            Calculation status: {calculation.status.replaceAll('_', ' ')}
          </span>
          <span className="rounded-full border border-ilf-olive/50 px-3 py-1.5">
            Currency: {estate.currency}
          </span>
          <span className="rounded-full border border-ilf-olive/50 px-3 py-1.5">
            Recorded heirs: {draft.heirs.reduce((sum, heir) => sum + heir.count, 0)}
          </span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ilf-grey">
          Circumstances requiring special handling:{' '}
          {selectedSpecialCases.length
            ? selectedSpecialCases.map(([, label]) => label).join(', ')
            : 'None recorded'}
          {draft.wasiyyah.hasUniversalWaqfBequest
            ? ' · Universal Waqf / trust bequest recorded'
            : ''}
        </p>
      </header>

      <ReportSection title="1. Estate and obligations">
        <p className="mb-4 text-sm leading-relaxed text-ilf-grey">
          The Estate Management module applies ownership exclusions and
          obligations in order before the distributable estate is passed to the
          Faraiz Engine.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <tbody>
              {estateRows.map(({ label, amount }) => (
                <tr key={label} className="border-b border-ilf-olive/25">
                  <th scope="row" className="py-2 pr-4 text-left font-medium text-ilf-ivory">
                    {label}
                  </th>
                  <td className="py-2 text-right">
                    <ExactAmount amount={amount} currency={estate.currency} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 overflow-x-auto">
          <h3 className="mb-2 text-sm font-semibold text-ilf-ivory">Settlement stages</h3>
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-ilf-olive/40 text-left text-ilf-grey">
                <th className="py-2 pr-3">Stage</th>
                <th className="py-2 pr-3">Requested</th>
                <th className="py-2 pr-3">Deducted</th>
                <th className="py-2 pr-3">Shortfall</th>
                <th className="py-2">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {settlementStages.map((stage) => (
                <tr key={stage.title} className="border-b border-ilf-olive/20">
                  <th scope="row" className="py-2 pr-3 text-left font-medium text-ilf-ivory">{stage.title}</th>
                  <td className="py-2 pr-3"><ExactAmount amount={stage.requested} currency={estate.currency} /></td>
                  <td className="py-2 pr-3"><ExactAmount amount={stage.deducted} currency={estate.currency} /></td>
                  <td className="py-2 pr-3"><ExactAmount amount={stage.shortfall} currency={estate.currency} /></td>
                  <td className="py-2"><ExactAmount amount={stage.remainingAfterStage} currency={estate.currency} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {estate.assetBreakdown.length > 0 ? (
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-ilf-ivory">Asset ledger</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-ilf-olive/40 text-left text-ilf-grey">
                    <th className="py-2 pr-3">Asset</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Gross value</th>
                    <th className="py-2 pr-3">Deceased ownership</th>
                    <th className="py-2 pr-3">Secured claim</th>
                    <th className="py-2">Net contribution</th>
                  </tr>
                </thead>
                <tbody>
                  {estate.assetBreakdown.map((asset) => (
                    <tr key={asset.id} className="border-b border-ilf-olive/20">
                      <td className="py-2 pr-3 text-ilf-ivory">{asset.label}</td>
                      <td className="py-2 pr-3 text-ilf-grey">
                        {ASSET_LABELS[asset.category]}
                        <div className="mt-1 text-[10px]">
                          Non-heritable exclusion: <ExactAmount amount={asset.nonHeritableExcludedValue} currency={estate.currency} />
                        </div>
                        <div className="mt-1 text-[10px]">
                          Co-owner exclusion: <ExactAmount amount={asset.coOwnerExcludedValue} currency={estate.currency} />
                        </div>
                      </td>
                      <td className="py-2 pr-3"><ExactAmount amount={asset.grossValue} currency={estate.currency} /></td>
                      <td className="py-2 pr-3 font-mono text-ilf-ivory">
                        {formatFraction(asset.effectiveOwnershipShare)}
                        <div className="font-sans text-[10px] text-ilf-grey">
                          Owned value: <ExactAmount amount={asset.deceasedOwnedValue} currency={estate.currency} />
                        </div>
                      </td>
                      <td className="py-2 pr-3"><ExactAmount amount={asset.rahnDeductedValue} currency={estate.currency} /></td>
                      <td className="py-2"><ExactAmount amount={asset.unencumberedContribution} currency={estate.currency} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ilf-ivory">Secured claims</h3>
            {estate.securedClaimBreakdown.length ? (
              <ul className="space-y-2 text-xs text-ilf-grey">
                {estate.securedClaimBreakdown.map((claim) => (
                  <li key={claim.id} className="border-l border-ilf-olive/50 pl-3">
                    <strong className="text-ilf-ivory">{claim.label}</strong>
                    {' · '}{claim.status}
                    <div>
                      Requested <ExactAmount amount={claim.requestedAmount} currency={estate.currency} />;
                      settled <OptionalAmount amount={claim.deductedAmount} currency={estate.currency} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-xs text-ilf-grey">No secured claims recorded.</p>}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ilf-ivory">Debt ledger</h3>
            {estate.debtBreakdown.length ? (
              <ul className="space-y-2 text-xs text-ilf-grey">
                {estate.debtBreakdown.map((debt) => (
                  <li key={debt.id} className="border-l border-ilf-olive/50 pl-3">
                    <strong className="text-ilf-ivory">{debt.creditorLabel}</strong>
                    {' · '}{DEBT_LABELS[debt.category]} · {debt.status}
                    <div>Requested <ExactAmount amount={debt.requestedAmount} currency={estate.currency} />; settled <OptionalAmount amount={debt.deductedAmount} currency={estate.currency} /></div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-xs text-ilf-grey">No debts recorded.</p>}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ilf-ivory">Wasiyyah ledger</h3>
            {estate.wasiyyahBreakdown.length ? (
              <ul className="space-y-2 text-xs text-ilf-grey">
                {estate.wasiyyahBreakdown.map((item) => (
                  <li key={item.id} className="border-l border-ilf-olive/50 pl-3">
                    <strong className="text-ilf-ivory">{item.beneficiaryLabel}</strong>
                    {' · '}{item.status}
                    <div>
                      Requested <ExactAmount amount={item.requestedAmount} currency={estate.currency} />;
                      executed <OptionalAmount amount={item.executedAmount} currency={estate.currency} />;
                      disallowed <ExactAmount amount={item.disallowedAmount} currency={estate.currency} />;
                      capped excess <OptionalAmount amount={item.cappedExcessAmount} currency={estate.currency} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-xs text-ilf-grey">No Wasiyyah entries recorded.</p>}
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ilf-grey">
          One-third Wasiyyah limit: <ExactAmount amount={estate.stages.wasiyyah.oneThirdLimit} currency={estate.currency} />.
          Requested <ExactAmount amount={estate.stages.wasiyyah.totalRequested} currency={estate.currency} />;
          executable amount <ExactAmount amount={estate.stages.wasiyyah.executableDeducted} currency={estate.currency} />.
        </p>
      </ReportSection>

      <ReportSection title="2. Heirs and eligibility">
        <p className="mb-4 text-sm leading-relaxed text-ilf-grey">
          Eligibility and blocking are determined by the Eligibility Engine;
          they are not recalculated by the report.
        </p>
        <div className="space-y-3">
          {eligibility.records.map((record) => {
            const heir = HEIR_DEFINITIONS[record.heirId];
            return (
              <article
                key={`${record.heirId}-${record.depth ?? 0}`}
                className="border border-ilf-olive/30 p-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-ilf-ivory">
                    {heir.englishName}
                    {record.depth !== undefined ? ` · Generation ${record.depth}` : ''}
                    <span lang="ar" dir="rtl" className="ml-2 font-arabic text-ilf-gold">{heir.arabicName}</span>
                  </h3>
                  <span className="text-xs text-ilf-gold">{record.status.replaceAll('_', ' ')}</span>
                </div>
                <p className="mt-1 text-xs text-ilf-grey">
                  Entered: {record.inputCount} · Unimpeded: {record.unimpededCount} · Eligible: {record.eligibleCount} · Excluded: {record.mahrumCount}
                  {record.capacity ? ` · Capacity: ${record.capacity}` : ''}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ilf-ivory">{record.reasonEnglish}</p>
                {record.ruleIds.length ? (
                  <p className="mt-1 text-[10px] text-ilf-grey">
                    Rules: {record.ruleIds.join(', ')} · {record.verificationStatus}
                  </p>
                ) : null}
                {record.sourceReferences.length ? (
                  <p className="mt-1 text-[10px] leading-relaxed text-ilf-grey">
                    Sources: {record.sourceReferences.join(' · ')}
                  </p>
                ) : null}
                {record.blockedOrReducedBy.length ? (
                  <p className="mt-1 text-[10px] text-ilf-grey">
                    Blocked or reduced by: {record.blockedOrReducedBy.map((id) => HEIR_DEFINITIONS[id].englishName).join(', ')}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </ReportSection>

      <ReportSection title="3. Inheritance calculation">
        {complete ? (
          <>
            <div className="mb-4 grid gap-3 text-sm sm:grid-cols-2">
              <p>Adjustment: <strong>{calculation.adjustmentType}</strong></p>
              <p>Original base: <strong>{calculation.aslAlMasalah.toString()}</strong></p>
              <p>Adjusted base: <strong>{calculation.adjustedBase.toString()}</strong></p>
              <p>Tashih factor: <strong>{calculation.juzAlSahm.toString()}</strong></p>
              <p>Tashih base: <strong>{calculation.tashihBase.toString()}</strong></p>
              <p>Exact distributable estate: <strong className="font-mono">{formatFraction(calculation.netEstateMinorUnits)} minor units</strong></p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-ilf-olive/40 text-left text-xs text-ilf-grey">
                    <th className="py-2 pr-3">Heir</th>
                    <th className="py-2 pr-3">Capacity</th>
                    <th className="py-2 pr-3">Count</th>
                    <th className="py-2 pr-3">Group share</th>
                    <th className="py-2 pr-3">Per person</th>
                    <th className="py-2">Amounts (group / person)</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.distributions.map((line) => (
                    <tr key={`${line.heirId}-${line.depth ?? 0}`} className="border-b border-ilf-olive/20">
                      <th scope="row" className="py-3 pr-3 text-left font-medium text-ilf-ivory">
                        {HEIR_DEFINITIONS[line.heirId].englishName}
                        {line.depth !== undefined ? ` · Gen ${line.depth}` : ''}
                      </th>
                      <td className="py-3 pr-3 text-xs text-ilf-grey">{line.capacity}</td>
                      <td className="py-3 pr-3">{line.count}</td>
                      <td className="py-3 pr-3 font-mono">
                        {formatFraction(line.groupFraction)}
                        <span className="block font-sans text-xs text-ilf-gold">{toPercentageString(line.groupFraction)}</span>
                      </td>
                      <td className="py-3 pr-3 font-mono">
                        {formatFraction(line.perPersonFraction)}
                        <span className="block font-sans text-xs text-ilf-gold">{toPercentageString(line.perPersonFraction)}</span>
                      </td>
                      <td className="py-3">
                        <div>Group: <ExactAmount amount={line.groupAmountMinorUnits} currency={calculation.currency} /></div>
                        <div className="mt-1">Each: <ExactAmount amount={line.perPersonAmountMinorUnits} currency={calculation.currency} /></div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ilf-grey">
              Exact shares sum to 1/1 and exact amounts sum to the net estate.
            </p>
          </>
        ) : (
          <div className="border-l-2 border-ilf-gold pl-4">
            <h3 className="font-semibold text-ilf-ivory">
              {calculation.status === 'BLOCKED_SAFEGUARD'
                ? 'Distribution blocked for this case'
                : 'No distributable estate'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
              No heir shares were produced. This report does not include estimated or candidate distributions.
            </p>
          </div>
        )}
      </ReportSection>

      <ReportSection title="4. Methodology, rules, and sources">
        <ol className="space-y-3">
          {estate.trace.map((step) => (
            <li key={`estate-${step.stepNumber}-${step.title}`} className="border-l border-ilf-olive/50 pl-3">
              <h3 className="text-sm font-semibold text-ilf-ivory">{step.stepNumber}. {step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ilf-grey">{step.detail}</p>
              <p className="mt-1 text-[10px] text-ilf-grey">Estate rules: {step.ruleIds.join(', ') || 'None'}</p>
            </li>
          ))}
          {calculation.trace.map((step) => (
            <li key={`faraiz-${step.stepNumber}-${step.title}`} className="border-l border-ilf-gold/60 pl-3">
              <h3 className="text-sm font-semibold text-ilf-ivory">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ilf-grey">{step.detail}</p>
              <p className="mt-1 text-[10px] text-ilf-grey">
                Engine rules: {step.faraizRuleIds.join(', ') || 'None'}
                {step.ruleIds.length ? ` · Research rules: ${step.ruleIds.join(', ')}` : ''}
              </p>
            </li>
          ))}
        </ol>
        {evidence.length ? (
          <div className="mt-5 space-y-3">
            <h3 className="text-sm font-semibold text-ilf-ivory">Rule evidence</h3>
            {evidence.map((item) => (
              <article key={item.faraizRuleId} className="rounded-xl border border-ilf-olive/25 p-3.5 text-xs">
                <p className="font-semibold text-ilf-gold">{item.faraizRuleId}</p>
                <p className="mt-1 text-ilf-ivory">Research rules: {item.sourceRuleIds.join(', ') || 'None'}</p>
                <p className="mt-1 text-ilf-grey">{item.verificationStatus}</p>
                <ul className="mt-1 list-inside list-disc text-ilf-grey">
                  {item.sourceReferences.map((reference) => <li key={reference}>{reference}</li>)}
                </ul>
              </article>
            ))}
          </div>
        ) : null}
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-semibold text-ilf-ivory">Phase 1 references</h3>
          <ul className="list-inside list-disc space-y-1 text-xs text-ilf-grey">
            {sourceReferences.map((reference) => <li key={reference}>{reference}</li>)}
          </ul>
        </div>
      </ReportSection>

      {safeguardNotices.length > 0 ? (
        <ReportSection title="5. Safeguards and limitations">
          <ul className="space-y-3">
            {safeguardNotices.map((notice, index) => (
              <li key={`${notice.code}-${index}`} className="border-l-2 border-ilf-gold pl-3">
                <h3 className="text-sm font-semibold text-ilf-gold">{notice.title} · {notice.code}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ilf-ivory">{notice.message}</p>
                {notice.sourceReferences?.length ? (
                  <p className="mt-1 text-[10px] text-ilf-grey">Sources: {notice.sourceReferences.join(', ')}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </ReportSection>
      ) : null}
    </main>
  );
}
