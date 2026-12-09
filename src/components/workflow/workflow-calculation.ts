import type { DetailedEstateResult } from '@/modules/estate-management';
import { eligibilityEngine } from '@/modules/eligibility-engine';
import {
  faraizCalculationEngine,
  type FaraizCalculationResult,
} from '@/modules/faraiz-engine';
import type { WorkflowDraft } from './workflow-draft';

export type WorkflowCalculationOutcome =
  | {
      readonly ok: true;
      readonly result: FaraizCalculationResult;
    }
  | {
      readonly ok: false;
      readonly stage: 'ESTATE' | 'ELIGIBILITY' | 'FARAIZ';
      readonly messages: readonly string[];
    };

export function calculateWorkflowDistribution(
  draft: WorkflowDraft,
  estate: DetailedEstateResult
): WorkflowCalculationOutcome {
  if (estate.hasBlockingSafeguard) {
    const messages = estate.safeguardNotices
      .filter((notice) => notice.requiresScholarReferral)
      .map((notice) => `${notice.title}: ${notice.message}`);
    return {
      ok: false,
      stage: 'ESTATE',
      messages:
        messages.length > 0
          ? messages
          : ['The estate ledger requires review before heir shares can be calculated.'],
    };
  }

  const eligibility = eligibilityEngine.tryEvaluate(
    draft.deceasedGender,
    draft.heirs,
    draft.specialCases
  );
  if (!eligibility.ok) {
    return {
      ok: false,
      stage: 'ELIGIBILITY',
      messages: eligibility.errors.map((error) => error.message),
    };
  }

  const calculation = faraizCalculationEngine.tryCalculate({
    netEstateMinorUnits: estate.netDistributableTarikah,
    currency: estate.currency,
    eligibility: {
      deceasedGender: draft.deceasedGender,
      heirs: draft.heirs,
      specialCases: draft.specialCases,
      report: eligibility.report,
    },
  });
  if (!calculation.ok) {
    return {
      ok: false,
      stage: 'FARAIZ',
      messages: calculation.errors.map((error) => error.message),
    };
  }

  return { ok: true, result: calculation.result };
}
