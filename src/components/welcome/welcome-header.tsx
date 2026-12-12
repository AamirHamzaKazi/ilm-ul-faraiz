'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EightFoldStar } from './geometric-pattern';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Sample Cases', href: '/samples' },
  { label: 'Methodology & Sources', href: '/methodology' },
] as const;

const linkClasses =
  'inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium text-ilf-ivory/90 transition-colors duration-150 hover:bg-ilf-olive/15 hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold';

export function WelcomeHeader() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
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
    <header className="sticky top-0 z-30 pointer-events-none px-3 pt-2.5 sm:px-5 sm:pt-3.5">
      <div className="ilf-floating-bar pointer-events-auto relative mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-2 rounded-full px-3.5 sm:h-15 sm:px-5">
        <Link
          href="/"
          aria-label="ILM-UL-FARAIZ home"
          className="group inline-flex min-h-10 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold"
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-ilf-gold/75 bg-ilf-gold/10 text-ilf-gold transition-colors duration-150 group-hover:bg-ilf-gold group-hover:text-ilf-deep sm:size-9">
            <EightFoldStar className="size-4 sm:size-4.5" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ilf-ivory sm:text-[13px] sm:tracking-[0.22em]">
            ILM-UL-FARAIZ
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link key={item.label} href={item.href} className={linkClasses}>
              {item.label}
            </Link>
          ))}
          <div className="ml-2">
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex items-center gap-1.5 md:hidden">
          <ThemeToggle />
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="welcome-mobile-menu"
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-ilf-olive/35 bg-ilf-midnight/70 px-3 text-xs font-medium text-ilf-ivory transition-all duration-150 hover:border-ilf-gold hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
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
              className="ilf-floating-bar absolute inset-x-0 top-full mt-2 rounded-3xl px-4 py-2 md:hidden"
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
              </ul>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
