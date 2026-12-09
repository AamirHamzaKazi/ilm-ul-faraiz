import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_QUESTIONS } from '@/domain';
import {
  HADITH_FOUNDATION_ENTRIES,
  QURANIC_FOUNDATION_VERSES,
} from '@/modules/islamic-evidence';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import {
  ExhibitionHeaderBar,
  ExhibitionPlaque,
} from '@/components/welcome/exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { WelcomeFooter } from '@/components/welcome/welcome-footer';

export const metadata: Metadata = {
  title: 'Methodology & Sources — Ilm-ul-Faraiz',
  description:
    'Qur’anic verses, authentic Hadith narrations, classical Hanafi jurisprudence methodology, exact rational arithmetic, and scholarly review safeguards.',
};

const TARIKAH_STAGES = [
  {
    step: '01',
    title: 'Asset-Attached Rights (Al-Huquq al-Muta‘alliqah bi-‘Ayn al-Tarikah)',
    detail:
      'Rights tied directly to specific estate property, such as a pledge or mortgage (Rahn), are settled from the encumbered asset before general deductions.',
  },
  {
    step: '02',
    title: 'Funeral and Burial Expenses (Tajhiz wa Takfin)',
    detail:
      'Reasonable, customary burial expenses for the deceased are paid from the remaining estate without extravagance or stinginess.',
  },
  {
    step: '03',
    title: 'Outstanding Debts Owed to People (Duyun al-‘Ibad)',
    detail:
      'Verified human debts, including unpaid bridal dower (Mahr), are settled in full prior to bequests. Under Hanafi fiqh, unperformed obligations owed to Allah (Huquq Allah such as unpaid Zakah) lapse at death unless explicitly bequeathed within one-third.',
  },
  {
    step: '04',
    title: 'Valid Bequests (Wasiyyah) Within One-Third',
    detail:
      'Voluntary bequests to non-heirs are executed up to one-third of the post-debt estate. Bequests exceeding one-third or made in favour of an existing heir require post-mortem consent of affected adult sane heirs.',
  },
  {
    step: '05',
    title: 'Distribution Among Eligible Heirs (Mirath)',
    detail:
      'The net distributable estate is divided strictly according to Hanafi mufta-bihi inheritance jurisprudence using exact BigInt rational fractions, with zero floating-point rounding internally.',
  },
] as const;

const CLASSICAL_TEXTS = [
  {
    title: 'Al-Sirajiyyah (Al-Fara’id al-Sirajiyyah)',
    author: 'Siraj al-Din Muhammad ibn Muhammad al-Sajawandi (d. 600 AH)',
    role: 'Primary classical Hanafi inheritance manual for fixed shares, Asabah, Hijab, Awl, Radd, and Tashih.',
  },
  {
    title: 'Al-Mukhtasar al-Quduri',
    author: 'Imam Ahmad ibn Muhammad al-Quduri (d. 428 AH)',
    role: 'Foundational Hanafi matn on Kitab al-Fara’id and Kitab al-Wasaya.',
  },
  {
    title: 'Al-Hidayah fi Sharh Bidayat al-Mubtadi',
    author: 'Burhan al-Din ‘Ali ibn Abi Bakr al-Marghinani (d. 593 AH)',
    role: 'Authoritative Hanafi reference on pre-distribution obligations, debts, and Kitab al-Wasaya.',
  },
  {
    title: 'Radd al-Muhtar & Qurrat ‘Uyun al-Akhyar',
    author: 'Ibn ‘Abidin (d. 1252 AH) & ‘Ala’ al-Din ibn ‘Abidin (d. 1306 AH)',
    role: 'Adopted late-Hanafi fatwa (mufta-bihi) positions, noting Kitab al-Fara’id completion in the Takmilah.',
  },
] as const;

