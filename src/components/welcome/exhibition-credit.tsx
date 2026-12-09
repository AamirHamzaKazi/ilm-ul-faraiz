import { EightFoldStar } from './geometric-pattern';

export const EXHIBITION_INFO = {
  event: 'TLM — Teaching Learning Method',
  school: 'Suffah English High School',
  department: 'Islamic Department',
  mentor: 'Zulekha Aapa',
} as const;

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
