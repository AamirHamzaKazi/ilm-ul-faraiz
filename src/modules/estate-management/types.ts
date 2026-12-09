import type {
  CalculationStepTrace,
  CurrencyCode,
  EstateInput,
  NetEstateBreakdown,
  RuleId,
  SafeguardNotice,
} from '@/domain';
import type { Rational } from '@/lib/math';

export type EstateAssetCategory =
  | 'PROPRIETARY_MAL'
  | 'NON_HERITABLE_MANFAAH_OR_IJARAH';

export interface EstateAssetInput {
  readonly id: string;
  readonly label: string;
  /** Defaults to 'PROPRIETARY_MAL'. */
  readonly category?: EstateAssetCategory;
  /** Gross asset valuation in non-negative integer minor units (e.g., cents). */
  readonly grossValueMinorUnits: bigint;
  readonly isJointlyOwned: boolean;
  /**
   * Required when isJointlyOwned is true (must satisfy 0 < share < 1).
   * When isJointlyOwned is false, defaults to 1/1 and must equal 1/1 if provided.
   */
  readonly deceasedOwnershipShare?: Rational;
}

export interface SecuredRahnClaimInput {
  readonly id: string;
  readonly label: string;
  /** Must reference an existing 'PROPRIETARY_MAL' asset id. */
  readonly attachedAssetId: string;
  readonly amountMinorUnits: bigint;
}

export type EstateDebtCategory =
  | 'HUMAN_DEBT'
  | 'UNPAID_MAHR'
  | 'HUQUQ_ALLAH_UNBEQUEATHED'
  | 'MARAD_AL_MAWT_DEBT';

export interface EstateDebtInput {
  readonly id: string;
  readonly creditorLabel: string;
  /** Defaults to 'HUMAN_DEBT'. */
  readonly category?: EstateDebtCategory;
  readonly amountMinorUnits: bigint;
}

export type WasiyyahBeneficiaryType =
  | 'NON_HEIR'
  | 'EXISTING_HEIR'
  | 'BEQUEATHED_HUQUQ_ALLAH'
  | 'CHARITABLE_WAQF_OR_TRUST';

export type WasiyyahAmountSpec =
  | {
      readonly kind: 'FIXED_MINOR_UNITS';
      readonly amountMinorUnits: bigint;
    }
  | {
      readonly kind: 'POST_DEBT_FRACTION';
      readonly fraction: Rational;
    };

export interface WasiyyahInput {
  readonly id: string;
  readonly beneficiaryLabel: string;
  readonly beneficiaryType: WasiyyahBeneficiaryType;
  readonly assignment: WasiyyahAmountSpec;
}

export type HeirConsentMode =
  | 'NONE'
  | 'PRE_DEATH_CONSENT_ONLY'
  | 'UNANIMOUS_POST_MORTEM_ADULT_SANE'
  | 'PARTIAL_OR_DISPUTED_HEIR_CONSENT';

export type SurvivingHeirsStatus =
  | 'HAS_SURVIVING_HEIRS'
  | 'NO_SURVIVING_HEIRS_TIERS_1_TO_8';

export interface DetailedEstateInput {
  readonly currency: CurrencyCode;
  readonly assets: readonly EstateAssetInput[];
  readonly securedClaims?: readonly SecuredRahnClaimInput[];
  readonly funeralExpensesMinorUnits: bigint;
  readonly debts?: readonly EstateDebtInput[];
  readonly wasiyyah?: readonly WasiyyahInput[];
  /** Defaults to 'NONE'. */
  readonly heirConsent?: HeirConsentMode;
  /** Defaults to 'HAS_SURVIVING_HEIRS'. */
  readonly survivingHeirsStatus?: SurvivingHeirsStatus;
  /** Defaults to false. */
  readonly hasDisputedDebtPriority?: boolean;
}

export interface EstateValidationError {
  readonly field: keyof EstateInput;
  readonly message: string;
}

