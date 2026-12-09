import type { CurrencyCode } from '@/domain';
import { createRational } from '@/lib/math';
import type { Rational } from '@/lib/math';
import type {
  DetailedEstateInput,
  EstateAssetCategory,
  EstateDebtCategory,
  HeirConsentMode,
  WasiyyahBeneficiaryType,
} from '@/modules/estate-management';

export interface EstateAssetFormRow {
  readonly id: string;
  readonly label: string;
  readonly category: EstateAssetCategory;
  readonly grossValue: string;
  readonly isJointlyOwned: boolean;
  readonly ownershipNumerator: string;
  readonly ownershipDenominator: string;
}

export interface SecuredClaimFormRow {
  readonly id: string;
  readonly label: string;
  readonly attachedAssetId: string;
  readonly amount: string;
}

export interface EstateDebtFormRow {
  readonly id: string;
  readonly creditorLabel: string;
  readonly category: EstateDebtCategory;
  readonly amount: string;
}

export interface WasiyyahFormRow {
  readonly id: string;
  readonly beneficiaryLabel: string;
  readonly beneficiaryType: WasiyyahBeneficiaryType;
  readonly assignmentKind: 'FIXED_MINOR_UNITS' | 'POST_DEBT_FRACTION';
  readonly amount: string;
  readonly fractionNumerator: string;
  readonly fractionDenominator: string;
}

export interface EstateFormState {
  readonly currency: CurrencyCode;
  readonly ratioOnlyMode: boolean;
  readonly assets: readonly EstateAssetFormRow[];
  readonly securedClaims: readonly SecuredClaimFormRow[];
  readonly funeralExpenses: string;
  readonly debts: readonly EstateDebtFormRow[];
  readonly wasiyyah: readonly WasiyyahFormRow[];
  readonly heirConsent: HeirConsentMode;
  readonly survivingHeirsStatus:
    | 'HAS_SURVIVING_HEIRS'
    | 'NO_SURVIVING_HEIRS_TIERS_1_TO_8';
  readonly hasDisputedDebtPriority: boolean;
}

export interface EstateFormIssue {
  readonly path: string;
  readonly message: string;
}

export interface BuiltEstateInput {
  readonly input: DetailedEstateInput;
  readonly issues: readonly EstateFormIssue[];
}

export const ESTATE_FORM_DRAFT_KEY = 'ilm-ul-faraiz-estate-v1';

export const DEFAULT_ESTATE_FORM_STATE: EstateFormState = Object.freeze({
  currency: 'USD',
  ratioOnlyMode: false,
  assets: Object.freeze([]),
  securedClaims: Object.freeze([]),
  funeralExpenses: '0',
  debts: Object.freeze([]),
  wasiyyah: Object.freeze([]),
  heirConsent: 'NONE',
  survivingHeirsStatus: 'HAS_SURVIVING_HEIRS',
  hasDisputedDebtPriority: false,
});

const CURRENCY_CODES: readonly CurrencyCode[] = [
  'USD',
  'INR',
  'PKR',
  'GBP',
  'EUR',
  'SAR',
  'AED',
];

const ASSET_CATEGORIES: readonly EstateAssetCategory[] = [
  'PROPRIETARY_MAL',
  'NON_HERITABLE_MANFAAH_OR_IJARAH',
];

const DEBT_CATEGORIES: readonly EstateDebtCategory[] = [
  'HUMAN_DEBT',
  'UNPAID_MAHR',
  'HUQUQ_ALLAH_UNBEQUEATHED',
  'MARAD_AL_MAWT_DEBT',
];

const BENEFICIARY_TYPES: readonly WasiyyahBeneficiaryType[] = [
  'NON_HEIR',
  'EXISTING_HEIR',
  'BEQUEATHED_HUQUQ_ALLAH',
  'CHARITABLE_WAQF_OR_TRUST',
];

const CONSENT_MODES: readonly HeirConsentMode[] = [
  'NONE',
  'PRE_DEATH_CONSENT_ONLY',
  'UNANIMOUS_POST_MORTEM_ADULT_SANE',
  'PARTIAL_OR_DISPUTED_HEIR_CONSENT',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isEstateAssetRow(value: unknown): value is EstateAssetFormRow {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.label) &&
    ASSET_CATEGORIES.includes(value.category as EstateAssetCategory) &&
    isString(value.grossValue) &&
    typeof value.isJointlyOwned === 'boolean' &&
    isString(value.ownershipNumerator) &&
    isString(value.ownershipDenominator)
  );
}

function isSecuredClaimRow(value: unknown): value is SecuredClaimFormRow {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.label) &&
    isString(value.attachedAssetId) &&
    isString(value.amount)
  );
}

function isDebtRow(value: unknown): value is EstateDebtFormRow {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.creditorLabel) &&
    DEBT_CATEGORIES.includes(value.category as EstateDebtCategory) &&
    isString(value.amount)
  );
}

function isWasiyyahRow(value: unknown): value is WasiyyahFormRow {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.beneficiaryLabel) &&
    BENEFICIARY_TYPES.includes(value.beneficiaryType as WasiyyahBeneficiaryType) &&
    (value.assignmentKind === 'FIXED_MINOR_UNITS' ||
      value.assignmentKind === 'POST_DEBT_FRACTION') &&
    isString(value.amount) &&
    isString(value.fractionNumerator) &&
    isString(value.fractionDenominator)
  );
}

