'use client';

import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EightFoldStar, PatternBand } from './geometric-pattern';
import { ExhibitionPlaque } from './exhibition-credit';

const EASE = [0.22, 1, 0.36, 1] as const;

function reveal(delay: number) {
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: EASE },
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

        <div className="relative z-10 mx-auto flex max-w-[760px] flex-col items-center px-5 pb-10 pt-12 text-center md:px-8 md:pb-[72px] md:pt-[72px] xl:pb-[72px] xl:pt-24">
          <h1 id="welcome-title" className="flex flex-col items-center">
            <motion.span
              {...reveal(0)}
              lang="ar"
              dir="rtl"
              className="font-arabic block text-[38px] font-bold leading-[1.4] text-ilf-ivory md:text-[48px] xl:text-[56px]"
            >
              علم الفرائض
            </motion.span>

            <motion.span
              {...reveal(0.08)}
              aria-hidden="true"
              className="my-5 flex items-center justify-center gap-3 text-ilf-gold md:my-6"
            >
              <span className="block h-px w-[52px] bg-ilf-gold md:w-[72px]" />
              <EightFoldStar className="size-2 shrink-0" />
              <span className="block h-px w-[52px] bg-ilf-gold md:w-[72px]" />
            </motion.span>

            <motion.span
              {...reveal(0.16)}
              className="font-display block text-[26px] font-semibold leading-[1.15] tracking-[-0.015em] text-ilf-ivory md:text-[34px] xl:text-[40px]"
            >
              ILM-UL-FARAIZ
            </motion.span>
          </h1>

          <motion.p
            {...reveal(0.24)}
            className="mt-6 max-w-[34rem] text-[15px] leading-relaxed text-ilf-grey md:text-[17px] xl:text-[18px]"
          >
            Understand how Islamic inheritance works — step by step.
          </motion.p>

          <motion.p
            {...reveal(0.3)}
            className="mt-5 max-w-[38rem] text-base leading-[1.7] text-ilf-ivory"
          >
            Build a family tree, enter the estate, and see who inherits what — with
            every ruling explained in plain language and linked to its source.
          </motion.p>

          <motion.div
            {...reveal(0.38)}
            className="mt-10 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
          >
            <Link
              href="/start"
              className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[2px] bg-ilf-gold px-8 text-base font-semibold text-ilf-deep transition-colors duration-150 hover:bg-ilf-ivory active:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-14 sm:w-[320px]"
            >
              Begin Calculation
              <ArrowRight
                className="size-5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/samples"
              className="inline-flex h-[50px] w-full items-center justify-center rounded-[2px] border border-ilf-gold bg-ilf-midnight px-8 text-base font-medium text-ilf-ivory transition-colors duration-150 hover:bg-ilf-gold/10 hover:text-ilf-gold active:bg-ilf-gold/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-[54px] sm:w-auto"
            >
              Explore a Sample Case
            </Link>
          </motion.div>

          <motion.div {...reveal(0.46)} className="mt-10 w-full md:mt-12">
            <ExhibitionPlaque />
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
