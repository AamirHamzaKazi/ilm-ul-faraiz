import Link from 'next/link';
import { BookOpen, GitFork, Scale } from 'lucide-react';

const CARDS = [
  {
    numeral: '01',
    title: 'Understand Family Relationships',
    description:
      'Build your family tree and see which relatives are entitled to inherit — and why others are not.',
    Icon: GitFork,
  },
  {
    numeral: '02',
    title: 'Explore Estate Distribution',
    description:
      'Enter assets, debts and bequests and see what is left to divide among the heirs.',
    Icon: Scale,
  },
  {
    numeral: '03',
    title: 'See Transparent Calculations',
    description:
      'Follow every step of the working, with each ruling explained and linked to its source.',
    Icon: BookOpen,
  },
] as const;

const inlineLink =
  'inline-flex min-h-10 items-center font-medium text-ilf-gold underline-offset-4 transition-colors duration-150 hover:text-ilf-ivory hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold';

export function WelcomeFeatures() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-24 border-t border-ilf-olive/25 bg-ilf-deep"
    >
      <div className="mx-auto max-w-[1060px] px-5 py-14 md:px-8 md:py-[72px]">
        <h2
          id="how-it-works-title"
          className="font-display text-center text-[22px] font-medium tracking-[-0.01em] text-ilf-ivory md:text-2xl xl:text-[28px]"
        >
          What Ilm-ul-Faraiz does
        </h2>

        <ul className="mt-9 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
          {CARDS.map(({ numeral, title, description, Icon }) => (
            <li
              key={numeral}
              className="group rounded-2xl border border-ilf-olive/25 bg-ilf-midnight/50 p-5 transition-colors duration-200 hover:border-ilf-gold/55 md:p-6 xl:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl border border-ilf-gold/35 bg-ilf-gold/10 text-ilf-gold transition-colors group-hover:bg-ilf-gold/20">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold tracking-[0.14em] text-ilf-gold/80">
                  {numeral}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-snug text-ilf-ivory">
                {title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ilf-grey">
                {description}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-[15px] text-ilf-grey">
          <Link href="/start" className={inlineLink}>
            Begin Calculation →
          </Link>
          <span aria-hidden="true" className="mx-3 text-ilf-olive">
            ·
          </span>
          <Link href="/methodology" className={inlineLink}>
            Methodology &amp; Sources →
          </Link>
        </p>
      </div>
    </section>
  );
}
