import { describe, expect, it } from 'vitest';
import type { HeirInputEntry } from '@/domain';
import {
  compare,
  createRational,
  multiply,
  sumRationals,
} from '@/lib/math';
import {
  DEFAULT_SPECIAL_CASE_FLAGS,
  evaluateEligibility,
} from '@/modules/eligibility-engine';
import {
  createFaraizCalculationEngine,
  getFaraizRuleReadiness,
} from '@/modules/faraiz-engine';
import { calculateCandidateShares } from '@/modules/faraiz-engine/candidate-calculator';
import type { CandidateCalculationResult } from '@/modules/faraiz-engine/candidate-calculator';
import type { FaraizCalculationInput } from '@/modules/faraiz-engine';

const SIBLING_IDS = new Set([
  'full_brother',
  'full_sister',
  'consanguine_brother',
  'consanguine_sister',
  'uterine_brother',
  'uterine_sister',
]);

function calculateCandidate(
  gender: 'male' | 'female',
  heirs: readonly HeirInputEntry[],
  netEstateMinorUnits = createRational(1n)
): CandidateCalculationResult {
  const report = evaluateEligibility(gender, heirs);
  const unimpededSiblingCount = report.records.reduce(
    (total, record) =>
      total +
      (SIBLING_IDS.has(record.heirId) ? record.unimpededCount : 0),
    0
  );
  const outcome = calculateCandidateShares({
    currency: 'USD',
    netEstateMinorUnits,
    eligibilityRecords: report.records,
    unimpededSiblingCount,
  });
  if (!outcome.ok) {
    throw new Error(outcome.reason);
  }
  return outcome.result;
}

function fraction(
  result: Pick<CandidateCalculationResult, 'distributions'>,
  heirId: string
) {
  const line = result.distributions.find(
    (distribution) => distribution.heirId === heirId
  );
  if (!line) {
    throw new Error(`Missing distribution for ${heirId}.`);
  }
  return line;
}

function makePublicInput(
  netEstateMinorUnits: FaraizCalculationInput['netEstateMinorUnits']
): FaraizCalculationInput {
  return makePublicInputFor(
    'male',
    [{ heirId: 'son', count: 1 }],
    netEstateMinorUnits
  );
}

function makePublicInputFor(
  deceasedGender: 'male' | 'female',
  heirs: readonly HeirInputEntry[],
  netEstateMinorUnits = createRational(1n)
): FaraizCalculationInput {
  return {
    netEstateMinorUnits,
    currency: 'USD',
    eligibility: {
      deceasedGender,
      heirs,
      specialCases: DEFAULT_SPECIAL_CASE_FLAGS,
      report: evaluateEligibility(deceasedGender, heirs),
    },
  };
}

