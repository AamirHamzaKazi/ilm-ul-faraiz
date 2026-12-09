import type { Metadata } from 'next';
import Link from 'next/link';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ExhibitionHeaderBar } from '@/components/welcome/exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { WelcomeFooter } from '@/components/welcome/welcome-footer';
import { SampleCasesView } from '@/components/samples/sample-cases-view';

export const metadata: Metadata = {
  title: 'Sample Cases — Ilm-ul-Faraiz',
  description:
    'Explore curated Islamic inheritance scenarios including ordinary nuclear estates, Awl, grandfather blocking, Umariyyatayn, Al-Mushtarakah, and Rahn with Wasiyyah.',
};

export default function SamplesPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-ilf-midnight text-ilf-ivory">
      <header className="border-b border-ilf-olive/30 bg-ilf-deep">
        <ExhibitionHeaderBar />
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8 xl:px-10">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <EightFoldStar className="size-6 shrink-0" />
            <span>
              <span className="block text-sm font-semibold tracking-[0.18em] text-ilf-ivory">
                ILM-UL-FARAIZ
              </span>
              <span className="block text-xs text-ilf-grey">Sample Cases</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-4">
            <Link
              href="/methodology"
              className="inline-flex min-h-11 items-center text-sm text-ilf-ivory transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Methodology &amp; Sources
            </Link>
            <Link
              href="/start"
              className="inline-flex min-h-11 items-center bg-ilf-gold px-5 text-sm font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Begin Calculation →
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1040px] flex-1 space-y-10 px-5 py-12 md:px-8 md:py-16">
        <section className="space-y-3 border-b border-ilf-olive/30 pb-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-ilf-gold uppercase">
            Worked Demonstrations
          </p>
          <h1 className="font-display text-3xl font-medium text-ilf-ivory md:text-4xl">
            Explore Sample Inheritance Cases
          </h1>
          <p className="max-w-3xl text-[15px] leading-relaxed text-ilf-grey">
            Select any classical scenario below to load its family tree and
            estate figures immediately. You can adjust relatives, edit assets or
            debts, and inspect every exact step of the calculation.
          </p>
        </section>

        <SampleCasesView />
      </main>

      <WelcomeFooter />
    </div>
  );
}
