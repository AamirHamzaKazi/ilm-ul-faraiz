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
        className="ilf-editorial-backdrop relative isolate overflow-hidden bg-ilf-midnight"
      >
        {/* Subtle architectural dot lattice */}
        <div
          aria-hidden="true"
          className="ilf-dot-lattice pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_76%)]"
        />

        {/* Decorative eight-fold pattern: margins only, never behind text */}
        <PatternBand edge="top" className="inset-x-0 top-0 h-40 md:hidden" />
        <PatternBand edge="left" className="inset-y-0 left-0 hidden w-[16vw] md:block" />
        <PatternBand edge="right" className="inset-y-0 right-0 hidden w-[16vw] md:block" />

        {/* Subtle luminous halo behind central Arabic calligraphy */}
        <div
          aria-hidden="true"
          className="ilf-ambient-halo pointer-events-none absolute left-1/2 top-6 h-80 w-[min(94vw,46rem)] -translate-x-1/2 rounded-full"
        />

        <div className="relative z-10 mx-auto flex max-w-[920px] flex-col items-center px-5 pb-14 pt-9 text-center md:px-8 md:pb-20 md:pt-14 xl:pb-24 xl:pt-16">
          <motion.div
            {...reveal(0)}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-ilf-gold/30 bg-ilf-deep/75 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-ilf-gold uppercase shadow-[var(--ilf-card-highlight)]"
          >
            <EightFoldStar className="size-3 shrink-0" />
            <span>Qur’an &amp; Sunnah · Guided Jurisprudence</span>
          </motion.div>

          <h1 id="welcome-title" className="flex flex-col items-center">
            <motion.span
              {...reveal(0.05)}
              lang="ar"
              dir="rtl"
              className="font-arabic block text-[46px] font-bold leading-[1.38] text-ilf-ivory md:text-[58px] xl:text-[66px]"
            >
              علم الفرائض
            </motion.span>

            <motion.span
              {...reveal(0.11)}
              aria-hidden="true"
              className="my-5 flex items-center justify-center gap-3.5 text-ilf-gold md:my-6"
            >
              <span className="block h-px w-[58px] bg-gradient-to-r from-transparent to-ilf-gold/75 md:w-[96px]" />
              <EightFoldStar className="size-3 shrink-0" />
              <span className="block h-px w-[58px] bg-gradient-to-l from-transparent to-ilf-gold/75 md:w-[96px]" />
            </motion.span>

            <motion.span
              {...reveal(0.17)}
              className="font-display block text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] text-ilf-ivory md:text-[40px] xl:text-[46px]"
            >
              ILM-UL-FARAIZ
            </motion.span>
          </h1>

          <motion.p
            {...reveal(0.24)}
            className="mt-5 max-w-[36rem] text-[15px] leading-relaxed text-ilf-grey md:text-[17px] xl:text-[18px]"
          >
            Understand how Islamic inheritance works — step by step.
          </motion.p>

          <motion.p
            {...reveal(0.3)}
            className="mt-3.5 max-w-[38rem] text-[15px] leading-[1.7] text-ilf-ivory/95 sm:text-base"
          >
            Build a family tree, enter the estate, and see who inherits what — with
            every ruling explained in plain language and linked to its source.
          </motion.p>

          <motion.div
            {...reveal(0.36)}
            className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
          >
            <Link
              href="/start"
              className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ilf-gold px-8 text-base font-semibold text-ilf-deep shadow-sm transition-all duration-150 hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-14 sm:w-[270px]"
            >
              Begin Calculation
              <ArrowRight
                className="size-5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/samples"
              className="inline-flex h-[50px] w-full items-center justify-center rounded-full border border-ilf-gold/65 bg-ilf-deep/80 px-7 text-base font-medium text-ilf-ivory shadow-[var(--ilf-card-highlight)] transition-all duration-150 hover:border-ilf-gold hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold md:h-[54px] sm:w-auto"
            >
              Explore a Sample Case
            </Link>
          </motion.div>

          {/* Editorial Showcase Bento Strip */}
          <motion.div
            {...reveal(0.44)}
            aria-label="Workflow steps preview"
            className="mt-12 grid w-full grid-cols-1 gap-3.5 text-left sm:grid-cols-3 md:mt-14 md:gap-4"
          >
            <div className="ilf-editorial-card rounded-2xl border border-ilf-olive/25 bg-ilf-deep/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-ilf-gold uppercase">
                  01 · Lineage
                </span>
                <span lang="ar" dir="rtl" className="font-arabic text-base text-ilf-gold/90">
                  شجرة النسب
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-ilf-ivory">
                Interactive Family Tree
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                <span className="rounded-full border border-ilf-gold/40 bg-ilf-gold/10 px-2 py-0.5 text-ilf-gold">
                  Spouse
                </span>
                <span className="rounded-full border border-ilf-olive/35 bg-ilf-midnight/70 px-2 py-0.5 text-ilf-ivory">
                  Parents
                </span>
                <span className="rounded-full border border-ilf-olive/35 bg-ilf-midnight/70 px-2 py-0.5 text-ilf-ivory">
                  Children
                </span>
                <span className="rounded-full border border-dashed border-ilf-olive/45 px-2 py-0.5 text-ilf-grey">
                  Hijab
                </span>
              </div>
            </div>

            <div className="ilf-editorial-card rounded-2xl border border-ilf-olive/25 bg-ilf-deep/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-ilf-gold uppercase">
                  02 · Ledger
                </span>
                <span lang="ar" dir="rtl" className="font-arabic text-base text-ilf-gold/90">
                  ترتيب الحقوق
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-ilf-ivory">
                Tarikah Priority Order
              </p>
              <div className="mt-3 space-y-1.5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-ilf-midnight">
                  <span className="h-full w-[64%] bg-ilf-gold" />
                  <span className="h-full w-[22%] bg-ilf-olive/70" />
                  <span className="h-full w-[14%] bg-ilf-grey/50" />
                </div>
                <p className="text-[10px] text-ilf-grey">
                  Rahn · Burial · Debts · ⅓ Wasiyyah · Net
                </p>
              </div>
            </div>

            <div className="ilf-editorial-card rounded-2xl border border-ilf-olive/25 bg-ilf-deep/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-ilf-gold uppercase">
                  03 · Mirath
                </span>
                <span lang="ar" dir="rtl" className="font-arabic text-base text-ilf-gold/90">
                  الأنصبة الشرعية
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-ilf-ivory">
                Exact Rational Ceremony
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <span className="font-mono text-ilf-ivory">
                  1/8 · 1/6 · 2:1
                </span>
                <span className="rounded-full border border-ilf-gold/45 bg-ilf-gold/10 px-2 py-0.5 font-mono text-ilf-gold">
                  Exact 1/1
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
