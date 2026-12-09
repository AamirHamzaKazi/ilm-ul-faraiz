import { useId } from 'react';

/** Maximum opacity for the decorative pattern (spec: 3% max, never competes with text). */
export const PATTERN_OPACITY = 0.03;

interface StarProps {
  readonly className?: string;
  readonly strokeWidth?: number;
}

/**
 * Eight-fold star (octagram): two concentric squares, one rotated 45°.
 * Pure geometry, stroke only, inherits colour via currentColor.
 */
export function EightFoldStar({ className, strokeWidth = 1 }: StarProps) {
  return (
    <svg
      viewBox="-10 -10 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="-6" y="-6" width="12" height="12" vectorEffect="non-scaling-stroke" />
      <rect
        x="-6"
        y="-6"
        width="12"
        height="12"
        transform="rotate(45)"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

type Edge = 'left' | 'right' | 'top';

const MASKS: Record<Edge, string> = {
  left: 'linear-gradient(to right, #000 0%, transparent 100%)',
  right: 'linear-gradient(to left, #000 0%, transparent 100%)',
  top: 'linear-gradient(to bottom, #000 0%, transparent 100%)',
};

interface PatternBandProps {
  readonly edge: Edge;
  readonly className?: string;
}

/**
 * Extremely subtle eight-fold tessellation. Rendered only in margin bands and
 * faded to nothing before the text column. Purely decorative.
 */
export function PatternBand({ edge, className = '' }: PatternBandProps) {
  const id = useId().replace(/:/g, '');
  const patternId = `ilf-khatam-${id}`;

  return (
    <div
      aria-hidden="true"
      className={`ilf-pattern pointer-events-none absolute ${className}`}
      style={{ maskImage: MASKS[edge], WebkitMaskImage: MASKS[edge] }}
    >
      <svg width="100%" height="100%" className="block text-ilf-gold">
        <defs>
          <pattern
            id={patternId}
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeOpacity={PATTERN_OPACITY}
              strokeWidth="1"
            >
              {/* Central octagram */}
              <rect x="20" y="20" width="24" height="24" />
              <rect x="20" y="20" width="24" height="24" transform="rotate(45 32 32)" />
              {/* Corner octagrams complete the tessellation across tiles */}
              <g transform="translate(0 0)">
                <rect x="-12" y="-12" width="24" height="24" />
                <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" />
              </g>
              <g transform="translate(64 0)">
                <rect x="-12" y="-12" width="24" height="24" />
                <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" />
              </g>
              <g transform="translate(0 64)">
                <rect x="-12" y="-12" width="24" height="24" />
                <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" />
              </g>
              <g transform="translate(64 64)">
                <rect x="-12" y="-12" width="24" height="24" />
                <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
