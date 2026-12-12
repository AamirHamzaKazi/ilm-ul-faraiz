import type { VerificationStatus } from '@/domain';
import type { FaraizRuleEvidence, FaraizRuleId } from './types';

const SOURCE_BACKED: VerificationStatus =
  'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)';
const PARTIALLY_UNVERIFIED: VerificationStatus =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)';

const EVIDENCE: Readonly<Record<FaraizRuleId, Omit<FaraizRuleEvidence, 'faraizRuleId'>>> =
  Object.freeze({
    'FEC-INPUT-01': {
      sourceRuleIds: [],
      sourceReferences: [
        'docs/phase-2/functional-requirements.md §9',
        'src/domain/types.ts',
      ],
      verificationStatus: 'UNVERIFIED',
    },
    'FEC-GATE-01': {
      sourceRuleIds: ['ILF-CLS-005', 'ILF-CLS-006', 'ILF-TRM-007'],
      sourceReferences: ['docs/phase-1/17-open-questions-and-verification.md'],
      verificationStatus: 'UNVERIFIED',
    },
    'FEC-FARD-01': {
      sourceRuleIds: [
        'ILF-QUR-002',
        'ILF-QUR-003',
        'ILF-QUR-004',
        'ILF-HAD-006',
        'ILF-HAD-007',
        'ILF-HAD-008',
        'ILF-CLS-002',
      ],
      sourceReferences: [
        'docs/phase-1/02-quranic-foundation.md',
        'docs/phase-1/03-hadith-foundation.md',
        'docs/phase-1/06-heir-classification.md',
      ],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-ASABAH-01': {
      sourceRuleIds: ['ILF-HAD-002', 'ILF-TRM-003', 'ILF-CLS-003'],
      sourceReferences: [
        'docs/phase-1/02-quranic-foundation.md',
        'docs/phase-1/03-hadith-foundation.md',
        'docs/phase-1/06-heir-classification.md',
      ],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-DHAWU-01': {
      sourceRuleIds: ['ILF-HAD-009', 'ILF-CLS-005'],
      sourceReferences: [
        'docs/phase-1/03-hadith-foundation.md',
        'docs/phase-1/06-heir-classification.md',
      ],
      verificationStatus: PARTIALLY_UNVERIFIED,
    },
    'FEC-AWL-01': {
      sourceRuleIds: ['ILF-TRM-006', 'ILF-TRM-009', 'ILF-TRM-010'],
      sourceReferences: ['docs/phase-1/05-inheritance-terminology.md'],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-RADD-01': {
      sourceRuleIds: ['ILF-TRM-007', 'ILF-CLS-004', 'ILF-QUR-003'],
      sourceReferences: [
        'docs/phase-1/02-quranic-foundation.md',
        'docs/phase-1/05-inheritance-terminology.md',
      ],
      verificationStatus: PARTIALLY_UNVERIFIED,
    },
    'FEC-UMAR-01': {
      sourceRuleIds: ['ILF-QUR-002', 'ILF-TRM-001'],
      sourceReferences: [
        'docs/phase-1/02-quranic-foundation.md',
        'docs/phase-1/05-inheritance-terminology.md',
      ],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-MUSHT-01': {
      sourceRuleIds: [
        'ILF-QUR-003',
        'ILF-HAD-002',
        'ILF-CLS-002',
        'ILF-CLS-003',
      ],
      sourceReferences: [
        'docs/phase-1/02-quranic-foundation.md',
        'docs/phase-1/03-hadith-foundation.md',
      ],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-TASHIH-01': {
      sourceRuleIds: ['ILF-TRM-008', 'ILF-TRM-009', 'ILF-TRM-010'],
      sourceReferences: ['docs/phase-1/05-inheritance-terminology.md'],
      verificationStatus: SOURCE_BACKED,
    },
    'FEC-MONEY-01': {
      sourceRuleIds: [],
      sourceReferences: [
        'docs/phase-2/technical-architecture.md §4',
        'src/lib/math/rational.ts',
        'src/modules/estate-management/calculator.ts',
      ],
      verificationStatus: 'UNVERIFIED',
    },
    'FEC-TRACE-01': {
      sourceRuleIds: [],
      sourceReferences: [
        'docs/phase-2/technical-architecture.md §§2, 6, 9',
        'src/domain/types.ts',
      ],
      verificationStatus: 'UNVERIFIED',
    },
  });

export function createFaraizRuleEvidence(
  faraizRuleId: FaraizRuleId
): FaraizRuleEvidence {
  const evidence = EVIDENCE[faraizRuleId];
  return Object.freeze({
    faraizRuleId,
    sourceRuleIds: Object.freeze([...evidence.sourceRuleIds]),
    sourceReferences: Object.freeze([...evidence.sourceReferences]),
    verificationStatus: evidence.verificationStatus,
  });
}
