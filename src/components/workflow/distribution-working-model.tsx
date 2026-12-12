'use client';

import { useState, useSyncExternalStore } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { HEIR_DEFINITIONS } from '@/domain';
import type { CurrencyCode, InheritanceCapacity } from '@/domain';
import {
  formatFraction,
  toPercentageString,
  type Rational,
} from '@/lib/math';
import type {
  ExactHeirDistributionLine,
  FaraizCalculationResult,
} from '@/modules/faraiz-engine';
import { useIlfTheme } from '@/components/theme/theme-toggle';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { MoneyValue } from './exact-money';

const CAPACITY_LABELS: Readonly<Record<string, string>> = {
  FARD: 'Fixed share · Fard',
  ASABAH_BI_NAFSIHI: 'Residuary · Asabah bi-nafsihi',
  ASABAH_BI_GHAYRIHI: 'Residuary · Asabah bi-ghayrihi',
  ASABAH_MAA_AL_GHAYR: 'Residuary · Asabah ma’a al-ghayr',
  FARD_AND_ASABAH: 'Fixed share + residuary',
  FARD_AND_RADD: 'Fixed share + Radd',
  DHAWU_AL_ARHAM: 'Distant kindred · Ahl al-Qarabah',
};

const ADJUSTMENT_LABELS: Readonly<
  Record<'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH', string>
> = {
  EXACT: 'Exact balance',
  AWL: 'Proportional reduction (‘Awl)',
  RADD: 'Surplus return (Radd)',
  PURE_ASABAH: 'Residuary distribution (Asabah)',
};

interface SegmentTone {
  readonly bg: string;
  readonly bar: string;
  readonly text: string;
  readonly border: string;
  readonly swatch: string;
}

const SEGMENT_TONES: readonly SegmentTone[] = [
  {
    bg: 'bg-ilf-gold',
    bar: 'bg-ilf-gold',
    text: 'text-ilf-deep',
    border: 'border-ilf-gold',
    swatch: 'var(--ilf-gold)',
  },
  {
    bg: 'bg-ilf-ivory',
    bar: 'bg-ilf-ivory',
    text: 'text-ilf-deep',
    border: 'border-ilf-ivory',
    swatch: 'var(--ilf-ivory)',
  },
  {
    bg: 'bg-[#686A5B]',
    bar: 'bg-[#686A5B]',
    text: 'text-[#FAF7EE]',
    border: 'border-[#686A5B]',
    swatch: '#686A5B',
  },
  {
    bg: 'bg-[#B8984C]',
    bar: 'bg-[#B8984C]',
    text: 'text-[#1B2229]',
    border: 'border-[#B8984C]',
    swatch: '#B8984C',
  },
  {
    bg: 'bg-ilf-grey',
    bar: 'bg-ilf-grey',
    text: 'text-ilf-deep',
    border: 'border-ilf-grey',
    swatch: 'var(--ilf-grey)',
  },
  {
    bg: 'bg-[#4A5046]',
    bar: 'bg-[#4A5046]',
    text: 'text-[#FAF7EE]',
    border: 'border-[#4A5046]',
    swatch: '#4A5046',
  },
];

const DARK_CHART_FILLS = [
  '#F0D58A',
  '#F5F1E6',
  '#686A5B',
  '#B8984C',
  '#A5A69D',
  '#4A5046',
] as const;

const LIGHT_CHART_FILLS = [
  '#876418',
  '#222831',
  '#686A5B',
  '#B8984C',
  '#5B616A',
  '#4A5046',
] as const;

const subscribeClientMount = () => () => {};
function useIsClientMounted(): boolean {
  return useSyncExternalStore(
    subscribeClientMount,
    () => true,
    () => false
  );
}

interface ChartDatum {
  readonly key: string;
  readonly name: string;
  readonly arabicName: string;
  readonly percent: number;
  readonly exactFraction: string;
  readonly exactPercent: string;
  readonly fill: string;
}

function ShareChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartDatum }>;
}) {
  const datum = active ? payload?.[0]?.payload : undefined;
  if (!datum) {
    return null;
  }

  return (
    <div className="ilf-floating-bar rounded-xl px-3 py-2 text-xs shadow-lg">
      <p lang="ar" dir="rtl" className="font-arabic text-sm text-ilf-gold">
        {datum.arabicName}
      </p>
      <p className="font-semibold text-ilf-ivory">{datum.name}</p>
      <p className="mt-1 font-mono text-[11px] text-ilf-gold">
        {datum.exactFraction} · {datum.exactPercent}
      </p>
    </div>
  );
}

