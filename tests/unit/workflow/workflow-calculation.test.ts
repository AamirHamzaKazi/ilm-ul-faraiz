import { describe, expect, it } from 'vitest';
import { createRational } from '@/lib/math';
import { createWorkflowDraft } from '@/components/workflow/workflow-draft';
import { calculateWorkflowDistribution } from '@/components/workflow/workflow-calculation';
import { DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS } from '@/components/workflow/special-circumstance-types';
import { DEFAULT_SPECIAL_CASE_FLAGS } from '@/modules/eligibility-engine';
import { computeDetailedEstate } from '@/modules/estate-management';

function createDraft() {
  return createWorkflowDraft({
    deceasedGender: 'male',
    estateLabel: '',
    specialCases: { ...DEFAULT_SPECIAL_CASE_FLAGS },
    specialCircumstanceDetails: {
      ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
    },
    wasiyyah: { hasUniversalWaqfBequest: false },
    heirs: [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 1 },
    ],
  });
}

describe('workflow calculation orchestration', () => {
  it('calculates the supported wife-and-son case through the public workflow', () => {
    const estate = computeDetailedEstate({
      currency: 'USD',
      assets: [
        {
          id: 'cash',
          label: 'Cash',
          grossValueMinorUnits: 100_000n,
          isJointlyOwned: false,
        },
      ],
      funeralExpensesMinorUnits: 0n,
    });

    const outcome = calculateWorkflowDistribution(createDraft(), estate);

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.result.status).toBe('COMPLETED');
    if (outcome.result.status !== 'COMPLETED') return;
    expect(
      outcome.result.distributions.find((line) => line.heirId === 'wife')
        ?.groupFraction
    ).toEqual(createRational(1n, 8n));
    expect(
      outcome.result.distributions.find((line) => line.heirId === 'son')
        ?.groupFraction
    ).toEqual(createRational(7n, 8n));
  });

  it('stops at the estate safeguard before calculating eligibility shares', () => {
    const estate = computeDetailedEstate({
      currency: 'USD',
      assets: [
        {
          id: 'pledged',
          label: 'Pledged asset',
          grossValueMinorUnits: 10_000n,
          isJointlyOwned: false,
        },
      ],
      securedClaims: [
        {
          id: 'claim',
          label: 'Secured claim',
          attachedAssetId: 'pledged',
          amountMinorUnits: 15_000n,
        },
      ],
      funeralExpensesMinorUnits: 0n,
    });

    const outcome = calculateWorkflowDistribution(createDraft(), estate);

    expect(outcome).toMatchObject({
      ok: false,
      stage: 'ESTATE',
    });
  });
});
