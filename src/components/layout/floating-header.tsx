'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface WorkflowStepItem {
  readonly label: string;
  readonly mobileLabel: string;
  readonly href?: string;
  readonly status: 'completed' | 'current' | 'upcoming';
}

export function FloatingHeaderShell({
  subtitle,
  centerSlot,
  rightSlot,
  mobileBottomSlot,
  ariaLabel = 'Primary navigation',
}: {
  readonly subtitle?: string;
  readonly centerSlot?: ReactNode;
  readonly rightSlot?: ReactNode;
  readonly mobileBottomSlot?: ReactNode;
  readonly ariaLabel?: string;
}) {
  return (
    <header
      aria-label={ariaLabel}
      className="no-print sticky top-0 z-30 pointer-events-none px-3 pt-2.5 sm:px-5 sm:pt-3.5"
    >
      <div
        className={`ilf-floating-bar pointer-events-auto mx-auto max-w-[1320px] transition-all duration-200 ${
          mobileBottomSlot
            ? 'rounded-2xl lg:rounded-full'
            : 'rounded-full'
        }`}
      >
        <div className="flex min-h-12 items-center justify-between gap-2 px-3 py-1.5 sm:min-h-14 sm:px-4">
          <Link
            href="/"
            aria-label="ILM-UL-FARAIZ home"
            className="group inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <span className="flex size-8 items-center justify-center rounded-full border border-ilf-gold/75 bg-ilf-gold/10 text-ilf-gold transition-colors duration-150 group-hover:bg-ilf-gold group-hover:text-ilf-deep sm:size-9">
              <EightFoldStar className="size-4 sm:size-4.5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[11px] font-semibold tracking-[0.18em] text-ilf-ivory sm:text-xs sm:tracking-[0.22em]">
                ILM-UL-FARAIZ
              </span>
              {subtitle ? (
                <span className="hidden text-[10px] text-ilf-grey sm:block">
                  {subtitle}
                </span>
              ) : null}
            </span>
          </Link>

          {centerSlot ? (
            <div className="hidden min-w-0 items-center lg:flex">
              {centerSlot}
            </div>
          ) : null}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {rightSlot}
            <ThemeToggle />
          </div>
        </div>

        {mobileBottomSlot ? (
          <div className="border-t border-ilf-olive/20 px-2.5 py-1.5 lg:hidden">
            {mobileBottomSlot}
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function WorkflowStepperBar({
  steps,
}: {
  readonly steps: readonly WorkflowStepItem[];
}) {
  return (
    <nav
      aria-label="Calculation progress"
      className="inline-flex items-center gap-1 rounded-full border border-ilf-olive/25 bg-ilf-midnight/70 p-1"
    >
      {steps.map((step, index) => {
        const isCurrent = step.status === 'current';
        const pillClasses = `inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs transition-all duration-150 ${
          isCurrent
            ? 'bg-ilf-gold font-semibold text-ilf-deep shadow-xs'
            : step.href
              ? 'text-ilf-grey hover:bg-ilf-olive/15 hover:text-ilf-ivory'
              : 'text-ilf-grey/75'
        }`;
        const badgeClasses = `flex size-4 items-center justify-center rounded-full text-[10px] font-semibold ${
          isCurrent
            ? 'bg-ilf-deep/15 text-ilf-deep'
            : 'border border-ilf-olive/50 text-ilf-grey'
        }`;

        const inner = (
          <>
            <span className={badgeClasses}>{index + 1}</span>
            <span>{step.label}</span>
          </>
        );

        return step.href ? (
          <Link
            key={step.label}
            href={step.href}
            aria-current={isCurrent ? 'step' : undefined}
            className={`${pillClasses} focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ilf-gold`}
          >
            {inner}
          </Link>
        ) : (
          <span
            key={step.label}
            aria-current={isCurrent ? 'step' : undefined}
            className={pillClasses}
          >
            {inner}
          </span>
        );
      })}
    </nav>
  );
}

export function MobileWorkflowStepperBar({
  steps,
}: {
  readonly steps: readonly WorkflowStepItem[];
}) {
  return (
    <nav aria-label="Mobile calculation progress">
      <ol className="grid grid-cols-4 gap-1">
        {steps.map((step, index) => {
          const isCurrent = step.status === 'current';
          const pillClasses = `flex min-h-8 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] transition-colors ${
            isCurrent
              ? 'bg-ilf-gold font-semibold text-ilf-deep'
              : step.href
                ? 'bg-ilf-midnight/50 text-ilf-grey hover:text-ilf-ivory'
                : 'text-ilf-grey/70'
          }`;
          const content = (
            <>
              <span className="font-semibold">{index + 1}</span>
              <span className="truncate">{step.mobileLabel}</span>
            </>
          );
          return (
            <li
              key={step.label}
              aria-current={isCurrent ? 'step' : undefined}
              className="min-w-0"
            >
              {step.href ? (
                <Link href={step.href} className={pillClasses}>
                  {content}
                </Link>
              ) : (
                <span className={pillClasses}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