function rationalPercentNumber(fraction: Rational): number {
  if (fraction.numerator <= 0n || fraction.denominator <= 0n) {
    return 0;
  }
  const scaled = (fraction.numerator * 10000n) / fraction.denominator;
  return Math.min(100, Math.max(0, Number(scaled) / 100));
}

function getLineKey(line: ExactHeirDistributionLine): string {
  return `${line.heirId}-${line.depth ?? 0}`;
}

function getStageRank(capacity: InheritanceCapacity): 1 | 2 {
  if (
    capacity === 'FARD' ||
    capacity === 'FARD_AND_RADD' ||
    capacity === 'FARD_AND_ASABAH'
  ) {
    return 1;
  }
  return 2;
}

function getStageLabel(
  capacity: InheritanceCapacity,
  adjustmentType: 'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH',
  isZero: boolean
): string {
  if (isZero) {
    return 'Stage 2 · Residue exhausted';
  }
  if (capacity === 'FARD_AND_RADD') {
    return 'Stage 1 + Return · Fard & Radd';
  }
  if (capacity === 'FARD_AND_ASABAH') {
    return 'Stages 1 & 2 · Fard + Asabah';
  }
  if (capacity === 'FARD') {
    return adjustmentType === 'AWL'
      ? 'Stage 1 · Fard (‘Awl adjusted)'
      : 'Stage 1 · Fixed Share (Fard)';
  }
  if (capacity === 'DHAWU_AL_ARHAM') {
    return 'Stage 2 · Dhawu al-Arham (Tier 6)';
  }
  return 'Stage 2 · Residuary (Asabah)';
}