export default function MethodologyPage() {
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
              <span className="block text-xs text-ilf-grey">
                Methodology &amp; Sources
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-4">
            <Link
              href="/samples"
              className="inline-flex min-h-11 items-center text-sm text-ilf-ivory transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Sample Cases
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

      <main className="mx-auto w-full max-w-[1040px] flex-1 space-y-14 px-5 py-12 md:px-8 md:py-16">
        <section className="space-y-4 border-b border-ilf-olive/30 pb-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-ilf-gold uppercase">
            Jurisprudential Basis &amp; Verification
          </p>
          <h1 className="font-display text-3xl font-medium text-ilf-ivory md:text-4xl">
            Methodology &amp; Sources
          </h1>
          <p className="max-w-3xl text-[15px] leading-relaxed text-ilf-grey">
            Ilm-ul-Faraiz models Islamic inheritance jurisprudence exclusively
            according to the adopted Hanafi school (<span className="italic">mufta-bihi</span>{' '}
            rulings), grounded directly in the Holy Qur’an, authentic Prophetic
            traditions, and classical Hanafi juristic manuals. All internal share
            and monetary calculations use exact arbitrary-precision rational
            arithmetic (BigInt numerators and denominators) with no floating-point
            approximations.
          </p>

          <div
            role="note"
            className="mt-6 border border-ilf-gold/50 bg-ilf-deep p-5 text-sm leading-relaxed text-ilf-ivory"
          >
            <p className="font-semibold text-ilf-gold">
              Educational Scope &amp; Scholarly Review Notice
            </p>
            <p className="mt-2 text-ilf-grey">
              This platform is an educational and research tool. While every
              implemented rule is documented against primary sources, its ruleset
              has not yet undergone formal certification by a qualified Mufti or
              Dar al-Ifta. Complex or unresolved scenarios — such as distant
              kindred (<span className="italic">Dhawu al-Arham</span>), unborn
              heirs (<span className="italic">Haml</span>), missing persons (
              <span className="italic">Mafqud</span>), simultaneous deaths,
              disputed homicide impediments, or contested bequests — are
              deliberately blocked with an explicit referral to a qualified
              Islamic scholar rather than guessed.
            </p>
          </div>

          <div className="pt-2">
            <ExhibitionPlaque />
          </div>
        </section>

        <section aria-labelledby="quran-sources" className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ilf-gold uppercase">
              Primary Revelation
            </p>
            <h2
              id="quran-sources"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              The Four Foundational Qur’anic Verses
            </h2>
          </div>

          <div className="space-y-6">
            {QURANIC_FOUNDATION_VERSES.map((verse) => (
              <article
                key={verse.ruleId}
                className="border border-ilf-olive/35 bg-ilf-deep p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ilf-olive/25 pb-3">
                  <h3 className="font-display text-xl font-medium text-ilf-ivory">
                    {verse.referenceLabel}
                  </h3>
                  <span className="text-xs font-medium tracking-[0.12em] text-ilf-gold">
                    {verse.ruleId}
                  </span>
                </div>

                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic mt-5 text-right text-2xl leading-[2] text-ilf-ivory"
                >
                  {verse.arabicUthmani}
                </p>

                <p className="mt-4 border-l-2 border-ilf-gold/50 pl-4 text-sm leading-relaxed text-ilf-ivory/90">
                  {verse.englishSahihInternational}
                </p>

                {verse.legalClarificationNote ? (
                  <p className="mt-3 text-xs leading-relaxed text-ilf-gold">
                    Note: {verse.legalClarificationNote}
                  </p>
                ) : null}

                <div className="mt-5 grid gap-4 border-t border-ilf-olive/25 pt-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-ilf-gold uppercase">
                      Hanafi Application
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ilf-grey">
                      {verse.hanafiKeyPoints.map((point) => (
                        <li key={point}>• {point}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-ilf-grey uppercase">
                      Scholarly Context
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ilf-grey">
                      {verse.scholarlyDisagreements.map((note) => (
                        <li key={note}>• {note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="hadith-sources" className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ilf-gold uppercase">
              Prophetic Tradition
            </p>
            <h2
              id="hadith-sources"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              Documented Hadith Evidence
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {HADITH_FOUNDATION_ENTRIES.map((entry) => (
              <article
                key={entry.ruleId}
                className="flex flex-col justify-between border border-ilf-olive/35 bg-ilf-deep p-5"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.12em] text-ilf-gold">
                      {entry.ruleId}
                    </span>
                    <span className="text-[11px] text-ilf-grey">
                      {entry.references
                        .map((ref) => `${ref.collection} ${ref.hadithNumbers}`)
                        .join(' · ')}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-ilf-ivory">
                    {entry.title}
                  </h3>
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic mt-3 text-right text-lg leading-loose text-ilf-ivory"
                  >
                    {entry.arabicText}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ilf-ivory/90">
                    “{entry.englishTranslation}”
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-ilf-olive/25 pt-3 text-xs text-ilf-grey">
                  <p>
                    <span className="font-medium text-ilf-ivory">Grading:</span>{' '}
                    {entry.gradingSummary}
                  </p>
                  <p>
                    <span className="font-medium text-ilf-ivory">
                      Hanafi ruling:
                    </span>{' '}
                    {entry.hanafiApplication}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="tarikah-order" className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ilf-gold uppercase">
              Pre-Distribution Sequence
            </p>
            <h2
              id="tarikah-order"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              Hanafi Order of Estate Settlement (Tarikah)
            </h2>
          </div>

          <ol className="space-y-3">
            {TARIKAH_STAGES.map((stage) => (
              <li
                key={stage.step}
                className="flex gap-4 border border-ilf-olive/35 bg-ilf-deep p-5"
              >
                <span className="shrink-0 text-sm font-semibold tracking-[0.12em] text-ilf-gold">
                  {stage.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ilf-ivory">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ilf-grey">
                    {stage.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="classical-works" className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ilf-gold uppercase">
              Classical Authorities
            </p>
            <h2
              id="classical-works"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              Primary Classical Hanafi References
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {CLASSICAL_TEXTS.map((text) => (
              <div
                key={text.title}
                className="border border-ilf-olive/35 bg-ilf-deep p-5"
              >
                <h3 className="text-base font-semibold text-ilf-ivory">
                  {text.title}
                </h3>
                <p className="mt-1 text-xs text-ilf-gold">{text.author}</p>
                <p className="mt-2 text-xs leading-relaxed text-ilf-grey">
                  {text.role}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="safeguards-section" className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ilf-gold uppercase">
              Transparency &amp; Safeguards
            </p>
            <h2
              id="safeguards-section"
              className="font-display mt-1 text-2xl font-medium text-ilf-ivory"
            >
              Tracked Open Questions &amp; Scholarly Review Gates
            </h2>
            <p className="mt-2 text-sm text-ilf-grey">
              Whenever a calculation touches any of the unresolved items below,
              the engine halts automatically instead of guessing or silently
              simplifying a ruling.
            </p>
          </div>

          <div className="space-y-3">
            {Object.values(OPEN_QUESTIONS).map((item) => (
              <div
                key={item.id}
                className="border border-ilf-olive/35 bg-ilf-deep p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-[0.1em] text-ilf-gold">
                    {item.id}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.1em] text-ilf-grey">
                    {item.safeguardPolicy === 'BLOCK_AND_REFER_SCHOLAR'
                      ? 'Blocks & refers to scholar'
                      : 'Provisional notice'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-ilf-ivory">
                  {item.summary}
                </p>
                <p className="mt-1 text-xs text-ilf-grey">
                  Status: {item.status}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ilf-olive/30 pt-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm text-ilf-grey transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            ← Back to Welcome
          </Link>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/samples"
              className="inline-flex min-h-12 items-center border border-ilf-gold/50 px-6 text-sm font-medium text-ilf-ivory transition-colors hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Explore Sample Cases
            </Link>
            <Link
              href="/start"
              className="inline-flex min-h-12 items-center bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep transition-colors hover:bg-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Begin Calculation →
            </Link>
          </div>
        </div>
      </main>

      <WelcomeFooter />
    </div>
  );
}
