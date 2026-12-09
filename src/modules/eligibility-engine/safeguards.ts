import { OPEN_QUESTIONS } from '@/domain';
import type {
  HeirInputEntry,
  OpenQuestionId,
  SafeguardNotice,
  SpecialCaseFlags,
  VerificationStatus,
} from '@/domain';

const PARTIAL_VERIFICATION: VerificationStatus =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)';
const UNVERIFIED_STATUS: VerificationStatus = 'UNVERIFIED';

export interface SafeguardEvaluator {
  detectBlockingSafeguards(
    heirs: readonly HeirInputEntry[],
    specialCases: SpecialCaseFlags
  ): readonly SafeguardNotice[];
}

export function createOpenQuestionSafeguardNotice(
  questionId: OpenQuestionId,
  overrideTitle?: string,
  overrideMessage?: string
): SafeguardNotice {
  const q = OPEN_QUESTIONS[questionId];
  return Object.freeze({
    code: q.id,
    title: overrideTitle ?? `Unresolved research rule (${q.id})`,
    message: overrideMessage ?? `${q.summary} (See ${q.phase1Reference}.)`,
    verificationStatus: q.status,
    requiresScholarReferral: true,
    sourceReferences: q.sourceReferences ?? Object.freeze([q.phase1Reference]),
  });
}

export function deduplicateSafeguardNotices(
  notices: readonly SafeguardNotice[]
): readonly SafeguardNotice[] {
  const seen = new Set<SafeguardNotice['code']>();
  const unique: SafeguardNotice[] = [];
  for (const notice of notices) {
    if (!seen.has(notice.code)) {
      seen.add(notice.code);
      unique.push(notice);
    }
  }
  return Object.freeze(unique);
}

/**
 * Evaluates SpecialCaseFlags and entry-level safeguard triggers without guessing
 * unverified or queued Phase 1 rulings (13-special-inheritance-cases.md, 17-open-questions).
 */
