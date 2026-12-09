import { HEIR_DEFINITIONS } from '@/domain';
import type {
  DeceasedGender,
  EligibilityRecord,
  HeirId,
  HeirInputEntry,
  SpecialCaseFlags,
} from '@/domain';
import { evaluateEligibility } from './evaluator';
import { DEFAULT_SPECIAL_CASE_FLAGS } from './types';
import type {
  DynamicEligibilitySnapshot,
  EligibilityTreeNode,
  RelativeMutationInput,
} from './types';

function entryKey(heirId: HeirId, depth?: number): string {
  const def = HEIR_DEFINITIONS[heirId];
  return def.supportsDepth ? `${heirId}:${depth ?? 2}` : heirId;
}

function normalizeEntry(entry: HeirInputEntry): HeirInputEntry {
  const def = HEIR_DEFINITIONS[entry.heirId];
  if (def.supportsDepth) {
    return Object.freeze({
      heirId: entry.heirId,
      count: entry.count,
      depth: entry.depth ?? 2,
      ...(entry.impediments ? { impediments: entry.impediments } : {}),
    });
  }
  return Object.freeze({
    heirId: entry.heirId,
    count: entry.count,
    ...(entry.impediments ? { impediments: entry.impediments } : {}),
  });
}

function buildFamilyTreeNodes(
  deceasedGender: DeceasedGender,
  entries: readonly HeirInputEntry[],
  records: readonly EligibilityRecord[]
): readonly EligibilityTreeNode[] {
  const recordByKey = new Map<string, EligibilityRecord>();
  for (const record of records) {
    recordByKey.set(entryKey(record.heirId, record.depth), record);
  }

  const extraDepthEntriesByHeir = new Map<HeirId, HeirInputEntry[]>();
  for (const entry of entries) {
    const def = HEIR_DEFINITIONS[entry.heirId];
    if (def.supportsDepth) {
      const list = extraDepthEntriesByHeir.get(entry.heirId) ?? [];
      list.push(entry);
      extraDepthEntriesByHeir.set(entry.heirId, list);
    }
  }

  const nodes: EligibilityTreeNode[] = [];
  const definitions = Object.values(HEIR_DEFINITIONS);

  for (const def of definitions) {
    if (
      def.requiredDeceasedGender !== null &&
      def.requiredDeceasedGender !== deceasedGender
    ) {
      continue;
    }

    if (def.supportsDepth) {
      const activeForHeir = extraDepthEntriesByHeir.get(def.id) ?? [];
      if (activeForHeir.length === 0) {
        nodes.push(
          Object.freeze({
            heirId: def.id,
            depth: 2,
            englishName: def.englishName,
            arabicName: def.arabicName,
            transliteration: def.transliteration,
            primaryTier: def.primaryTier,
            category: def.category,
            count: 0,
            isSelected: false,
            isEligible: false,
            status: 'UNSELECTED',
            record: null,
          })
        );
      } else {
        const sorted = [...activeForHeir].sort(
          (a, b) => (a.depth ?? 2) - (b.depth ?? 2)
        );
        for (const activeEntry of sorted) {
          const d = activeEntry.depth ?? 2;
          const record = recordByKey.get(entryKey(def.id, d)) ?? null;
          nodes.push(
            Object.freeze({
              heirId: def.id,
              depth: d,
              englishName: def.englishName,
              arabicName: def.arabicName,
              transliteration: def.transliteration,
              primaryTier: def.primaryTier,
              category: def.category,
              count: activeEntry.count,
              isSelected: true,
              isEligible: record?.isEligible ?? false,
              status: record?.status ?? 'UNSELECTED',
              record,
            })
          );
        }
      }
      continue;
    }

    const record = recordByKey.get(def.id) ?? null;
    nodes.push(
      Object.freeze({
        heirId: def.id,
        englishName: def.englishName,
        arabicName: def.arabicName,
        transliteration: def.transliteration,
        primaryTier: def.primaryTier,
        category: def.category,
        count: record?.inputCount ?? 0,
        isSelected: record !== null,
        isEligible: record?.isEligible ?? false,
        status: record?.status ?? 'UNSELECTED',
        record,
      })
    );
  }

  return Object.freeze(nodes);
}

