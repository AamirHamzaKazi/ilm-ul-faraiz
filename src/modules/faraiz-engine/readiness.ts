import type { VerificationStatus } from '@/domain';
import type { FaraizRuleId } from './types';

export type FaraizRuleSupport =
  | 'SUPPORTED_PROVISIONALLY'
  | 'SUPPORTED_WITH_CASE_GATES'
  | 'UNSUPPORTED';

export interface FaraizRuleReadiness {
  readonly support: FaraizRuleSupport;
  readonly relatedPhase1Modules: readonly string[];
  readonly sourceReferences: readonly string[];
  readonly caseLimits: readonly string[];
  readonly verificationStatus: VerificationStatus;
}

const SOURCE_BACKED: VerificationStatus =
  'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)';
const PARTIALLY_UNVERIFIED: VerificationStatus =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)';

export const FARAIZ_RULE_READINESS: Readonly<
  Partial<Record<FaraizRuleId, FaraizRuleReadiness>>
> = Object.freeze({
  'FEC-FARD-01': {
    support: 'SUPPORTED_WITH_CASE_GATES',
    relatedPhase1Modules: Object.freeze(['07', '09', '11', '12']),
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/03-hadith-foundation.md',
      'docs/phase-1/06-heir-classification.md',
    ]),
    caseLimits: Object.freeze([
      'Only implemented fixed-share branches and Eligibility Engine capacities are supported.',
      'Unimplemented heir degrees, including higher true paternal grandfather degrees, and unresolved eligibility cases remain blocked.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
  'FEC-ASABAH-01': {
    support: 'SUPPORTED_WITH_CASE_GATES',
    relatedPhase1Modules: Object.freeze(['08', '09', '11', '12']),
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/03-hadith-foundation.md',
      'docs/phase-1/06-heir-classification.md',
    ]),
    caseLimits: Object.freeze([
      'The Eligibility Engine must resolve the supported priority and capacity before allocation.',
      'Only the immediate true paternal grandfather degree is supported; unsupported descendant degrees and unresolved claimant tiers remain blocked.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
  'FEC-AWL-01': {
    support: 'SUPPORTED_PROVISIONALLY',
    relatedPhase1Modules: Object.freeze(['10']),
    sourceReferences: Object.freeze([
      'docs/phase-1/05-inheritance-terminology.md',
    ]),
    caseLimits: Object.freeze([
      'Awl is applied only to fixed shares already produced by supported Fard rules.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
  'FEC-RADD-01': {
    support: 'SUPPORTED_WITH_CASE_GATES',
    relatedPhase1Modules: Object.freeze(['10']),
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/05-inheritance-terminology.md',
      'docs/phase-1/17-open-questions-and-verification.md',
    ]),
    caseLimits: Object.freeze([
      'Non-spouse blood-heir Radd is supported.',
      'Any Radd case with a surviving spouse is blocked until the source inconsistency and sole-spouse precedence are resolved.',
    ]),
    verificationStatus: PARTIALLY_UNVERIFIED,
  },
  'FEC-UMAR-01': {
    support: 'SUPPORTED_WITH_CASE_GATES',
    relatedPhase1Modules: Object.freeze(['13']),
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/05-inheritance-terminology.md',
    ]),
    caseLimits: Object.freeze([
      'Only the two documented spouse + mother + father cases without descendants or two-or-more siblings are supported.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
  'FEC-MUSHT-01': {
    support: 'SUPPORTED_WITH_CASE_GATES',
    relatedPhase1Modules: Object.freeze(['13']),
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/03-hadith-foundation.md',
      'docs/phase-1/06-heir-classification.md',
    ]),
    caseLimits: Object.freeze([
      'Only the documented husband, mother, two-or-more uterine siblings, and full sibling(s) case is supported.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
  'FEC-TASHIH-01': {
    support: 'SUPPORTED_PROVISIONALLY',
    relatedPhase1Modules: Object.freeze(['15']),
    sourceReferences: Object.freeze([
      'docs/phase-1/05-inheritance-terminology.md',
    ]),
    caseLimits: Object.freeze([
      'Tashih normalizes supported shares only; it does not make an unsupported share rule valid.',
    ]),
    verificationStatus: SOURCE_BACKED,
  },
});

export function getUnsupportedFaraizRules(
  ruleIds: readonly FaraizRuleId[]
): readonly FaraizRuleId[] {
  return Object.freeze(
    [...new Set(ruleIds)].filter(
      (ruleId) => FARAIZ_RULE_READINESS[ruleId]?.support === 'UNSUPPORTED'
    )
  );
}
