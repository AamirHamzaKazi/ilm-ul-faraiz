import { HEIR_DEFINITIONS } from '@/domain';
import type {
  DeceasedGender,
  HeirId,
  HeirImpedimentFlags,
  HeirInputEntry,
  SpecialCaseFlags,
} from '@/domain';
import { DEFAULT_SPECIAL_CASE_FLAGS } from '@/modules/eligibility-engine';
import {
  DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
  SPECIAL_CASE_FLAG_KEYS,
} from './special-circumstance-types';
import type { SpecialCircumstanceDetails } from './special-circumstance-types';

export const SESSION_DRAFT_KEY = 'ilm-ul-faraiz-workflow-v1';

export type SiblingDescendantPath =
  | 'fullSister'
  | 'consanguineSister'
  | 'uterineSibling'
  | 'unclassified';

export type AuntUncleClaimantPath =
  | 'maternalUncleOrAunt'
  | 'paternalAunt'
  | 'unclassified';

export interface RelationshipPathEntry<Path extends string = string> {
  readonly path: Path;
  readonly depth: number;
  readonly count: number;
}

export interface RelationshipPathCounts {
  readonly siblingDescendants: readonly RelationshipPathEntry<SiblingDescendantPath>[];
  readonly auntUncleClaimants: readonly RelationshipPathEntry<AuntUncleClaimantPath>[];
}

export const DEFAULT_RELATIONSHIP_PATH_COUNTS: RelationshipPathCounts =
  Object.freeze({
    siblingDescendants: Object.freeze([]),
    auntUncleClaimants: Object.freeze([]),
  });

export interface WorkflowDraft {
  readonly version: 5;
  readonly deceasedGender: DeceasedGender;
  readonly estateLabel: string;
  readonly specialCases: SpecialCaseFlags;
  readonly specialCircumstanceDetails: SpecialCircumstanceDetails;
  readonly wasiyyah: {
    readonly hasUniversalWaqfBequest: boolean;
  };
  readonly heirs: readonly HeirInputEntry[];
  readonly relationshipPaths: RelationshipPathCounts;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSpecialCaseFlags(value: unknown): value is SpecialCaseFlags {
  return (
    isRecord(value) &&
    SPECIAL_CASE_FLAG_KEYS.every((key) => typeof value[key] === 'boolean')
  );
}

function isSpecialCircumstanceDetails(
  value: unknown
): value is SpecialCircumstanceDetails {
  return (
    isRecord(value) &&
    Object.keys(DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS).every(
      (key) => typeof value[key] === 'string'
    )
  );
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isHeirId(value: unknown): value is HeirId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(HEIR_DEFINITIONS, value)
  );
}

function isImpedimentFlags(value: unknown): value is HeirImpedimentFlags {
  return (
    isRecord(value) &&
    isNonNegativeInteger(value.differenceOfReligionCount) &&
    isNonNegativeInteger(value.directUnlawfulHomicideCount) &&
    (value.disputedHomicideCount === undefined ||
      isNonNegativeInteger(value.disputedHomicideCount))
  );
}

function isHeirInputEntry(value: unknown): value is HeirInputEntry {
  if (
    !isRecord(value) ||
    !isHeirId(value.heirId) ||
    !isNonNegativeInteger(value.count)
  ) {
    return false;
  }

  const definition = HEIR_DEFINITIONS[value.heirId];
  if (
    (definition.supportsDepth &&
      value.depth !== undefined &&
      (typeof value.depth !== 'number' ||
        !Number.isInteger(value.depth) ||
        value.depth < 2)) ||
    (!definition.supportsDepth && value.depth !== undefined) ||
    (value.impediments !== undefined && !isImpedimentFlags(value.impediments))
  ) {
    return false;
  }

  return true;
}

function isPathEntries<Path extends string>(
  value: unknown,
  allowedPaths: readonly Path[]
): value is readonly RelationshipPathEntry<Path>[] {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every(
    (entry) =>
      isRecord(entry) &&
      allowedPaths.includes(entry.path as Path) &&
      isNonNegativeInteger(entry.depth) &&
      entry.depth >= 2 &&
      isNonNegativeInteger(entry.count)
  );
}

function isRelationshipPathCounts(
  value: unknown
): value is RelationshipPathCounts {
  return (
    isRecord(value) &&
    isPathEntries(value.siblingDescendants, [
      'fullSister',
      'consanguineSister',
      'uterineSibling',
      'unclassified',
    ] as const) &&
    isPathEntries(value.auntUncleClaimants, [
      'maternalUncleOrAunt',
      'paternalAunt',
      'unclassified',
    ] as const)
  );
}