describe('Faraiz candidate calculations', () => {
  it('splits a son and daughter residue in the 2:1 ratio with exact amounts', () => {
    const result = calculateCandidate(
      'male',
      [
        { heirId: 'son', count: 1 },
        { heirId: 'daughter', count: 1 },
      ],
      createRational(10001n, 3n)
    );

    expect(result.adjustmentType).toBe('PURE_ASABAH');
    expect(fraction(result, 'son').groupFraction).toEqual(
      createRational(2n, 3n)
    );
    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(1n, 3n)
    );
    expect(fraction(result, 'son').groupAmountMinorUnits).toEqual(
      createRational(20002n, 9n)
    );
    expect(fraction(result, 'daughter').groupAmountMinorUnits).toEqual(
      createRational(10001n, 9n)
    );
  });

  it('applies the candidate spouse-excluded Radd proportion to blood heirs', () => {
    const result = calculateCandidate('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'daughter', count: 1 },
    ]);

    expect(result.adjustmentType).toBe('RADD');
    expect(fraction(result, 'wife').groupFraction).toEqual(
      createRational(1n, 8n)
    );
    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(7n, 8n)
    );
    expect(result.faraizRuleIds).toContain('FEC-RADD-01');
  });

  it('completes daughter-only Radd through the FARD_AND_RADD capacity', () => {
    const result = calculateCandidate('male', [
      { heirId: 'daughter', count: 1 },
    ]);

    expect(result.adjustmentType).toBe('RADD');
    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(1n)
    );
  });

  it('resolves the husband Umariyyatayn candidate from the post-spouse remainder', () => {
    const result = calculateCandidate('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'father', count: 1 },
    ]);

    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'mother').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'father').groupFraction).toEqual(
      createRational(1n, 3n)
    );
    expect(result.faraizRuleIds).toContain('FEC-UMAR-01');
  });

  it('normalizes an Awl candidate without floating-point arithmetic', () => {
    const result = calculateCandidate('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'full_sister', count: 2 },
    ]);

    expect(result.adjustmentType).toBe('AWL');
    expect(result.aslAlMasalah).toBe(6n);
    expect(result.adjustedBase).toBe(7n);
    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(3n, 7n)
    );
    expect(fraction(result, 'full_sister').groupFraction).toEqual(
      createRational(4n, 7n)
    );
  });

  it('performs exact Tashih for three sons sharing the residue', () => {
    const result = calculateCandidate('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 3 },
    ]);

    expect(result.aslAlMasalah).toBe(8n);
    expect(result.juzAlSahm).toBe(3n);
    expect(result.tashihBase).toBe(24n);
    expect(fraction(result, 'son').groupFraction).toEqual(
      createRational(7n, 8n)
    );
    expect(fraction(result, 'son').perPersonFraction).toEqual(
      createRational(7n, 24n)
    );
    expect(result.faraizRuleIds).toContain('FEC-TASHIH-01');
    expect(
      compare(
        multiply(
          fraction(result, 'son').perPersonFraction,
          createRational(3n)
        ),
        fraction(result, 'son').groupFraction
      )
    ).toBe(0);
  });

  it('records an explicit zero Asabah line for the Al-Mushtarakah candidate', () => {
    const result = calculateCandidate('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'uterine_brother', count: 1 },
      { heirId: 'uterine_sister', count: 1 },
      { heirId: 'full_brother', count: 1 },
    ]);

    expect(result.faraizRuleIds).toContain('FEC-MUSHT-01');
    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'mother').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'uterine_brother').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'uterine_sister').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'full_brother').groupFraction).toEqual(
      createRational(0n)
    );
  });

  it('blocks multi-claimant unresolved Dhawu al-Arham allocation while resolving single closest-degree Tier 6 allocation', () => {
    const singleReport = evaluateEligibility('male', [
      { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 1, depth: 2 },
    ]);
    const singleOutcome = calculateCandidateShares({
      currency: 'USD',
      netEstateMinorUnits: createRational(100n),
      eligibilityRecords: singleReport.records,
      unimpededSiblingCount: 0,
    });
    expect(singleOutcome.ok).toBe(true);
    if (singleOutcome.ok) {
      expect(singleOutcome.result.distributions[0]?.groupFraction).toEqual(
        createRational(1n)
      );
    }

    const multiReport = evaluateEligibility('male', [
      { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 2, depth: 2 },
    ]);
    const multiOutcome = calculateCandidateShares({
      currency: 'USD',
      netEstateMinorUnits: createRational(1n),
      eligibilityRecords: multiReport.records,
      unimpededSiblingCount: 0,
    });
    expect(multiOutcome).toMatchObject({
      ok: false,
      code: 'UNSUPPORTED_CANDIDATE_SCENARIO',
    });
  });
});