export type DetailedEstateValidationErrorCode =
  | 'INVALID_INPUT_OBJECT'
  | 'UNSUPPORTED_CURRENCY'
  | 'EMPTY_ASSET_ID'
  | 'DUPLICATE_ASSET_ID'
  | 'EMPTY_ASSET_LABEL'
  | 'INVALID_ASSET_CATEGORY'
  | 'NEGATIVE_ASSET_VALUE'
  | 'NON_BIGINT_AMOUNT'
  | 'MISSING_JOINT_OWNERSHIP_SHARE'
  | 'INVALID_SOLE_OWNERSHIP_SHARE'
  | 'INVALID_OWNERSHIP_FRACTION'
  | 'EMPTY_CLAIM_ID'
  | 'DUPLICATE_CLAIM_ID'
  | 'EMPTY_CLAIM_LABEL'
  | 'NEGATIVE_CLAIM_AMOUNT'
  | 'UNKNOWN_ATTACHED_ASSET'
  | 'CLAIM_ON_NON_HERITABLE_ASSET'
  | 'NEGATIVE_FUNERAL_EXPENSES'
  | 'EMPTY_DEBT_ID'
  | 'DUPLICATE_DEBT_ID'
  | 'EMPTY_CREDITOR_LABEL'
  | 'INVALID_DEBT_CATEGORY'
  | 'NEGATIVE_DEBT_AMOUNT'
  | 'EMPTY_WASIYYAH_ID'
  | 'DUPLICATE_WASIYYAH_ID'
  | 'EMPTY_BENEFICIARY_LABEL'
  | 'INVALID_BENEFICIARY_TYPE'
  | 'NEGATIVE_WASIYYAH_AMOUNT'
  | 'INVALID_WASIYYAH_FRACTION'
  | 'INVALID_HEIR_CONSENT_MODE'
  | 'INVALID_SURVIVING_HEIRS_STATUS'
  | 'CONTRADICTORY_HEIR_WASIYYAH_WITHOUT_HEIRS';

export interface DetailedEstateValidationError {
  readonly code: DetailedEstateValidationErrorCode;
  readonly path: string;
  readonly message: string;
}

/** Domain validation error thrown when detailed estate inputs violate Hanafi or arithmetic invariants. */
export class EstateManagementError extends Error {
  readonly code = 'INVALID_ESTATE_INPUT' as const;
  readonly errors: readonly DetailedEstateValidationError[];

  constructor(errors: readonly DetailedEstateValidationError[]) {
    const summary =
      errors.length === 1
        ? errors[0]!.message
        : `Invalid estate input (${errors.length} validation errors).`;
    super(summary);
    this.name = 'EstateManagementError';
    this.errors = Object.freeze([...errors]);
  }
}

export interface MinorUnitFloorProjection {
  readonly floorMinorUnits: bigint;
  readonly subMinorUnitRemainder: Rational;
  readonly formattedMajorUnits: string;
}

export interface AssetEvaluationRecord {
  readonly id: string;
  readonly label: string;
  readonly category: EstateAssetCategory;
  readonly grossValue: Rational;
  readonly isJointlyOwned: boolean;
  readonly effectiveOwnershipShare: Rational;
  readonly nonHeritableExcludedValue: Rational;
  readonly coOwnerExcludedValue: Rational;
  readonly deceasedOwnedValue: Rational;
  readonly rahnDeductedValue: Rational;
  readonly rahnShortfallValue: Rational;
  readonly unencumberedContribution: Rational;
}

export type SecuredClaimStatus =
  | 'SETTLED_IN_FULL'
  | 'CAPPED_AT_ASSET_VALUE'
  | 'COMPETING_LIEN_REQUIRES_REVIEW';

export interface SecuredClaimEvaluationRecord {
  readonly id: string;
  readonly label: string;
  readonly attachedAssetId: string;
  readonly requestedAmount: Rational;
  readonly deductedAmount: Rational | null;
  readonly shortfallAmount: Rational | null;
  readonly status: SecuredClaimStatus;
}

export type DebtStatus =
  | 'SETTLED_IN_FULL'
  | 'PARTIALLY_SETTLED_INSOLVENT'
  | 'INSOLVENT_REQUIRES_GARNISHMENT_REVIEW'
  | 'LAPSED_HUQUQ_ALLAH'
  | 'FLAGGED_MARAD_AL_MAWT_REVIEW';

export interface DebtEvaluationRecord {
  readonly id: string;
  readonly creditorLabel: string;
  readonly category: EstateDebtCategory;
  readonly requestedAmount: Rational;
  readonly deductedAmount: Rational | null;
  readonly shortfallAmount: Rational | null;
  readonly status: DebtStatus;
}

