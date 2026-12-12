import Link from 'next/link';
import { BookOpen, GitFork, Scale } from 'lucide-react';

const CARDS = [
  {
    numeral: '01',
    arabic: 'الأنساب والحجب',
    title: 'Understand Family Relationships',
    description:
      'Build your family tree and see which relatives are entitled to inherit — and why others are not.',
    Icon: GitFork,
  },
  {
    numeral: '02',
    arabic: 'ميزان التركة',
    title: 'Explore Estate Distribution',
    description:
      'Enter assets, debts and bequests and see what is left to divide among the heirs.',
    Icon: Scale,
  },
  {
    numeral: '03',
    arabic: 'بيان المسألة',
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
      <div className="mx-auto max-w-[1080px] px-5 py-16 md:px-8 md:py-20">
        <div className="text-center">
          <p lang="ar" dir="rtl" className="font-arabic text-lg text-ilf-gold/90">
            منهجية العرض والحساب
          </p>
          <h2
            id="how-it-works-title"
            className="font-display mt-1.5 text-[24px] font-medium tracking-[-0.01em] text-ilf-ivory md:text-[28px] xl:text-[32px]"
          >
            What Ilm-ul-Faraiz does
          </h2>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 md:mt-12 md:grid-cols-3 md:gap-6">
          {CARDS.map(({ numeral, arabic, title, description, Icon }) => (
            <li
              key={numeral}
              className="ilf-editorial-card group relative overflow-hidden rounded-2xl border border-ilf-olive/25 bg-ilf-midnight/75 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ilf-gold/55 md:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl border border-ilf-gold/35 bg-ilf-gold/10 text-ilf-gold transition-colors group-hover:bg-ilf-gold group-hover:text-ilf-deep">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-2xl font-medium tracking-tight text-ilf-gold/35 transition-colors group-hover:text-ilf-gold/70">
                  {numeral}
                </span>
              </div>
              <p lang="ar" dir="rtl" className="font-arabic mt-5 text-base text-ilf-gold/90">
                {arabic}
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-snug text-ilf-ivory">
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
