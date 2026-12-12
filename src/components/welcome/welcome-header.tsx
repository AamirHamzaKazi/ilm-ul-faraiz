'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EightFoldStar } from './geometric-pattern';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { useIsScrolled } from '@/components/layout/floating-header';

export const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Sample Cases', href: '/samples' },
  { label: 'Methodology', href: '/methodology' },
] as const;

const linkClasses =
  'inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-medium text-ilf-ivory/90 transition-all duration-150 hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold';

export function WelcomeHeader() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const isScrolled = useIsScrolled();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isScrolled
          ? 'pointer-events-none px-2.5 pt-2 sm:px-5 sm:pt-3'
          : 'px-0 pt-0'
      }`}
    >
      <div
        className={`relative mx-auto transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? 'ilf-header-scrolled pointer-events-auto max-w-[1380px] rounded-2xl'
            : 'ilf-header-rest max-w-full rounded-none'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-3 transition-all duration-300 ${
            isScrolled
              ? 'h-15 px-4 sm:h-[70px] sm:px-6'
              : 'max-w-[1380px] h-16 px-4 sm:h-[82px] sm:px-7 lg:px-10'
          }`}
        >
          <Link
            href="/"
            aria-label="ILM-UL-FARAIZ home"
            className="group inline-flex min-h-11 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold"
          >
            <span className="flex size-9 items-center justify-center rounded-xl border border-ilf-gold/65 bg-ilf-gold/12 text-ilf-gold shadow-[inset_0_1px_0_rgba(240,213,138,0.24)] transition-all duration-200 group-hover:scale-[1.03] group-hover:bg-ilf-gold group-hover:text-ilf-deep sm:size-10">
              <EightFoldStar className="size-4.5 sm:size-5" />
            </span>
            <span className="leading-tight">
              <span className="flex items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ilf-ivory sm:text-[13px] sm:tracking-[0.24em]">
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
              <span className="mt-0.5 hidden text-[11px] text-ilf-grey/85 md:block">
                Islamic Inheritance Jurisprudence
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-2xl border border-ilf-olive/20 bg-ilf-deep/45 p-1 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link key={item.label} href={item.href} className={linkClasses}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <nav aria-label="Primary tablet" className="flex items-center gap-1 lg:hidden">
              {NAV_LINKS.map((item) => (
                <Link key={item.label} href={item.href} className={linkClasses}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
            <Link
              href="/start"
              className="group inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ilf-gold px-5 text-xs font-semibold text-ilf-deep shadow-xs transition-all duration-150 hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:text-sm"
            >
              <span>Calculate</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="welcome-mobile-menu"
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-ilf-olive/35 bg-ilf-deep/75 px-3.5 text-xs font-medium text-ilf-ivory transition-all duration-150 hover:border-ilf-gold hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
              <span>{open ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.nav
              id="welcome-mobile-menu"
              aria-label="Mobile"
              initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="ilf-floating-bar absolute inset-x-2 top-full mt-2 rounded-2xl px-4 py-2 md:hidden"
            >
              <ul className="divide-y divide-ilf-olive/20">
                {NAV_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center justify-between px-2 text-sm font-medium text-ilf-ivory transition-colors duration-150 hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true" className="text-ilf-gold/75">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/start"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center justify-between px-2 text-sm font-semibold text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                  >
                    <span>Begin Calculation</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
