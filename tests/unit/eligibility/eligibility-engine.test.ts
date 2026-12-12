import { describe, expect, it } from 'vitest';
import type { EligibilityRecord, HeirId } from '@/domain';
import {
  createEligibilitySnapshot,
  DEFAULT_SPECIAL_CASE_FLAGS,
  eligibilityEngine,
  EligibilityEngineError,
  evaluateEligibility,
  removeRelative,
  setDeceasedGender,
  setRelativeCount,
  setSpecialCases,
  tryEvaluateEligibility,
  validateEligibilityInput,
} from '@/modules/eligibility-engine';

function findRecord(
  records: readonly EligibilityRecord[],
  heirId: HeirId,
  depth?: number
): EligibilityRecord {
  const match = records.find(
    (r) => r.heirId === heirId && (depth === undefined || r.depth === depth)
  );
  if (!match) {
    throw new Error(`Expected record for ${heirId} (depth=${String(depth)}).`);
  }
  return match;
}

function assertExplanationFieldsComplete(record: EligibilityRecord): void {
  expect(record.status.length).toBeGreaterThan(0);
  expect(record.reasonEnglish.length).toBeGreaterThan(10);
  expect(record.arabicTerm.length).toBeGreaterThan(0);
  expect(Array.isArray(record.blockedOrReducedBy)).toBe(true);
  expect(record.ruleIds.length).toBeGreaterThan(0);
  expect(record.sourceReferences.length).toBeGreaterThan(0);
  expect(record.verificationStatus).not.toBe('SCHOLARLY VERIFIED');
}

