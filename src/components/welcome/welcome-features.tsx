import Link from 'next/link';

const CARDS = [
  {
    numeral: '01',
    title: 'Understand Family Relationships',
    description:
      'Build your family tree and see which relatives are entitled to inherit — and why others are not.',
  },
  {
    numeral: '02',
    title: 'Explore Estate Distribution',
    description:
      'Enter assets, debts and bequests and see what is left to divide among the heirs.',
  },
  {
    numeral: '03',
    title: 'See Transparent Calculations',
    description:
      'Follow every step of the working, with each ruling explained and linked to its source.',
  },
] as const;

const inlineLink =
  'font-medium text-ilf-gold underline-offset-4 transition-colors duration-150 hover:text-ilf-ivory hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ilf-gold';

export function WelcomeFeatures() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-4 border-t border-ilf-olive/30 bg-ilf-deep"
    >
      <div className="mx-auto max-w-[1040px] px-5 py-14 md:px-8 md:py-[72px]">
        <h2
          id="how-it-works-title"
          className="font-display text-center text-[21px] font-medium tracking-[-0.01em] text-ilf-ivory md:text-2xl xl:text-[26px]"
        >
          What Ilm-ul-Faraiz does
        </h2>

        <ul className="mt-10 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
          {CARDS.map((card) => (
            <li
              key={card.numeral}
              className="border border-ilf-olive/30 p-5 max-md:border-l-2 max-md:border-l-ilf-gold md:p-6 xl:p-8"
            >
              <p className="text-xs font-semibold tracking-[0.14em] text-ilf-gold">
                {card.numeral}
              </p>
              <h3 className="mt-3 text-lg font-semibold leading-snug text-ilf-ivory">
                {card.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ilf-grey">
                {card.description}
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