export function isEstateFormState(value: unknown): value is EstateFormState {
  return (
    isRecord(value) &&
    CURRENCY_CODES.includes(value.currency as CurrencyCode) &&
    typeof value.ratioOnlyMode === 'boolean' &&
    Array.isArray(value.assets) &&
    value.assets.every(isEstateAssetRow) &&
    Array.isArray(value.securedClaims) &&
    value.securedClaims.every(isSecuredClaimRow) &&
    isString(value.funeralExpenses) &&
    Array.isArray(value.debts) &&
    value.debts.every(isDebtRow) &&
    Array.isArray(value.wasiyyah) &&
    value.wasiyyah.every(isWasiyyahRow) &&
    CONSENT_MODES.includes(value.heirConsent as HeirConsentMode) &&
    (value.survivingHeirsStatus === 'HAS_SURVIVING_HEIRS' ||
      value.survivingHeirsStatus === 'NO_SURVIVING_HEIRS_TIERS_1_TO_8') &&
    typeof value.hasDisputedDebtPriority === 'boolean'
  );
}

function parseMinorUnits(
  value: string,
  path: string,
  issues: EstateFormIssue[]
): bigint {
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(value.trim());
  if (!match) {
    issues.push({
      path,
      message: 'Enter a non-negative amount with no more than 2 decimal places.',
    });
    return 0n;
  }
  const whole = BigInt(match[1]!);
  const fractional = BigInt((match[2] ?? '').padEnd(2, '0') || '0');
  return whole * 100n + fractional;
}

function parseInteger(
  value: string,
  path: string,
  issues: EstateFormIssue[]
): bigint {
  if (!/^\d+$/.test(value.trim())) {
    issues.push({ path, message: 'Enter a non-negative whole number.' });
    return 0n;
  }
  return BigInt(value.trim());
}

function parseFraction(
  numerator: string,
  denominator: string,
  path: string,
  issues: EstateFormIssue[]
): Rational {
  const parsedNumerator = parseInteger(
    numerator,
    `${path}.numerator`,
    issues
  );
  const parsedDenominator = parseInteger(
    denominator,
    `${path}.denominator`,
    issues
  );
  if (parsedDenominator === 0n) {
    issues.push({
      path: `${path}.denominator`,
      message: 'The denominator must be greater than zero.',
    });
    return createRational(0n, 1n);
  }
  return createRational(parsedNumerator, parsedDenominator);
}

export function buildDetailedEstateInput(
  form: EstateFormState
): BuiltEstateInput {
  const issues: EstateFormIssue[] = [];
  const assets = form.assets.map((asset, index) => ({
    id: asset.id,
    label: asset.label,
    category: asset.category,
    grossValueMinorUnits: parseMinorUnits(
      asset.grossValue,
      `assets[${index}].grossValueMinorUnits`,
      issues
    ),
    isJointlyOwned: asset.isJointlyOwned,
    ...(asset.isJointlyOwned
      ? {
          deceasedOwnershipShare: parseFraction(
            asset.ownershipNumerator,
            asset.ownershipDenominator,
            `assets[${index}].deceasedOwnershipShare`,
            issues
          ),
        }
      : {}),
  }));
  const securedClaims = form.securedClaims.map((claim, index) => ({
    id: claim.id,
    label: claim.label,
    attachedAssetId: claim.attachedAssetId,
    amountMinorUnits: parseMinorUnits(
      claim.amount,
      `securedClaims[${index}].amountMinorUnits`,
      issues
    ),
  }));
  const debts = form.debts.map((debt, index) => ({
    id: debt.id,
    creditorLabel: debt.creditorLabel,
    category: debt.category,
    amountMinorUnits: parseMinorUnits(
      debt.amount,
      `debts[${index}].amountMinorUnits`,
      issues
    ),
  }));
  const wasiyyah = form.wasiyyah.map((item, index) => ({
    id: item.id,
    beneficiaryLabel: item.beneficiaryLabel,
    beneficiaryType: item.beneficiaryType,
    assignment:
      item.assignmentKind === 'FIXED_MINOR_UNITS'
        ? {
            kind: 'FIXED_MINOR_UNITS' as const,
            amountMinorUnits: parseMinorUnits(
              item.amount,
              `wasiyyah[${index}].assignment.amountMinorUnits`,
              issues
            ),
          }
        : {
            kind: 'POST_DEBT_FRACTION' as const,
            fraction: parseFraction(
              item.fractionNumerator,
              item.fractionDenominator,
              `wasiyyah[${index}].assignment.fraction`,
              issues
            ),
          },
  }));

  return {
    input: {
      currency: form.currency,
      assets,
      securedClaims,
      funeralExpensesMinorUnits: parseMinorUnits(
        form.funeralExpenses,
        'funeralExpensesMinorUnits',
        issues
      ),
      debts,
      wasiyyah,
      heirConsent: form.heirConsent,
      survivingHeirsStatus: form.survivingHeirsStatus,
      hasDisputedDebtPriority: form.hasDisputedDebtPriority,
    },
    issues: Object.freeze(issues),
  };
}
