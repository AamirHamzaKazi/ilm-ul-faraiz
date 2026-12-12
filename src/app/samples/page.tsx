import type { Metadata } from 'next';
import Link from 'next/link';
import { FloatingHeaderShell } from '@/components/layout/floating-header';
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
      <FloatingHeaderShell
        subtitle="Sample Cases"
        rightSlot={
          <>
            <Link
              href="/methodology"
              className="hidden min-h-10 items-center rounded-full px-3 text-xs font-medium text-ilf-ivory/90 transition-colors hover:bg-ilf-olive/15 hover:text-ilf-gold sm:inline-flex"
            >
              Methodology
            </Link>
            <Link
              href="/start"
              className="inline-flex min-h-10 items-center rounded-full bg-ilf-gold px-4 text-xs font-semibold text-ilf-deep transition-all hover:bg-ilf-ivory active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Begin →
            </Link>
          </>
        }
      />

      <main className="mx-auto w-full max-w-[1040px] flex-1 space-y-10 px-4 py-10 sm:px-6 md:px-8 md:py-14">
        <section className="space-y-3 border-b border-ilf-olive/25 pb-8">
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
