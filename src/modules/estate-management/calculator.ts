import { OPEN_QUESTIONS } from '@/domain';
import type {
  CalculationStepTrace,
  EstateInput,
  NetEstateBreakdown,
  RuleId,
  SafeguardNotice,
} from '@/domain';
import {
  add,
  createRational,
  divide,
  equals,
  formatFraction,
  isNegative,
  isPositive,
  isZero,
  lessThanOrEqual,
  minRational,
  multiply,
  RATIONAL_ONE,
  RATIONAL_ZERO,
  simplify,
  subtract,
  sumRationals,
  toDecimalString,
} from '@/lib/math';
import type { Rational } from '@/lib/math';
import {
  EstateManagementError,
} from './types';
import type {
  AssetEvaluationRecord,
  DebtEvaluationRecord,
  DetailedEstateCalculationOutcome,
  DetailedEstateInput,
  DetailedEstateResult,
  EstateAssetCategory,
  EstateDebtCategory,
  EstateService,
  HeirConsentMode,
  MinorUnitFloorProjection,
  SecuredClaimEvaluationRecord,
  SecuredRahnClaimInput,
  StageAccountingSummary,
  SurvivingHeirsStatus,
  WasiyyahEvaluationRecord,
  WasiyyahInput,
  WasiyyahItemStatus,
} from './types';
import { validateDetailedEstate, validateSummaryEstate } from './validator';

const ONE_THIRD = createRational(1n, 3n);
const HUNDRED = createRational(100n, 1n);

const PARTIAL_VERIFICATION =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)' as const;
const UNVERIFIED_STATUS = 'UNVERIFIED' as const;

/**
 * Projects an exact non-negative Rational minor-unit value onto floor integer minor units,
 * preserving any indivisible fractional remainder transparently without Number arithmetic.
 */
export function projectMinorUnits(amount: Rational): MinorUnitFloorProjection {
  const norm = simplify(amount);
  const floorMinorUnits = norm.numerator / norm.denominator;
  const subMinorUnitRemainder = createRational(
    norm.numerator % norm.denominator,
    norm.denominator
  );
  const formattedMajorUnits = toDecimalString(
    divide(norm, HUNDRED),
    2,
    'TRUNCATE'
  );

  return Object.freeze({
    floorMinorUnits,
    subMinorUnitRemainder,
    formattedMajorUnits,
  });
}

function formatRationalDisplay(amount: Rational): string {
  const norm = simplify(amount);
  const projection = projectMinorUnits(norm);
  if (isZero(projection.subMinorUnitRemainder)) {
    return `${projection.formattedMajorUnits} (${norm.numerator} minor units)`;
  }
  return `${projection.formattedMajorUnits}+ (${formatFraction(norm)} minor units)`;
}

function resolveWasiyyahRequestedAmount(
  item: WasiyyahInput,
  postDebtBalance: Rational
): Rational {
  if (item.assignment.kind === 'FIXED_MINOR_UNITS') {
    return createRational(item.assignment.amountMinorUnits, 1n);
  }
  return multiply(postDebtBalance, simplify(item.assignment.fraction));
}

function appendUniqueRules(target: RuleId[], ruleIds: readonly RuleId[]): void {
  for (const id of ruleIds) {
    if (!target.includes(id)) {
      target.push(id);
    }
  }
}

