'use client';

import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EightFoldStar, PatternBand } from './geometric-pattern';

const EASE = [0.22, 1, 0.36, 1] as const;

function reveal(delay: number) {
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE },
  };
}

export function WelcomeHero() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="welcome-title"
        className="relative isolate overflow-hidden bg-ilf-midnight"
      >
        {/* Decorative eight-fold pattern: margins only, never behind text */}
        <PatternBand edge="top" className="inset-x-0 top-0 h-40 md:hidden" />
        <PatternBand edge="left" className="inset-y-0 left-0 hidden w-[16vw] md:block" />
        <PatternBand edge="right" className="inset-y-0 right-0 hidden w-[16vw] md:block" />

        {/* Subtle luminous halo behind central Arabic calligraphy */}
        <div
          aria-hidden="true"
          className="ilf-ambient-halo pointer-events-none absolute left-1/2 top-8 h-72 w-[min(92vw,42rem)] -translate-x-1/2 rounded-full"
        />

        <div className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center px-5 pb-12 pt-10 text-center md:px-8 md:pb-[76px] md:pt-16 xl:pb-20 xl:pt-20">
          <h1 id="welcome-title" className="flex flex-col items-center">
            <motion.span
              {...reveal(0)}
              lang="ar"
              dir="rtl"
              className="font-arabic block text-[42px] font-bold leading-[1.4] text-ilf-ivory md:text-[52px] xl:text-[60px]"
            >
              علم الفرائض
            </motion.span>

            <motion.span
              {...reveal(0.08)}
              aria-hidden="true"
              className="my-5 flex items-center justify-center gap-3 text-ilf-gold md:my-6"
            >
              <span className="block h-px w-[52px] bg-ilf-gold/70 md:w-[80px]" />
              <EightFoldStar className="size-2.5 shrink-0" />
              <span className="block h-px w-[52px] bg-ilf-gold/70 md:w-[80px]" />
            </motion.span>

            <motion.span
              {...reveal(0.16)}
              className="font-display block text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-ilf-ivory md:text-[36px] xl:text-[42px]"
            >
              ILM-UL-FARAIZ
            </motion.span>
          </h1>

          <motion.p
            {...reveal(0.24)}
            className="mt-5 max-w-[34rem] text-[15px] leading-relaxed text-ilf-grey md:text-[17px] xl:text-[18px]"
          >
            Understand how Islamic inheritance works — step by step.
          </motion.p>

          <motion.p
            {...reveal(0.3)}
            className="mt-4 max-w-[38rem] text-[15px] leading-[1.7] text-ilf-ivory/95 sm:text-base"
          >
            Build a family tree, enter the estate, and see who inherits what — with
            every ruling explained in plain language and linked to its source.
          </motion.p>

          <motion.div
            {...reveal(0.36)}
            className="mt-9 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
          >
            <Link
              href="/start"
              className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ilf-gold px-8 text-base font-semibold text-ilf-deep shadow-sm transition-all duration-150 hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-14 sm:w-[290px]"
            >
              Begin Calculation
              <ArrowRight
                className="size-5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/samples"
              className="inline-flex h-[50px] w-full items-center justify-center rounded-full border border-ilf-gold/75 bg-ilf-deep/80 px-7 text-base font-medium text-ilf-ivory transition-all duration-150 hover:border-ilf-gold hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-[54px] sm:w-auto"
            >
              Explore a Sample Case
            </Link>
          </motion.div>

          <motion.div
            {...reveal(0.44)}
            aria-label="Workflow steps preview"
            className="mt-10 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-ilf-olive/25 bg-ilf-deep/65 px-4 py-2.5 text-xs text-ilf-grey sm:rounded-full sm:gap-3 sm:px-5"
          >
            <span className="inline-flex items-center gap-1.5 text-ilf-ivory">
              <span className="size-1.5 rounded-full bg-ilf-gold" aria-hidden="true" />
              1. Deceased Details
            </span>
            <span aria-hidden="true" className="text-ilf-olive">
              →
            </span>
            <span className="inline-flex items-center gap-1.5 text-ilf-ivory">
              <span className="size-1.5 rounded-full bg-ilf-gold" aria-hidden="true" />
              2. Interactive Family Tree
            </span>
            <span aria-hidden="true" className="text-ilf-olive">
              →
            </span>
            <span className="inline-flex items-center gap-1.5 text-ilf-ivory">
              <span className="size-1.5 rounded-full bg-ilf-gold" aria-hidden="true" />
              3. Exact Distribution &amp; Report
            </span>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
