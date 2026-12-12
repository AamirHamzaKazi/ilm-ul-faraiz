'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface WorkflowStepItem {
  readonly label: string;
  readonly mobileLabel: string;
  readonly href?: string;
  readonly status: 'completed' | 'current' | 'upcoming';
}

let scrolledSnapshot = false;

function getScrolledSnapshot(): boolean {
  return scrolledSnapshot;
}

function subscribeScroll(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const update = () => {
    const y = window.scrollY;
    const next = scrolledSnapshot ? y > 8 : y > 24;
    if (next !== scrolledSnapshot) {
      scrolledSnapshot = next;
      callback();
    }
  };
  scrolledSnapshot = window.scrollY > 24;
  window.addEventListener('scroll', update, { passive: true });
  return () => window.removeEventListener('scroll', update);
}

export function useIsScrolled(): boolean {
  return useSyncExternalStore(subscribeScroll, getScrolledSnapshot, () => false);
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
  const isScrolled = useIsScrolled();

  return (
    <header
      aria-label={ariaLabel}
      data-scrolled={isScrolled ? 'true' : 'false'}
      className="ilf-header-outer no-print sticky top-0 z-30 pointer-events-none"
    >
      <div
        data-scrolled={isScrolled ? 'true' : 'false'}
        className="ilf-header-surface pointer-events-auto"
      >
        <div
          className={`mx-auto flex max-w-[1360px] items-center justify-between gap-3 transition-[min-height,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? 'min-h-14 px-4 py-1.5 sm:min-h-[68px] sm:px-6 lg:px-8'
              : 'min-h-16 px-4 py-2 sm:min-h-[78px] sm:px-6 lg:px-8'
          }`}
        >
          <Link
            href="/"
            aria-label="ILM-UL-FARAIZ home"
            className="group inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold"
          >
            <span className="flex size-9 items-center justify-center rounded-xl border border-ilf-gold/65 bg-ilf-gold/12 text-ilf-gold shadow-[inset_0_1px_0_rgba(240,213,138,0.22)] transition-all duration-200 group-hover:scale-[1.03] group-hover:bg-ilf-gold group-hover:text-ilf-deep sm:size-10">
              <EightFoldStar className="size-4.5 sm:size-5" />
            </span>
            <span className="leading-tight">
              <span className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-[0.2em] text-ilf-ivory sm:text-[13px] sm:tracking-[0.24em]">
                  ILM-UL-FARAIZ
                </span>
                <span
                  lang="ar"
                  dir="rtl"
                  className="hidden font-arabic text-base leading-none text-ilf-gold/90 sm:inline"
                >
                  علم الفرائض
                </span>
              </span>
              {subtitle ? (
                <span className="mt-0.5 block text-[11px] text-ilf-grey">
                  {subtitle}
                </span>
              ) : (
                <span className="mt-0.5 hidden text-[11px] text-ilf-grey/85 lg:block">
                  Islamic Inheritance Jurisprudence
                </span>
              )}
            </span>
          </Link>

          {centerSlot ? (
            <div className="hidden min-w-0 items-center lg:flex">
              {centerSlot}
            </div>
          ) : null}

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {rightSlot}
            <ThemeToggle />
          </div>
        </div>

        {mobileBottomSlot ? (
          <div className="border-t border-ilf-olive/20 px-3 py-2 lg:hidden">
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
      className="inline-flex items-center gap-1 rounded-2xl border border-ilf-olive/25 bg-ilf-deep/75 p-1.5"
    >
      {steps.map((step, index) => {
        const isCurrent = step.status === 'current';
        const pillClasses = `inline-flex min-h-9 items-center gap-2 rounded-xl px-3.5 text-xs transition-all duration-150 ${
          isCurrent
            ? 'bg-ilf-gold font-semibold text-ilf-deep shadow-xs'
            : step.href
              ? 'text-ilf-grey hover:bg-ilf-olive/15 hover:text-ilf-ivory'
              : 'text-ilf-grey/75'
        }`;
        const badgeClasses = `flex size-4.5 items-center justify-center rounded-full text-[10px] font-semibold ${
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
      <ol className="grid grid-cols-4 gap-1.5">
        {steps.map((step, index) => {
          const isCurrent = step.status === 'current';
          const pillClasses = `flex min-h-8 items-center justify-center gap-1 rounded-xl px-1.5 text-[10px] transition-colors ${
            isCurrent
              ? 'bg-ilf-gold font-semibold text-ilf-deep'
              : step.href
                ? 'bg-ilf-deep/70 text-ilf-grey hover:text-ilf-ivory'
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
