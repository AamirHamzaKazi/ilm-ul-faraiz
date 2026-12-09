import { EightFoldStar } from './geometric-pattern';

export const EXHIBITION_INFO = {
  event: 'TLM — Teaching Learning Material',
  headerTitle: 'Teaching Learning Material',
  school: 'Suffah English High School',
  department: 'Islamic Department',
  mentor: 'Bushra Aapa',
} as const;

export function ExhibitionHeaderBar() {
  return (
    <div className="border-b border-ilf-gold/15 bg-ilf-midnight/90 px-4 py-1.5">
      <div className="mx-auto flex max-w-[1360px] items-center justify-center gap-3 text-center">
        <span
          aria-hidden="true"
          className="hidden h-px w-10 bg-ilf-gold/35 sm:block md:w-16"
        />
        <EightFoldStar
          className="size-2.5 shrink-0 text-ilf-gold/80"
          strokeWidth={1.2}
        />
        <span className="font-display text-[11px] font-medium tracking-[0.22em] text-ilf-gold uppercase sm:text-xs sm:tracking-[0.26em]">
          {EXHIBITION_INFO.headerTitle}
        </span>
        <EightFoldStar
          className="size-2.5 shrink-0 text-ilf-gold/80"
          strokeWidth={1.2}
        />
        <span
          aria-hidden="true"
          className="hidden h-px w-10 bg-ilf-gold/35 sm:block md:w-16"
        />
      </div>
    </div>
  );
}

export function ExhibitionPlaque() {
  return (
    <aside
      aria-label="Exhibition details"
      className="mx-auto w-full max-w-[38rem] border border-ilf-olive/35 bg-ilf-deep/70 px-5 py-4 text-center"
    >
      <p className="inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ilf-gold">
        <EightFoldStar className="size-2.5 shrink-0" />
        <span>{EXHIBITION_INFO.event}</span>
        <EightFoldStar className="size-2.5 shrink-0" />
      </p>
      <p className="font-display mt-1.5 text-[15px] font-medium tracking-[0.01em] text-ilf-ivory md:text-base">
        {EXHIBITION_INFO.school}
        <span aria-hidden="true" className="mx-2 text-ilf-gold/70">
          ·
        </span>
        {EXHIBITION_INFO.department}
      </p>
      <p className="mt-1 text-xs text-ilf-grey">
        Mentor:{' '}
        <span className="font-medium text-ilf-ivory">
          {EXHIBITION_INFO.mentor}
        </span>
      </p>
    </aside>
  );
}
