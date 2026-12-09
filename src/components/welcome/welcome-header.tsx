'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EightFoldStar } from './geometric-pattern';
import { ExhibitionHeaderBar } from './exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Sample Cases', href: '/samples' },
  { label: 'Methodology & Sources', href: '/methodology' },
] as const;

const linkClasses =
  'inline-flex min-h-11 items-center px-3 text-sm font-medium text-ilf-ivory transition-colors duration-150 hover:text-ilf-gold active:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold';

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
    <header className="relative z-20 border-b border-ilf-olive/25 bg-ilf-deep">
      <ExhibitionHeaderBar />
      <div className="mx-auto flex h-[60px] max-w-[1360px] items-center justify-between px-5 md:h-[72px] md:px-8 xl:px-10">
        <Link
          href="/"
          aria-label="ILM-UL-FARAIZ home"
          className="group inline-flex min-h-11 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold"
        >
          <span className="flex size-9 items-center justify-center border border-ilf-gold text-ilf-gold transition-colors duration-150 group-hover:bg-ilf-gold group-hover:text-ilf-deep">
            <EightFoldStar className="size-5" />
          </span>
          <span className="text-[13px] font-semibold uppercase tracking-[0.22em] text-ilf-ivory">
            ILM-UL-FARAIZ
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
          {NAV_LINKS.map((item) => (
            <Link key={item.label} href={item.href} className={linkClasses}>
              {item.label}
            </Link>
          ))}
          <div className="ml-2">
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="welcome-mobile-menu"
            className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-ilf-ivory transition-colors duration-150 hover:text-ilf-gold active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.nav
            id="welcome-mobile-menu"
            aria-label="Mobile"
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full border-b border-ilf-olive/25 bg-ilf-deep px-5 pb-4 md:hidden"
          >
            <ul className="divide-y divide-ilf-ivory/10">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-[52px] items-center text-base font-medium text-ilf-ivory transition-colors duration-150 hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