describe('Hanafi Eligibility and Exclusion Engine', () => {
  describe('Ascendants: Father, Mother & True Grandparents', () => {
    it('blocks True Paternal Grandfather when Father is alive and blocks distant grandfather by closer grandfather', () => {
      const withFather = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'paternal_grandfather', count: 1, depth: 2 },
      ]);

      const fatherRec = findRecord(withFather.records, 'father');
      const gfRec = findRecord(withFather.records, 'paternal_grandfather', 2);

      expect(fatherRec.status).toBe('ELIGIBLE_ASABAH');
      expect(fatherRec.capacity).toBe('ASABAH_BI_NAFSIHI');
      expect(gfRec.status).toBe('MAHJUB_HIRMAN');
      expect(gfRec.isEligible).toBe(false);
      expect(gfRec.eligibleCount).toBe(0);
      expect(gfRec.blockedOrReducedBy).toEqual(['father']);
      assertExplanationFieldsComplete(gfRec);

      const multiDepthGf = evaluateEligibility('male', [
        { heirId: 'paternal_grandfather', count: 1, depth: 2 },
        { heirId: 'paternal_grandfather', count: 1, depth: 3 },
      ]);

      const gf2 = findRecord(multiDepthGf.records, 'paternal_grandfather', 2);
      const gf3 = findRecord(multiDepthGf.records, 'paternal_grandfather', 3);
      expect(gf2.status).toBe('ELIGIBLE_ASABAH');
      expect(gf3.status).toBe('MAHJUB_HIRMAN');
      expect(gf3.blockedOrReducedBy).toEqual(['paternal_grandfather']);
    });

    it('enforces Imam Abu Hanifah mufta-bihi position: True Grandfather blocks all siblings', () => {
      const report = evaluateEligibility('female', [
        { heirId: 'paternal_grandfather', count: 1, depth: 2 },
        { heirId: 'full_brother', count: 1 },
        { heirId: 'full_sister', count: 2 },
        { heirId: 'consanguine_brother', count: 1 },
        { heirId: 'consanguine_sister', count: 1 },
        { heirId: 'uterine_brother', count: 1 },
        { heirId: 'uterine_sister', count: 1 },
      ]);

      expect(report.eligibleHeirs.map((h) => h.heirId)).toEqual([
        'paternal_grandfather',
      ]);
      const gf = findRecord(report.records, 'paternal_grandfather');
      expect(gf.status).toBe('ELIGIBLE_ASABAH');
      expect(gf.capacity).toBe('ASABAH_BI_NAFSIHI');

      const siblingIds: HeirId[] = [
        'full_brother',
        'full_sister',
        'consanguine_brother',
        'consanguine_sister',
        'uterine_brother',
        'uterine_sister',
      ];
      for (const id of siblingIds) {
        const sib = findRecord(report.records, id);
        expect(sib.status).toBe('MAHJUB_HIRMAN');
        expect(sib.isEligible).toBe(false);
        expect(sib.blockedOrReducedBy).toEqual(['paternal_grandfather']);
        expect(sib.ruleIds).toContain('ILF-QUR-004');
        assertExplanationFieldsComplete(sib);
      }

      const fullBrother = findRecord(report.records, 'full_brother');
      expect(fullBrother.reasonEnglish).toContain('Abu Hanifah');
    });

    it('Father blocks all siblings, nephews, uncles, and paternal grandmother while leaving maternal grandmother eligible', () => {
      const report = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'paternal_grandmother', count: 1, depth: 2 },
        { heirId: 'maternal_grandmother', count: 1, depth: 2 },
        { heirId: 'full_brother', count: 1 },
        { heirId: 'consanguine_sister', count: 1 },
        { heirId: 'uterine_brother', count: 1 },
        { heirId: 'full_brothers_son', count: 1 },
        { heirId: 'full_paternal_uncle', count: 1 },
      ]);

      expect(report.hasBlockingSafeguard).toBe(false);
      expect(findRecord(report.records, 'father').status).toBe('ELIGIBLE_ASABAH');
      expect(findRecord(report.records, 'maternal_grandmother').status).toBe(
        'ELIGIBLE_FARD'
      );

      const patGm = findRecord(report.records, 'paternal_grandmother');
      expect(patGm.status).toBe('MAHJUB_HIRMAN');
      expect(patGm.blockedOrReducedBy).toEqual(['father']);

      for (const id of [
        'full_brother',
        'consanguine_sister',
        'uterine_brother',
        'full_brothers_son',
        'full_paternal_uncle',
      ] as const) {
        const rec = findRecord(report.records, id);
        expect(rec.status).toBe('MAHJUB_HIRMAN');
        expect(rec.blockedOrReducedBy).toEqual(['father']);
      }
    });

    it('assigns dual capacity to Father/True Grandfather with female descendants only and fixed-only with male descendant', () => {
      const withDaughter = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'daughter', count: 1 },
      ]);
      expect(findRecord(withDaughter.records, 'father').status).toBe('ELIGIBLE_DUAL');
      expect(findRecord(withDaughter.records, 'father').capacity).toBe(
        'FARD_AND_ASABAH'
      );

      const withGfAndSonsDaughter = evaluateEligibility('male', [
        { heirId: 'paternal_grandfather', count: 1 },
        { heirId: 'sons_daughter', count: 1 },
      ]);
      expect(
        findRecord(withGfAndSonsDaughter.records, 'paternal_grandfather').status
      ).toBe('ELIGIBLE_DUAL');
      expect(
        findRecord(withGfAndSonsDaughter.records, 'paternal_grandfather').capacity
      ).toBe('FARD_AND_ASABAH');

      const withSon = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'son', count: 1 },
      ]);
      expect(findRecord(withSon.records, 'father').status).toBe('ELIGIBLE_FARD');
      expect(findRecord(withSon.records, 'father').capacity).toBe('FARD');
    });

    it('Mother blocks both maternal and paternal grandmothers while equal-degree grandmothers co-inherit when parents are absent', () => {
      const blockedBoth = evaluateEligibility('female', [
        { heirId: 'mother', count: 1 },
        { heirId: 'maternal_grandmother', count: 1, depth: 2 },
        { heirId: 'paternal_grandmother', count: 1, depth: 2 },
      ]);
      expect(
        findRecord(blockedBoth.records, 'maternal_grandmother').blockedOrReducedBy
      ).toEqual(['mother']);
      expect(
        findRecord(blockedBoth.records, 'paternal_grandmother').blockedOrReducedBy
      ).toEqual(['mother']);

      const equalProximate = evaluateEligibility('female', [
        { heirId: 'maternal_grandmother', count: 1, depth: 2 },
        { heirId: 'paternal_grandmother', count: 1, depth: 2 },
      ]);
      expect(equalProximate.hasBlockingSafeguard).toBe(false);
      expect(
        findRecord(equalProximate.records, 'maternal_grandmother').status
      ).toBe('ELIGIBLE_FARD');
      expect(
        findRecord(equalProximate.records, 'paternal_grandmother').status
      ).toBe('ELIGIBLE_FARD');
    });
  });

  describe('Mother Share-Reduction (Hijab al-Nuqsan) Conditions', () => {
    it('reduces Mother by any child/agnatic grandchild or 2+ siblings (even when blocked by Father)', () => {
      const blockedSiblingsReduceMother = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'mother', count: 1 },
        { heirId: 'full_brother', count: 1 },
        { heirId: 'uterine_sister', count: 1 },
      ]);

      const motherRec = findRecord(blockedSiblingsReduceMother.records, 'mother');
      expect(motherRec.status).toBe('MAHJUB_NUQSAN');
      expect(motherRec.isEligible).toBe(true);
      expect(motherRec.blockedOrReducedBy).toEqual([
        'full_brother',
        'uterine_sister',
      ]);
      expect(findRecord(blockedSiblingsReduceMother.records, 'full_brother').status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(blockedSiblingsReduceMother.records, 'uterine_sister').status).toBe(
        'MAHJUB_HIRMAN'
      );
      assertExplanationFieldsComplete(motherRec);

      const oneSiblingDoesNotReduce = evaluateEligibility('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'mother', count: 1 },
        { heirId: 'consanguine_sister', count: 1 },
      ]);
      expect(findRecord(oneSiblingDoesNotReduce.records, 'mother').status).toBe(
        'ELIGIBLE_FARD'
      );

      const nonAgnaticDaughtersChildDoesNotReduce = evaluateEligibility('male', [
        { heirId: 'mother', count: 1 },
        { heirId: 'daughters_child', count: 2 },
      ]);
      expect(
        findRecord(nonAgnaticDaughtersChildDoesNotReduce.records, 'mother').status
      ).toBe('ELIGIBLE_FARD');
      expect(
        findRecord(
          nonAgnaticDaughtersChildDoesNotReduce.records,
          'daughters_child'
        ).status
      ).toBe('MAHJUB_HIRMAN');
    });
  });

  describe('Descendants, Grandchildren & Multi-Generation Asabah Rescue', () => {
    it("Son blocks Son's Son, Son's Daughter, and collaterals while reducing spouses", () => {
      const report = evaluateEligibility('male', [
        { heirId: 'wife', count: 2 },
        { heirId: 'son', count: 1 },
        { heirId: 'daughter', count: 1 },
        { heirId: 'sons_son', count: 1, depth: 2 },
        { heirId: 'sons_daughter', count: 1, depth: 2 },
        { heirId: 'full_brother', count: 1 },
        { heirId: 'full_paternal_uncle', count: 1 },
      ]);

      expect(findRecord(report.records, 'wife').status).toBe('MAHJUB_NUQSAN');
      expect(findRecord(report.records, 'wife').eligibleCount).toBe(2);
      expect(findRecord(report.records, 'daughter').status).toBe(
        'ELIGIBLE_ASABAH'
      );
      expect(findRecord(report.records, 'daughter').capacity).toBe(
        'ASABAH_BI_GHAYRIHI'
      );
      expect(findRecord(report.records, 'sons_son', 2).status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(report.records, 'sons_daughter', 2).status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(report.records, 'full_brother').status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(report.records, 'full_paternal_uncle').status).toBe(
        'MAHJUB_HIRMAN'
      );
    });

    it("handles Son's Daughter 1/6 completion, 2/3 exhaustion blocking, equal rescue, and blessed lower grandson rescue", () => {
      // 1 Daughter + Son's Daughter (reduced to 1/6)
      const oneDaughterCase = evaluateEligibility('female', [
        { heirId: 'daughter', count: 1 },
        { heirId: 'sons_daughter', count: 1, depth: 2 },
      ]);
      const sdReduced = findRecord(oneDaughterCase.records, 'sons_daughter', 2);
      expect(sdReduced.status).toBe('MAHJUB_NUQSAN');
      expect(sdReduced.isEligible).toBe(true);
      expect(sdReduced.blockedOrReducedBy).toEqual(['daughter']);
      expect(sdReduced.ruleIds).toContain('ILF-HAD-008');

      // 2 Daughters + Son's Daughter without lower Son's Son -> blocked
      const twoDaughtersBlocked = evaluateEligibility('female', [
        { heirId: 'daughter', count: 2 },
        { heirId: 'sons_daughter', count: 1, depth: 2 },
      ]);
      const sdBlocked = findRecord(
        twoDaughtersBlocked.records,
        'sons_daughter',
        2
      );
      expect(sdBlocked.status).toBe('MAHJUB_HIRMAN');
      expect(sdBlocked.blockedOrReducedBy).toEqual(['daughter']);

      // 2 Daughters + Son's Daughter (depth 2) + Lower Son's Son (depth 3) -> blessed grandson rescues her
      const blessedLowerGrandson = evaluateEligibility('female', [
        { heirId: 'daughter', count: 2 },
        { heirId: 'sons_daughter', count: 1, depth: 2 },
        { heirId: 'sons_son', count: 1, depth: 3 },
      ]);
      const sdRescued = findRecord(
        blessedLowerGrandson.records,
        'sons_daughter',
        2
      );
      expect(sdRescued.status).toBe('ELIGIBLE_ASABAH');
      expect(sdRescued.capacity).toBe('ASABAH_BI_GHAYRIHI');

      // 1 Daughter + Son's Daughter (depth 2) + Lower Son's Son (depth 3) -> retains fixed 1/6 (ILF-CLS-003)
      const fixedShareWithLowerBoy = evaluateEligibility('female', [
        { heirId: 'daughter', count: 1 },
        { heirId: 'sons_daughter', count: 1, depth: 2 },
        { heirId: 'sons_son', count: 1, depth: 3 },
      ]);
      const sdKeepsFard = findRecord(
        fixedShareWithLowerBoy.records,
        'sons_daughter',
        2
      );
      expect(sdKeepsFard.status).toBe('MAHJUB_NUQSAN');
      expect(sdKeepsFard.capacity).toBe('FARD');
      expect(findRecord(fixedShareWithLowerBoy.records, 'sons_son', 3).status).toBe(
        'ELIGIBLE_ASABAH'
      );

      // Higher Son's Son (depth 2) blocks lower Son's Daughter (depth 3)
      const higherBoyBlocksLowerGirl = evaluateEligibility('male', [
        { heirId: 'sons_son', count: 1, depth: 2 },
        { heirId: 'sons_daughter', count: 1, depth: 3 },
      ]);
      expect(
        findRecord(higherBoyBlocksLowerGirl.records, 'sons_daughter', 3).status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(higherBoyBlocksLowerGirl.records, 'sons_daughter', 3)
          .blockedOrReducedBy
      ).toEqual(['sons_son']);
    });

    it('female descendants block uterine siblings without blocking full/consanguine brothers', () => {
      const report = evaluateEligibility('male', [
        { heirId: 'husband', count: 0 }, // ignored unselected entry when male? No, count 0 is skipped cleanly
        { heirId: 'daughter', count: 1 },
        { heirId: 'uterine_brother', count: 1 },
        { heirId: 'uterine_sister', count: 1 },
        { heirId: 'full_brother', count: 1 },
      ]);

      expect(findRecord(report.records, 'uterine_brother').status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(report.records, 'uterine_sister').status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(report.records, 'full_brother').status).toBe(
        'ELIGIBLE_ASABAH'
      );
    });
  });

  describe('Multiple Sibling Categories & Extended Agnatic Hierarchy', () => {
    it("Full Sister as Asabah ma'a al-ghayr blocks consanguine siblings, nephews, and uncles", () => {
      const report = evaluateEligibility('female', [
        { heirId: 'daughter', count: 1 },
        { heirId: 'full_sister', count: 1 },
        { heirId: 'consanguine_brother', count: 1 },
        { heirId: 'consanguine_sister', count: 1 },
        { heirId: 'full_brothers_son', count: 1 },
        { heirId: 'full_paternal_uncle', count: 1 },
      ]);

      const fullSis = findRecord(report.records, 'full_sister');
      expect(fullSis.status).toBe('ELIGIBLE_ASABAH');
      expect(fullSis.capacity).toBe('ASABAH_MAA_AL_GHAYR');
      expect(fullSis.ruleIds).toContain('ILF-HAD-012');

      for (const id of [
        'consanguine_brother',
        'consanguine_sister',
        'full_brothers_son',
        'full_paternal_uncle',
      ] as const) {
        const rec = findRecord(report.records, id);
        expect(rec.status).toBe('MAHJUB_HIRMAN');
        expect(rec.blockedOrReducedBy).toEqual(['full_sister']);
      }
    });

    it('applies full sister 1/6 reduction and 2/3 exhaustion blocking rules on Consanguine Sister', () => {
      const withOneFullSis = evaluateEligibility('male', [
        { heirId: 'full_sister', count: 1 },
        { heirId: 'consanguine_sister', count: 1 },
      ]);
      const csReduced = findRecord(withOneFullSis.records, 'consanguine_sister');
      expect(csReduced.status).toBe('MAHJUB_NUQSAN');
      expect(csReduced.blockedOrReducedBy).toEqual(['full_sister']);

      const withTwoFullSis = evaluateEligibility('male', [
        { heirId: 'full_sister', count: 2 },
        { heirId: 'consanguine_sister', count: 1 },
      ]);
      expect(
        findRecord(withTwoFullSis.records, 'consanguine_sister').status
      ).toBe('MAHJUB_HIRMAN');

      const rescuedByConsanguineBro = evaluateEligibility('male', [
        { heirId: 'full_sister', count: 2 },
        { heirId: 'consanguine_sister', count: 1 },
        { heirId: 'consanguine_brother', count: 1 },
      ]);
      expect(
        findRecord(rescuedByConsanguineBro.records, 'consanguine_sister')
          .status
      ).toBe('ELIGIBLE_ASABAH');
      expect(
        findRecord(rescuedByConsanguineBro.records, 'consanguine_sister')
          .capacity
      ).toBe('ASABAH_BI_GHAYRIHI');
    });

    it('enforces Hanafi Asabah order (Jihah -> Darajah -> Quwwah) across nephews, uncles, and cousins', () => {
      // Closer consanguine nephew (depth 2) precedes farther full nephew (depth 3)
      const nephewsCase = evaluateEligibility('male', [
        { heirId: 'consanguine_brothers_son', count: 1, depth: 2 },
        { heirId: 'full_brothers_son', count: 1, depth: 3 },
        { heirId: 'full_paternal_uncle', count: 1 },
      ]);
      expect(
        findRecord(nephewsCase.records, 'consanguine_brothers_son', 2).status
      ).toBe('ELIGIBLE_ASABAH');
      expect(
        findRecord(nephewsCase.records, 'full_brothers_son', 3).status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(nephewsCase.records, 'full_paternal_uncle').status
      ).toBe('MAHJUB_HIRMAN');

      // Direction 4 (Uncles & Cousins): Full Uncle blocks Consanguine Uncle & Cousins
      const unclesCase = evaluateEligibility('male', [
        { heirId: 'full_paternal_uncle', count: 1 },
        { heirId: 'consanguine_paternal_uncle', count: 1 },
        { heirId: 'full_paternal_uncles_son', count: 1, depth: 2 },
        { heirId: 'consanguine_paternal_uncles_son', count: 1, depth: 2 },
      ]);
      expect(findRecord(unclesCase.records, 'full_paternal_uncle').status).toBe(
        'ELIGIBLE_ASABAH'
      );
      expect(
        findRecord(unclesCase.records, 'consanguine_paternal_uncle').status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(unclesCase.records, 'full_paternal_uncles_son').status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(unclesCase.records, 'consanguine_paternal_uncles_son').status
      ).toBe('MAHJUB_HIRMAN');
    });
  });

  describe("Impediments (Mahrum as Ka'l-Ma'dum)", () => {
    it('treats Mahrum claimants (difference of religion or direct homicide) as non-existent', () => {
      const report = evaluateEligibility('male', [
        { heirId: 'wife', count: 1 },
        { heirId: 'mother', count: 1 },
        {
          heirId: 'son',
          count: 1,
          impediments: {
            differenceOfReligionCount: 0,
            directUnlawfulHomicideCount: 1,
          },
        },
        {
          heirId: 'full_brother',
          count: 2,
          impediments: {
            differenceOfReligionCount: 1,
            directUnlawfulHomicideCount: 0,
          },
        },
      ]);

      const sonRec = findRecord(report.records, 'son');
      expect(sonRec.status).toBe('MAHRUM');
      expect(sonRec.eligibleCount).toBe(0);
      expect(sonRec.mahrumCount).toBe(1);
      expect(sonRec.ruleIds).toContain('ILF-HAD-004');
      assertExplanationFieldsComplete(sonRec);

      // Because barred son is ka'l-ma'dum:
      // - Wife stays unreduced (ELIGIBLE_FARD)
      // - Mother stays unreduced (ELIGIBLE_FARD) because only 1 full brother is unimpeded
      // - 1 unimpeded full_brother inherits as ELIGIBLE_ASABAH
      expect(findRecord(report.records, 'wife').status).toBe('ELIGIBLE_FARD');
      expect(findRecord(report.records, 'mother').status).toBe('ELIGIBLE_FARD');
      const broRec = findRecord(report.records, 'full_brother');
      expect(broRec.status).toBe('ELIGIBLE_ASABAH');
      expect(broRec.eligibleCount).toBe(1);
      expect(broRec.mahrumCount).toBe(1);
      expect(report.mahrumClaimants.map((r) => r.heirId)).toEqual(['son']);
    });
  });

  describe('Dynamic Recalculation & Family-Tree Persistence', () => {
    it('keeps blocked relatives in family-tree data and dynamically promotes/blocks on relative mutations', () => {
      // Start with Father + True Grandfather + Full Brother + Mother
      let snapshot = createEligibilitySnapshot('male', [
        { heirId: 'father', count: 1 },
        { heirId: 'paternal_grandfather', count: 1, depth: 2 },
        { heirId: 'full_brother', count: 1 },
        { heirId: 'mother', count: 1 },
      ]);

      expect(findRecord(snapshot.report.records, 'paternal_grandfather').status).toBe(
        'MAHJUB_HIRMAN'
      );
      expect(findRecord(snapshot.report.records, 'full_brother').status).toBe(
        'MAHJUB_HIRMAN'
      );
      // Both blocked relatives remain in snapshot.entries & familyTreeNodes with count = 1
      expect(snapshot.entries.some((e) => e.heirId === 'paternal_grandfather')).toBe(
        true
      );
      expect(
        snapshot.familyTreeNodes.find((n) => n.heirId === 'full_brother')?.count
      ).toBe(1);
      expect(
        snapshot.familyTreeNodes.find((n) => n.heirId === 'full_brother')?.status
      ).toBe('MAHJUB_HIRMAN');

      // Remove Father -> True Grandfather becomes eligible; Full Brother remains blocked (now by Grandfather)
      snapshot = removeRelative(snapshot, 'father');
      const gfAfterFatherRemoval = findRecord(
        snapshot.report.records,
        'paternal_grandfather'
      );
      const broAfterFatherRemoval = findRecord(
        snapshot.report.records,
        'full_brother'
      );
      expect(gfAfterFatherRemoval.status).toBe('ELIGIBLE_ASABAH');
      expect(broAfterFatherRemoval.status).toBe('MAHJUB_HIRMAN');
      expect(broAfterFatherRemoval.blockedOrReducedBy).toEqual([
        'paternal_grandfather',
      ]);

      // Remove True Grandfather -> Full Brother automatically becomes ELIGIBLE_ASABAH
      snapshot = setRelativeCount(snapshot, {
        heirId: 'paternal_grandfather',
        count: 0,
        depth: 2,
      });
      expect(findRecord(snapshot.report.records, 'full_brother').status).toBe(
        'ELIGIBLE_ASABAH'
      );
      // Add a second Full Brother -> Mother drops to MAHJUB_NUQSAN
      snapshot = setRelativeCount(snapshot, {
        heirId: 'full_brother',
        count: 2,
      });
      expect(findRecord(snapshot.report.records, 'mother').status).toBe(
        'MAHJUB_NUQSAN'
      );

      // Adding a Wife then switching deceasedGender to 'female' drops Wife cleanly
      snapshot = setRelativeCount(snapshot, { heirId: 'wife', count: 1 });
      snapshot = setDeceasedGender(snapshot, 'female');
      expect(snapshot.entries.some((e) => e.heirId === 'wife')).toBe(false);
      expect(snapshot.familyTreeNodes.some((n) => n.heirId === 'husband')).toBe(
        true
      );

      // Toggling a special case recalculates blocking safeguards dynamically
      snapshot = setSpecialCases(snapshot, { unbornFetusHaml: true });
      expect(snapshot.report.hasBlockingSafeguard).toBe(true);
      expect(
        snapshot.report.safeguardNotices.some(
          (n) => n.code === 'QUEUED_HAML_UNBORN_FETUS'
        )
      ).toBe(true);
    });
  });

  describe('Safeguards & Input Validation', () => {
    it('supports sole-spouse Radd and single closest-degree Dhawu al-Arham 4-class precedence while still guarding Tiers 7-9 and multi-claimant Dhawu al-Arham', () => {
      const blockedBySon = evaluateEligibility('male', [
        { heirId: 'son', count: 1 },
        { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 1 },
        { heirId: 'mawla_al_muwalah', count: 1 },
      ]);
      expect(blockedBySon.hasBlockingSafeguard).toBe(false);
      expect(
        findRecord(
          blockedBySon.records,
          'maternal_uncle_aunt_or_paternal_aunt'
        ).status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(blockedBySon.records, 'mawla_al_muwalah').status
      ).toBe('MAHJUB_HIRMAN');

      const dhawuReached = evaluateEligibility('female', [
        { heirId: 'husband', count: 1 },
        { heirId: 'maternal_grandfather', count: 1, depth: 2 },
      ]);
      expect(dhawuReached.hasBlockingSafeguard).toBe(false);
      expect(findRecord(dhawuReached.records, 'husband').status).toBe(
        'ELIGIBLE_FARD'
      );
      expect(
        findRecord(dhawuReached.records, 'maternal_grandfather').status
      ).toBe('ELIGIBLE_DHAWU_AL_ARHAM');

      const classPrecedence = evaluateEligibility('male', [
        { heirId: 'daughters_child', count: 1, depth: 2 },
        { heirId: 'maternal_grandfather', count: 1, depth: 2 },
        { heirId: 'maternal_uncle_aunt_or_paternal_aunt', count: 1, depth: 2 },
      ]);
      expect(classPrecedence.hasBlockingSafeguard).toBe(false);
      expect(
        findRecord(classPrecedence.records, 'daughters_child').status
      ).toBe('ELIGIBLE_DHAWU_AL_ARHAM');
      expect(
        findRecord(classPrecedence.records, 'maternal_grandfather').status
      ).toBe('MAHJUB_HIRMAN');
      expect(
        findRecord(
          classPrecedence.records,
          'maternal_uncle_aunt_or_paternal_aunt'
        ).status
      ).toBe('MAHJUB_HIRMAN');

      const multiClaimantDhawu = evaluateEligibility('male', [
        { heirId: 'daughters_child', count: 2, depth: 2 },
      ]);
      expect(multiClaimantDhawu.hasBlockingSafeguard).toBe(true);
      expect(
        multiClaimantDhawu.safeguardNotices.some(
          (n) => n.code === 'DHAWU-ARHAM-01'
        )
      ).toBe(true);
      expect(
        findRecord(multiClaimantDhawu.records, 'daughters_child').status
      ).toBe('SAFEGUARD_BLOCKED');

      const universalLegateeReached = evaluateEligibility('male', [
        { heirId: 'universal_legatee', count: 1 },
      ]);
      expect(universalLegateeReached.hasBlockingSafeguard).toBe(true);
      expect(
        universalLegateeReached.safeguardNotices.some(
          (n) => n.code === 'WAQF-UNIVERSAL-LEGATEE-01'
        )
      ).toBe(true);

      const soleSpouse = evaluateEligibility('male', [
        { heirId: 'wife', count: 2 },
      ]);
      expect(soleSpouse.hasBlockingSafeguard).toBe(false);
      const soleWifeRec = findRecord(soleSpouse.records, 'wife');
      expect(soleWifeRec.status).toBe('ELIGIBLE_RADD');
      expect(soleWifeRec.capacity).toBe('FARD_AND_RADD');

      const spouseWithSubsidiary = evaluateEligibility('male', [
        { heirId: 'wife', count: 1 },
        { heirId: 'mawla_al_muwalah', count: 1 },
      ]);
      expect(spouseWithSubsidiary.hasBlockingSafeguard).toBe(true);
      expect(
        spouseWithSubsidiary.safeguardNotices.some(
          (n) => n.code === 'RADD-SPOUSE-TIERS-01'
        )
      ).toBe(true);
    });

    it('flags disputed homicide, higher-degree grandmothers, queued special cases, and all-Mahrum escheat', () => {
      const disputedQatl = evaluateEligibility('male', [
        {
          heirId: 'son',
          count: 1,
          impediments: {
            differenceOfReligionCount: 0,
            directUnlawfulHomicideCount: 0,
            disputedHomicideCount: 1,
          },
        },
      ]);
      expect(disputedQatl.hasBlockingSafeguard).toBe(true);
      expect(
        disputedQatl.safeguardNotices.some((n) => n.code === 'QATL-DETAILS-01')
      ).toBe(true);
      expect(findRecord(disputedQatl.records, 'son').status).toBe(
        'SAFEGUARD_BLOCKED'
      );

      const higherGm = evaluateEligibility('female', [
        { heirId: 'maternal_grandmother', count: 1, depth: 3 },
      ]);
      expect(higherGm.hasBlockingSafeguard).toBe(true);
      expect(
        higherGm.safeguardNotices.some(
          (n) => n.code === 'QUEUED_HIGHER_DEGREE_GRANDMOTHER'
        )
      ).toBe(true);

      const queuedCases = evaluateEligibility(
        'male',
        [{ heirId: 'son', count: 1 }],
        {
          ...DEFAULT_SPECIAL_CASE_FLAGS,
          unbornFetusHaml: true,
          missingPersonMafqud: true,
          ambiguousSexKhuntha: true,
          deathbedDivorceTalaqAlFarar: true,
          simultaneousDeathsGharqaHadma: true,
          chainedDeathsMunasakhah: true,
          homicideBoundaryDispute: true,
          waqfUniversalBequest: true,
        }
      );
      expect(queuedCases.safeguardNotices.length).toBe(8);
      expect(queuedCases.hasBlockingSafeguard).toBe(true);

      const allMahrum = evaluateEligibility('male', [
        {
          heirId: 'son',
          count: 1,
          impediments: {
            differenceOfReligionCount: 1,
            directUnlawfulHomicideCount: 0,
          },
        },
      ]);
      expect(allMahrum.eligibleHeirs.length).toBe(0);
      expect(allMahrum.hasBlockingSafeguard).toBe(true);
      expect(
        allMahrum.safeguardNotices.some(
          (n) => n.code === 'QUEUED_BAYT_AL_MAL_ESCHEAT'
        )
      ).toBe(true);
    });

    it('validates incompatible spouses, bounds, duplicate entries, depth errors, and excessive impediments', () => {
      const errors = validateEligibilityInput('male', [
        { heirId: 'husband', count: 1 },
        { heirId: 'wife', count: 5 },
        { heirId: 'father', count: 1, depth: 2 },
        { heirId: 'father', count: 1 },
        {
          heirId: 'son',
          count: 1,
          impediments: {
            differenceOfReligionCount: 1,
            directUnlawfulHomicideCount: 1,
          },
        },
      ]);

      const codes = errors.map((e) => e.code);
      expect(codes).toContain('INCOMPATIBLE_SPOUSE_FOR_DECEASED_GENDER');
      expect(codes).toContain('COUNT_EXCEEDS_MAX');
      expect(codes).toContain('UNSUPPORTED_DEPTH_FOR_HEIR');
      expect(codes).toContain('DUPLICATE_HEIR_ENTRY');
      expect(codes).toContain('IMPEDIMENTS_EXCEED_HEIR_COUNT');

      expect(() =>
        eligibilityEngine.evaluate('female', [{ heirId: 'wife', count: 1 }])
      ).toThrow(EligibilityEngineError);

      const outcome = tryEvaluateEligibility('female', [
        { heirId: 'sons_son', count: 1, depth: 1 },
      ]);
      expect(outcome.ok).toBe(false);
      if (!outcome.ok) {
        expect(outcome.errors.map((e) => e.code)).toContain(
          'INVALID_GENERATIONAL_DEPTH'
        );
      }
    });
  });
});