describe('Faraiz public calculation flow', () => {
  const engine = createFaraizCalculationEngine();

  function completed(
    gender: 'male' | 'female',
    heirs: readonly HeirInputEntry[]
  ) {
    const result = engine.calculate(
      makePublicInputFor(gender, heirs, createRational(100n))
    );
    expect(result.status).toBe('COMPLETED');
    if (result.status !== 'COMPLETED') {
      throw new Error('Expected a supported case to calculate.');
    }
    expect(
      compare(
        sumRationals(result.distributions.map((line) => line.groupFraction)),
        createRational(1n)
      )
    ).toBe(0);
    expect(
      sumRationals(
        result.distributions.map((line) => line.groupAmountMinorUnits)
      )
    ).toEqual(createRational(100n));
    return result;
  }

  it('calculates an ordinary wife-and-son case without scholar sign-off flags', () => {
    const result = completed('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 1 },
    ]);

    expect(fraction(result, 'wife').groupFraction).toEqual(
      createRational(1n, 8n)
    );
    expect(fraction(result, 'son').groupFraction).toEqual(
      createRational(7n, 8n)
    );
    expect(result.trace.flatMap((step) => step.faraizRuleIds)).toContain(
      'FEC-FARD-01'
    );
    expect(result.trace.flatMap((step) => step.ruleEvidence)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourceReferences: expect.arrayContaining([
            'docs/phase-1/02-quranic-foundation.md',
          ]),
        }),
      ])
    );
    expect(getFaraizRuleReadiness('FEC-FARD-01')?.support).toBe(
      'SUPPORTED_WITH_CASE_GATES'
    );
  });

  it('uses the deceased gender and descendants for spouse shares', () => {
    const result = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'son', count: 1 },
    ]);

    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(1n, 4n)
    );
    expect(fraction(result, 'son').groupFraction).toEqual(
      createRational(3n, 4n)
    );
  });

  it('combines the father fixed share with residue after wife, mother, and daughter shares', () => {
    const result = completed('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'father', count: 1 },
      { heirId: 'daughter', count: 1 },
    ]);

    expect(fraction(result, 'wife').groupFraction).toEqual(
      createRational(1n, 8n)
    );
    expect(fraction(result, 'mother').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'father').groupFraction).toEqual(
      createRational(5n, 24n)
    );
    expect(
      result.distributions.filter((line) => line.heirId === 'father')
    ).toHaveLength(1);
  });

  it('awards 1/2 to a sole son’s daughter when no daughter is present', () => {
    const result = completed('male', [
      { heirId: 'sons_daughter', count: 1, depth: 2 },
      { heirId: 'full_brother', count: 1 },
    ]);

    expect(fraction(result, 'sons_daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'full_brother').groupFraction).toEqual(
      createRational(1n, 2n)
    );
  });

  it('awards 2/3 to two son’s daughters when no daughter is present', () => {
    const result = completed('male', [
      { heirId: 'sons_daughter', count: 2, depth: 2 },
      { heirId: 'full_brother', count: 1 },
    ]);

    expect(fraction(result, 'sons_daughter').groupFraction).toEqual(
      createRational(2n, 3n)
    );
    expect(fraction(result, 'full_brother').groupFraction).toEqual(
      createRational(1n, 3n)
    );
  });

  it('preserves Asl al-Masalah when Father combines Fard and Asabah with one daughter', () => {
    const fatherDaughter = completed('male', [
      { heirId: 'father', count: 1 },
      { heirId: 'daughter', count: 1 },
    ]);
    expect(fatherDaughter.aslAlMasalah).toBe(6n);
    expect(fatherDaughter.tashihBase).toBe(6n);
    expect(fatherDaughter.juzAlSahm).toBe(1n);
    expect(fraction(fatherDaughter, 'daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(fatherDaughter, 'father').groupFraction).toEqual(
      createRational(1n, 2n)
    );

    const wifeFatherDaughter = completed('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'father', count: 1 },
      { heirId: 'daughter', count: 1 },
    ]);
    expect(wifeFatherDaughter.aslAlMasalah).toBe(24n);
    expect(wifeFatherDaughter.tashihBase).toBe(24n);
    expect(fraction(wifeFatherDaughter, 'wife').groupFraction).toEqual(
      createRational(1n, 8n)
    );
    expect(fraction(wifeFatherDaughter, 'father').groupFraction).toEqual(
      createRational(3n, 8n)
    );
    expect(fraction(wifeFatherDaughter, 'daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );

    const husbandFatherDaughter = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'father', count: 1 },
      { heirId: 'daughter', count: 1 },
    ]);
    expect(husbandFatherDaughter.aslAlMasalah).toBe(12n);
    expect(husbandFatherDaughter.tashihBase).toBe(12n);
    expect(fraction(husbandFatherDaughter, 'husband').groupFraction).toEqual(
      createRational(1n, 4n)
    );
    expect(fraction(husbandFatherDaughter, 'father').groupFraction).toEqual(
      createRational(1n, 4n)
    );
    expect(fraction(husbandFatherDaughter, 'daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );
  });

  it('uses the Eligibility Engine’s sister-residuary capacity and exclusions', () => {
    const result = completed('male', [
      { heirId: 'daughter', count: 1 },
      { heirId: 'full_sister', count: 1 },
      { heirId: 'consanguine_brother', count: 1 },
    ]);

    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'full_sister').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(
      result.distributions.some(
        (line) => line.heirId === 'consanguine_brother'
      )
    ).toBe(false);
  });

  it('calculates Awl with exact fractions', () => {
    const result = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'full_sister', count: 2 },
    ]);

    expect(result.adjustmentType).toBe('AWL');
    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(3n, 7n)
    );
    expect(fraction(result, 'full_sister').groupFraction).toEqual(
      createRational(4n, 7n)
    );
  });

  it('calculates non-spouse Radd for a sole daughter', () => {
    const result = completed('male', [{ heirId: 'daughter', count: 1 }]);

    expect(result.adjustmentType).toBe('RADD');
    expect(fraction(result, 'daughter').groupFraction).toEqual(
      createRational(1n)
    );
  });

  it('blocks spouse-involved Radd while the documented example conflicts', () => {
    const result = engine.calculate(
      makePublicInputFor('male', [
        { heirId: 'wife', count: 1 },
        { heirId: 'daughter', count: 1 },
      ])
    );

    expect(result.status).toBe('BLOCKED_SAFEGUARD');
    if (result.status !== 'BLOCKED_SAFEGUARD') {
      throw new Error('Expected the unresolved Radd case to block.');
    }
    expect(result.distributions).toEqual([]);
    expect(result.safeguardNotices).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'RADD-SPOUSE-EXAMPLE-01',
          sourceReferences: expect.arrayContaining([
            'docs/phase-1/17-open-questions-and-verification.md',
          ]),
        }),
      ])
    );
  });

  it('calculates the two-case Umariyyatayn rule', () => {
    const result = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'father', count: 1 },
    ]);

    expect(fraction(result, 'husband').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(fraction(result, 'mother').groupFraction).toEqual(
      createRational(1n, 6n)
    );
    expect(fraction(result, 'father').groupFraction).toEqual(
      createRational(1n, 3n)
    );
  });

  it('calculates only the documented Al-Mushtarakah pattern', () => {
    const result = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'uterine_brother', count: 1 },
      { heirId: 'uterine_sister', count: 1 },
      { heirId: 'full_brother', count: 1 },
    ]);

    expect(result.trace.flatMap((step) => step.faraizRuleIds)).toContain(
      'FEC-MUSHT-01'
    );
    expect(fraction(result, 'full_brother').groupFraction).toEqual(
      createRational(0n)
    );
  });

  it('performs exact Tashih for three sons', () => {
    const result = completed('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 3 },
    ]);

    expect(result.tashihBase).toBe(24n);
    expect(result.juzAlSahm).toBe(3n);
    expect(fraction(result, 'son').perPersonFraction).toEqual(
      createRational(7n, 24n)
    );
    expect(result.trace.flatMap((step) => step.faraizRuleIds)).toContain(
      'FEC-TASHIH-01'
    );
  });

  it('awards full 1/1 via Radd to sole surviving Husband or Wife/Wives under adopted later Hanafi fatwa', () => {
    const husbandOnly = completed('female', [{ heirId: 'husband', count: 1 }]);
    expect(husbandOnly.adjustmentType).toBe('RADD');
    expect(fraction(husbandOnly, 'husband').groupFraction).toEqual(
      createRational(1n)
    );
    expect(fraction(husbandOnly, 'husband').capacity).toBe('FARD_AND_RADD');

    const threeWivesOnly = completed('male', [{ heirId: 'wife', count: 3 }]);
    expect(threeWivesOnly.adjustmentType).toBe('RADD');
    expect(threeWivesOnly.tashihBase).toBe(3n);
    expect(fraction(threeWivesOnly, 'wife').groupFraction).toEqual(
      createRational(1n)
    );
    expect(fraction(threeWivesOnly, 'wife').perPersonFraction).toEqual(
      createRational(1n, 3n)
    );
  });

  it('calculates unambiguous single closest-degree Dhawu al-Arham and Spouse + Tier 6 cases', () => {
    const husbandAndGrandfather = completed('female', [
      { heirId: 'husband', count: 1 },
      { heirId: 'maternal_grandfather', count: 1, depth: 2 },
    ]);
    expect(fraction(husbandAndGrandfather, 'husband').groupFraction).toEqual(
      createRational(1n, 2n)
    );
    expect(
      fraction(husbandAndGrandfather, 'maternal_grandfather').groupFraction
    ).toEqual(createRational(1n, 2n));
    expect(
      fraction(husbandAndGrandfather, 'maternal_grandfather').capacity
    ).toBe('DHAWU_AL_ARHAM');

    const wifeAndClassHierarchy = completed('male', [
      { heirId: 'wife', count: 1 },
      { heirId: 'daughters_child', count: 1, depth: 2 },
      { heirId: 'maternal_grandfather', count: 1, depth: 2 },
    ]);
    expect(fraction(wifeAndClassHierarchy, 'wife').groupFraction).toEqual(
      createRational(1n, 4n)
    );
    expect(
      fraction(wifeAndClassHierarchy, 'daughters_child').groupFraction
    ).toEqual(createRational(3n, 4n));
  });

  it('blocks multi-claimant distant-kindred and special-case inputs with no shares', () => {
    const distantKindred = engine.calculate(
      makePublicInputFor('male', [
        { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 2 },
      ])
    );
    expect(distantKindred.status).toBe('BLOCKED_SAFEGUARD');
    if (distantKindred.status === 'BLOCKED_SAFEGUARD') {
      expect(distantKindred.distributions).toEqual([]);
      expect(distantKindred.safeguardNotices).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ code: 'DHAWU-ARHAM-01' }),
        ])
      );
    }

    const unsupportedGeneration = engine.calculate(
      makePublicInputFor('male', [
        { heirId: 'sons_daughter', count: 1, depth: 3 },
      ])
    );
    expect(unsupportedGeneration.status).toBe('BLOCKED_SAFEGUARD');
    if (unsupportedGeneration.status === 'BLOCKED_SAFEGUARD') {
      expect(unsupportedGeneration.distributions).toEqual([]);
      expect(
        unsupportedGeneration.safeguardNotices.some((notice) =>
          notice.message.includes('Phase 1 module 11')
        )
      ).toBe(true);
    }

    const higherGrandfatherDegree = engine.calculate(
      makePublicInputFor('male', [
        { heirId: 'paternal_grandfather', count: 1, depth: 3 },
      ])
    );
    expect(higherGrandfatherDegree.status).toBe('BLOCKED_SAFEGUARD');
    if (higherGrandfatherDegree.status === 'BLOCKED_SAFEGUARD') {
      expect(higherGrandfatherDegree.distributions).toEqual([]);
      expect(
        higherGrandfatherDegree.safeguardNotices.some((notice) =>
          notice.message.includes('Phase 1 module 11')
        )
      ).toBe(true);
    }

    const input = makePublicInputFor('male', [{ heirId: 'son', count: 1 }]);
    const withFetus = {
      ...input,
      eligibility: {
        ...input.eligibility,
        specialCases: {
          ...input.eligibility.specialCases,
          unbornFetusHaml: true,
        },
        report: evaluateEligibility('male', input.eligibility.heirs, {
          ...DEFAULT_SPECIAL_CASE_FLAGS,
          unbornFetusHaml: true,
        }),
      },
    };
    const specialCase = engine.calculate(withFetus);
    expect(specialCase.status).toBe('BLOCKED_SAFEGUARD');
    if (specialCase.status === 'BLOCKED_SAFEGUARD') {
      expect(specialCase.distributions).toEqual([]);
      expect(specialCase.safeguardNotices).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ code: 'QUEUED_HAML_UNBORN_FETUS' }),
        ])
      );
    }
  });

  it('returns zero-estate only after the eligibility safeguard gate passes', () => {
    const result = createFaraizCalculationEngine().calculate(
      makePublicInput(createRational(0n))
    );

    expect(result.status).toBe('ZERO_NET_ESTATE');
    expect(result.distributions).toEqual([]);
  });

  it('rejects incomplete special-case flag contracts', () => {
    const input = makePublicInput(createRational(100n));
    const specialCases = { ...input.eligibility.specialCases };
    Reflect.deleteProperty(specialCases, 'ambiguousSexKhuntha');
    const outcome = createFaraizCalculationEngine().tryCalculate({
      ...input,
      eligibility: { ...input.eligibility, specialCases },
    });

    expect(outcome.ok).toBe(false);
    if (outcome.ok) {
      throw new Error('Expected incomplete flags to fail input validation.');
    }
    expect(
      outcome.errors.some(
        (error) =>
          error.path === 'eligibility.specialCases.ambiguousSexKhuntha'
      )
    ).toBe(true);
  });
});
