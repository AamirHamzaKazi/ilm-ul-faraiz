'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { HEIR_DEFINITIONS } from '@/domain';
import {
  formatFraction,
  toPercentageString,
} from '@/lib/math';
import type { FaraizCalculationResult } from '@/modules/faraiz-engine';
import type { CurrencyCode } from '@/domain';
import { MoneyValue } from './exact-money';

const CAPACITY_LABELS: Readonly<Record<string, string>> = {
  FARD: 'Fixed share · Fard',
  ASABAH_BI_NAFSIHI: 'Residuary · Asabah bi-nafsihi',
  ASABAH_BI_GHAYRIHI: 'Residuary · Asabah bi-ghayrihi',
  ASABAH_MAA_AL_GHAYR: 'Residuary · Asabah ma’a al-ghayr',
  FARD_AND_ASABAH: 'Fixed share + residuary',
  FARD_AND_RADD: 'Fixed share + Radd',
};

function CalculationTrace({
  result,
}: {
  result: FaraizCalculationResult;
}) {
  return (
    <details className="mt-5 border-t border-ilf-olive/30 pt-4">
      <summary className="min-h-10 cursor-pointer text-xs font-medium text-ilf-gold">
        Calculation steps &amp; source references
      </summary>
      <ol className="mt-3 space-y-3">
        {result.trace.map((step) => (
          <li key={`${step.stepNumber}-${step.title}`} className="border-l border-ilf-olive/60 pl-3">
            <p className="text-xs font-semibold text-ilf-ivory">
              {step.stepNumber}. {step.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ilf-grey">
              {step.detail}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-ilf-grey">
              Engine rules: {step.faraizRuleIds.join(' · ') || 'None'}
              {step.ruleIds.length > 0
                ? ` · Research rules: ${step.ruleIds.join(' · ')}`
                : ''}
            </p>
            {step.ruleEvidence.length > 0 ? (
              <p className="mt-1 text-[10px] leading-relaxed text-ilf-grey">
                {step.ruleEvidence
                  .flatMap((evidence) => evidence.sourceReferences)
                  .filter((reference, index, references) =>
                    references.indexOf(reference) === index
                  )
                  .join(' · ') || 'Rule evidence is recorded in the calculation trace.'}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </details>
  );
}

export function DistributionWorkingModel({
  result,
}: {
  result: FaraizCalculationResult;
}) {
  if (result.status === 'BLOCKED_SAFEGUARD') {
    return (
      <section
        aria-labelledby="distribution-blocked-heading"
        className="border border-ilf-gold/60 bg-ilf-deep p-5 sm:p-6"
        aria-live="polite"
      >
        <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
          توقف التوزيع
        </p>
        <h2
          id="distribution-blocked-heading"
          className="mt-1 text-lg font-semibold text-ilf-ivory"
        >
          Calculation blocked for this case
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
          No heir shares were calculated because this case reaches a specific
          unsupported or unresolved rule. The notice below identifies the
          relevant research reference.
        </p>
        <ul className="mt-4 space-y-3">
          {result.safeguardNotices.map((notice, index) => (
            <li
              key={`${notice.code}-${index}`}
              className="border-l-2 border-ilf-gold pl-3"
            >
              <p className="text-xs font-semibold text-ilf-gold">
                {notice.title} · {notice.code}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ilf-ivory">
                {notice.message}
              </p>
              {notice.sourceReferences?.length ? (
                <p className="mt-1 text-[10px] leading-relaxed text-ilf-grey">
                  Research references: {notice.sourceReferences.join(' · ')}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <CalculationTrace result={result} />
      </section>
    );
  }

  if (result.status === 'ZERO_NET_ESTATE') {
    return (
      <section
        aria-labelledby="distribution-zero-heading"
        className="border border-ilf-olive/50 bg-ilf-deep p-5 sm:p-6"
        aria-live="polite"
      >
        <h2 id="distribution-zero-heading" className="text-lg font-semibold">
          No distributable estate
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
          After the recorded estate obligations, the exact net amount is zero.
          No heir allocation or distribution animation is applicable.
        </p>
      </section>
    );
  }

  return <CompletedDistribution result={result} />;
}

function CompletedDistribution({
  result,
}: {
  result: Extract<FaraizCalculationResult, { status: 'COMPLETED' }>;
}) {
  const reduceMotion = useReducedMotion();
  const currency: CurrencyCode = result.currency;
  return (
    <section
      aria-labelledby="distribution-model-heading"
      className="overflow-hidden border border-ilf-gold/50 bg-ilf-deep"
      aria-live="polite"
    >
      <div className="border-b border-ilf-olive/30 p-5 sm:p-6">
        <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
          نموذج توزيع التركة
        </p>
        <h2
          id="distribution-model-heading"
          className="mt-1 text-xl font-semibold text-ilf-ivory"
        >
          Digital distribution model
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
          The animation uses only the completed engine result. Amounts and
          fractions shown below are the engine’s exact outputs.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ilf-grey">
          Educational calculation based on the documented Hanafi research; not
          an external certification or a fatwa.
        </p>
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, scale: 0.96, y: -8 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
          className="mx-auto mt-5 max-w-sm border border-ilf-gold/60 bg-ilf-midnight px-5 py-4 text-center"
        >
          <p className="text-xs uppercase tracking-[0.16em] text-ilf-grey">
            Estate available for distribution
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ilf-gold">
            <MoneyValue
              amount={result.netEstateMinorUnits}
              currency={currency}
            />
          </p>
          <p className="mt-1 font-mono text-xs text-ilf-grey">
            Exact net: {formatFraction(result.netEstateMinorUnits)} minor units
          </p>
          <p className="mt-3 text-xs text-ilf-ivory">
            Base {result.aslAlMasalah.toString()} · {result.adjustmentType}
            {result.adjustedBase !== result.aslAlMasalah
              ? ` · adjusted to ${result.adjustedBase.toString()}`
              : ''}
            {result.juzAlSahm > 1n
              ? ` · Tashih ×${result.juzAlSahm.toString()}`
              : ''}
          </p>
        </motion.div>
      </div>

      <div className="relative p-4 pt-9 sm:p-6 sm:pt-10">
        <div
          aria-hidden="true"
          className="absolute left-[8%] right-[8%] top-4 h-px bg-ilf-gold/45"
        />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.distributions.map((line, index) => {
            const heir = HEIR_DEFINITIONS[line.heirId];
            const delay = reduceMotion ? 0 : Math.min(index * 0.16, 1.12);
            return (
              <motion.article
                key={`${line.heirId}-${line.depth ?? 0}`}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.42,
                  delay,
                  ease: 'easeOut',
                }}
                className="relative border border-ilf-olive/40 bg-ilf-midnight p-4"
              >
                {!reduceMotion ? (
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: [0, 1, 0], y: [-10, 4, 22] }}
                    transition={{
                      duration: 0.7,
                      delay: delay + 0.18,
                      ease: 'easeIn',
                    }}
                    className="absolute -top-7 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full bg-ilf-gold"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute -top-6 left-1/2 h-6 w-px -translate-x-1/2 bg-ilf-gold/50"
                />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p lang="ar" dir="rtl" className="font-arabic text-lg text-ilf-gold">
                      {heir.arabicName}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-ilf-ivory">
                      {heir.englishName}
                      {line.depth !== undefined
                        ? ` · Generation ${line.depth}`
                        : ''}
                    </h3>
                    {line.count > 1 ? (
                      <p className="mt-1 text-xs text-ilf-grey">
                        {line.count} eligible relatives
                      </p>
                    ) : null}
                  </div>
                  <span className="border border-ilf-olive/50 px-2 py-1 text-[10px] text-ilf-grey">
                    {CAPACITY_LABELS[line.capacity] ?? line.capacity}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ilf-olive/25 pt-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-ilf-grey">
                      Group share
                    </p>
                    <p className="mt-1 font-mono text-sm text-ilf-ivory">
                      {formatFraction(line.groupFraction)}
                    </p>
                    <p className="text-xs text-ilf-gold">
                      {toPercentageString(line.groupFraction)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-ilf-grey">
                      Per person
                    </p>
                    <p className="mt-1 font-mono text-sm text-ilf-ivory">
                      {formatFraction(line.perPersonFraction)}
                    </p>
                    <p className="text-xs text-ilf-gold">
                      {toPercentageString(line.perPersonFraction)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-ilf-olive/25 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ilf-grey">Group amount</span>
                    <MoneyValue
                      amount={line.groupAmountMinorUnits}
                      currency={currency}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ilf-grey">Each person</span>
                    <MoneyValue
                      amount={line.perPersonAmountMinorUnits}
                      currency={currency}
                    />
                  </div>
                  <p className="pt-1 text-[10px] text-ilf-grey">
                    Siham {line.groupSiham.toString()} · per-person Sahm{' '}
                    {line.perPersonSahm.toString()}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
        <div className="mt-6 border-t border-ilf-gold/30 pt-4 text-xs text-ilf-grey">
          Shares conserve exactly to the complete distributable estate. Currency
          display may truncate sub-minor-unit entitlements; exact values remain
          available in each amount’s details.
        </div>
        <CalculationTrace result={result} />
      </div>
    </section>
  );
}