export function detectSpecialCaseSafeguards(
  heirs: readonly HeirInputEntry[],
  specialCases: SpecialCaseFlags
): readonly SafeguardNotice[] {
  const notices: SafeguardNotice[] = [];

  if (specialCases.unbornFetusHaml) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_HAML_UNBORN_FETUS',
        title: 'Unborn Fetus (Haml) Requires Scholarly Review',
        message:
          'Hanafi rules for reserving the maximum possible share for an unborn fetus (haml) — including whether a surviving fetus inherits as male or female and estate reservation until live birth — belong to queued module 13-special-inheritance-cases.md and are not assumed silently.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  if (specialCases.missingPersonMafqud) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_MAFQUD_MISSING_PERSON',
        title: 'Missing Person (Mafqud) Requires Scholarly Review',
        message:
          'Hanafi reservation rules for a missing heir or missing ancestor (mafqud) prior to judicial declaration of death belong to queued module 13-special-inheritance-cases.md and require qualified Hanafi scholarly guidance.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  if (specialCases.ambiguousSexKhuntha) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_KHUNTHA_AMBIGUOUS_SEX',
        title: 'Ambiguous Sex (Khuntha Mushkil) Requires Scholarly Review',
        message:
          'Classical Hanafi rules in Kitab al-Khuntha (assigning the lesser possible share to khuntha mushkil) belong to queued module 13-special-inheritance-cases.md and require qualified scholarly determination.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  if (specialCases.deathbedDivorceTalaqAlFarar) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_TALAQ_AL_FARAR',
        title: 'Deathbed Irrevocable Divorce (Talaq al-Farar) Requires Review',
        message:
          'Hanafi determination of spousal inheritance eligibility during iddah following irrevocable divorce in terminal illness (marad al-mawt / talaq al-farar) is queued in 13-special-inheritance-cases.md and requires qualified scholarly review.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  if (specialCases.simultaneousDeathsGharqaHadma) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_SIMULTANEOUS_DEATHS',
        title: 'Simultaneous / Disaster Deaths (Gharqa / Hadma) Require Review',
        message:
          'Determining verified order of death and sequential devolution when multiple relatives perish together (gharqa/hadma, ILF-CLS-001) is queued in 13-special-inheritance-cases.md and requires qualified scholarly adjudication.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  if (specialCases.chainedDeathsMunasakhah) {
    notices.push(
      Object.freeze({
        code: 'QUEUED_MUNASAKHAH_CHAINED_DEATHS',
        title: 'Chained Undistributed Estates (Munasakhah) Require Review',
        message:
          'Sequential inheritance computation across multiple chained deaths before distribution (munasakhah) belongs to queued module 13-special-inheritance-cases.md and requires multi-estate scholarly review.',
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  const hasDisputedHomicideEntry = heirs.some(
    (entry) => entry.count > 0 && (entry.impediments?.disputedHomicideCount ?? 0) > 0
  );

  if (specialCases.homicideBoundaryDispute || hasDisputedHomicideEntry) {
    notices.push(
      createOpenQuestionSafeguardNotice(
        'QATL-DETAILS-01',
        'Disputed Homicide Boundary (Qatl) Requires Scholarly Review',
        `${OPEN_QUESTIONS['QATL-DETAILS-01'].summary} (ILF-HAD-004, ILF-CLS-001; status: ${OPEN_QUESTIONS['QATL-DETAILS-01'].status}).`
      )
    );
  }

  if (specialCases.waqfUniversalBequest) {
    notices.push(
      createOpenQuestionSafeguardNotice(
        'WAQF-UNIVERSAL-LEGATEE-01',
        'Charitable Trust / Waqf Universal Bequest Safeguard',
        `${OPEN_QUESTIONS['WAQF-UNIVERSAL-LEGATEE-01'].summary} (ILF-CLS-006).`
      )
    );
  }

  return deduplicateSafeguardNotices(notices);
}

/**
 * Helper to create a queued higher-degree grandmother notice when depth >= 3 is unblocked.
 */
export function createHigherDegreeGrandmotherNotice(): SafeguardNotice {
  return Object.freeze({
    code: 'QUEUED_HIGHER_DEGREE_GRANDMOTHER',
    title: 'Higher-Degree True Grandmothers (Depth >= 3) Require Review',
    message:
      'Evaluating multiple maternal/paternal grandmothers at third generational degree or higher (e.g., Umm Umm al-Ab vs. Umm Abi al-Ab, intervening false ancestors, and proximity exclusions) is queued in 11-grandparents-and-grandchildren.md and requires scholarly review.',
    verificationStatus: PARTIAL_VERIFICATION,
    requiresScholarReferral: true,
  });
}

/**
 * Helper to create a Bayt al-Mal escheat notice when no claimants are eligible (e.g., all Mahrum).
 */
export function createBaytAlMalEscheatNotice(): SafeguardNotice {
  return Object.freeze({
    code: 'QUEUED_BAYT_AL_MAL_ESCHEAT',
    title: 'No Eligible Claimants — Tier 10 (Bayt al-Mal) Disposition Requires Review',
    message:
      'All surviving claimants are barred or no eligible claimant across Tiers 1–9 remains, routing the estate toward Tier 10 (Bayt al-Mal, ILF-CLS-006). Disposition where an organized Bayt al-Mal is absent requires qualified Hanafi scholarly guidance.',
    verificationStatus: PARTIAL_VERIFICATION,
    requiresScholarReferral: true,
  });
}

export function createSafeguardEvaluator(): SafeguardEvaluator {
  return {
    detectBlockingSafeguards: detectSpecialCaseSafeguards,
  };
}

export const safeguardEvaluator: SafeguardEvaluator = Object.freeze(
  createSafeguardEvaluator()
);

/**
 * @deprecated Use createSafeguardEvaluator() or safeguardEvaluator instead.
 */
export function createNotImplementedSafeguardEvaluator(): SafeguardEvaluator {
  return createSafeguardEvaluator();
}