/**
 * Creates an immutable DynamicEligibilitySnapshot containing:
 * - all active relatives (including blocked Mahjub / Mahrum / Safeguard claimants),
 * - evaluated EligibilityReport,
 * - gender-contextualized familyTreeNodes.
 */
export function createEligibilitySnapshot(
  deceasedGender: DeceasedGender,
  initialEntries: readonly HeirInputEntry[] = [],
  specialCases: SpecialCaseFlags = DEFAULT_SPECIAL_CASE_FLAGS
): DynamicEligibilitySnapshot {
  // Validate via evaluateEligibility first (throws EligibilityEngineError if malformed),
  // then strip count === 0 placeholders while preserving all count > 0 relatives.
  const report = evaluateEligibility(deceasedGender, initialEntries, specialCases);
  const activeEntries = Object.freeze(
    initialEntries.filter((e) => e.count > 0).map(normalizeEntry)
  );
  const familyTreeNodes = buildFamilyTreeNodes(
    deceasedGender,
    activeEntries,
    report.records
  );

  return Object.freeze({
    deceasedGender,
    entries: activeEntries,
    specialCases: Object.freeze({ ...specialCases }),
    report,
    familyTreeNodes,
  });
}

/**
 * Updates a relative's count (or adds/removes them) and immediately recalculates
 * eligibility across all relatives while retaining blocked relatives in the tree.
 */
export function setRelativeCount(
  snapshot: DynamicEligibilitySnapshot,
  mutation: RelativeMutationInput
): DynamicEligibilitySnapshot {
  const def = HEIR_DEFINITIONS[mutation.heirId];
  const targetKey = def
    ? entryKey(mutation.heirId, mutation.depth)
    : `${mutation.heirId}`;

  const nextEntries: HeirInputEntry[] = [];
  let replaced = false;

  for (const existing of snapshot.entries) {
    if (entryKey(existing.heirId, existing.depth) === targetKey) {
      replaced = true;
      if (mutation.count !== 0) {
        nextEntries.push({
          heirId: mutation.heirId,
          count: mutation.count,
          ...(mutation.depth !== undefined ? { depth: mutation.depth } : {}),
          ...(mutation.impediments !== undefined
            ? { impediments: mutation.impediments }
            : {}),
        });
      }
    } else {
      nextEntries.push(existing);
    }
  }

  if (!replaced && mutation.count !== 0) {
    nextEntries.push({
      heirId: mutation.heirId,
      count: mutation.count,
      ...(mutation.depth !== undefined ? { depth: mutation.depth } : {}),
      ...(mutation.impediments !== undefined
        ? { impediments: mutation.impediments }
        : {}),
    });
  }

  return createEligibilitySnapshot(
    snapshot.deceasedGender,
    nextEntries,
    snapshot.specialCases
  );
}

/**
 * Removes a relative from the active family tree and recalculates eligibility.
 */
export function removeRelative(
  snapshot: DynamicEligibilitySnapshot,
  heirId: HeirId,
  depth?: number
): DynamicEligibilitySnapshot {
  return setRelativeCount(snapshot, { heirId, count: 0, depth });
}

/**
 * Switches deceased gender, clearing any incompatible spouse entry and recalculating.
 */
export function setDeceasedGender(
  snapshot: DynamicEligibilitySnapshot,
  deceasedGender: DeceasedGender
): DynamicEligibilitySnapshot {
  const filteredEntries = snapshot.entries.filter((entry) => {
    const def = HEIR_DEFINITIONS[entry.heirId];
    return (
      def.requiredDeceasedGender === null ||
      def.requiredDeceasedGender === deceasedGender
    );
  });

  return createEligibilitySnapshot(
    deceasedGender,
    filteredEntries,
    snapshot.specialCases
  );
}

/**
 * Updates special-case screening flags and recalculates safeguards immediately.
 */
export function setSpecialCases(
  snapshot: DynamicEligibilitySnapshot,
  patch: Partial<SpecialCaseFlags>
): DynamicEligibilitySnapshot {
  return createEligibilitySnapshot(
    snapshot.deceasedGender,
    snapshot.entries,
    { ...snapshot.specialCases, ...patch }
  );
}
