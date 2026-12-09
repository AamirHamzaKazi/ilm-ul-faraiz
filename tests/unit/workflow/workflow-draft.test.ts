import { describe, expect, it } from 'vitest';
import { DEFAULT_SPECIAL_CASE_FLAGS } from '@/modules/eligibility-engine';
import {
  createWorkflowDraft,
  restoreWorkflowDraft,
} from '@/components/workflow/workflow-draft';
import { DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS } from '@/components/workflow/special-circumstance-types';

describe('workflow session draft', () => {
  it('migrates a legacy waqf flag into the Wasiyyah context', () => {
    const restored = restoreWorkflowDraft({
      version: 1,
      deceasedGender: 'male',
      estateLabel: 'Exhibition case',
      specialCases: {
        ...DEFAULT_SPECIAL_CASE_FLAGS,
        waqfUniversalBequest: true,
      },
    });

    expect(restored).toMatchObject({
      version: 5,
      specialCases: { waqfUniversalBequest: false },
      wasiyyah: { hasUniversalWaqfBequest: true },
      heirs: [],
    });
  });

  it('retains heir entries when building and restoring a current draft', () => {
    const draft = createWorkflowDraft({
      deceasedGender: 'female',
      estateLabel: '  Case 8  ',
      specialCases: { ...DEFAULT_SPECIAL_CASE_FLAGS },
      specialCircumstanceDetails: {
        ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
      },
      wasiyyah: { hasUniversalWaqfBequest: false },
      heirs: [
        {
          heirId: 'daughter',
          count: 2,
          impediments: {
            differenceOfReligionCount: 0,
            directUnlawfulHomicideCount: 0,
            disputedHomicideCount: 0,
          },
        },
      ],
    });

    expect(draft.estateLabel).toBe('Case 8');
    expect(restoreWorkflowDraft(draft)?.heirs).toEqual(draft.heirs);
  });

  it('keeps legacy combined relatives visible as unclassified lineage paths', () => {
    const restored = restoreWorkflowDraft({
      version: 3,
      deceasedGender: 'male',
      estateLabel: '',
      specialCases: { ...DEFAULT_SPECIAL_CASE_FLAGS },
      specialCircumstanceDetails: {
        ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
      },
      wasiyyah: { hasUniversalWaqfBequest: false },
      heirs: [
        { heirId: 'sisters_or_non_agnatic_siblings_child', count: 2 },
        {
          heirId: 'sisters_or_non_agnatic_siblings_child',
          depth: 3,
          count: 1,
        },
        { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 1 },
      ],
    });

    expect(restored?.relationshipPaths).toEqual({
      siblingDescendants: [
        { path: 'unclassified', depth: 2, count: 2 },
        { path: 'unclassified', depth: 3, count: 1 },
      ],
      auntUncleClaimants: [
        { path: 'unclassified', depth: 2, count: 1 },
      ],
    });
  });

  it('rejects current drafts whose pathway totals disagree with engine counts', () => {
    const restored = restoreWorkflowDraft({
      version: 5,
      deceasedGender: 'male',
      estateLabel: '',
      specialCases: { ...DEFAULT_SPECIAL_CASE_FLAGS },
      specialCircumstanceDetails: {
        ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
      },
      wasiyyah: { hasUniversalWaqfBequest: false },
      heirs: [
        { heirId: 'sisters_or_non_agnatic_siblings_child', count: 2 },
      ],
      relationshipPaths: {
        siblingDescendants: [
          { path: 'fullSister', depth: 2, count: 1 },
        ],
        auntUncleClaimants: [],
      },
    });

    expect(restored).toBeNull();
  });

  it('rejects malformed saved heir entries instead of silently dropping them', () => {
    const restored = restoreWorkflowDraft({
      version: 3,
      deceasedGender: 'male',
      estateLabel: '',
      specialCases: { ...DEFAULT_SPECIAL_CASE_FLAGS },
      specialCircumstanceDetails: {
        ...DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
      },
      wasiyyah: { hasUniversalWaqfBequest: false },
      heirs: [{ heirId: 'unknown-relative', count: 1 }],
    });

    expect(restored).toBeNull();
  });
});
