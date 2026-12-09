import { HEIR_DEFINITIONS } from '@/domain';
import type { DeceasedGender, HeirInputEntry, SpecialCaseFlags } from '@/domain';
import type { EligibilityValidationError } from './types';

function isKnownHeirId(heirId: string): heirId is keyof typeof HEIR_DEFINITIONS {
  return Object.prototype.hasOwnProperty.call(HEIR_DEFINITIONS, heirId);
}

/**
 * Validates deceased gender, heir cardinalities, generational depths, duplicates,
 * spousal gender compatibility, and impediment counts.
 */
export function validateEligibilityInput(
  deceasedGender: DeceasedGender,
  heirs: readonly HeirInputEntry[],
  specialCases?: SpecialCaseFlags
): readonly EligibilityValidationError[] {
  const errors: EligibilityValidationError[] = [];

  if (deceasedGender !== 'male' && deceasedGender !== 'female') {
    errors.push({
      code: 'INVALID_DECEASED_GENDER',
      path: 'deceasedGender',
      message: `Deceased gender must be 'male' or 'female' (received "${String(deceasedGender)}").`,
    });
  }

  if (!Array.isArray(heirs)) {
    errors.push({
      code: 'INVALID_HEIRS_ARRAY',
      path: 'heirs',
      message: 'Heirs list must be an array.',
    });
    return Object.freeze(errors);
  }

  if (specialCases !== undefined && (specialCases === null || typeof specialCases !== 'object')) {
    errors.push({
      code: 'INVALID_HEIRS_ARRAY',
      path: 'specialCases',
      message: 'specialCases must be an object when provided.',
    });
  }

  const seenNonDepthHeirs = new Set<string>();
  const seenDepthPairs = new Set<string>();

  heirs.forEach((entry, index) => {
    const basePath = `heirs[${index}]`;
    if (entry === null || typeof entry !== 'object') {
      errors.push({
        code: 'INVALID_HEIRS_ARRAY',
        path: basePath,
        message: 'Each heir entry must be a non-null object.',
      });
      return;
    }

    const rawId = entry.heirId as string;
    if (typeof rawId !== 'string' || !isKnownHeirId(rawId)) {
      errors.push({
        code: 'UNKNOWN_HEIR_ID',
        path: `${basePath}.heirId`,
        message: `Unknown heir identifier "${String(rawId)}".`,
      });
      return;
    }

    const def = HEIR_DEFINITIONS[rawId];

    if (
      def.requiredDeceasedGender !== null &&
      (deceasedGender === 'male' || deceasedGender === 'female') &&
      def.requiredDeceasedGender !== deceasedGender &&
      entry.count > 0
    ) {
      errors.push({
        code: 'INCOMPATIBLE_SPOUSE_FOR_DECEASED_GENDER',
        path: `${basePath}.heirId`,
        heirId: def.id,
        message: `${def.englishName} cannot be selected with count > 0 when deceased is ${deceasedGender}.`,
      });
    }

    if (typeof entry.count !== 'number' || !Number.isInteger(entry.count)) {
      errors.push({
        code: 'NON_INTEGER_COUNT',
        path: `${basePath}.count`,
        heirId: def.id,
        message: `Heir count for ${def.englishName} must be an integer.`,
      });
    } else if (entry.count < def.minCount) {
      errors.push({
        code: 'NEGATIVE_COUNT',
        path: `${basePath}.count`,
        heirId: def.id,
        message: `Heir count for ${def.englishName} cannot be negative.`,
      });
    } else if (entry.count > def.maxCount) {
      errors.push({
        code: 'COUNT_EXCEEDS_MAX',
        path: `${basePath}.count`,
        heirId: def.id,
        message: `Heir count for ${def.englishName} (${entry.count}) exceeds Shariah/domain limit of ${def.maxCount}.`,
      });
    }

    if (!def.supportsDepth) {
      if (entry.depth !== undefined) {
        errors.push({
          code: 'UNSUPPORTED_DEPTH_FOR_HEIR',
          path: `${basePath}.depth`,
          heirId: def.id,
          message: `Generational depth is not supported for ${def.englishName}.`,
        });
      }
      if (seenNonDepthHeirs.has(def.id)) {
        errors.push({
          code: 'DUPLICATE_HEIR_ENTRY',
          path: `${basePath}.heirId`,
          heirId: def.id,
          message: `Duplicate entry for heir "${def.id}".`,
        });
      } else {
        seenNonDepthHeirs.add(def.id);
      }
    } else {
      const effectiveDepth = entry.depth ?? 2;
      if (
        typeof effectiveDepth !== 'number' ||
        !Number.isInteger(effectiveDepth) ||
        effectiveDepth < 2
      ) {
        errors.push({
          code: 'INVALID_GENERATIONAL_DEPTH',
          path: `${basePath}.depth`,
          heirId: def.id,
          message: `Generational depth for ${def.englishName} must be an integer >= 2.`,
        });
      } else {
        const depthKey = `${def.id}:${effectiveDepth}`;
        if (seenDepthPairs.has(depthKey)) {
          errors.push({
            code: 'DUPLICATE_HEIR_DEPTH_ENTRY',
            path: `${basePath}.depth`,
            heirId: def.id,
            message: `Duplicate entry for "${def.id}" at generational depth ${effectiveDepth}.`,
          });
        } else {
          seenDepthPairs.add(depthKey);
        }
      }
    }

    if (entry.impediments !== undefined) {
      const imp = entry.impediments;
      const diffRel = imp.differenceOfReligionCount;
      const directQatl = imp.directUnlawfulHomicideCount;
      const disputedQatl = imp.disputedHomicideCount ?? 0;

      const invalidDiff =
        typeof diffRel !== 'number' || !Number.isInteger(diffRel) || diffRel < 0;
      const invalidDirect =
        typeof directQatl !== 'number' ||
        !Number.isInteger(directQatl) ||
        directQatl < 0;
      const invalidDisputed =
        typeof disputedQatl !== 'number' ||
        !Number.isInteger(disputedQatl) ||
        disputedQatl < 0;

      if (invalidDiff || invalidDirect || invalidDisputed) {
        errors.push({
          code: 'INVALID_IMPEDIMENT_COUNT',
          path: `${basePath}.impediments`,
          heirId: def.id,
          message: `Impediment counts for ${def.englishName} must be non-negative integers.`,
        });
      } else if (
        typeof entry.count === 'number' &&
        Number.isInteger(entry.count) &&
        diffRel + directQatl + disputedQatl > entry.count
      ) {
        errors.push({
          code: 'IMPEDIMENTS_EXCEED_HEIR_COUNT',
          path: `${basePath}.impediments`,
          heirId: def.id,
          message: `Sum of impediment counts (${diffRel + directQatl + disputedQatl}) exceeds heir count (${entry.count}) for ${def.englishName}.`,
        });
      }
    }
  });

  return Object.freeze(errors);
}