function CalculationTrace({
  result,
}: {
  result: FaraizCalculationResult;
}) {
  return (
    <details className="mt-6 border-t border-ilf-olive/30 pt-4">
      <summary className="min-h-11 cursor-pointer py-2 text-xs font-medium text-ilf-gold hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold">
        Calculation steps &amp; source references
      </summary>
      <ol className="mt-3 space-y-3">
        {result.trace.map((step) => (
          <li
            key={`${step.stepNumber}-${step.title}`}
            className="border-l border-ilf-olive/60 pl-3"
          >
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
                  .filter(
                    (reference, index, references) =>
                      references.indexOf(reference) === index
                  )
                  .join(' · ') ||
                  'Rule evidence is recorded in the calculation trace.'}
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
  const [replayCount, setReplayCount] = useState(0);

  if (result.status === 'BLOCKED_SAFEGUARD') {
    return (
      <section
        aria-labelledby="distribution-blocked-heading"
        className="rounded-2xl border border-ilf-gold/60 bg-ilf-deep p-5 sm:p-6"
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
        className="rounded-2xl border border-ilf-olive/50 bg-ilf-deep p-5 sm:p-6"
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

  return (
    <CompletedDistribution
      key={replayCount}
      result={result}
      onReplay={() => setReplayCount((count) => count + 1)}
    />
  );
}

function CompletedDistribution({
  result,
  onReplay,
}: {
  result: Extract<FaraizCalculationResult, { status: 'COMPLETED' }>;
  onReplay: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);
  const theme = useIlfTheme();
  const isMounted = useIsClientMounted();
  const currency: CurrencyCode = result.currency;

  const hasFardStage = result.distributions.some(
    (line) => getStageRank(line.capacity) === 1
  );
  const hasDhawuStage = result.distributions.some(
    (line) => line.capacity === 'DHAWU_AL_ARHAM'
  );
  const hasAsabahStage = result.distributions.some(
    (line) =>
      (getStageRank(line.capacity) === 2 &&
        line.capacity !== 'DHAWU_AL_ARHAM') ||
      line.capacity === 'FARD_AND_ASABAH'
  );

  // Order Stage 1 (Fixed Shares) first, then Stage 2 (Residuary / Asabah) for chronological reveal.
  let stage1Count = 0;
  let stage2Count = 0;
  const fardTotal = result.distributions.filter(
    (line) => getStageRank(line.capacity) === 1
  ).length;

  const animatedItems = result.distributions.map((line, originalIndex) => {
    const isStage1 = getStageRank(line.capacity) === 1;
    const rankWithinStage = isStage1 ? stage1Count++ : stage2Count++;
    const stepDelay = isStage1
      ? 0.45 + rankWithinStage * 0.22
      : 0.45 + fardTotal * 0.22 + (fardTotal > 0 ? 0.25 : 0) + rankWithinStage * 0.22;
    const delay = reduceMotion ? 0 : Math.min(stepDelay, 2.2);
    const tone = SEGMENT_TONES[originalIndex % SEGMENT_TONES.length]!;
    const fillPalette = theme === 'light' ? LIGHT_CHART_FILLS : DARK_CHART_FILLS;
    const chartFill = fillPalette[originalIndex % fillPalette.length]!;
    const percent = rationalPercentNumber(line.groupFraction);
    return {
      key: getLineKey(line),
      line,
      heir: HEIR_DEFINITIONS[line.heirId],
      delay,
      tone,
      chartFill,
      percent,
      isZero: line.groupFraction.numerator === 0n,
    };
  });

  const chartData: ChartDatum[] = animatedItems
    .filter((item) => !item.isZero && item.percent > 0)
    .map((item) => ({
      key: item.key,
      name:
        item.line.depth !== undefined
          ? `${item.heir.englishName} · Gen ${item.line.depth}`
          : item.heir.englishName,
      arabicName: item.heir.arabicName,
      percent: item.percent,
      exactFraction: formatFraction(item.line.groupFraction),
      exactPercent: toPercentageString(item.line.groupFraction),
      fill: item.chartFill,
    }));

  const highlightedItem = highlightedKey
    ? animatedItems.find((item) => item.key === highlightedKey) ?? null
    : null;

  const maxDelay = animatedItems.reduce(
    (max, item) => Math.max(max, item.delay),
    0
  );
  const settlementDelay = reduceMotion ? 0 : maxDelay + 0.55;

  const stageSteps = [
    {
      numeral: '01',
      title: 'Net Tarikah Verified',
      subtitle: `${formatFraction(result.netEstateMinorUnits)} minor units`,
      delay: 0.05,
    },
    ...(hasFardStage
      ? [
          {
            numeral: '02',
            title: 'Prescribed Shares (Fard)',
            subtitle:
              result.adjustmentType === 'AWL'
                ? 'Proportionally normalized (‘Awl)'
                : result.adjustmentType === 'RADD'
                  ? 'Fixed shares + Radd return'
                  : 'Allocated first by Qur’an & Sunnah',
            delay: 0.42,
          },
        ]
      : []),
    {
      numeral: hasFardStage ? '03' : '02',
      title: hasAsabahStage
        ? 'Residuary Balance (Asabah)'
        : hasDhawuStage
          ? 'Distant Kindred Allocation (Tier 6)'
          : ADJUSTMENT_LABELS[result.adjustmentType],
      subtitle: `Base ${result.aslAlMasalah.toString()} · Tashih ${result.tashihBase.toString()} Siham`,
      delay: hasFardStage ? 0.45 + fardTotal * 0.22 : 0.42,
    },
  ];

  return (
    <section
      aria-labelledby="distribution-model-heading"
      className="ilf-editorial-card overflow-hidden rounded-2xl border border-ilf-gold/50 bg-ilf-deep"
      aria-live="polite"
    >
      {/* Header + Replay CTA */}
      <div className="border-b border-ilf-olive/30 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p lang="ar" dir="rtl" className="font-arabic text-base text-ilf-gold">
              توزيع التركة الشرعي
            </p>
            <h2
              id="distribution-model-heading"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              Estate Distribution Ceremony
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ilf-grey">
              Follow how the net estate is allocated step by step using exact
              rational shares from the engine.
            </p>
          </div>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-ilf-gold/60 bg-ilf-midnight px-4 text-xs font-semibold tracking-wide text-ilf-gold transition-all hover:bg-ilf-gold hover:text-ilf-deep active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Replay Distribution
          </button>
        </div>

        {/* 3-Step Sequential Jurisprudence Ribbon */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {stageSteps.map((step) => (
            <motion.div
              key={step.numeral}
              initial={reduceMotion ? false : { opacity: 0.25, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.45,
                delay: reduceMotion ? 0 : Math.min(step.delay, 1.5),
                ease: 'easeOut',
              }}
              className="rounded-xl border border-ilf-olive/40 bg-ilf-midnight px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <motion.span
                  initial={reduceMotion ? false : { scale: 0.6, opacity: 0.4 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.35,
                    delay: reduceMotion ? 0 : Math.min(step.delay, 1.5),
                  }}
                  className="inline-flex size-6 items-center justify-center rounded-full border border-ilf-gold/70 text-[10px] font-semibold text-ilf-gold"
                >
                  {step.numeral}
                </motion.span>
                <p className="text-xs font-semibold text-ilf-ivory">
                  {step.title}
                </p>
              </div>
              <p className="mt-1.5 pl-8 text-[11px] text-ilf-grey">
                {step.subtitle}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Central Net Estate Medallion */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-7 max-w-md rounded-2xl border-2 border-ilf-gold/75 bg-ilf-midnight px-6 py-5 text-center"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-[22px] border border-ilf-gold/20"
          />
          <motion.div
            aria-hidden="true"
            initial={reduceMotion ? false : { rotate: -45, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-2 flex size-9 items-center justify-center text-ilf-gold"
          >
            <EightFoldStar className="size-7" strokeWidth={1.25} />
          </motion.div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ilf-grey">
            Net Distributable Estate
          </p>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.18 }}
            className="mt-2 text-3xl font-semibold tabular-nums text-ilf-gold"
          >
            <MoneyValue
              amount={result.netEstateMinorUnits}
              currency={currency}
            />
          </motion.div>
          <p className="mt-1.5 font-mono text-xs text-ilf-grey">
            Exact minor units: {formatFraction(result.netEstateMinorUnits)}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-ilf-olive/30 pt-3 text-[11px] text-ilf-ivory">
            <span className="rounded-full border border-ilf-olive/50 px-2.5 py-0.5">
              Base {result.aslAlMasalah.toString()}
            </span>
            <span className="rounded-full border border-ilf-gold/40 px-2.5 py-0.5 text-ilf-gold">
              {ADJUSTMENT_LABELS[result.adjustmentType]}
              {result.adjustedBase !== result.aslAlMasalah
                ? ` → ${result.adjustedBase.toString()}`
                : ''}
            </span>
            <span className="rounded-full border border-ilf-olive/50 px-2.5 py-0.5">
              Tashih {result.tashihBase.toString()} Siham
              {result.juzAlSahm > 1n ? ` (×${result.juzAlSahm.toString()})` : ''}
            </span>
          </div>
        </motion.div>

        {/* Central SVG Trunk Descending From Medallion */}
        <div className="mx-auto flex w-10 justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 38"
            className="h-9 w-6 overflow-visible"
          >
            <motion.path
              d="M 12 0 V 38"
              fill="none"
              stroke="var(--ilf-gold)"
              strokeWidth="1.5"
              strokeOpacity="0.8"
              initial={{ pathLength: reduceMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : 0.25 }}
            />
            {!reduceMotion ? (
              <motion.circle
                cx="12"
                r="3"
                fill="var(--ilf-gold)"
                initial={{ cy: 0, opacity: 0 }}
                animate={{ cy: [0, 36], opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: 0.45,
                  delay: 0.25,
                  ease: 'easeInOut',
                }}
              />
            ) : null}
          </svg>
        </div>

        {/* Whole-Estate Proportional Partition Ribbon & Interactive Donut Chart */}
        <div className="mx-auto max-w-4xl rounded-2xl border border-ilf-olive/40 bg-ilf-midnight p-3.5 sm:p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-ilf-ivory">
              Proportional Estate Split (100% Conservation)
            </span>
            <motion.span
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.4, delay: settlementDelay }}
              className="rounded-full border border-ilf-gold/40 bg-ilf-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-ilf-gold"
            >
              {chartData.length}{' '}
              receiving {chartData.length === 1 ? 'group' : 'groups'} · Exact 1/1
            </motion.span>
          </div>

          <div
            role="list"
            aria-label="Proportional estate share bar"
            className="flex h-11 w-full overflow-hidden rounded-full border border-ilf-olive/40 bg-ilf-deep"
          >
            {animatedItems.map((item) => {
              if (item.isZero || item.percent <= 0) {
                return null;
              }
              const isHighlighted =
                highlightedKey === null || highlightedKey === item.key;
              return (
                <motion.button
                  key={item.key}
                  type="button"
                  role="listitem"
                  aria-label={`${item.heir.englishName}: ${toPercentageString(item.line.groupFraction)} (${formatFraction(item.line.groupFraction)})`}
                  onMouseEnter={() => setHighlightedKey(item.key)}
                  onMouseLeave={() => setHighlightedKey(null)}
                  onFocus={() => setHighlightedKey(item.key)}
                  onBlur={() => setHighlightedKey(null)}
                  onClick={() =>
                    setHighlightedKey((current) =>
                      current === item.key ? null : item.key
                    )
                  }
                  initial={reduceMotion ? false : { width: '0%', opacity: 0.2 }}
                  animate={{
                    width: `${item.percent}%`,
                    opacity: isHighlighted ? 1 : 0.45,
                  }}
                  transition={{
                    width: {
                      duration: reduceMotion ? 0 : 0.75,
                      delay: item.delay,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: { duration: 0.2 },
                  }}
                  className={`relative flex h-full min-w-[2px] cursor-pointer items-center justify-center overflow-hidden border-r border-ilf-deep/80 px-1.5 text-center transition-opacity last:border-r-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ilf-gold ${item.tone.bg} ${item.tone.text}`}
                >
                  {item.percent >= 14 ? (
                    <span className="truncate text-[11px] font-semibold leading-none">
                      {item.heir.englishName}{' '}
                      <span className="font-mono font-normal">
                        ({toPercentageString(item.line.groupFraction)})
                      </span>
                    </span>
                  ) : item.percent >= 7 ? (
                    <span className="truncate font-mono text-[10px] font-semibold leading-none">
                      {toPercentageString(item.line.groupFraction)}
                    </span>
                  ) : null}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {animatedItems.map((item) => (
              <button
                key={`${item.key}-legend`}
                type="button"
                onMouseEnter={() => setHighlightedKey(item.key)}
                onMouseLeave={() => setHighlightedKey(null)}
                onClick={() =>
                  setHighlightedKey((current) =>
                    current === item.key ? null : item.key
                  )
                }
                className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-all ${
                  highlightedKey === item.key
                    ? 'border-ilf-gold bg-ilf-gold/10 text-ilf-ivory'
                    : highlightedKey === null
                      ? 'border-ilf-olive/40 bg-ilf-deep/60 text-ilf-ivory opacity-100'
                      : 'border-ilf-olive/25 bg-ilf-deep/40 text-ilf-grey opacity-50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full border border-ilf-olive/40"
                  style={{
                    backgroundColor: item.isZero
                      ? 'transparent'
                      : item.tone.swatch,
                  }}
                />
                <span>{item.heir.englishName}</span>
                <span className="font-mono text-ilf-gold">
                  {formatFraction(item.line.groupFraction)}
                </span>
              </button>
            ))}
          </div>

          {/* Interactive Recharts Donut Chart + Share Breakdown */}
          {chartData.length > 0 ? (
            <div className="mt-5 grid gap-5 border-t border-ilf-olive/30 pt-5 md:grid-cols-[240px_minmax(0,1fr)] md:items-center">
              <div className="relative mx-auto h-52 w-52 shrink-0">
                {isMounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="percent"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={84}
                        paddingAngle={chartData.length > 1 ? 2.5 : 0}
                        stroke="var(--ilf-midnight)"
                        strokeWidth={2}
                        isAnimationActive={!reduceMotion}
                        animationDuration={650}
                        onMouseEnter={(_, index) => {
                          const entry = chartData[index];
                          if (entry) {
                            setHighlightedKey(entry.key);
                          }
                        }}
                        onMouseLeave={() => setHighlightedKey(null)}
                        onClick={(_, index) => {
                          const entry = chartData[index];
                          if (entry) {
                            setHighlightedKey((current) =>
                              current === entry.key ? null : entry.key
                            );
                          }
                        }}
                      >
                        {chartData.map((entry) => {
                          const active =
                            highlightedKey === null ||
                            highlightedKey === entry.key;
                          return (
                            <Cell
                              key={entry.key}
                              fill={entry.fill}
                              fillOpacity={active ? 1 : 0.35}
                              className="cursor-pointer outline-none"
                            />
                          );
                        })}
                      </Pie>
                      <Tooltip content={<ShareChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full rounded-full border-4 border-ilf-olive/30" />
                )}

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  {highlightedItem ? (
                    <>
                      <span
                        lang="ar"
                        dir="rtl"
                        className="font-arabic text-sm text-ilf-gold"
                      >
                        {highlightedItem.heir.arabicName}
                      </span>
                      <span className="mt-0.5 font-mono text-sm font-semibold text-ilf-ivory">
                        {toPercentageString(highlightedItem.line.groupFraction)}
                      </span>
                      <span className="truncate max-w-full text-[10px] text-ilf-grey">
                        {highlightedItem.heir.englishName}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-mono text-base font-semibold text-ilf-gold">
                        100%
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-ilf-grey">
                        Exact 1/1
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="font-medium text-ilf-ivory">
                    Interactive Share Visualisation
                  </p>
                  <p className="text-[11px] text-ilf-grey">
                    Tap a slice or row to spotlight
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {animatedItems.map((item) => {
                    const isActive = highlightedKey === item.key;
                    const dimmed =
                      highlightedKey !== null && highlightedKey !== item.key;
                    return (
                      <button
                        key={`${item.key}-spotlight`}
                        type="button"
                        onMouseEnter={() => setHighlightedKey(item.key)}
                        onMouseLeave={() => setHighlightedKey(null)}
                        onClick={() =>
                          setHighlightedKey((current) =>
                            current === item.key ? null : item.key
                          )
                        }
                        className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.99] ${
                          isActive
                            ? 'border-ilf-gold bg-ilf-deep'
                            : 'border-ilf-olive/35 bg-ilf-deep/70 hover:border-ilf-gold/55'
                        } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="size-2.5 shrink-0 rounded-full border border-ilf-olive/40"
                            style={{
                              backgroundColor: item.isZero
                                ? 'transparent'
                                : item.tone.swatch,
                            }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-ilf-ivory">
                              {item.heir.englishName}
                              {item.line.count > 1 ? ` (×${item.line.count})` : ''}
                            </p>
                            <p className="font-mono text-[10px] text-ilf-grey">
                              {formatFraction(item.line.groupFraction)} ·{' '}
                              {toPercentageString(item.line.groupFraction)}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-right font-mono text-[11px] text-ilf-gold">
                          <MoneyValue
                            amount={item.line.groupAmountMinorUnits}
                            currency={currency}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Heir Cards & Flowing SVG Conduits */}
      <div className="relative p-4 pt-10 sm:p-6 sm:pt-12">
        <motion.div
          aria-hidden="true"
          initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.55,
            delay: reduceMotion ? 0 : 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute left-[8%] right-[8%] top-4 h-px origin-center bg-ilf-gold/60"
        />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {animatedItems.map(({ key, line, heir, delay, tone, percent, isZero }) => {
            const highlighted =
              highlightedKey === null || highlightedKey === key;

            return (
              <motion.article
                key={key}
                onMouseEnter={() => setHighlightedKey(key)}
                onMouseLeave={() => setHighlightedKey(null)}
                onClick={() =>
                  setHighlightedKey((current) => (current === key ? null : key))
                }
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 24, scale: 0.98 }
                }
                animate={{
                  opacity: highlighted ? 1 : 0.55,
                  y: 0,
                  scale: highlightedKey === key ? 1.01 : 1,
                }}
                transition={{
                  opacity: { duration: reduceMotion ? 0 : 0.35, delay },
                  y: {
                    duration: reduceMotion ? 0 : 0.5,
                    delay,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  scale: { duration: 0.2 },
                }}
                className={`relative cursor-pointer rounded-2xl border bg-ilf-midnight p-4 transition-all sm:p-5 ${
                  isZero
                    ? 'border-dashed border-ilf-olive/50'
                    : highlightedKey === key
                      ? 'border-ilf-gold shadow-[0_8px_24px_rgba(240,213,138,0.08)]'
                      : 'border-ilf-olive/45'
                }`}
              >
                {/* Animated SVG feeder conduit & traveling droplet into card */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 34"
                  className="pointer-events-none absolute -top-8 left-1/2 h-8 w-6 -translate-x-1/2 overflow-visible"
                >
                  <motion.path
                    d="M 12 0 V 34"
                    fill="none"
                    stroke={isZero ? 'var(--ilf-olive)' : 'var(--ilf-gold)'}
                    strokeWidth="1.5"
                    strokeDasharray={isZero ? '3 3' : undefined}
                    strokeOpacity={isZero ? 0.55 : 0.85}
                    initial={{ pathLength: reduceMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.38,
                      delay: reduceMotion ? 0 : Math.max(0, delay - 0.16),
                      ease: 'easeOut',
                    }}
                  />
                  {!reduceMotion && !isZero ? (
                    <motion.circle
                      cx="12"
                      r="3.2"
                      fill="var(--ilf-gold)"
                      initial={{ cy: 0, opacity: 0 }}
                      animate={{ cy: [0, 32], opacity: [0, 1, 1, 0] }}
                      transition={{
                        duration: 0.55,
                        delay: Math.max(0, delay - 0.05),
                        ease: 'easeInOut',
                      }}
                    />
                  ) : null}
                  <motion.polygon
                    points="12,28 16,32 12,36 8,32"
                    fill={isZero ? 'var(--ilf-olive)' : 'var(--ilf-gold)'}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                      delay: reduceMotion ? 0 : delay + 0.25,
                    }}
                  />
                </svg>

                {/* Stage tag */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ilf-gold">
                    {getStageLabel(line.capacity, result.adjustmentType, isZero)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full border border-ilf-olive/40"
                    style={{
                      backgroundColor: isZero ? 'transparent' : tone.swatch,
                    }}
                  />
                </div>

                {/* Heir identity */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      lang="ar"
                      dir="rtl"
                      className="font-arabic text-xl text-ilf-gold"
                    >
                      {heir.arabicName}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-ilf-ivory">
                      {heir.englishName}
                      {line.depth !== undefined
                        ? ` · Generation ${line.depth}`
                        : ''}
                    </h3>
                    {line.count > 1 ? (
                      <p className="mt-1 text-xs text-ilf-grey">
                        {line.count} eligible relatives sharing equally
                      </p>
                    ) : null}
                  </div>
                  <span className="rounded-full border border-ilf-olive/50 px-2.5 py-1 text-[10px] text-ilf-grey">
                    {CAPACITY_LABELS[line.capacity] ?? line.capacity}
                  </span>
                </div>

                {/* Animated proportional share fill bar */}
                <div className="mt-4 border-t border-ilf-olive/25 pt-3">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-ilf-grey">
                      Share of estate
                    </span>
                    <span className="font-mono text-xs font-semibold text-ilf-gold">
                      {formatFraction(line.groupFraction)} ·{' '}
                      {toPercentageString(line.groupFraction)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-ilf-olive/35 bg-ilf-deep">
                    <motion.div
                      initial={reduceMotion ? false : { width: '0%' }}
                      animate={{ width: `${percent}%` }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.85,
                        delay: reduceMotion ? 0 : delay + 0.15,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-full ${isZero ? 'bg-transparent' : tone.bar}`}
                    />
                  </div>
                </div>

                {/* Exact fractions + monetary reveal */}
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

                <motion.div
                  initial={reduceMotion ? false : { opacity: 0.15 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : delay + 0.35,
                  }}
                  className="mt-4 space-y-2 border-t border-ilf-olive/25 pt-3 text-xs"
                >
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
                    Siham {line.groupSiham.toString()} of{' '}
                    {result.tashihBase.toString()} · per-person Sahm{' '}
                    {line.perPersonSahm.toString()}
                  </p>
                </motion.div>
              </motion.article>
            );
          })}
        </div>

        {/* Exact Conservation Verification Seal */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, delay: settlementDelay }}
          className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ilf-gold/40 bg-ilf-midnight px-4 py-3.5 text-xs"
        >
          <div className="flex items-center gap-2.5">
            <EightFoldStar className="size-4 shrink-0 text-ilf-gold" />
            <span className="font-medium text-ilf-ivory">
              100% of Net Tarikah Allocated · Exact Rational Balance Conserved (1/1)
            </span>
          </div>
          <span className="text-ilf-grey">
            Educational calculation grounded in Hanafi jurisprudence; not a formal fatwa.
          </span>
        </motion.div>

        <CalculationTrace result={result} />
      </div>
    </section>
  );
}
