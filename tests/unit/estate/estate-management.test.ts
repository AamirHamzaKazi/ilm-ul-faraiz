import { describe, expect, it } from 'vitest';
import {
  add,
  createRational,
  equals,
  RATIONAL_ONE,
  RATIONAL_ZERO,
  sumRationals,
} from '@/lib/math';
import {
  computeDetailedEstate,
  EstateManagementError,
  estateService,
  projectMinorUnits,
  tryComputeDetailedEstate,
  validateDetailedEstate,
} from '@/modules/estate-management';
import type {
  DetailedEstateInput,
  DetailedEstateResult,
} from '@/modules/estate-management';

function usdCents(dollars: bigint): bigint {
  return dollars * 100n;
}

function assertEstateConserved(result: DetailedEstateResult): void {
  const accounted = sumRationals([
    result.nonHeritableExclusions,
    result.coOwnerExclusions,
    result.stages.rahn.deducted,
    result.stages.funeral.deducted,
    result.stages.debts.deducted,
    result.executableWasiyyahDeduction,
    result.netDistributableTarikah,
  ]);
  expect(equals(result.totalGrossAssets, accounted)).toBe(true);
}

describe('Estate Management Module — Hanafi Pre-Distribution Tarikah', () => {
  describe('Phase 1 Classical Worked Examples', () => {
    it('matches the ILF-TRM-011 worked example ($100k gross -> $50k net)', () => {
      const input: DetailedEstateInput = {
        currency: 'USD',
        assets: [
          {
            id: 'cash-and-home',
            label: 'Cash & Home',
            grossValueMinorUnits: usdCents(80_000n),
            isJointlyOwned: false,
          },
          {
            id: 'pledged-car',
            label: 'Pledged Car',
            grossValueMinorUnits: usdCents(20_000n),
            isJointlyOwned: false,
          },
        ],
        securedClaims: [
          {
            id: 'car-rahn',
            label: 'Car Rahn Loan',
            attachedAssetId: 'pledged-car',
            amountMinorUnits: usdCents(15_000n),
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
        debts: [
          {
            id: 'personal-loans',
            creditorLabel: 'Personal Creditors',
            category: 'HUMAN_DEBT',
            amountMinorUnits: usdCents(18_000n),
          },
        ],
        wasiyyah: [
          {
            id: 'charity-wasiyyah',
            beneficiaryLabel: 'Local Charity',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(15_000n),
            },
          },
        ],
      };

      const result = computeDetailedEstate(input);

      expect(result.status).toBe('CLEAR');
      expect(result.hasBlockingSafeguard).toBe(false);
      expect(equals(result.deceasedGrossTarikah, createRational(usdCents(100_000n), 1n))).toBe(true);
      expect(equals(result.stages.rahn.deducted, createRational(usdCents(15_000n), 1n))).toBe(true);
      expect(equals(result.unencumberedTarikah, createRational(usdCents(85_000n), 1n))).toBe(true);
      expect(equals(result.stages.funeral.deducted, createRational(usdCents(2_000n), 1n))).toBe(true);
      expect(equals(result.postFuneralBalance, createRational(usdCents(83_000n), 1n))).toBe(true);
      expect(equals(result.stages.debts.deducted, createRational(usdCents(18_000n), 1n))).toBe(true);
      expect(equals(result.postDebtBalance, createRational(usdCents(65_000n), 1n))).toBe(true);
      expect(
        equals(result.stages.wasiyyah.oneThirdLimit, createRational(usdCents(65_000n), 3n))
      ).toBe(true);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(15_000n), 1n))
      ).toBe(true);
      expect(result.wasiyyahCappedAtOneThird).toBe(false);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(50_000n), 1n))
      ).toBe(true);
      expect(result.netDistributableProjection.floorMinorUnits).toBe(usdCents(50_000n));
      expect(result.netDistributableProjection.formattedMajorUnits).toBe('50000.00');
      expect(result.triggeredRuleIds).toContain('ILF-TRM-011');
      expect(result.triggeredRuleIds).toContain('ILF-HAD-005');
      expect(result.triggeredRuleIds).toContain('ILF-HAD-011');
      assertEstateConserved(result);
    });

    it('matches the ILF-HAD-005 worked example (heir bequest disallowed, charity capped at 1/3)', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'net-before-wasiyyah',
            label: 'Liquid Assets',
            grossValueMinorUnits: usdCents(90_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'charity',
            beneficiaryLabel: 'Charity Fund',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(45_000n),
            },
          },
          {
            id: 'eldest-son',
            beneficiaryLabel: 'Eldest Son',
            beneficiaryType: 'EXISTING_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(10_000n),
            },
          },
        ],
        heirConsent: 'NONE',
      });

      expect(result.status).toBe('CLEAR');
      expect(result.wasiyyahCappedAtOneThird).toBe(true);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(30_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.stages.wasiyyah.disallowedHeirTotal, createRational(usdCents(10_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(60_000n), 1n))
      ).toBe(true);
      expect(result.wasiyyahBreakdown[0]?.status).toBe('CAPPED_AT_ONE_THIRD');
      expect(result.wasiyyahBreakdown[1]?.status).toBe('DISALLOWED_HEIR_BEQUEST');
      expect(equals(result.wasiyyahBreakdown[1]!.executedAmount!, RATIONAL_ZERO)).toBe(true);
      assertEstateConserved(result);
    });

    it('matches the ILF-HAD-011 worked example with exact Rational 1/3 remainder', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'bank',
            label: 'Bank Account',
            grossValueMinorUnits: usdCents(50_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        debts: [
          {
            id: 'debt-1',
            creditorLabel: 'Creditor',
            amountMinorUnits: usdCents(40_000n),
          },
        ],
        wasiyyah: [
          {
            id: 'w1',
            beneficiaryLabel: 'Charity',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(20_000n),
            },
          },
        ],
      });

      // Post-debt = $10,000 = 1,000,000 cents; exact 1/3 cap = 1,000,000/3 cents ($3,333.33 + 1/3 cent)
      const exactWasiyyah = createRational(1_000_000n, 3n);
      const exactNet = createRational(2_000_000n, 3n);

      expect(equals(result.postDebtBalance, createRational(1_000_000n, 1n))).toBe(true);
      expect(equals(result.executableWasiyyahDeduction, exactWasiyyah)).toBe(true);
      expect(equals(result.netDistributableTarikah, exactNet)).toBe(true);
      expect(result.netDistributableProjection.floorMinorUnits).toBe(666_666n);
      expect(
        equals(
          result.netDistributableProjection.subMinorUnitRemainder,
          createRational(2n, 3n)
        )
      ).toBe(true);
      expect(result.netDistributableProjection.formattedMajorUnits).toBe('6666.66');
      assertEstateConserved(result);
    });
  });

  describe('Joint Ownership & Non-Heritable Hanafi Exclusions', () => {
    it('computes exact Rational ownership fractions without premature rounding', () => {
      const oneThird = createRational(1n, 3n);
      const result = computeDetailedEstate({
        currency: 'PKR',
        assets: [
          {
            id: 'plot-a',
            label: 'Joint Plot A',
            grossValueMinorUnits: 10_000n,
            isJointlyOwned: true,
            deceasedOwnershipShare: oneThird,
          },
          {
            id: 'plot-b',
            label: 'Joint Plot B',
            grossValueMinorUnits: 10_000n,
            isJointlyOwned: true,
            deceasedOwnershipShare: oneThird,
          },
          {
            id: 'plot-c',
            label: 'Joint Plot C',
            grossValueMinorUnits: 10_000n,
            isJointlyOwned: true,
            deceasedOwnershipShare: oneThird,
          },
        ],
        funeralExpensesMinorUnits: 0n,
      });

      // 3 * (10,000 * 1/3) = exact 10,000 (not 3 * 3,333 = 9,999)
      expect(equals(result.deceasedGrossTarikah, createRational(10_000n, 1n))).toBe(true);
      expect(equals(result.coOwnerExclusions, createRational(20_000n, 1n))).toBe(true);
      expect(equals(result.netDistributableTarikah, createRational(10_000n, 1n))).toBe(true);
      assertEstateConserved(result);
    });

    it('excludes non-heritable manafi/ijarah assets before computing Tarikah', () => {
      const result = computeDetailedEstate({
        currency: 'SAR',
        assets: [
          {
            id: 'leasehold',
            label: 'Apartment Lease Usufruct (Ijarah)',
            category: 'NON_HERITABLE_MANFAAH_OR_IJARAH',
            grossValueMinorUnits: usdCents(25_000n),
            isJointlyOwned: false,
          },
          {
            id: 'savings',
            label: 'Cash Savings',
            category: 'PROPRIETARY_MAL',
            grossValueMinorUnits: usdCents(12_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
      });

      expect(
        equals(result.nonHeritableExclusions, createRational(usdCents(25_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.deceasedGrossTarikah, createRational(usdCents(12_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(10_000n), 1n))
      ).toBe(true);
      assertEstateConserved(result);
    });
  });

  describe('Asset-Attached Rahn Priority & Safeguards', () => {
    it('pays Rahn before funeral expenses when estate consists solely of the pledged asset', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'gold',
            label: 'Pledged Gold',
            grossValueMinorUnits: usdCents(5_000n),
            isJointlyOwned: false,
          },
        ],
        securedClaims: [
          {
            id: 'gold-rahn',
            label: 'Gold Pawnbroker Claim',
            attachedAssetId: 'gold',
            amountMinorUnits: usdCents(4_500n),
          },
        ],
        funeralExpensesMinorUnits: usdCents(1_200n),
      });

      expect(equals(result.stages.rahn.deducted, createRational(usdCents(4_500n), 1n))).toBe(true);
      expect(equals(result.unencumberedTarikah, createRational(usdCents(500n), 1n))).toBe(true);
      expect(equals(result.stages.funeral.deducted, createRational(usdCents(500n), 1n))).toBe(true);
      expect(equals(result.stages.funeral.shortfall, createRational(usdCents(700n), 1n))).toBe(true);
      expect(equals(result.netDistributableTarikah, RATIONAL_ZERO)).toBe(true);
      expect(result.status).toBe('ZERO_NET_ESTATE');
      assertEstateConserved(result);
    });

    it('bounds Rahn to pledged asset owned share and flags excess deficiency without taking funeral funds', () => {
      const result = computeDetailedEstate({
        currency: 'GBP',
        assets: [
          {
            id: 'joint-house',
            label: 'Joint Property (1/2 Owned)',
            grossValueMinorUnits: usdCents(20_000n),
            isJointlyOwned: true,
            deceasedOwnershipShare: createRational(1n, 2n),
          },
          {
            id: 'unencumbered-cash',
            label: 'Personal Cash',
            grossValueMinorUnits: usdCents(5_000n),
            isJointlyOwned: false,
          },
        ],
        securedClaims: [
          {
            id: 'mortgage-rahn',
            label: 'Property Mortgage Lien',
            attachedAssetId: 'joint-house',
            amountMinorUnits: usdCents(15_000n),
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
      });

      // Owned value of joint-house = $10,000; Rahn deducted strictly $10,000; $5,000 deficiency flagged.
      expect(
        equals(result.stages.rahn.deducted, createRational(usdCents(10_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.stages.rahn.shortfall, createRational(usdCents(5_000n), 1n))
      ).toBe(true);
      // Unencumbered cash ($5,000) covers funeral ($2,000), leaving $3,000 pending safeguard review.
      expect(
        equals(result.stages.funeral.deducted, createRational(usdCents(2_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(3_000n), 1n))
      ).toBe(true);
      expect(result.securedClaimBreakdown[0]?.status).toBe('CAPPED_AT_ASSET_VALUE');
      expect(result.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(
        result.safeguardNotices.some((n) => n.code === 'QUEUED_RAHN_DEFICIENCY_PRIORITY')
      ).toBe(true);
      assertEstateConserved(result);
    });

    it('flags competing Rahn claims on one asset exceeding its value', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'shop',
            label: 'Shop Inventory',
            grossValueMinorUnits: usdCents(10_000n),
            isJointlyOwned: false,
          },
        ],
        securedClaims: [
          {
            id: 'lien-1',
            label: 'Creditor A Lien',
            attachedAssetId: 'shop',
            amountMinorUnits: usdCents(7_000n),
          },
          {
            id: 'lien-2',
            label: 'Creditor B Lien',
            attachedAssetId: 'shop',
            amountMinorUnits: usdCents(6_000n),
          },
        ],
        funeralExpensesMinorUnits: 0n,
      });

      expect(result.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(
        result.safeguardNotices.some((n) => n.code === 'QUEUED_COMPETING_RAHN_CLAIMS')
      ).toBe(true);
      expect(
        result.securedClaimBreakdown.every(
          (c) =>
            c.status === 'COMPETING_LIEN_REQUIRES_REVIEW' &&
            c.deductedAmount === null
        )
      ).toBe(true);
      assertEstateConserved(result);
    });
  });

  describe('Funeral Expenses, Human Debts, Huquq Allah & Insolvency', () => {
    it('deducts unpaid Mahr with human debts while lapsing unbequeathed Huquq Allah', () => {
      const result = computeDetailedEstate({
        currency: 'INR',
        assets: [
          {
            id: 'cash',
            label: 'Cash Reserve',
            grossValueMinorUnits: usdCents(30_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: usdCents(1_500n),
        debts: [
          {
            id: 'mahr',
            creditorLabel: 'Wife Unpaid Mahr',
            category: 'UNPAID_MAHR',
            amountMinorUnits: usdCents(5_000n),
          },
          {
            id: 'bank-loan',
            creditorLabel: 'Personal Loan',
            category: 'HUMAN_DEBT',
            amountMinorUnits: usdCents(3_500n),
          },
          {
            id: 'unpaid-zakah',
            creditorLabel: 'Past Unpaid Zakah (Not Bequeathed)',
            category: 'HUQUQ_ALLAH_UNBEQUEATHED',
            amountMinorUnits: usdCents(4_000n),
          },
        ],
      });

      expect(result.status).toBe('CLEAR');
      expect(
        equals(result.stages.debts.deducted, createRational(usdCents(8_500n), 1n))
      ).toBe(true);
      expect(
        equals(result.lapsedHuquqAllahTotal, createRational(usdCents(4_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(20_000n), 1n))
      ).toBe(true);
      expect(result.debtBreakdown[2]?.status).toBe('LAPSED_HUQUQ_ALLAH');
      expect(equals(result.debtBreakdown[2]!.deductedAmount!, RATIONAL_ZERO)).toBe(true);
      assertEstateConserved(result);
    });

    it('caps single-creditor insolvent debt cleanly and flags multi-creditor insolvency', () => {
      const singleCreditor = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'cash',
            label: 'Cash',
            grossValueMinorUnits: usdCents(10_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
        debts: [
          {
            id: 'sole-debt',
            creditorLabel: 'Sole Lender',
            amountMinorUnits: usdCents(12_000n),
          },
        ],
        wasiyyah: [
          {
            id: 'w1',
            beneficiaryLabel: 'Friend',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(1_000n),
            },
          },
        ],
      });

      expect(singleCreditor.status).toBe('ZERO_NET_ESTATE');
      expect(singleCreditor.hasBlockingSafeguard).toBe(false);
      expect(
        equals(singleCreditor.stages.debts.deducted, createRational(usdCents(8_000n), 1n))
      ).toBe(true);
      expect(
        equals(singleCreditor.stages.debts.shortfall, createRational(usdCents(4_000n), 1n))
      ).toBe(true);
      expect(singleCreditor.debtBreakdown[0]?.status).toBe('PARTIALLY_SETTLED_INSOLVENT');
      expect(singleCreditor.wasiyyahBreakdown[0]?.status).toBe(
        'ESTATE_EXHAUSTED_BY_PRIOR_CLAIMS'
      );
      expect(equals(singleCreditor.netDistributableTarikah, RATIONAL_ZERO)).toBe(true);
      assertEstateConserved(singleCreditor);

      const multiCreditor = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'cash',
            label: 'Cash',
            grossValueMinorUnits: usdCents(10_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
        debts: [
          {
            id: 'debt-a',
            creditorLabel: 'Creditor A',
            amountMinorUnits: usdCents(6_000n),
          },
          {
            id: 'debt-b',
            creditorLabel: 'Creditor B',
            amountMinorUnits: usdCents(6_000n),
          },
        ],
      });

      expect(multiCreditor.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(
        multiCreditor.safeguardNotices.some(
          (n) => n.code === 'QUEUED_INSOLVENT_MULTI_CREDITOR_GARNISHMENT'
        )
      ).toBe(true);
      assertEstateConserved(multiCreditor);
    });

    it('flags death-illness (Marad al-Mawt) debt acknowledgments for scholarly review', () => {
      const result = computeDetailedEstate({
        currency: 'AED',
        assets: [
          {
            id: 'cash',
            label: 'Cash',
            grossValueMinorUnits: usdCents(40_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: usdCents(2_000n),
        debts: [
          {
            id: 'iqrar-marad',
            creditorLabel: 'Deathbed Acknowledgment',
            category: 'MARAD_AL_MAWT_DEBT',
            amountMinorUnits: usdCents(5_000n),
          },
        ],
      });

      expect(result.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(
        result.safeguardNotices.some((n) => n.code === 'QUEUED_DEBT_PRIORITY_DISPUTE')
      ).toBe(true);
      expect(result.debtBreakdown[0]?.status).toBe('FLAGGED_MARAD_AL_MAWT_REVIEW');
      expect(result.debtBreakdown[0]?.deductedAmount).toBeNull();
      assertEstateConserved(result);
    });
  });

  describe('Wasiyyah Fractions, Consent Rules & Safeguards', () => {
    it('executes bequeathed Huquq Allah and fractional bequests within 1/3', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'estate',
            label: 'Net Estate',
            grossValueMinorUnits: usdCents(60_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'bequeathed-zakah',
            beneficiaryLabel: 'Fidyah / Zakah Bequest',
            beneficiaryType: 'BEQUEATHED_HUQUQ_ALLAH',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: createRational(1n, 6n),
            },
          },
          {
            id: 'masjid',
            beneficiaryLabel: 'Masjid Trust',
            beneficiaryType: 'CHARITABLE_WAQF_OR_TRUST',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: createRational(1n, 6n),
            },
          },
        ],
      });

      // 1/6 + 1/6 = 1/3 exactly -> $20,000 executed, $40,000 net
      expect(result.status).toBe('CLEAR');
      expect(result.wasiyyahCappedAtOneThird).toBe(false);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(20_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(40_000n), 1n))
      ).toBe(true);
      assertEstateConserved(result);
    });

    it('rejects pre-death heir consent as invalid under Hanafi fiqh', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'estate',
            label: 'Cash',
            grossValueMinorUnits: usdCents(30_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'non-heir-half',
            beneficiaryLabel: 'Scholarly Endowment',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: createRational(1n, 2n),
            },
          },
          {
            id: 'daughter',
            beneficiaryLabel: 'Daughter',
            beneficiaryType: 'EXISTING_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(3_000n),
            },
          },
        ],
        heirConsent: 'PRE_DEATH_CONSENT_ONLY',
      });

      expect(result.stages.wasiyyah.validPostMortemConsentApplied).toBe(false);
      expect(result.wasiyyahCappedAtOneThird).toBe(true);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(10_000n), 1n))
      ).toBe(true);
      expect(result.wasiyyahBreakdown[1]?.status).toBe('DISALLOWED_HEIR_BEQUEST');
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(20_000n), 1n))
      ).toBe(true);
      assertEstateConserved(result);
    });

    it('executes heir and >1/3 bequests when unanimous post-mortem adult sane consent is given', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'estate',
            label: 'Cash',
            grossValueMinorUnits: usdCents(30_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'charity',
            beneficiaryLabel: 'Clinic Charity',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: createRational(1n, 2n),
            },
          },
          {
            id: 'heir',
            beneficiaryLabel: 'Youngest Son',
            beneficiaryType: 'EXISTING_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(5_000n),
            },
          },
        ],
        heirConsent: 'UNANIMOUS_POST_MORTEM_ADULT_SANE',
      });

      expect(result.status).toBe('CLEAR');
      expect(result.stages.wasiyyah.validPostMortemConsentApplied).toBe(true);
      expect(result.wasiyyahCappedAtOneThird).toBe(false);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(20_000n), 1n))
      ).toBe(true);
      expect(
        equals(result.netDistributableTarikah, createRational(usdCents(10_000n), 1n))
      ).toBe(true);
      expect(result.wasiyyahBreakdown[0]?.status).toBe('EXECUTED_WITH_HEIR_CONSENT');
      expect(result.wasiyyahBreakdown[1]?.status).toBe('EXECUTED_WITH_HEIR_CONSENT');
      assertEstateConserved(result);
    });

    it('triggers safeguards for partial consent disputes and multi-legatee competition above 1/3', () => {
      const competing = computeDetailedEstate({
        currency: 'EUR',
        assets: [
          {
            id: 'cash',
            label: 'Cash',
            grossValueMinorUnits: usdCents(90_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'w-huquq',
            beneficiaryLabel: 'Bequeathed Hajj Badal',
            beneficiaryType: 'BEQUEATHED_HUQUQ_ALLAH',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(25_000n),
            },
          },
          {
            id: 'w-neighbor',
            beneficiaryLabel: 'Neighbor',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(20_000n),
            },
          },
        ],
        heirConsent: 'PARTIAL_OR_DISPUTED_HEIR_CONSENT',
      });

      expect(competing.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(competing.wasiyyahCappedAtOneThird).toBe(true);
      expect(
        equals(competing.executableWasiyyahDeduction, createRational(usdCents(30_000n), 1n))
      ).toBe(true);
      expect(
        competing.safeguardNotices.some(
          (n) => n.code === 'QUEUED_MULTI_WASIYYAH_COMPETITION'
        )
      ).toBe(true);
      expect(
        competing.safeguardNotices.some(
          (n) => n.code === 'QUEUED_PARTIAL_HEIR_CONSENT'
        )
      ).toBe(true);
      assertEstateConserved(competing);

      // Non-heir bequest <= 1/3 does not need heir consent even if partial consent is flagged.
      const withinOneThirdPartial = computeDetailedEstate({
        currency: 'EUR',
        assets: [
          {
            id: 'cash',
            label: 'Cash',
            grossValueMinorUnits: usdCents(90_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'w-charity',
            beneficiaryLabel: 'Charity',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'FIXED_MINOR_UNITS',
              amountMinorUnits: usdCents(20_000n),
            },
          },
        ],
        heirConsent: 'PARTIAL_OR_DISPUTED_HEIR_CONSENT',
      });

      expect(withinOneThirdPartial.status).toBe('CLEAR');
      expect(withinOneThirdPartial.hasBlockingSafeguard).toBe(false);
    });

    it('flags universal waqf/trust bequest (> 1/3 with no Tiers 1-8 heirs) via WAQF-UNIVERSAL-LEGATEE-01', () => {
      const result = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'estate',
            label: 'Real Estate',
            grossValueMinorUnits: usdCents(120_000n),
            isJointlyOwned: false,
          },
        ],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'waqf-all',
            beneficiaryLabel: 'Public Educational Waqf Trust',
            beneficiaryType: 'CHARITABLE_WAQF_OR_TRUST',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: RATIONAL_ONE,
            },
          },
        ],
        survivingHeirsStatus: 'NO_SURVIVING_HEIRS_TIERS_1_TO_8',
      });

      expect(result.status).toBe('REQUIRES_SCHOLAR_REVIEW');
      expect(result.triggeredRuleIds).toContain('ILF-CLS-006');
      expect(
        result.safeguardNotices.some(
          (n) => n.code === 'WAQF-UNIVERSAL-LEGATEE-01'
        )
      ).toBe(true);
      expect(
        equals(result.executableWasiyyahDeduction, createRational(usdCents(40_000n), 1n))
      ).toBe(true);
      assertEstateConserved(result);
    });
  });

  describe('Input Validation, Safeguard Errors & BigInt Precision', () => {
    it('rejects missing ownership shares on joint assets, negative amounts, zero denominators, and invalid rahn links', () => {
      const errors = validateDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'joint-no-share',
            label: 'Joint Land Without Share',
            grossValueMinorUnits: 10_000n,
            isJointlyOwned: true,
          },
          {
            id: 'neg-asset',
            label: 'Invalid Asset',
            grossValueMinorUnits: -5n,
            isJointlyOwned: false,
            deceasedOwnershipShare: { numerator: 1n, denominator: 2n },
          },
          {
            id: 'lease-only',
            label: 'Ijarah Lease',
            category: 'NON_HERITABLE_MANFAAH_OR_IJARAH',
            grossValueMinorUnits: 1_000n,
            isJointlyOwned: false,
          },
        ],
        securedClaims: [
          {
            id: 'c1',
            label: 'Invalid Lease Claim',
            attachedAssetId: 'lease-only',
            amountMinorUnits: 500n,
          },
          {
            id: 'c2',
            label: 'Orphan Claim',
            attachedAssetId: 'missing-id',
            amountMinorUnits: -1n,
          },
        ],
        funeralExpensesMinorUnits: -10n,
        wasiyyah: [
          {
            id: 'bad-w',
            beneficiaryLabel: 'Someone',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: { numerator: 1n, denominator: 0n },
            },
          },
        ],
      });

      const codes = errors.map((e) => e.code);
      expect(codes).toContain('MISSING_JOINT_OWNERSHIP_SHARE');
      expect(codes).toContain('NEGATIVE_ASSET_VALUE');
      expect(codes).toContain('INVALID_SOLE_OWNERSHIP_SHARE');
      expect(codes).toContain('CLAIM_ON_NON_HERITABLE_ASSET');
      expect(codes).toContain('UNKNOWN_ATTACHED_ASSET');
      expect(codes).toContain('NEGATIVE_CLAIM_AMOUNT');
      expect(codes).toContain('NEGATIVE_FUNERAL_EXPENSES');
      expect(codes).toContain('INVALID_WASIYYAH_FRACTION');

      expect(() =>
        computeDetailedEstate({
          currency: 'USD',
          assets: [
            {
              id: 'a1',
              label: 'Asset',
              grossValueMinorUnits: -1n,
              isJointlyOwned: false,
            },
          ],
          funeralExpensesMinorUnits: 0n,
        })
      ).toThrow(EstateManagementError);

      const outcome = tryComputeDetailedEstate({
        currency: 'USD',
        assets: [],
        funeralExpensesMinorUnits: 0n,
        wasiyyah: [
          {
            id: 'contradictory',
            beneficiaryLabel: 'Supposed Heir',
            beneficiaryType: 'EXISTING_HEIR',
            assignment: { kind: 'FIXED_MINOR_UNITS', amountMinorUnits: 100n },
          },
        ],
        survivingHeirsStatus: 'NO_SURVIVING_HEIRS_TIERS_1_TO_8',
      });

      expect(outcome.ok).toBe(false);
      if (!outcome.ok) {
        expect(outcome.errors.map((e) => e.code)).toContain(
          'CONTRADICTORY_HEIR_WASIYYAH_WITHOUT_HEIRS'
        );
      }
    });

    it('preserves summary EstateService compatibility and large BigInt exact conservation', () => {
      const summaryErrors = estateService.validate({
        currency: 'USD',
        grossEstateMinorUnits: -1n,
        securedAssetRightsMinorUnits: 0n,
        funeralExpensesMinorUnits: 0n,
        humanDebtsMinorUnits: 0n,
        wasiyyahNonHeirMinorUnits: 0n,
        heirsConsentedToExcessWasiyyah: false,
      });
      expect(summaryErrors.length).toBe(1);

      const summaryBreakdown = estateService.computeNetTarikah({
        currency: 'USD',
        grossEstateMinorUnits: 100_000n,
        securedAssetRightsMinorUnits: 10_000n,
        funeralExpensesMinorUnits: 5_000n,
        humanDebtsMinorUnits: 25_000n,
        wasiyyahNonHeirMinorUnits: 30_000n, // exceeds 1/3 of 60,000 (20,000)
        heirsConsentedToExcessWasiyyah: false,
      });

      expect(summaryBreakdown.unencumberedEstateMinorUnits).toBe(90_000n);
      expect(summaryBreakdown.postDebtEstateMinorUnits).toBe(60_000n);
      expect(summaryBreakdown.wasiyyahCappedAtOneThird).toBe(true);
      expect(summaryBreakdown.executableWasiyyahMinorUnits).toBe(20_000n);
      expect(summaryBreakdown.netDistributableMinorUnits).toBe(40_000n);

      // Large BigInt + coprime joint share (3/7) exact conservation check
      const hugeEstate = 10n ** 24n;
      const largeResult = computeDetailedEstate({
        currency: 'USD',
        assets: [
          {
            id: 'huge-joint',
            label: 'Sovereign Commercial Holding',
            grossValueMinorUnits: hugeEstate,
            isJointlyOwned: true,
            deceasedOwnershipShare: createRational(3n, 7n),
          },
        ],
        funeralExpensesMinorUnits: 12_345n,
        debts: [
          {
            id: 'debt-large',
            creditorLabel: 'Institutional Lender',
            amountMinorUnits: 987_654_321n,
          },
        ],
        wasiyyah: [
          {
            id: 'w-half',
            beneficiaryLabel: 'University Waqf',
            beneficiaryType: 'NON_HEIR',
            assignment: {
              kind: 'POST_DEBT_FRACTION',
              fraction: createRational(1n, 2n),
            },
          },
        ],
      });

      assertEstateConserved(largeResult);
      const recomposedPostDebt = add(
        largeResult.executableWasiyyahDeduction,
        largeResult.netDistributableTarikah
      );
      expect(equals(recomposedPostDebt, largeResult.postDebtBalance)).toBe(true);
      expect(
        projectMinorUnits(largeResult.netDistributableTarikah).floorMinorUnits > 0n
      ).toBe(true);
    });
  });
});
