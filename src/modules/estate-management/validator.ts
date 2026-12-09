import { SUPPORTED_CURRENCIES } from '@/domain';
import type { EstateInput } from '@/domain';
import {
  createRational,
  greaterThan,
  isOne,
  isZero,
  lessThan,
  RATIONAL_ONE,
} from '@/lib/math';
import type { Rational } from '@/lib/math';
import type {
  DetailedEstateInput,
  DetailedEstateValidationError,
  EstateAssetCategory,
  EstateDebtCategory,
  EstateValidationError,
  HeirConsentMode,
  SurvivingHeirsStatus,
  WasiyyahBeneficiaryType,
} from './types';

const VALID_ASSET_CATEGORIES: readonly EstateAssetCategory[] = [
  'PROPRIETARY_MAL',
  'NON_HERITABLE_MANFAAH_OR_IJARAH',
];

const VALID_DEBT_CATEGORIES: readonly EstateDebtCategory[] = [
  'HUMAN_DEBT',
  'UNPAID_MAHR',
  'HUQUQ_ALLAH_UNBEQUEATHED',
  'MARAD_AL_MAWT_DEBT',
];

const VALID_BENEFICIARY_TYPES: readonly WasiyyahBeneficiaryType[] = [
  'NON_HEIR',
  'EXISTING_HEIR',
  'BEQUEATHED_HUQUQ_ALLAH',
  'CHARITABLE_WAQF_OR_TRUST',
];

const VALID_CONSENT_MODES: readonly HeirConsentMode[] = [
  'NONE',
  'PRE_DEATH_CONSENT_ONLY',
  'UNANIMOUS_POST_MORTEM_ADULT_SANE',
  'PARTIAL_OR_DISPUTED_HEIR_CONSENT',
];

const VALID_SURVIVING_HEIRS_STATUSES: readonly SurvivingHeirsStatus[] = [
  'HAS_SURVIVING_HEIRS',
  'NO_SURVIVING_HEIRS_TIERS_1_TO_8',
];

function isSupportedCurrency(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
  );
}

function tryNormalizeFraction(value: unknown): Rational | null {
  if (value === null || typeof value !== 'object') {
    return null;
  }
  const candidate = value as { numerator?: unknown; denominator?: unknown };
  if (
    typeof candidate.numerator !== 'bigint' ||
    typeof candidate.denominator !== 'bigint' ||
    candidate.denominator === 0n
  ) {
    return null;
  }
  return createRational(candidate.numerator, candidate.denominator);
}

/**
 * Validates the summary-level EstateInput contract defined in src/domain/types.ts.
 */
export function validateSummaryEstate(
  input: EstateInput
): readonly EstateValidationError[] {
  const errors: EstateValidationError[] = [];

  if (input === null || typeof input !== 'object') {
    errors.push({
      field: 'currency',
      message: 'Estate input must be a non-null object.',
    });
    return Object.freeze(errors);
  }

  if (!isSupportedCurrency(input.currency)) {
    errors.push({
      field: 'currency',
      message: `Unsupported currency "${String(input.currency)}".`,
    });
  }

  const numericFields: ReadonlyArray<
    keyof Pick<
      EstateInput,
      | 'grossEstateMinorUnits'
      | 'securedAssetRightsMinorUnits'
      | 'funeralExpensesMinorUnits'
      | 'humanDebtsMinorUnits'
      | 'wasiyyahNonHeirMinorUnits'
    >
  > = [
    'grossEstateMinorUnits',
    'securedAssetRightsMinorUnits',
    'funeralExpensesMinorUnits',
    'humanDebtsMinorUnits',
    'wasiyyahNonHeirMinorUnits',
  ];

  for (const field of numericFields) {
    const value = input[field];
    if (typeof value !== 'bigint') {
      errors.push({
        field,
        message: `${field} must be a bigint minor-unit integer.`,
      });
    } else if (value < 0n) {
      errors.push({
        field,
        message: `${field} cannot be negative.`,
      });
    }
  }

  if (typeof input.heirsConsentedToExcessWasiyyah !== 'boolean') {
    errors.push({
      field: 'heirsConsentedToExcessWasiyyah',
      message: 'heirsConsentedToExcessWasiyyah must be a boolean.',
    });
  }

  return Object.freeze(errors);
}