function pathCountsMatchHeirs(
  entries: readonly RelationshipPathEntry[],
  heirs: readonly HeirInputEntry[],
  heirId: HeirId
): boolean {
  const depths = new Set([
    ...entries.map((entry) => entry.depth),
    ...heirs
      .filter((entry) => entry.heirId === heirId)
      .map((entry) => entry.depth ?? 2),
  ]);
  return [...depths].every((depth) => {
    const pathCount = entries
      .filter((entry) => entry.depth === depth)
      .reduce((total, entry) => total + entry.count, 0);
    const heirCount = heirs
      .filter(
        (entry) =>
          entry.heirId === heirId && (entry.depth ?? 2) === depth
      )
      .reduce((total, entry) => total + entry.count, 0);
    return pathCount === heirCount;
  });
}

function migrateRelationshipPaths(
  heirs: readonly HeirInputEntry[]
): RelationshipPathCounts {
  return {
    siblingDescendants: heirs
      .filter(
        (entry) => entry.heirId === 'sisters_or_non_agnatic_siblings_child'
      )
      .map((entry) => ({
        path: 'unclassified',
        depth: entry.depth ?? 2,
        count: entry.count,
      })),
    auntUncleClaimants: heirs
      .filter(
        (entry) =>
          entry.heirId === 'maternal_uncle_aunt_or_paternal_aunt'
      )
      .map((entry) => ({
        path: 'unclassified',
        depth: entry.depth ?? 2,
        count: entry.count,
      })),
  };
}

export function restoreWorkflowDraft(value: unknown): WorkflowDraft | null {
  if (
    !isRecord(value) ||
    (value.version !== 1 &&
      value.version !== 2 &&
      value.version !== 3 &&
      value.version !== 4 &&
      value.version !== 5) ||
    (value.deceasedGender !== 'male' && value.deceasedGender !== 'female') ||
    typeof value.estateLabel !== 'string' ||
    !isSpecialCaseFlags(value.specialCases)
  ) {
    return null;
  }

  const savedSpecialCases = value.specialCases;
  const hasLegacyWaqfFlag = savedSpecialCases.waqfUniversalBequest;
  const specialCircumstanceDetails =
    value.version >= 2 ? value.specialCircumstanceDetails : null;
  const wasiyyah = value.version >= 2 ? value.wasiyyah : null;
  const heirs = value.version >= 3 ? value.heirs : [];
  const relationshipPaths =
    value.version === 5 ? value.relationshipPaths : null;

  if (
    (value.version >= 2 &&
      (!isSpecialCircumstanceDetails(specialCircumstanceDetails) ||
        !isRecord(wasiyyah) ||
        typeof wasiyyah.hasUniversalWaqfBequest !== 'boolean')) ||
    !Array.isArray(heirs) ||
    !heirs.every(isHeirInputEntry) ||
    (value.version === 5 &&
      (!isRelationshipPathCounts(relationshipPaths) ||
        !pathCountsMatchHeirs(
          relationshipPaths.siblingDescendants,
          heirs,
          'sisters_or_non_agnatic_siblings_child'
        ) ||
        !pathCountsMatchHeirs(
          relationshipPaths.auntUncleClaimants,
          heirs,
          'maternal_uncle_aunt_or_paternal_aunt'
        )))
  ) {
    return null;
  }

  return {
    version: 5,
    deceasedGender: value.deceasedGender,
    estateLabel: value.estateLabel,
    specialCases: {
      ...DEFAULT_SPECIAL_CASE_FLAGS,
      ...savedSpecialCases,
      waqfUniversalBequest: false,
    },
    specialCircumstanceDetails:
      value.version >= 2 &&
      isSpecialCircumstanceDetails(specialCircumstanceDetails)
        ? specialCircumstanceDetails
        : DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
    wasiyyah: {
      hasUniversalWaqfBequest:
        value.version >= 2 && isRecord(wasiyyah)
          ? wasiyyah.hasUniversalWaqfBequest === true
          : hasLegacyWaqfFlag,
    },
    heirs,
    relationshipPaths:
      value.version === 5 && isRelationshipPathCounts(relationshipPaths)
        ? relationshipPaths
        : migrateRelationshipPaths(heirs),
  };
}

export function createWorkflowDraft(
  input: Omit<WorkflowDraft, 'version' | 'relationshipPaths'> & {
    readonly relationshipPaths?: RelationshipPathCounts;
  }
): WorkflowDraft {
  const relationshipPaths =
    input.relationshipPaths ?? migrateRelationshipPaths(input.heirs);
  return {
    version: 5,
    ...input,
    estateLabel: input.estateLabel.trim(),
    specialCases: {
      ...input.specialCases,
      waqfUniversalBequest: false,
    },
    specialCircumstanceDetails: { ...input.specialCircumstanceDetails },
    wasiyyah: { ...input.wasiyyah },
    relationshipPaths: {
      siblingDescendants: relationshipPaths.siblingDescendants.map((entry) => ({
        ...entry,
      })),
      auntUncleClaimants: relationshipPaths.auntUncleClaimants.map((entry) => ({
        ...entry,
      })),
    },
    heirs: input.heirs.map((heir) => ({
      ...heir,
      ...(heir.impediments ? { impediments: { ...heir.impediments } } : {}),
    })),
  };
}