function deduplicateSafeguards(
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
 * Converts a flat summary-level EstateInput into an itemized DetailedEstateInput.
 */
export function fromSummaryEstateInput(
  input: EstateInput
): DetailedEstateInput {
  const validationErrors = validateSummaryEstate(input);
  if (validationErrors.length > 0) {
    throw new EstateManagementError(
      validationErrors.map((err) => ({
        code:
          err.field === 'currency'
            ? 'UNSUPPORTED_CURRENCY'
            : 'INVALID_INPUT_OBJECT',
        path: String(err.field),
        message: err.message,
      }))
    );
  }

  return {
    currency: input.currency,
    assets: [
      {
        id: 'summary-gross-estate',
        label: 'Gross Estate',
        category: 'PROPRIETARY_MAL',
        grossValueMinorUnits: input.grossEstateMinorUnits,
        isJointlyOwned: false,
      },
    ],
    securedClaims:
      input.securedAssetRightsMinorUnits > 0n
        ? [
            {
              id: 'summary-secured-rights',
              label: 'Asset-Attached Rights (Rahn)',
              attachedAssetId: 'summary-gross-estate',
              amountMinorUnits: input.securedAssetRightsMinorUnits,
            },
          ]
        : [],
    funeralExpensesMinorUnits: input.funeralExpensesMinorUnits,
    debts:
      input.humanDebtsMinorUnits > 0n
        ? [
            {
              id: 'summary-human-debts',
              creditorLabel: "Unsecured Human Debts (Duyun al-'Ibad)",
              category: 'HUMAN_DEBT',
              amountMinorUnits: input.humanDebtsMinorUnits,
            },
          ]
        : [],
    wasiyyah:
      input.wasiyyahNonHeirMinorUnits > 0n
        ? [
            {
              id: 'summary-non-heir-wasiyyah',
              beneficiaryLabel: 'Non-Heir Bequest (Wasiyyah)',
              beneficiaryType: 'NON_HEIR',
              assignment: {
                kind: 'FIXED_MINOR_UNITS',
                amountMinorUnits: input.wasiyyahNonHeirMinorUnits,
              },
            },
          ]
        : [],
    heirConsent: input.heirsConsentedToExcessWasiyyah
      ? 'UNANIMOUS_POST_MORTEM_ADULT_SANE'
      : 'NONE',
    survivingHeirsStatus: 'HAS_SURVIVING_HEIRS',
  };
}

/**
 * Converts a DetailedEstateResult into the backward-compatible summary NetEstateBreakdown.
 */
export function toSummaryNetEstateBreakdown(
  result: DetailedEstateResult
): NetEstateBreakdown {
  return Object.freeze({
    currency: result.currency,
    grossEstateMinorUnits: projectMinorUnits(result.deceasedGrossTarikah)
      .floorMinorUnits,
    securedAssetRightsMinorUnits: projectMinorUnits(
      result.stages.rahn.deducted
    ).floorMinorUnits,
    unencumberedEstateMinorUnits: projectMinorUnits(
      result.unencumberedTarikah
    ).floorMinorUnits,
    funeralExpensesMinorUnits: projectMinorUnits(
      result.stages.funeral.deducted
    ).floorMinorUnits,
    humanDebtsMinorUnits: projectMinorUnits(result.stages.debts.deducted)
      .floorMinorUnits,
    postDebtEstateMinorUnits: projectMinorUnits(result.postDebtBalance)
      .floorMinorUnits,
    executableWasiyyahMinorUnits: projectMinorUnits(
      result.executableWasiyyahDeduction
    ).floorMinorUnits,
    wasiyyahCappedAtOneThird: result.wasiyyahCappedAtOneThird,
    netDistributableMinorUnits: projectMinorUnits(
      result.netDistributableTarikah
    ).floorMinorUnits,
  });
}

/**
 * Executes the deterministic Hanafi pre-distribution Tarikah sequence using exact
 * BigInt Rational arithmetic:
 *   0. Ownership & non-heritable exclusions (Manafi'/Ijarah) -> Deceased Gross Tarikah
 *   1. Asset-attached real rights (Rahn) on pledged assets -> Unencumbered Tarikah
 *   2. Moderate funeral & burial expenses (Tajhiz wa Takfin)
 *   3. Outstanding human debts (Duyun al-'Ibad, incl. unpaid Mahr; Huquq Allah lapse)
 *   4. Valid Wasiyyah (non-heir <= 1/3 absent unanimous post-mortem adult sane heir consent)
 *   5. Net Distributable Tarikah for Fara'id allocation
 */
export function computeDetailedEstate(
  input: DetailedEstateInput
): DetailedEstateResult {
  const validationErrors = validateDetailedEstate(input);
  if (validationErrors.length > 0) {
    throw new EstateManagementError(validationErrors);
  }

  const securedClaims = input.securedClaims ?? [];
  const debts = input.debts ?? [];
  const wasiyyahItems = input.wasiyyah ?? [];
  const heirConsent: HeirConsentMode = input.heirConsent ?? 'NONE';
  const survivingHeirsStatus: SurvivingHeirsStatus =
    input.survivingHeirsStatus ?? 'HAS_SURVIVING_HEIRS';

  const safeguards: SafeguardNotice[] = [];
  const trace: CalculationStepTrace[] = [];
  const triggeredRuleIds: RuleId[] = [];

  // ---------------------------------------------------------------------------
  // Stage 0: Asset valuation, non-heritable exclusions & joint ownership share
  // ---------------------------------------------------------------------------
  interface InternalAsset {
    readonly id: string;
    readonly label: string;
    readonly category: EstateAssetCategory;
    readonly grossValue: Rational;
    readonly isJointlyOwned: boolean;
    readonly effectiveOwnershipShare: Rational;
    readonly nonHeritableExcludedValue: Rational;
    readonly coOwnerExcludedValue: Rational;
    readonly deceasedOwnedValue: Rational;
  }

  const internalAssets: InternalAsset[] = input.assets.map((asset) => {
    const category: EstateAssetCategory = asset.category ?? 'PROPRIETARY_MAL';
    const grossValue = createRational(asset.grossValueMinorUnits, 1n);
    const effectiveOwnershipShare = asset.isJointlyOwned
      ? simplify(asset.deceasedOwnershipShare!)
      : RATIONAL_ONE;

    if (category === 'NON_HERITABLE_MANFAAH_OR_IJARAH') {
      return {
        id: asset.id.trim(),
        label: asset.label.trim(),
        category,
        grossValue,
        isJointlyOwned: asset.isJointlyOwned,
        effectiveOwnershipShare,
        nonHeritableExcludedValue: grossValue,
        coOwnerExcludedValue: RATIONAL_ZERO,
        deceasedOwnedValue: RATIONAL_ZERO,
      };
    }

    const deceasedOwnedValue = multiply(grossValue, effectiveOwnershipShare);
    const coOwnerExcludedValue = subtract(grossValue, deceasedOwnedValue);

    return {
      id: asset.id.trim(),
      label: asset.label.trim(),
      category,
      grossValue,
      isJointlyOwned: asset.isJointlyOwned,
      effectiveOwnershipShare,
      nonHeritableExcludedValue: RATIONAL_ZERO,
      coOwnerExcludedValue,
      deceasedOwnedValue,
    };
  });

  const totalGrossAssets = sumRationals(internalAssets.map((a) => a.grossValue));
  const nonHeritableExclusions = sumRationals(
    internalAssets.map((a) => a.nonHeritableExcludedValue)
  );
  const coOwnerExclusions = sumRationals(
    internalAssets.map((a) => a.coOwnerExcludedValue)
  );
  const totalOwnershipExclusions = add(
    nonHeritableExclusions,
    coOwnerExclusions
  );
  const deceasedGrossTarikah = sumRationals(
    internalAssets.map((a) => a.deceasedOwnedValue)
  );

  const stage0Rules: RuleId[] = ['ILF-TRM-011'];
  appendUniqueRules(triggeredRuleIds, stage0Rules);
  trace.push(
    Object.freeze({
      stepNumber: 1,
      title: 'Ownership & Hanafi Heritability Screening',
      detail: `Gross asset value: ${formatRationalDisplay(totalGrossAssets)}. Non-heritable exclusions (manafi'/ijarah): ${formatRationalDisplay(nonHeritableExclusions)}. Co-owner share exclusions: ${formatRationalDisplay(coOwnerExclusions)}. Deceased's gross Tarikah: ${formatRationalDisplay(deceasedGrossTarikah)}.`,
      ruleIds: Object.freeze(stage0Rules),
    })
  );

  // ---------------------------------------------------------------------------
  // Stage 1: Asset-Attached Real Rights (Rahn / Huquq Muta'allaqah bil-'Ayn)
  // ---------------------------------------------------------------------------
  const claimsByAsset = new Map<string, SecuredRahnClaimInput[]>();
  for (const claim of securedClaims) {
    const assetKey = claim.attachedAssetId.trim();
    const list = claimsByAsset.get(assetKey) ?? [];
    list.push(claim);
    claimsByAsset.set(assetKey, list);
  }

  const assetBreakdown: AssetEvaluationRecord[] = [];
  const securedClaimBreakdown: SecuredClaimEvaluationRecord[] = [];

  for (const asset of internalAssets) {
    const attachedClaims = claimsByAsset.get(asset.id) ?? [];
    const totalRequestedOnAsset = sumRationals(
      attachedClaims.map((c) => createRational(c.amountMinorUnits, 1n))
    );

    let assetRahnDeducted = RATIONAL_ZERO;
    let assetRahnShortfall = RATIONAL_ZERO;

    if (lessThanOrEqual(totalRequestedOnAsset, asset.deceasedOwnedValue)) {
      assetRahnDeducted = totalRequestedOnAsset;
      for (const claim of attachedClaims) {
        const req = createRational(claim.amountMinorUnits, 1n);
        securedClaimBreakdown.push(
          Object.freeze({
            id: claim.id.trim(),
            label: claim.label.trim(),
            attachedAssetId: asset.id,
            requestedAmount: req,
            deductedAmount: req,
            shortfallAmount: RATIONAL_ZERO,
            status: 'SETTLED_IN_FULL',
          })
        );
      }
    } else {
      // Secured priority is strictly bounded by the pledged asset's deceased-owned value.
      assetRahnDeducted = asset.deceasedOwnedValue;
      assetRahnShortfall = subtract(
        totalRequestedOnAsset,
        asset.deceasedOwnedValue
      );

      const activeClaims = attachedClaims.filter(
        (c) => c.amountMinorUnits > 0n
      );

      for (const claim of attachedClaims) {
        const req = createRational(claim.amountMinorUnits, 1n);
        if (req.numerator === 0n) {
          securedClaimBreakdown.push(
            Object.freeze({
              id: claim.id.trim(),
              label: claim.label.trim(),
              attachedAssetId: asset.id,
              requestedAmount: RATIONAL_ZERO,
              deductedAmount: RATIONAL_ZERO,
              shortfallAmount: RATIONAL_ZERO,
              status: 'SETTLED_IN_FULL',
            })
          );
        } else if (activeClaims.length === 1) {
          securedClaimBreakdown.push(
            Object.freeze({
              id: claim.id.trim(),
              label: claim.label.trim(),
              attachedAssetId: asset.id,
              requestedAmount: req,
              deductedAmount: asset.deceasedOwnedValue,
              shortfallAmount: assetRahnShortfall,
              status: 'CAPPED_AT_ASSET_VALUE',
            })
          );
        } else {
          securedClaimBreakdown.push(
            Object.freeze({
              id: claim.id.trim(),
              label: claim.label.trim(),
              attachedAssetId: asset.id,
              requestedAmount: req,
              deductedAmount: null,
              shortfallAmount: null,
              status: 'COMPETING_LIEN_REQUIRES_REVIEW',
            })
          );
        }
      }

      if (activeClaims.length > 1) {
        safeguards.push(
          Object.freeze({
            code: 'QUEUED_COMPETING_RAHN_CLAIMS',
            title: 'Competing Secured Claims Exceed Pledged Asset Value',
            message: `Multiple active secured claims on asset "${asset.label}" exceed its deceased-owned value (${formatRationalDisplay(asset.deceasedOwnedValue)}). Per-claim lien priority across competing creditors on an insufficient pledge is not silently assumed and requires qualified scholarly review.`,
            verificationStatus: UNVERIFIED_STATUS,
            requiresScholarReferral: true,
          })
        );
      }

      safeguards.push(
        Object.freeze({
          code: 'QUEUED_RAHN_DEFICIENCY_PRIORITY',
          title: 'Secured Rahn Deficiency Exceeds Pledged Asset Value',
          message: `Secured claim(s) attached to "${asset.label}" exceed the deceased's owned value by ${formatRationalDisplay(assetRahnShortfall)}. Hanafi priority limits real security to the pledged asset itself; classifying or garnishing the excess deficiency alongside unsecured debts after funeral expenses requires explicit debt classification and scholarly review (queued module 14-debts-wasiyyat-and-estate.md).`,
          verificationStatus: PARTIAL_VERIFICATION,
          requiresScholarReferral: true,
        })
      );
    }

    const unencumberedContribution = subtract(
      asset.deceasedOwnedValue,
      assetRahnDeducted
    );

    assetBreakdown.push(
      Object.freeze({
        id: asset.id,
        label: asset.label,
        category: asset.category,
        grossValue: asset.grossValue,
        isJointlyOwned: asset.isJointlyOwned,
        effectiveOwnershipShare: asset.effectiveOwnershipShare,
        nonHeritableExcludedValue: asset.nonHeritableExcludedValue,
        coOwnerExcludedValue: asset.coOwnerExcludedValue,
        deceasedOwnedValue: asset.deceasedOwnedValue,
        rahnDeductedValue: assetRahnDeducted,
        rahnShortfallValue: assetRahnShortfall,
        unencumberedContribution,
      })
    );
  }

  const rahnRequested = sumRationals(
    securedClaims.map((c) => createRational(c.amountMinorUnits, 1n))
  );
  const rahnDeducted = sumRationals(
    assetBreakdown.map((a) => a.rahnDeductedValue)
  );
  const rahnShortfall = subtract(rahnRequested, rahnDeducted);
  const unencumberedTarikah = subtract(deceasedGrossTarikah, rahnDeducted);

  const stage1Rules: RuleId[] = ['ILF-TRM-011'];
  appendUniqueRules(triggeredRuleIds, stage1Rules);
  trace.push(
    Object.freeze({
      stepNumber: 2,
      title: 'Stage 1 — Asset-Attached Real Rights (Rahn)',
      detail: `Requested secured rights: ${formatRationalDisplay(rahnRequested)}. Deducted from encumbered assets prior to funeral expenses: ${formatRationalDisplay(rahnDeducted)}. Unsatisfied pledged shortfall: ${formatRationalDisplay(rahnShortfall)}. Unencumbered Tarikah: ${formatRationalDisplay(unencumberedTarikah)}.`,
      ruleIds: Object.freeze(stage1Rules),
    })
  );

  // ---------------------------------------------------------------------------
  // Stage 2: Moderate Funeral & Burial Expenses (Tajhiz wa Takfin)
  // ---------------------------------------------------------------------------
  const funeralRequested = createRational(input.funeralExpensesMinorUnits, 1n);
  const funeralDeducted = minRational([funeralRequested, unencumberedTarikah]);
  const funeralShortfall = subtract(funeralRequested, funeralDeducted);
  const postFuneralBalance = subtract(unencumberedTarikah, funeralDeducted);

  const stage2Rules: RuleId[] = ['ILF-TRM-011'];
  appendUniqueRules(triggeredRuleIds, stage2Rules);
  trace.push(
    Object.freeze({
      stepNumber: 3,
      title: 'Stage 2 — Moderate Funeral & Burial Expenses (Tajhiz wa Takfin)',
      detail: `Requested funeral expenses: ${formatRationalDisplay(funeralRequested)}. Deducted from unencumbered Tarikah: ${formatRationalDisplay(funeralDeducted)}. Shortfall: ${formatRationalDisplay(funeralShortfall)}. Remaining balance after funeral: ${formatRationalDisplay(postFuneralBalance)}.`,
      ruleIds: Object.freeze(stage2Rules),
    })
  );

  // ---------------------------------------------------------------------------
  // Stage 3: Outstanding Debts Owed to People (Duyun al-'Ibad)
  // ---------------------------------------------------------------------------
  if (input.hasDisputedDebtPriority === true) {
    safeguards.push(
      Object.freeze({
        code: 'QUEUED_DEBT_PRIORITY_DISPUTE',
        title: 'Disputed Debt Priority Flagged for Scholarly Review',
        message:
          'This estate flags disputed debt priority. Detailed inter-creditor priority rules (e.g., health debts vs. death-illness acknowledgments) are queued in 14-debts-wasiyyat-and-estate.md and require qualified Hanafi scholarly review.',
        verificationStatus: PARTIAL_VERIFICATION,
        requiresScholarReferral: true,
      })
    );
  }

  let verifiedDebtsRequested = RATIONAL_ZERO;
  let lapsedHuquqAllahTotal = RATIONAL_ZERO;
  let disputedMaradAlMawtDebtsTotal = RATIONAL_ZERO;

  const activeVerifiedDebtIds: string[] = [];

  for (const debt of debts) {
    const category: EstateDebtCategory = debt.category ?? 'HUMAN_DEBT';
    const requested = createRational(debt.amountMinorUnits, 1n);
    if (category === 'HUQUQ_ALLAH_UNBEQUEATHED') {
      lapsedHuquqAllahTotal = add(lapsedHuquqAllahTotal, requested);
    } else if (category === 'MARAD_AL_MAWT_DEBT') {
      disputedMaradAlMawtDebtsTotal = add(
        disputedMaradAlMawtDebtsTotal,
        requested
      );
      if (isPositive(requested)) {
        safeguards.push(
          Object.freeze({
            code: 'QUEUED_DEBT_PRIORITY_DISPUTE',
            title: 'Death-Illness (Marad al-Mawt) Debt Acknowledgment Present',
            message: `Debt "${debt.creditorLabel}" is classified as a death-illness acknowledgment (marad al-mawt). Classical Hanafi precedence between debts incurred during health (dayn al-sihhah) and death-illness acknowledgments is queued in 14-debts-wasiyyat-and-estate.md and requires scholarly review.`,
            verificationStatus: PARTIAL_VERIFICATION,
            requiresScholarReferral: true,
          })
        );
      }
    } else {
      verifiedDebtsRequested = add(verifiedDebtsRequested, requested);
      if (isPositive(requested)) {
        activeVerifiedDebtIds.push(debt.id.trim());
      }
    }
  }

  const verifiedInsolvent = !lessThanOrEqual(
    verifiedDebtsRequested,
    postFuneralBalance
  );
  const humanDebtsDeducted = verifiedInsolvent
    ? postFuneralBalance
    : verifiedDebtsRequested;
  const humanDebtsShortfall = subtract(
    verifiedDebtsRequested,
    humanDebtsDeducted
  );
  const postDebtBalance = subtract(postFuneralBalance, humanDebtsDeducted);

  if (verifiedInsolvent && activeVerifiedDebtIds.length > 1) {
    safeguards.push(
      Object.freeze({
        code: 'QUEUED_INSOLVENT_MULTI_CREDITOR_GARNISHMENT',
        title: 'Insolvent Estate with Multiple Human Creditors',
        message: `Verified human debts (${formatRationalDisplay(verifiedDebtsRequested)}) exceed the post-funeral balance (${formatRationalDisplay(postFuneralBalance)}) across ${activeVerifiedDebtIds.length} creditors. Pro-rata creditor garnishment (muhassah) and debt-tier adjudication are not silently computed and require qualified scholarly review.`,
        verificationStatus: UNVERIFIED_STATUS,
        requiresScholarReferral: true,
      })
    );
  }

  const debtBreakdown: DebtEvaluationRecord[] = debts.map((debt) => {
    const id = debt.id.trim();
    const creditorLabel = debt.creditorLabel.trim();
    const category: EstateDebtCategory = debt.category ?? 'HUMAN_DEBT';
    const requestedAmount = createRational(debt.amountMinorUnits, 1n);

    if (category === 'HUQUQ_ALLAH_UNBEQUEATHED') {
      return Object.freeze({
        id,
        creditorLabel,
        category,
        requestedAmount,
        deductedAmount: RATIONAL_ZERO,
        shortfallAmount: RATIONAL_ZERO,
        status: 'LAPSED_HUQUQ_ALLAH',
      });
    }

    if (category === 'MARAD_AL_MAWT_DEBT') {
      return Object.freeze({
        id,
        creditorLabel,
        category,
        requestedAmount,
        deductedAmount: null,
        shortfallAmount: null,
        status: 'FLAGGED_MARAD_AL_MAWT_REVIEW',
      });
    }

    if (!verifiedInsolvent || isZero(requestedAmount)) {
      return Object.freeze({
        id,
        creditorLabel,
        category,
        requestedAmount,
        deductedAmount: requestedAmount,
        shortfallAmount: RATIONAL_ZERO,
        status: 'SETTLED_IN_FULL',
      });
    }

    if (activeVerifiedDebtIds.length === 1) {
      return Object.freeze({
        id,
        creditorLabel,
        category,
        requestedAmount,
        deductedAmount: humanDebtsDeducted,
        shortfallAmount: humanDebtsShortfall,
        status: 'PARTIALLY_SETTLED_INSOLVENT',
      });
    }

    return Object.freeze({
      id,
      creditorLabel,
      category,
      requestedAmount,
      deductedAmount: null,
      shortfallAmount: null,
      status: 'INSOLVENT_REQUIRES_GARNISHMENT_REVIEW',
    });
  });

  const stage3Rules: RuleId[] = ['ILF-TRM-011', 'ILF-HAD-011'];
  appendUniqueRules(triggeredRuleIds, stage3Rules);
  trace.push(
    Object.freeze({
      stepNumber: 4,
      title: "Stage 3 — Unsecured Human Debts (Duyun al-'Ibad)",
      detail: `Verified human debts requested: ${formatRationalDisplay(verifiedDebtsRequested)}. Deducted: ${formatRationalDisplay(humanDebtsDeducted)}. Debt shortfall: ${formatRationalDisplay(humanDebtsShortfall)}. Lapsed unbequeathed Huquq Allah (Hanafi rule — not deducted unless bequeathed): ${formatRationalDisplay(lapsedHuquqAllahTotal)}. Remaining post-debt balance: ${formatRationalDisplay(postDebtBalance)}.`,
      ruleIds: Object.freeze(stage3Rules),
    })
  );

  // ---------------------------------------------------------------------------
  // Stage 4: Valid Bequests (Wasiyyah)
  // ---------------------------------------------------------------------------
  const oneThirdLimit = multiply(postDebtBalance, ONE_THIRD);
  const hasValidUnanimousConsent =
    heirConsent === 'UNANIMOUS_POST_MORTEM_ADULT_SANE';

  const resolvedRequests = wasiyyahItems.map((item) => ({
    item,
    id: item.id.trim(),
    beneficiaryLabel: item.beneficiaryLabel.trim(),
    requested: resolveWasiyyahRequestedAmount(item, postDebtBalance),
  }));

  const totalWasiyyahRequested = sumRationals(
    resolvedRequests.map((entry) => entry.requested)
  );

  let disallowedHeirTotal = RATIONAL_ZERO;
  let executableWasiyyahDeduction = RATIONAL_ZERO;
  let wasiyyahCappedAtOneThird = false;
  const wasiyyahBreakdown: WasiyyahEvaluationRecord[] = [];

  if (isZero(postDebtBalance)) {
    for (const entry of resolvedRequests) {
      if (isZero(entry.requested)) {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: RATIONAL_ZERO,
            executedAmount: RATIONAL_ZERO,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: RATIONAL_ZERO,
            status: 'ZERO_REQUESTED',
          })
        );
      } else {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: RATIONAL_ZERO,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: entry.requested,
            status: 'ESTATE_EXHAUSTED_BY_PRIOR_CLAIMS',
          })
        );
      }
    }
  } else if (survivingHeirsStatus === 'NO_SURVIVING_HEIRS_TIERS_1_TO_8') {
    const positiveEntries = resolvedRequests.filter((e) =>
      isPositive(e.requested)
    );
    const positiveTotal = sumRationals(positiveEntries.map((e) => e.requested));

    if (lessThanOrEqual(positiveTotal, oneThirdLimit)) {
      executableWasiyyahDeduction = positiveTotal;
      for (const entry of resolvedRequests) {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: entry.requested,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: RATIONAL_ZERO,
            status: isZero(entry.requested)
              ? 'ZERO_REQUESTED'
              : 'EXECUTED_WITHIN_ONE_THIRD',
          })
        );
      }
    } else {
      executableWasiyyahDeduction = oneThirdLimit;
      wasiyyahCappedAtOneThird = true;
      appendUniqueRules(triggeredRuleIds, ['ILF-CLS-006']);

      const hasWaqfOrTrust = positiveEntries.some(
        (e) => e.item.beneficiaryType === 'CHARITABLE_WAQF_OR_TRUST'
      );
      if (hasWaqfOrTrust) {
        const q = OPEN_QUESTIONS['WAQF-UNIVERSAL-LEGATEE-01'];
        safeguards.push(
          Object.freeze({
            code: q.id,
            title: 'Charitable Trust / Waqf Universal Bequest Beyond One-Third',
            message: `${q.summary} (Capping execution at 1/3 pending qualified Hanafi scholarly review.)`,
            verificationStatus: q.status,
            requiresScholarReferral: true,
          })
        );
      } else {
        const q = OPEN_QUESTIONS['RADD-SPOUSE-TIERS-01'];
        safeguards.push(
          Object.freeze({
            code: q.id,
            title: 'Universal Legatee (Tier 9) Precedence Beyond One-Third',
            message: `${q.summary} Executing > 1/3 under Tier 9 (Al-Musa Lahu bi-Jami' al-Mal) requires scholarly confirmation that no spouse Radd or Tiers 7-8 supersede it (ILF-CLS-006).`,
            verificationStatus: q.status,
            requiresScholarReferral: true,
          })
        );
      }

      if (positiveEntries.length > 1) {
        safeguards.push(
          Object.freeze({
            code: 'QUEUED_MULTI_WASIYYAH_COMPETITION',
            title: 'Multiple Competing Bequests Exceeding One-Third',
            message:
              'Multiple active bequests exceed the 1/3 limit without overriding resolution. Per-beneficiary allocation/muhassah rules are queued in 14-debts-wasiyyat-and-estate.md and require qualified scholarly review.',
            verificationStatus: UNVERIFIED_STATUS,
            requiresScholarReferral: true,
          })
        );
      }

      for (const entry of resolvedRequests) {
        if (isZero(entry.requested)) {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: RATIONAL_ZERO,
              executedAmount: RATIONAL_ZERO,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: RATIONAL_ZERO,
              status: 'ZERO_REQUESTED',
            })
          );
        } else if (positiveEntries.length === 1) {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: entry.requested,
              executedAmount: oneThirdLimit,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: subtract(entry.requested, oneThirdLimit),
              status: 'CAPPED_PENDING_UNIVERSAL_LEGATEE_REVIEW',
            })
          );
        } else {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: entry.requested,
              executedAmount: null,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: null,
              status: 'REQUIRES_SCHOLAR_ALLOCATION',
            })
          );
        }
      }
    }
  } else {
    // survivingHeirsStatus === 'HAS_SURVIVING_HEIRS'
    const positiveEligibleEntries = resolvedRequests.filter(
      (entry) =>
        isPositive(entry.requested) &&
        (entry.item.beneficiaryType !== 'EXISTING_HEIR' ||
          hasValidUnanimousConsent)
    );

    const eligibleRequestedTotal = sumRationals(
      positiveEligibleEntries.map((entry) => entry.requested)
    );

    const hasPositiveHeirBequest = resolvedRequests.some(
      (e) =>
        isPositive(e.requested) && e.item.beneficiaryType === 'EXISTING_HEIR'
    );

    if (
      heirConsent === 'PARTIAL_OR_DISPUTED_HEIR_CONSENT' &&
      (hasPositiveHeirBequest || !lessThanOrEqual(eligibleRequestedTotal, oneThirdLimit))
    ) {
      safeguards.push(
        Object.freeze({
          code: 'QUEUED_PARTIAL_HEIR_CONSENT',
          title: 'Partial or Disputed Post-Mortem Heir Consent',
          message:
            'Heir consent is marked as partial or disputed. Applying excess/heir bequests selectively against consenting heirs shares only is queued in 14-debts-wasiyyat-and-estate.md and requires qualified scholarly review.',
          verificationStatus: UNVERIFIED_STATUS,
          requiresScholarReferral: true,
        })
      );
    }

    const withinOneThird = lessThanOrEqual(
      eligibleRequestedTotal,
      oneThirdLimit
    );
    const exceedsAvailablePostDebt = !lessThanOrEqual(
      eligibleRequestedTotal,
      postDebtBalance
    );

    if (withinOneThird) {
      executableWasiyyahDeduction = eligibleRequestedTotal;
      wasiyyahCappedAtOneThird = false;
    } else if (hasValidUnanimousConsent) {
      wasiyyahCappedAtOneThird = false;
      executableWasiyyahDeduction = exceedsAvailablePostDebt
        ? postDebtBalance
        : eligibleRequestedTotal;
      if (exceedsAvailablePostDebt && positiveEligibleEntries.length > 1) {
        safeguards.push(
          Object.freeze({
            code: 'QUEUED_MULTI_WASIYYAH_COMPETITION',
            title: 'Consented Bequests Exceed Post-Debt Estate',
            message:
              'Multiple consented bequests together exceed 100% of the post-debt estate. Proportional allocation across competing legatees requires qualified scholarly review.',
            verificationStatus: UNVERIFIED_STATUS,
            requiresScholarReferral: true,
          })
        );
      }
    } else {
      executableWasiyyahDeduction = oneThirdLimit;
      wasiyyahCappedAtOneThird = true;
      if (positiveEligibleEntries.length > 1) {
        safeguards.push(
          Object.freeze({
            code: 'QUEUED_MULTI_WASIYYAH_COMPETITION',
            title: 'Multiple Competing Bequests Exceeding One-Third Limit',
            message:
              'Multiple active eligible bequests exceed 1/3 of the post-debt estate without unanimous post-mortem adult sane heir consent. Inter-legatee priority and proportional reduction rules (including bequeathed Huquq Allah vs. voluntary bequests) are queued in 14-debts-wasiyyat-and-estate.md and require qualified scholarly review.',
            verificationStatus: UNVERIFIED_STATUS,
            requiresScholarReferral: true,
          })
        );
      }
    }

    for (const entry of resolvedRequests) {
      if (isZero(entry.requested)) {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: RATIONAL_ZERO,
            executedAmount: RATIONAL_ZERO,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: RATIONAL_ZERO,
            status: 'ZERO_REQUESTED',
          })
        );
        continue;
      }

      if (
        entry.item.beneficiaryType === 'EXISTING_HEIR' &&
        !hasValidUnanimousConsent
      ) {
        disallowedHeirTotal = add(disallowedHeirTotal, entry.requested);
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: RATIONAL_ZERO,
            disallowedAmount: entry.requested,
            cappedExcessAmount: RATIONAL_ZERO,
            status: 'DISALLOWED_HEIR_BEQUEST',
          })
        );
        continue;
      }

      if (withinOneThird) {
        const status: WasiyyahItemStatus =
          entry.item.beneficiaryType === 'EXISTING_HEIR'
            ? 'EXECUTED_WITH_HEIR_CONSENT'
            : 'EXECUTED_WITHIN_ONE_THIRD';
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: entry.requested,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: RATIONAL_ZERO,
            status,
          })
        );
      } else if (hasValidUnanimousConsent) {
        if (!exceedsAvailablePostDebt) {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: entry.requested,
              executedAmount: entry.requested,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: RATIONAL_ZERO,
              status: 'EXECUTED_WITH_HEIR_CONSENT',
            })
          );
        } else if (positiveEligibleEntries.length === 1) {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: entry.requested,
              executedAmount: postDebtBalance,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: subtract(entry.requested, postDebtBalance),
              status: 'CAPPED_AT_AVAILABLE_ESTATE',
            })
          );
        } else {
          wasiyyahBreakdown.push(
            Object.freeze({
              id: entry.id,
              beneficiaryLabel: entry.beneficiaryLabel,
              beneficiaryType: entry.item.beneficiaryType,
              requestedAmount: entry.requested,
              executedAmount: null,
              disallowedAmount: RATIONAL_ZERO,
              cappedExcessAmount: null,
              status: 'REQUIRES_SCHOLAR_ALLOCATION',
            })
          );
        }
      } else if (positiveEligibleEntries.length === 1) {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: oneThirdLimit,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: subtract(entry.requested, oneThirdLimit),
            status: 'CAPPED_AT_ONE_THIRD',
          })
        );
      } else {
        wasiyyahBreakdown.push(
          Object.freeze({
            id: entry.id,
            beneficiaryLabel: entry.beneficiaryLabel,
            beneficiaryType: entry.item.beneficiaryType,
            requestedAmount: entry.requested,
            executedAmount: null,
            disallowedAmount: RATIONAL_ZERO,
            cappedExcessAmount: null,
            status: 'REQUIRES_SCHOLAR_ALLOCATION',
          })
        );
      }
    }
  }

  const wasiyyahCappedExcessTotal = subtract(
    subtract(totalWasiyyahRequested, disallowedHeirTotal),
    executableWasiyyahDeduction
  );

  const stage4Rules: RuleId[] = [
    'ILF-HAD-005',
    'ILF-HAD-011',
    'ILF-QUR-002',
    'ILF-QUR-003',
    'ILF-TRM-011',
  ];
  if (
    survivingHeirsStatus === 'NO_SURVIVING_HEIRS_TIERS_1_TO_8' &&
    wasiyyahCappedAtOneThird
  ) {
    stage4Rules.push('ILF-CLS-006');
  }
  appendUniqueRules(triggeredRuleIds, stage4Rules);

  const consentNote =
    heirConsent === 'PRE_DEATH_CONSENT_ONLY'
      ? ' Pre-death heir consent is invalid under Hanafi fiqh and does not override la wasiyyata li-warith or the 1/3 ceiling.'
      : '';

  trace.push(
    Object.freeze({
      stepNumber: 5,
      title: 'Stage 4 — Valid Bequests (Wasiyyah & 1/3 Ceiling)',
      detail: `One-third statutory ceiling on post-debt estate: ${formatRationalDisplay(oneThirdLimit)}. Total requested bequests: ${formatRationalDisplay(totalWasiyyahRequested)}. Disallowed heir bequests (la wasiyyata li-warith): ${formatRationalDisplay(disallowedHeirTotal)}. Executable wasiyyah deducted: ${formatRationalDisplay(executableWasiyyahDeduction)}.${consentNote}`,
      ruleIds: Object.freeze(stage4Rules),
    })
  );

  // ---------------------------------------------------------------------------
  // Stage 5: Net Distributable Tarikah & Conservation Verification
  // ---------------------------------------------------------------------------
  const netDistributableTarikah = subtract(
    postDebtBalance,
    executableWasiyyahDeduction
  );

  if (isNegative(netDistributableTarikah)) {
    throw new Error(
      'INVARIANT_VIOLATION: Net distributable Tarikah cannot be negative.'
    );
  }

  const conservedSum = sumRationals([
    nonHeritableExclusions,
    coOwnerExclusions,
    rahnDeducted,
    funeralDeducted,
    humanDebtsDeducted,
    executableWasiyyahDeduction,
    netDistributableTarikah,
  ]);

  if (!equals(totalGrossAssets, conservedSum)) {
    throw new Error(
      `INVARIANT_VIOLATION: Estate conservation mismatch (${formatFraction(totalGrossAssets)} !== ${formatFraction(conservedSum)}).`
    );
  }

  const uniqueSafeguards = deduplicateSafeguards(safeguards);
  const hasBlockingSafeguard = uniqueSafeguards.some(
    (notice) => notice.requiresScholarReferral
  );

  const status = hasBlockingSafeguard
    ? 'REQUIRES_SCHOLAR_REVIEW'
    : isZero(netDistributableTarikah)
      ? 'ZERO_NET_ESTATE'
      : 'CLEAR';

  const netDistributableProjection = projectMinorUnits(netDistributableTarikah);

  const stage5Rules: readonly RuleId[] = ['ILF-TRM-011'];
  trace.push(
    Object.freeze({
      stepNumber: 6,
      title: 'Stage 5 — Net Distributable Tarikah & Conservation Check',
      detail: `Net distributable Tarikah for Fara'id allocation: ${formatRationalDisplay(netDistributableTarikah)}. Exact rational conservation verified across all exclusions, deductions, and net remainder.`,
      ruleIds: Object.freeze(stage5Rules),
    })
  );

  const rahnStageSummary: StageAccountingSummary = Object.freeze({
    requested: rahnRequested,
    deducted: rahnDeducted,
    shortfall: rahnShortfall,
    remainingAfterStage: unencumberedTarikah,
    projection: projectMinorUnits(rahnDeducted),
  });

  const funeralStageSummary: StageAccountingSummary = Object.freeze({
    requested: funeralRequested,
    deducted: funeralDeducted,
    shortfall: funeralShortfall,
    remainingAfterStage: postFuneralBalance,
    projection: projectMinorUnits(funeralDeducted),
  });

  const debtsStageSummary: StageAccountingSummary = Object.freeze({
    requested: verifiedDebtsRequested,
    deducted: humanDebtsDeducted,
    shortfall: humanDebtsShortfall,
    remainingAfterStage: postDebtBalance,
    projection: projectMinorUnits(humanDebtsDeducted),
  });

  const wasiyyahStageSummary = Object.freeze({
    oneThirdLimit,
    totalRequested: totalWasiyyahRequested,
    disallowedHeirTotal,
    executableDeducted: executableWasiyyahDeduction,
    cappedExcessTotal: wasiyyahCappedExcessTotal,
    cappedAtOneThird: wasiyyahCappedAtOneThird,
    heirConsentMode: heirConsent,
    validPostMortemConsentApplied:
      hasValidUnanimousConsent &&
      survivingHeirsStatus === 'HAS_SURVIVING_HEIRS',
    survivingHeirsStatus,
    projection: projectMinorUnits(executableWasiyyahDeduction),
  });

  const summaryBreakdown = Object.freeze({
    currency: input.currency,
    grossEstateMinorUnits: projectMinorUnits(deceasedGrossTarikah)
      .floorMinorUnits,
    securedAssetRightsMinorUnits: rahnStageSummary.projection.floorMinorUnits,
    unencumberedEstateMinorUnits: projectMinorUnits(unencumberedTarikah)
      .floorMinorUnits,
    funeralExpensesMinorUnits: funeralStageSummary.projection.floorMinorUnits,
    humanDebtsMinorUnits: debtsStageSummary.projection.floorMinorUnits,
    postDebtEstateMinorUnits: projectMinorUnits(postDebtBalance).floorMinorUnits,
    executableWasiyyahMinorUnits:
      wasiyyahStageSummary.projection.floorMinorUnits,
    wasiyyahCappedAtOneThird,
    netDistributableMinorUnits: netDistributableProjection.floorMinorUnits,
  });

  return Object.freeze({
    status,
    currency: input.currency,
    totalGrossAssets,
    nonHeritableExclusions,
    coOwnerExclusions,
    totalOwnershipExclusions,
    deceasedGrossTarikah,
    unencumberedTarikah,
    postFuneralBalance,
    postDebtBalance,
    lapsedHuquqAllahTotal,
    disputedMaradAlMawtDebtsTotal,
    executableWasiyyahDeduction,
    wasiyyahCappedAtOneThird,
    netDistributableTarikah,
    netDistributableProjection,
    stages: Object.freeze({
      rahn: rahnStageSummary,
      funeral: funeralStageSummary,
      debts: debtsStageSummary,
      wasiyyah: wasiyyahStageSummary,
    }),
    assetBreakdown: Object.freeze(assetBreakdown),
    securedClaimBreakdown: Object.freeze(securedClaimBreakdown),
    debtBreakdown: Object.freeze(debtBreakdown),
    wasiyyahBreakdown: Object.freeze(wasiyyahBreakdown),
    safeguardNotices: uniqueSafeguards,
    hasBlockingSafeguard,
    trace: Object.freeze(trace),
    triggeredRuleIds: Object.freeze(triggeredRuleIds),
    summaryBreakdown,
  });
}

/**
 * Non-throwing wrapper around computeDetailedEstate for UI and form flows.
 */
export function tryComputeDetailedEstate(
  input: DetailedEstateInput
): DetailedEstateCalculationOutcome {
  const errors = validateDetailedEstate(input);
  if (errors.length > 0) {
    return Object.freeze({
      ok: false,
      errors,
    });
  }
  return Object.freeze({
    ok: true,
    result: computeDetailedEstate(input),
  });
}

/** Creates the deterministic Hanafi EstateService implementation. */
export function createEstateService(): EstateService {
  return {
    validate: validateSummaryEstate,
    computeNetTarikah: (input: EstateInput): NetEstateBreakdown => {
      const detailed = fromSummaryEstateInput(input);
      return computeDetailedEstate(detailed).summaryBreakdown;
    },
    validateDetailed: validateDetailedEstate,
    computeDetailedTarikah: computeDetailedEstate,
    tryComputeDetailedTarikah: tryComputeDetailedEstate,
  };
}

/** Default frozen singleton EstateService instance. */
export const estateService: EstateService = Object.freeze(createEstateService());