/**
 * Validates DetailedEstateInput strictly without silent ownership or debt assumptions.
 */
export function validateDetailedEstate(
  input: DetailedEstateInput
): readonly DetailedEstateValidationError[] {
  const errors: DetailedEstateValidationError[] = [];

  if (input === null || typeof input !== 'object') {
    errors.push({
      code: 'INVALID_INPUT_OBJECT',
      path: '$',
      message: 'Estate input must be a non-null object.',
    });
    return Object.freeze(errors);
  }

  if (!isSupportedCurrency(input.currency)) {
    errors.push({
      code: 'UNSUPPORTED_CURRENCY',
      path: 'currency',
      message: `Unsupported currency "${String(input.currency)}".`,
    });
  }

  if (typeof input.funeralExpensesMinorUnits !== 'bigint') {
    errors.push({
      code: 'NON_BIGINT_AMOUNT',
      path: 'funeralExpensesMinorUnits',
      message: 'funeralExpensesMinorUnits must be a bigint integer.',
    });
  } else if (input.funeralExpensesMinorUnits < 0n) {
    errors.push({
      code: 'NEGATIVE_FUNERAL_EXPENSES',
      path: 'funeralExpensesMinorUnits',
      message: 'Funeral expenses cannot be negative.',
    });
  }

  const effectiveConsent: HeirConsentMode = input.heirConsent ?? 'NONE';
  if (!VALID_CONSENT_MODES.includes(effectiveConsent)) {
    errors.push({
      code: 'INVALID_HEIR_CONSENT_MODE',
      path: 'heirConsent',
      message: `Invalid heirConsent mode "${String(input.heirConsent)}".`,
    });
  }

  const effectiveSurvivingHeirs: SurvivingHeirsStatus =
    input.survivingHeirsStatus ?? 'HAS_SURVIVING_HEIRS';
  if (!VALID_SURVIVING_HEIRS_STATUSES.includes(effectiveSurvivingHeirs)) {
    errors.push({
      code: 'INVALID_SURVIVING_HEIRS_STATUS',
      path: 'survivingHeirsStatus',
      message: `Invalid survivingHeirsStatus "${String(input.survivingHeirsStatus)}".`,
    });
  }

  const assetMap = new Map<string, EstateAssetCategory>();
  const assets = Array.isArray(input.assets) ? input.assets : null;

  if (assets === null) {
    errors.push({
      code: 'INVALID_INPUT_OBJECT',
      path: 'assets',
      message: 'assets must be an array.',
    });
  } else {
    assets.forEach((asset, index) => {
      const basePath = `assets[${index}]`;
      if (asset === null || typeof asset !== 'object') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: basePath,
          message: 'Asset entry must be an object.',
        });
        return;
      }

      const trimmedId = typeof asset.id === 'string' ? asset.id.trim() : '';
      if (trimmedId.length === 0) {
        errors.push({
          code: 'EMPTY_ASSET_ID',
          path: `${basePath}.id`,
          message: 'Asset id must be a non-empty string.',
        });
      } else if (assetMap.has(trimmedId)) {
        errors.push({
          code: 'DUPLICATE_ASSET_ID',
          path: `${basePath}.id`,
          message: `Duplicate asset id "${trimmedId}".`,
        });
      }

      const trimmedLabel =
        typeof asset.label === 'string' ? asset.label.trim() : '';
      if (trimmedLabel.length === 0) {
        errors.push({
          code: 'EMPTY_ASSET_LABEL',
          path: `${basePath}.label`,
          message: 'Asset label must be a non-empty string.',
        });
      }

      const category: EstateAssetCategory =
        asset.category ?? 'PROPRIETARY_MAL';
      if (!VALID_ASSET_CATEGORIES.includes(category)) {
        errors.push({
          code: 'INVALID_ASSET_CATEGORY',
          path: `${basePath}.category`,
          message: `Invalid asset category "${String(asset.category)}".`,
        });
      } else if (trimmedId.length > 0 && !assetMap.has(trimmedId)) {
        assetMap.set(trimmedId, category);
      }

      if (typeof asset.grossValueMinorUnits !== 'bigint') {
        errors.push({
          code: 'NON_BIGINT_AMOUNT',
          path: `${basePath}.grossValueMinorUnits`,
          message: 'Asset grossValueMinorUnits must be a bigint integer.',
        });
      } else if (asset.grossValueMinorUnits < 0n) {
        errors.push({
          code: 'NEGATIVE_ASSET_VALUE',
          path: `${basePath}.grossValueMinorUnits`,
          message: 'Asset grossValueMinorUnits cannot be negative.',
        });
      }

      if (typeof asset.isJointlyOwned !== 'boolean') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: `${basePath}.isJointlyOwned`,
          message: 'Asset isJointlyOwned must be a boolean.',
        });
      } else if (asset.isJointlyOwned) {
        if (asset.deceasedOwnershipShare === undefined) {
          errors.push({
            code: 'MISSING_JOINT_OWNERSHIP_SHARE',
            path: `${basePath}.deceasedOwnershipShare`,
            message:
              'Jointly owned assets require an explicit deceasedOwnershipShare; ownership is never assumed.',
          });
        } else {
          const normalized = tryNormalizeFraction(asset.deceasedOwnershipShare);
          if (
            normalized === null ||
            lessThan(normalized, createRational(0n, 1n)) ||
            isZero(normalized) ||
            greaterThan(normalized, RATIONAL_ONE) ||
            isOne(normalized)
          ) {
            errors.push({
              code: 'INVALID_OWNERSHIP_FRACTION',
              path: `${basePath}.deceasedOwnershipShare`,
              message:
                'Joint ownership share must be a valid fraction strictly between 0 and 1 (0 < share < 1).',
            });
          }
        }
      } else if (asset.deceasedOwnershipShare !== undefined) {
        const normalized = tryNormalizeFraction(asset.deceasedOwnershipShare);
        if (normalized === null || !isOne(normalized)) {
          errors.push({
            code: 'INVALID_SOLE_OWNERSHIP_SHARE',
            path: `${basePath}.deceasedOwnershipShare`,
            message:
              'Solely owned assets must have deceasedOwnershipShare equal to 1/1 if provided.',
          });
        }
      }
    });
  }

  const claimIds = new Set<string>();
  const claims = input.securedClaims ?? [];
  if (!Array.isArray(claims)) {
    errors.push({
      code: 'INVALID_INPUT_OBJECT',
      path: 'securedClaims',
      message: 'securedClaims must be an array when provided.',
    });
  } else {
    claims.forEach((claim, index) => {
      const basePath = `securedClaims[${index}]`;
      if (claim === null || typeof claim !== 'object') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: basePath,
          message: 'Secured claim entry must be an object.',
        });
        return;
      }

      const trimmedId = typeof claim.id === 'string' ? claim.id.trim() : '';
      if (trimmedId.length === 0) {
        errors.push({
          code: 'EMPTY_CLAIM_ID',
          path: `${basePath}.id`,
          message: 'Secured claim id must be a non-empty string.',
        });
      } else if (claimIds.has(trimmedId)) {
        errors.push({
          code: 'DUPLICATE_CLAIM_ID',
          path: `${basePath}.id`,
          message: `Duplicate secured claim id "${trimmedId}".`,
        });
      } else {
        claimIds.add(trimmedId);
      }

      const trimmedLabel =
        typeof claim.label === 'string' ? claim.label.trim() : '';
      if (trimmedLabel.length === 0) {
        errors.push({
          code: 'EMPTY_CLAIM_LABEL',
          path: `${basePath}.label`,
          message: 'Secured claim label must be a non-empty string.',
        });
      }

      if (typeof claim.amountMinorUnits !== 'bigint') {
        errors.push({
          code: 'NON_BIGINT_AMOUNT',
          path: `${basePath}.amountMinorUnits`,
          message: 'Secured claim amountMinorUnits must be a bigint integer.',
        });
      } else if (claim.amountMinorUnits < 0n) {
        errors.push({
          code: 'NEGATIVE_CLAIM_AMOUNT',
          path: `${basePath}.amountMinorUnits`,
          message: 'Secured claim amount cannot be negative.',
        });
      }

      const attachedId =
        typeof claim.attachedAssetId === 'string'
          ? claim.attachedAssetId.trim()
          : '';
      if (attachedId.length === 0 || !assetMap.has(attachedId)) {
        errors.push({
          code: 'UNKNOWN_ATTACHED_ASSET',
          path: `${basePath}.attachedAssetId`,
          message: `Secured claim must reference a valid estate asset id (got "${String(claim.attachedAssetId)}").`,
        });
      } else if (assetMap.get(attachedId) === 'NON_HERITABLE_MANFAAH_OR_IJARAH') {
        errors.push({
          code: 'CLAIM_ON_NON_HERITABLE_ASSET',
          path: `${basePath}.attachedAssetId`,
          message: `Cannot attach secured rahn claim to non-heritable asset "${attachedId}".`,
        });
      }
    });
  }

  const debtIds = new Set<string>();
  const debts = input.debts ?? [];
  if (!Array.isArray(debts)) {
    errors.push({
      code: 'INVALID_INPUT_OBJECT',
      path: 'debts',
      message: 'debts must be an array when provided.',
    });
  } else {
    debts.forEach((debt, index) => {
      const basePath = `debts[${index}]`;
      if (debt === null || typeof debt !== 'object') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: basePath,
          message: 'Debt entry must be an object.',
        });
        return;
      }

      const trimmedId = typeof debt.id === 'string' ? debt.id.trim() : '';
      if (trimmedId.length === 0) {
        errors.push({
          code: 'EMPTY_DEBT_ID',
          path: `${basePath}.id`,
          message: 'Debt id must be a non-empty string.',
        });
      } else if (debtIds.has(trimmedId)) {
        errors.push({
          code: 'DUPLICATE_DEBT_ID',
          path: `${basePath}.id`,
          message: `Duplicate debt id "${trimmedId}".`,
        });
      } else {
        debtIds.add(trimmedId);
      }

      const trimmedCreditor =
        typeof debt.creditorLabel === 'string'
          ? debt.creditorLabel.trim()
          : '';
      if (trimmedCreditor.length === 0) {
        errors.push({
          code: 'EMPTY_CREDITOR_LABEL',
          path: `${basePath}.creditorLabel`,
          message: 'Debt creditorLabel must be a non-empty string.',
        });
      }

      const category: EstateDebtCategory = debt.category ?? 'HUMAN_DEBT';
      if (!VALID_DEBT_CATEGORIES.includes(category)) {
        errors.push({
          code: 'INVALID_DEBT_CATEGORY',
          path: `${basePath}.category`,
          message: `Invalid debt category "${String(debt.category)}".`,
        });
      }

      if (typeof debt.amountMinorUnits !== 'bigint') {
        errors.push({
          code: 'NON_BIGINT_AMOUNT',
          path: `${basePath}.amountMinorUnits`,
          message: 'Debt amountMinorUnits must be a bigint integer.',
        });
      } else if (debt.amountMinorUnits < 0n) {
        errors.push({
          code: 'NEGATIVE_DEBT_AMOUNT',
          path: `${basePath}.amountMinorUnits`,
          message: 'Debt amount cannot be negative.',
        });
      }
    });
  }

  const wasiyyahIds = new Set<string>();
  const bequests = input.wasiyyah ?? [];
  if (!Array.isArray(bequests)) {
    errors.push({
      code: 'INVALID_INPUT_OBJECT',
      path: 'wasiyyah',
      message: 'wasiyyah must be an array when provided.',
    });
  } else {
    bequests.forEach((item, index) => {
      const basePath = `wasiyyah[${index}]`;
      if (item === null || typeof item !== 'object') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: basePath,
          message: 'Wasiyyah entry must be an object.',
        });
        return;
      }

      const trimmedId = typeof item.id === 'string' ? item.id.trim() : '';
      if (trimmedId.length === 0) {
        errors.push({
          code: 'EMPTY_WASIYYAH_ID',
          path: `${basePath}.id`,
          message: 'Wasiyyah id must be a non-empty string.',
        });
      } else if (wasiyyahIds.has(trimmedId)) {
        errors.push({
          code: 'DUPLICATE_WASIYYAH_ID',
          path: `${basePath}.id`,
          message: `Duplicate wasiyyah id "${trimmedId}".`,
        });
      } else {
        wasiyyahIds.add(trimmedId);
      }

      const trimmedBeneficiary =
        typeof item.beneficiaryLabel === 'string'
          ? item.beneficiaryLabel.trim()
          : '';
      if (trimmedBeneficiary.length === 0) {
        errors.push({
          code: 'EMPTY_BENEFICIARY_LABEL',
          path: `${basePath}.beneficiaryLabel`,
          message: 'Wasiyyah beneficiaryLabel must be a non-empty string.',
        });
      }

      if (!VALID_BENEFICIARY_TYPES.includes(item.beneficiaryType)) {
        errors.push({
          code: 'INVALID_BENEFICIARY_TYPE',
          path: `${basePath}.beneficiaryType`,
          message: `Invalid wasiyyah beneficiaryType "${String(item.beneficiaryType)}".`,
        });
      } else if (
        item.beneficiaryType === 'EXISTING_HEIR' &&
        effectiveSurvivingHeirs === 'NO_SURVIVING_HEIRS_TIERS_1_TO_8'
      ) {
        errors.push({
          code: 'CONTRADICTORY_HEIR_WASIYYAH_WITHOUT_HEIRS',
          path: `${basePath}.beneficiaryType`,
          message:
            'Wasiyyah beneficiaryType cannot be EXISTING_HEIR when survivingHeirsStatus is NO_SURVIVING_HEIRS_TIERS_1_TO_8.',
        });
      }

      if (item.assignment === null || typeof item.assignment !== 'object') {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: `${basePath}.assignment`,
          message: 'Wasiyyah assignment must be an object.',
        });
      } else if (item.assignment.kind === 'FIXED_MINOR_UNITS') {
        if (typeof item.assignment.amountMinorUnits !== 'bigint') {
          errors.push({
            code: 'NON_BIGINT_AMOUNT',
            path: `${basePath}.assignment.amountMinorUnits`,
            message: 'Wasiyyah amountMinorUnits must be a bigint integer.',
          });
        } else if (item.assignment.amountMinorUnits < 0n) {
          errors.push({
            code: 'NEGATIVE_WASIYYAH_AMOUNT',
            path: `${basePath}.assignment.amountMinorUnits`,
            message: 'Wasiyyah amount cannot be negative.',
          });
        }
      } else if (item.assignment.kind === 'POST_DEBT_FRACTION') {
        const normalized = tryNormalizeFraction(item.assignment.fraction);
        if (
          normalized === null ||
          lessThan(normalized, createRational(0n, 1n)) ||
          greaterThan(normalized, RATIONAL_ONE)
        ) {
          errors.push({
            code: 'INVALID_WASIYYAH_FRACTION',
            path: `${basePath}.assignment.fraction`,
            message:
              'Wasiyyah fraction must be a valid fraction between 0 and 1 inclusive (0 <= fraction <= 1).',
          });
        }
      } else {
        errors.push({
          code: 'INVALID_INPUT_OBJECT',
          path: `${basePath}.assignment`,
          message: 'Wasiyyah assignment kind must be FIXED_MINOR_UNITS or POST_DEBT_FRACTION.',
        });
      }
    });
  }

  return Object.freeze(errors);
}