export type WasiyyahItemStatus =
  | 'ZERO_REQUESTED'
  | 'ESTATE_EXHAUSTED_BY_PRIOR_CLAIMS'
  | 'EXECUTED_WITHIN_ONE_THIRD'
  | 'EXECUTED_WITH_HEIR_CONSENT'
  | 'DISALLOWED_HEIR_BEQUEST'
  | 'CAPPED_AT_ONE_THIRD'
  | 'CAPPED_AT_AVAILABLE_ESTATE'
  | 'CAPPED_PENDING_UNIVERSAL_LEGATEE_REVIEW'
  | 'REQUIRES_SCHOLAR_ALLOCATION';

export interface WasiyyahEvaluationRecord {
  readonly id: string;
  readonly beneficiaryLabel: string;
  readonly beneficiaryType: WasiyyahBeneficiaryType;
  readonly requestedAmount: Rational;
  readonly executedAmount: Rational | null;
  readonly disallowedAmount: Rational;
  readonly cappedExcessAmount: Rational | null;
  readonly status: WasiyyahItemStatus;
}

export interface StageAccountingSummary {
  readonly requested: Rational;
  readonly deducted: Rational;
  readonly shortfall: Rational;
  readonly remainingAfterStage: Rational;
  readonly projection: MinorUnitFloorProjection;
}

export interface WasiyyahStageSummary {
  readonly oneThirdLimit: Rational;
  readonly totalRequested: Rational;
  readonly disallowedHeirTotal: Rational;
  readonly executableDeducted: Rational;
  readonly cappedExcessTotal: Rational;
  readonly cappedAtOneThird: boolean;
  readonly heirConsentMode: HeirConsentMode;
  readonly validPostMortemConsentApplied: boolean;
  readonly survivingHeirsStatus: SurvivingHeirsStatus;
  readonly projection: MinorUnitFloorProjection;
}

export type DetailedEstateStatus =
  | 'CLEAR'
  | 'ZERO_NET_ESTATE'
  | 'REQUIRES_SCHOLAR_REVIEW';

export interface DetailedEstateResult {
  readonly status: DetailedEstateStatus;
  readonly currency: CurrencyCode;
  readonly totalGrossAssets: Rational;
  readonly nonHeritableExclusions: Rational;
  readonly coOwnerExclusions: Rational;
  readonly totalOwnershipExclusions: Rational;
  readonly deceasedGrossTarikah: Rational;
  readonly unencumberedTarikah: Rational;
  readonly postFuneralBalance: Rational;
  readonly postDebtBalance: Rational;
  readonly lapsedHuquqAllahTotal: Rational;
  readonly disputedMaradAlMawtDebtsTotal: Rational;
  readonly executableWasiyyahDeduction: Rational;
  readonly wasiyyahCappedAtOneThird: boolean;
  readonly netDistributableTarikah: Rational;
  readonly netDistributableProjection: MinorUnitFloorProjection;
  readonly stages: {
    readonly rahn: StageAccountingSummary;
    readonly funeral: StageAccountingSummary;
    readonly debts: StageAccountingSummary;
    readonly wasiyyah: WasiyyahStageSummary;
  };
  readonly assetBreakdown: readonly AssetEvaluationRecord[];
  readonly securedClaimBreakdown: readonly SecuredClaimEvaluationRecord[];
  readonly debtBreakdown: readonly DebtEvaluationRecord[];
  readonly wasiyyahBreakdown: readonly WasiyyahEvaluationRecord[];
  readonly safeguardNotices: readonly SafeguardNotice[];
  readonly hasBlockingSafeguard: boolean;
  readonly trace: readonly CalculationStepTrace[];
  readonly triggeredRuleIds: readonly RuleId[];
  readonly summaryBreakdown: NetEstateBreakdown;
}

export type DetailedEstateCalculationOutcome =
  | {
      readonly ok: true;
      readonly result: DetailedEstateResult;
    }
  | {
      readonly ok: false;
      readonly errors: readonly DetailedEstateValidationError[];
    };

export interface EstateService {
  validate(input: EstateInput): readonly EstateValidationError[];
  computeNetTarikah(input: EstateInput): NetEstateBreakdown;
  validateDetailed(
    input: DetailedEstateInput
  ): readonly DetailedEstateValidationError[];
  computeDetailedTarikah(input: DetailedEstateInput): DetailedEstateResult;
  tryComputeDetailedTarikah(
    input: DetailedEstateInput
  ): DetailedEstateCalculationOutcome;
}
