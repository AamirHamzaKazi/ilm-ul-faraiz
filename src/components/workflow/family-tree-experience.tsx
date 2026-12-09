'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { EightFoldStar } from '@/components/welcome/geometric-pattern';
import { ExhibitionHeaderBar } from '@/components/welcome/exhibition-credit';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { HEIR_DEFINITIONS } from '@/domain';
import type {
  DeceasedGender,
  EligibilityReport,
  HeirId,
  HeirImpedimentFlags,
  HeirInputEntry,
} from '@/domain';
import {
  createEligibilitySnapshot,
  EligibilityEngineError,
  setRelativeCount,
} from '@/modules/eligibility-engine';
import type {
  DynamicEligibilitySnapshot,
  EligibilityTreeNode,
} from '@/modules/eligibility-engine';
import { ESTATE_FORM_DRAFT_KEY } from './estate-form-state';
import {
  DEFAULT_RELATIONSHIP_PATH_COUNTS,
  restoreWorkflowDraft,
  SESSION_DRAFT_KEY,
} from './workflow-draft';
import type {
  AuntUncleClaimantPath,
  RelationshipPathCounts,
  SiblingDescendantPath,
  WorkflowDraft,
} from './workflow-draft';
import { FamilyTreeGraph } from './family-tree-graph';

const IMPEDIMENT_FIELDS: readonly {
  readonly key: keyof HeirImpedimentFlags;
  readonly label: string;
}[] = [
  { key: 'differenceOfReligionCount', label: 'Difference of religion' },
  { key: 'directUnlawfulHomicideCount', label: 'Direct unlawful homicide' },
  { key: 'disputedHomicideCount', label: 'Disputed homicide circumstances' },
];

const EMPTY_IMPEDIMENTS: HeirImpedimentFlags = {
  differenceOfReligionCount: 0,
  directUnlawfulHomicideCount: 0,
  disputedHomicideCount: 0,
};

type NodeIdentity = {
  readonly heirId: HeirId;
  readonly depth?: number;
};

function getNodeKey(node: NodeIdentity): string {
  return node.depth === undefined
    ? node.heirId
    : `${node.heirId}:${node.depth}`;
}

type SelectedNode = {
  readonly key: string;
  readonly heirId: HeirId;
  readonly depth?: number;
  readonly displayLabel?: string;
};

type RelationshipPathGroup = keyof RelationshipPathCounts;
type RelationshipPathKey = SiblingDescendantPath | AuntUncleClaimantPath;

function getStatusLabel(status: EligibilityTreeNode['status']): string {
  switch (status) {
    case 'ELIGIBLE_FARD':
      return 'Fard';
    case 'ELIGIBLE_ASABAH':
      return 'Asabah';
    case 'ELIGIBLE_DUAL':
      return 'Fard + Asabah';
    case 'ELIGIBLE_RADD':
      return 'Radd';
    case 'MAHJUB_NUQSAN':
      return 'Reduced · Nuqsan';
    case 'MAHJUB_HIRMAN':
      return 'Blocked · Hirman';
    case 'MAHRUM':
      return 'Barred · Mahrum';
    case 'RESIDUE_EXHAUSTED':
      return 'No residue';
    case 'SAFEGUARD_BLOCKED':
      return 'Scholar review';
    default:
      return 'Not selected';
  }
}

function getStatusClass(status: EligibilityTreeNode['status']): string {
  switch (status) {
    case 'ELIGIBLE_FARD':
    case 'ELIGIBLE_ASABAH':
    case 'ELIGIBLE_DUAL':
    case 'ELIGIBLE_RADD':
      return 'border-ilf-gold/50 text-ilf-gold';
    case 'MAHJUB_NUQSAN':
    case 'SAFEGUARD_BLOCKED':
      return 'border-ilf-gold/40 text-ilf-ivory';
    case 'MAHJUB_HIRMAN':
    case 'MAHRUM':
      return 'border-ilf-olive text-ilf-grey';
    default:
      return 'border-ilf-olive/40 text-ilf-grey';
  }
}

function getDepthRows(
  snapshot: DynamicEligibilitySnapshot
): Record<string, readonly number[]> {
  const rows: Record<string, readonly number[]> = {};
  for (const definition of Object.values(HEIR_DEFINITIONS)) {
    if (!definition.supportsDepth) {
      continue;
    }
    const activeDepths = snapshot.entries
      .filter((entry) => entry.heirId === definition.id)
      .map((entry) => entry.depth ?? 2);
    rows[definition.id] = [...new Set([2, ...activeDepths])].sort(
      (a, b) => a - b
    );
  }
  return rows;
}

function findEntry(
  entries: readonly HeirInputEntry[],
  node: NodeIdentity
): HeirInputEntry | undefined {
  return entries.find(
    (entry) =>
      entry.heirId === node.heirId &&
      (HEIR_DEFINITIONS[entry.heirId].supportsDepth
        ? (entry.depth ?? 2) === (node.depth ?? 2)
        : true)
  );
}

function getTreeNode(
  snapshot: DynamicEligibilitySnapshot,
  heirId: HeirId,
  depth?: number
): EligibilityTreeNode {
  const definition = HEIR_DEFINITIONS[heirId];
  const targetDepth = definition.supportsDepth ? (depth ?? 2) : undefined;
  const found = snapshot.familyTreeNodes.find(
    (node) => node.heirId === heirId && node.depth === targetDepth
  );
  if (found) {
    return found;
  }

  return {
    heirId,
    ...(targetDepth !== undefined ? { depth: targetDepth } : {}),
    englishName: definition.englishName,
    arabicName: definition.arabicName,
    transliteration: definition.transliteration,
    primaryTier: definition.primaryTier,
    category: definition.category,
    count: 0,
    isSelected: false,
    isEligible: false,
    status: 'UNSELECTED',
    record: null,
  };
}

function getClaimantCount(records: EligibilityReport['eligibleHeirs']): number {
  return records.reduce((sum, record) => sum + record.eligibleCount, 0);
}

function getBlockedClaimantCount(
  records: EligibilityReport['blockedHeirs']
): number {
  return records.reduce((sum, record) => sum + record.unimpededCount, 0);
}

function RelativeNodeCard({
  node,
  impediments,
  selected,
  onInspect,
  onCountChange,
  onImpedimentChange,
}: {
  readonly node: EligibilityTreeNode;
  readonly impediments: HeirImpedimentFlags;
  readonly selected: boolean;
  readonly onInspect: (node: EligibilityTreeNode) => void;
  readonly onCountChange: (node: EligibilityTreeNode, count: number) => void;
  readonly onImpedimentChange: (
    node: EligibilityTreeNode,
    field: keyof HeirImpedimentFlags,
    count: number
  ) => void;
}) {
  const instanceId = useId().replaceAll(':', '');
  const definition = HEIR_DEFINITIONS[node.heirId];
  const impedimentCount =
    impediments.differenceOfReligionCount +
    impediments.directUnlawfulHomicideCount +
    (impediments.disputedHomicideCount ?? 0);
  const canRemove =
    node.count > 0 && (node.count === 1 || impedimentCount < node.count);
  const displayName =
    node.depth === undefined
      ? definition.englishName
      : `${definition.englishName} · Generation ${node.depth}`;
  const fieldsetId = `impediments-${instanceId}`;

  return (
    <article
      className={`min-w-0 border bg-ilf-deep p-3 transition-colors sm:p-4 ${
        selected
          ? 'border-ilf-gold'
          : node.status === 'MAHJUB_HIRMAN' || node.status === 'MAHRUM'
            ? 'border-dashed border-ilf-olive'
            : 'border-ilf-olive/40'
      }`}
    >
      <button
        type="button"
        onClick={() => onInspect(node)}
        aria-pressed={selected}
        className="block min-h-11 w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
      >
        <span lang="ar" dir="rtl" className="block font-arabic text-lg text-ilf-gold">
          {node.arabicName}
        </span>
        <span className="mt-1 block text-sm font-medium leading-snug text-ilf-ivory">
          {displayName}
        </span>
        <span className="mt-1 block text-xs text-ilf-grey">
          {node.transliteration}
        </span>
        {node.count > 0 ? (
          <span
            className={`mt-3 inline-flex min-h-7 items-center border px-2 text-[11px] font-medium ${getStatusClass(node.status)}`}
          >
            {getStatusLabel(node.status)}
          </span>
        ) : definition.safeguardBlocker ? (
          <span className="mt-3 inline-flex min-h-7 items-center border border-ilf-gold/40 px-2 text-[11px] text-ilf-gold">
            Scholarly safeguard
          </span>
        ) : null}
      </button>

      <div
        role="group"
        aria-label={`${displayName} count`}
        className="mt-3 flex items-center justify-between gap-2"
      >
        <span className="text-xs text-ilf-grey">Living relatives</span>
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            aria-label={`Remove one ${displayName}`}
            onClick={() => onCountChange(node, node.count - 1)}
            disabled={!canRemove}
            className="flex size-12 items-center justify-center border border-ilf-olive/60 text-lg text-ilf-ivory hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>
          <output
            aria-live="polite"
            className="min-w-6 text-center text-base font-semibold tabular-nums text-ilf-ivory"
          >
            {node.count}
          </output>
          <button
            type="button"
            aria-label={`Add one ${displayName}`}
            onClick={() => onCountChange(node, node.count + 1)}
            disabled={node.count >= definition.maxCount}
            className="flex size-12 items-center justify-center border border-ilf-gold text-lg text-ilf-gold hover:bg-ilf-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      {node.count > 0 ? (
        <details className="mt-3 border-t border-ilf-olive/30 pt-2">
          <summary className="min-h-10 cursor-pointer py-2 text-xs font-medium text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold">
            Record impediments
          </summary>
          <p className="mb-2 text-xs leading-relaxed text-ilf-grey">
            Enter affected claimant counts only. Disputed circumstances trigger
            scholarly review.
          </p>
          <div className="space-y-2">
            {IMPEDIMENT_FIELDS.map(({ key, label }) => (
              <label
                key={key}
                htmlFor={`${fieldsetId}-${key}`}
                className="flex items-center justify-between gap-3 text-xs text-ilf-ivory"
              >
                <span>{label}</span>
                <input
                  id={`${fieldsetId}-${key}`}
                  type="number"
                  min={0}
                  max={node.count}
                  step={1}
                  inputMode="numeric"
                  value={impediments[key] ?? 0}
                  onChange={(event) =>
                    onImpedimentChange(
                      node,
                      key,
                      event.currentTarget.value === ''
                        ? 0
                        : Number(event.currentTarget.value)
                    )
                  }
                  className="min-h-11 w-16 border border-ilf-olive/50 bg-ilf-midnight px-2 text-center text-sm tabular-nums text-ilf-ivory focus:border-ilf-gold focus:outline-2 focus:outline-offset-2 focus:outline-ilf-gold"
                />
              </label>
            ))}
          </div>
        </details>
      ) : null}
    </article>
  );
}

function RelativeNodes({
  heirIds,
  snapshot,
  depthRows,
  selectedNodeKey,
  compact = false,
  onInspect,
  onCountChange,
  onImpedimentChange,
}: {
  readonly heirIds: readonly HeirId[];
  readonly snapshot: DynamicEligibilitySnapshot;
  readonly depthRows: Record<string, readonly number[]>;
  readonly selectedNodeKey: string | null;
  readonly compact?: boolean;
  readonly onInspect: (node: EligibilityTreeNode) => void;
  readonly onCountChange: (node: EligibilityTreeNode, count: number) => void;
  readonly onImpedimentChange: (
    node: EligibilityTreeNode,
    field: keyof HeirImpedimentFlags,
    count: number
  ) => void;
}) {
  return (
    <div
      className={`grid min-w-0 grid-cols-1 gap-2 ${
        compact ? '' : 'sm:grid-cols-2'
      }`}
    >
      {heirIds.flatMap((heirId) => {
        const definition = HEIR_DEFINITIONS[heirId];
        const depths = definition.supportsDepth
          ? (depthRows[heirId] ?? [2])
          : [undefined];

        return depths.map((depth) => {
          const node = getTreeNode(snapshot, heirId, depth);
          const entry = findEntry(snapshot.entries, node);
          return (
            <RelativeNodeCard
              key={getNodeKey(node)}
              node={node}
              impediments={entry?.impediments ?? EMPTY_IMPEDIMENTS}
              selected={selectedNodeKey === getNodeKey(node)}
              onInspect={onInspect}
              onCountChange={onCountChange}
              onImpedimentChange={onImpedimentChange}
            />
          );
        });
      })}
    </div>
  );
}

function DeceasedRoot({
  gender,
  estateLabel,
  selectedCount,
}: {
  readonly gender: DeceasedGender;
  readonly estateLabel: string;
  readonly selectedCount: number;
}) {
  return (
    <div className="relative mx-auto flex min-h-28 w-full max-w-[18rem] flex-col items-center justify-center border border-ilf-gold/70 bg-ilf-deep px-4 py-4 text-center shadow-[0_0_0_5px_rgba(240,213,138,0.06)]">
      <span
        aria-hidden="true"
        className="absolute -inset-1 border border-ilf-gold/30"
      />
      <span lang="ar" dir="rtl" className="font-arabic text-lg text-ilf-gold">
        {gender === 'male' ? 'المتوفى' : 'المتوفاة'}
      </span>
      <span className="mt-1 text-sm font-semibold text-ilf-ivory">
        Deceased
      </span>
      {estateLabel ? (
        <span className="mt-1 max-w-full truncate text-xs text-ilf-grey">
          {estateLabel}
        </span>
      ) : null}
      <span className="mt-2 text-xs text-ilf-grey">
        {selectedCount} {selectedCount === 1 ? 'relative' : 'relatives'} added
      </span>
    </div>
  );
}

function BranchHeading({
  title,
  note,
}: {
  readonly title: string;
  readonly note?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="font-display text-lg font-medium text-ilf-ivory">
        {title}
      </h2>
      {note ? (
        <p className="mt-1 text-xs leading-relaxed text-ilf-grey">{note}</p>
      ) : null}
    </div>
  );
}

function EligibilitySummary({
  report,
}: {
  readonly report: EligibilityReport;
}) {
  const eligible = getClaimantCount(report.eligibleHeirs);
  const blocked = getBlockedClaimantCount(report.blockedHeirs);
  const reduced = getClaimantCount(report.reducedHeirs);
  const barred = report.mahrumClaimants.reduce(
    (sum, record) => sum + record.mahrumCount,
    0
  );

  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { label: 'Eligible', count: eligible },
        { label: 'Reduced', count: reduced },
        { label: 'Blocked', count: blocked },
        { label: 'Barred', count: barred },
      ].map(({ label, count }) => (
        <div
          key={label}
          className="border-b border-ilf-olive/30 px-2 py-2"
        >
          <span className="block text-xs text-ilf-grey">{label}</span>
          <span className="mt-1 block text-lg font-semibold tabular-nums text-ilf-ivory">
            {count}
          </span>
        </div>
      ))}
    </div>
  );
}

function InspectorContent({
  report,
  selectedNode,
  selectedLabel,
}: {
  readonly report: EligibilityReport;
  readonly selectedNode: EligibilityTreeNode | null;
  readonly selectedLabel?: string;
}) {
  const record = selectedNode?.record ?? null;

  return (
    <div className="space-y-5">
      <section>
        <h2 className="font-display text-lg font-medium text-ilf-ivory">
          Eligibility overview
        </h2>
        <EligibilitySummary report={report} />
      </section>

      {report.hasBlockingSafeguard ? (
        <section
          aria-label="Scholarly review safeguards"
          className="border border-ilf-gold/70 bg-ilf-midnight p-4"
        >
          <h2 className="text-sm font-semibold text-ilf-gold">
            Scholarly review required
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ilf-ivory">
            This family tree includes unresolved rules. The application will
            not infer shares for a blocked case.
          </p>
          <ul className="mt-3 space-y-3">
            {report.safeguardNotices
              .filter((notice) => notice.requiresScholarReferral)
              .map((notice) => (
                <li key={`${notice.code}-${notice.title}`}>
                  <p className="text-xs font-semibold text-ilf-gold">
                    {notice.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ilf-grey">
                    {notice.message}
                  </p>
                  <p className="mt-1 break-words text-[11px] text-ilf-grey/80">
                    {notice.code}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      <section className="border-t border-ilf-olive/40 pt-4">
        <h2 className="font-display text-lg font-medium text-ilf-ivory">
          {selectedNode ? 'Relative details' : 'Inspect a relative'}
        </h2>
        {selectedNode ? (
          <div className="mt-3 space-y-3">
            <p lang="ar" dir="rtl" className="font-arabic text-xl text-ilf-gold">
              {selectedNode.arabicName}
            </p>
            <p className="text-sm font-medium text-ilf-ivory">
              {selectedLabel ?? selectedNode.englishName}
              {selectedNode.depth !== undefined
                ? ` · Generation ${selectedNode.depth}`
                : ''}
            </p>
            <p className="text-xs text-ilf-grey">
              {getStatusLabel(selectedNode.status)}
            </p>
            {record ? (
              <>
                <p className="text-sm leading-relaxed text-ilf-ivory">
                  {record.reasonEnglish}
                </p>
                {record.blockedOrReducedBy.length > 0 ? (
                  <p className="text-xs leading-relaxed text-ilf-grey">
                    Blocked or reduced by:{' '}
                    {record.blockedOrReducedBy
                      .map((heirId) => HEIR_DEFINITIONS[heirId].englishName)
                      .join(', ')}
                  </p>
                ) : null}
                {record.ruleIds.length > 0 ? (
                  <p className="break-words text-xs text-ilf-gold">
                    Rules: {record.ruleIds.join(', ')}
                  </p>
                ) : null}
                {record.sourceReferences.length > 0 ? (
                  <div>
                    <p className="text-xs font-medium text-ilf-ivory">
                      Source references
                    </p>
                    <ul className="mt-1 space-y-1">
                      {record.sourceReferences.map((source) => (
                        <li
                          key={source}
                          className="break-words text-xs text-ilf-grey"
                        >
                          {source}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-sm leading-relaxed text-ilf-grey">
                This relative has not been added to the family tree yet.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
            Select a relative node to see the eligibility result, explanation,
            rule identifiers, and available source references.
          </p>
        )}
      </section>
    </div>
  );
}

function MobileBranch({
  title,
  note,
  open,
  children,
}: {
  readonly title: string;
  readonly note?: string;
  readonly open?: boolean;
  readonly children: React.ReactNode;
}) {
  return (
    <details
      open={open}
      className="relative border-l-2 border-ilf-olive/60 pl-4"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-semibold text-ilf-ivory">
            {title}
          </span>
          {note ? (
            <span className="mt-1 block text-xs text-ilf-grey">{note}</span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="text-lg text-ilf-gold"
        >
          +
        </span>
      </summary>
      <div className="space-y-4 pb-4">{children}</div>
    </details>
  );
}

export function FamilyTreeExperience() {
  const [draft, setDraft] = useState<WorkflowDraft | null>(null);
  const [snapshot, setSnapshot] =
    useState<DynamicEligibilitySnapshot | null>(null);
  const [depthRows, setDepthRows] = useState<Record<string, readonly number[]>>(
    {}
  );
  const [selection, setSelection] = useState<SelectedNode | null>(null);
  const [loadError, setLoadError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [inputError, setInputError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let savedDraft: string | null;
    try {
      savedDraft = window.sessionStorage.getItem(SESSION_DRAFT_KEY);
    } catch {
      setLoadError(
        'This browser could not access the saved session. Return to deceased details and try again.'
      );
      setLoading(false);
      return;
    }

    if (!savedDraft) {
      setLoadError(
        'Start with the deceased’s details before building the family tree.'
      );
      setLoading(false);
      return;
    }

    let parsedDraft: unknown;
    try {
      parsedDraft = JSON.parse(savedDraft);
    } catch {
      setLoadError(
        'The saved session could not be read. Return to deceased details to replace it.'
      );
      setLoading(false);
      return;
    }

    const restoredDraft = restoreWorkflowDraft(parsedDraft);
    if (!restoredDraft) {
      setLoadError(
        'The saved session is incomplete or invalid. Return to deceased details and save it again.'
      );
      setLoading(false);
      return;
    }

    try {
      const initialSnapshot = createEligibilitySnapshot(
        restoredDraft.deceasedGender,
        restoredDraft.heirs,
        restoredDraft.specialCases
      );
      setDraft(restoredDraft);
      setSnapshot(initialSnapshot);
      setDepthRows(getDepthRows(initialSnapshot));
    } catch (error) {
      setLoadError(
        error instanceof EligibilityEngineError
          ? `The saved family tree is invalid: ${error.message}`
          : 'The saved family tree could not be evaluated. Return to deceased details and try again.'
      );
    }
    setLoading(false);
  }, []);

  function persistSnapshot(
    nextSnapshot: DynamicEligibilitySnapshot,
    relationshipPaths = draft?.relationshipPaths ??
      DEFAULT_RELATIONSHIP_PATH_COUNTS
  ) {
    if (!draft) {
      return;
    }

    const nextDraft: WorkflowDraft = {
      ...draft,
      version: 5,
      heirs: nextSnapshot.entries,
      relationshipPaths,
    };
    setSnapshot(nextSnapshot);
    setDraft(nextDraft);
    setInputError('');
    try {
      window.sessionStorage.setItem(
        SESSION_DRAFT_KEY,
        JSON.stringify(nextDraft)
      );
      setStorageError('');
    } catch {
      setStorageError(
        'Your family tree is updated on this screen but could not be saved in this browser session.'
      );
    }
  }

  function handlePathCountChange(
    group: RelationshipPathGroup,
    key: RelationshipPathKey,
    depth: number,
    count: number
  ) {
    if (
      !snapshot ||
      !draft ||
      !Number.isInteger(depth) ||
      depth < 2 ||
      !Number.isInteger(count) ||
      count < 0
    ) {
      setInputError('Relative counts must be non-negative whole numbers.');
      return;
    }

    let nextPaths: RelationshipPathCounts;
    let heirId: HeirId;

    if (
      group === 'siblingDescendants' &&
      (key === 'fullSister' ||
        key === 'consanguineSister' ||
        key === 'uterineSibling' ||
        key === 'unclassified')
    ) {
      const entries = draft.relationshipPaths.siblingDescendants.filter(
        (entry) => entry.path !== key || entry.depth !== depth
      );
      const updatedEntries =
        count > 0 ? [...entries, { path: key, depth, count }] : entries;
      nextPaths = {
        ...draft.relationshipPaths,
        siblingDescendants: updatedEntries,
      };
      heirId = 'sisters_or_non_agnatic_siblings_child';
    } else if (
      group === 'auntUncleClaimants' &&
      (key === 'maternalUncleOrAunt' ||
        key === 'paternalAunt' ||
        key === 'unclassified')
    ) {
      const entries = draft.relationshipPaths.auntUncleClaimants.filter(
        (entry) => entry.path !== key || entry.depth !== depth
      );
      const updatedEntries =
        count > 0 ? [...entries, { path: key, depth, count }] : entries;
      nextPaths = {
        ...draft.relationshipPaths,
        auntUncleClaimants: updatedEntries,
      };
      heirId = 'maternal_uncle_aunt_or_paternal_aunt';
    } else {
      setInputError('This relationship pathway is not supported.');
      return;
    }

    const nextDepths = new Set([
      ...snapshot.entries
        .filter((entry) => entry.heirId === heirId)
        .map((entry) => entry.depth ?? 2),
      ...nextPaths[group].map((entry) => entry.depth),
    ]);
    try {
      let nextSnapshot = snapshot;
      for (const relativeDepth of nextDepths) {
        const total = nextPaths[group]
          .filter((entry) => entry.depth === relativeDepth)
          .reduce((sum, entry) => sum + entry.count, 0);
        const existing = nextSnapshot.entries.find(
          (entry) =>
            entry.heirId === heirId &&
            (entry.depth ?? 2) === relativeDepth
        );
        nextSnapshot = setRelativeCount(nextSnapshot, {
          heirId,
          depth: relativeDepth,
          count: total,
          ...(existing?.impediments
            ? { impediments: existing.impediments }
            : {}),
        });
      }
      persistSnapshot(nextSnapshot, nextPaths);
    } catch (error) {
      setInputError(
        error instanceof EligibilityEngineError
          ? error.message
          : 'This relationship count could not be updated.'
      );
    }
  }

  function handleCountChange(node: EligibilityTreeNode, count: number) {
    if (!snapshot) {
      return;
    }

    const existing = findEntry(snapshot.entries, node);
    try {
      const nextSnapshot = setRelativeCount(snapshot, {
        heirId: node.heirId,
        count,
        ...(node.depth !== undefined ? { depth: node.depth } : {}),
        ...(existing?.impediments
          ? { impediments: existing.impediments }
          : {}),
      });
      persistSnapshot(nextSnapshot);
    } catch (error) {
      setInputError(
        error instanceof EligibilityEngineError
          ? error.message
          : 'This relative could not be added. Check the count and try again.'
      );
    }
  }

  function handleImpedimentChange(
    node: EligibilityTreeNode,
    field: keyof HeirImpedimentFlags,
    count: number
  ) {
    if (!snapshot || !Number.isInteger(count) || count < 0) {
      setInputError('Impediment counts must be non-negative whole numbers.');
      return;
    }

    const existing = findEntry(snapshot.entries, node);
    const nextImpediments: HeirImpedimentFlags = {
      ...EMPTY_IMPEDIMENTS,
      ...existing?.impediments,
      [field]: count,
    };
    const total =
      nextImpediments.differenceOfReligionCount +
      nextImpediments.directUnlawfulHomicideCount +
      (nextImpediments.disputedHomicideCount ?? 0);
    if (total > node.count) {
      setInputError(
        'Impediment claimant counts cannot exceed the number of living relatives in this node.'
      );
      return;
    }

    try {
      const nextSnapshot = setRelativeCount(snapshot, {
        heirId: node.heirId,
        count: node.count,
        ...(node.depth !== undefined ? { depth: node.depth } : {}),
        impediments: nextImpediments,
      });
      persistSnapshot(nextSnapshot);
    } catch (error) {
      setInputError(
        error instanceof EligibilityEngineError
          ? error.message
          : 'These impediment counts could not be applied.'
      );
    }
  }

  function addGeneration(heirId: HeirId) {
    setDepthRows((current) => {
      const currentDepths = current[heirId] ?? [2];
      const nextDepth = Math.max(...currentDepths) + 1;
      return { ...current, [heirId]: [...currentDepths, nextDepth] };
    });
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    try {
      window.sessionStorage.removeItem(SESSION_DRAFT_KEY);
      window.sessionStorage.removeItem(ESTATE_FORM_DRAFT_KEY);
      window.location.assign('/start');
    } catch {
      setStorageError(
        'The saved session could not be cleared. You can continue editing this family tree.'
      );
      setConfirmReset(false);
    }
  }

  const selectedNodeKey = selection?.key ?? null;
  const selectedNode =
    snapshot && selection
      ? (snapshot.familyTreeNodes.find(
          (node) =>
            node.heirId === selection.heirId &&
            node.depth === selection.depth
        ) ?? getTreeNode(snapshot, selection.heirId, selection.depth))
      : null;
  const selectedCount = snapshot?.entries.reduce(
    (sum, entry) => sum + entry.count,
    0
  ) ?? 0;
  const report = snapshot?.report;

  function handleInspect(
    node: EligibilityTreeNode,
    graphKey: string,
    displayLabel?: string
  ) {
    setSelection({
      key: graphKey,
      heirId: node.heirId,
      ...(node.depth !== undefined ? { depth: node.depth } : {}),
      ...(displayLabel ? { displayLabel } : {}),
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-ilf-midnight text-ilf-ivory">
      <header className="sticky top-0 z-30 border-b border-ilf-olive/30 bg-ilf-deep">
        <ExhibitionHeaderBar />
        <div className="mx-auto flex min-h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-5 md:h-16 md:px-8 xl:px-10">
          <Link
            href="/"
            aria-label="ILM-UL-FARAIZ home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <span className="flex size-8 items-center justify-center border border-ilf-gold text-ilf-gold sm:size-9">
              <EightFoldStar className="size-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.16em] text-ilf-ivory sm:text-[13px] sm:tracking-[0.22em]">
              ILM-UL-FARAIZ
            </span>
          </Link>
          <nav
            aria-label="Calculation progress"
            className="hidden items-center gap-2 lg:flex"
          >
            {['Deceased', 'Family Tree', 'Estate', 'Review'].map(
              (step, index) => (
                <span key={step} className="inline-flex items-center gap-2">
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className="h-px w-5 bg-ilf-olive/60"
                    />
                  ) : null}
                  {index === 0 || index === 2 ? (
                    <Link
                      href={index === 0 ? '/start' : '/estate'}
                      className="inline-flex min-h-11 items-center gap-2 text-sm text-ilf-grey hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                    >
                      <span className="flex size-7 items-center justify-center border border-ilf-olive/60 text-xs">
                        {index + 1}
                      </span>
                      {step}
                    </Link>
                  ) : (
                    <span
                      aria-current={index === 1 ? 'step' : undefined}
                      className={`inline-flex items-center gap-2 text-sm ${
                        index === 1
                          ? 'font-semibold text-ilf-gold'
                          : 'text-ilf-grey'
                      }`}
                    >
                      <span
                        className={`flex size-7 items-center justify-center border text-xs ${
                          index === 1
                            ? 'border-ilf-gold text-ilf-gold'
                            : 'border-ilf-olive/60 text-ilf-grey'
                        }`}
                      >
                        {index + 1}
                      </span>
                      {step}
                    </span>
                  )}
                </span>
              )
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <details className="group relative">
              <summary className="flex min-h-11 cursor-pointer list-none items-center px-2 text-xs font-medium text-ilf-ivory hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3 sm:text-sm [&::-webkit-details-marker]:hidden">
                <span className="hidden sm:inline">Methodology &amp; </span>
                Sources
              </summary>
              <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] border border-ilf-olive/50 bg-ilf-deep p-4 text-left text-sm leading-relaxed text-ilf-grey">
                Eligibility is evaluated from the selected relatives. This
                screen does not calculate inheritance shares, and unresolved
                cases remain subject to scholarly review.
              </div>
            </details>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-11 border border-ilf-olive/50 px-2.5 text-xs font-medium text-ilf-ivory hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3 sm:text-sm"
            >
              {confirmReset ? 'Confirm reset' : 'Reset'}
            </button>
            {confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-11 px-2 text-xs text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:text-sm"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </div>
        <nav
          aria-label="Calculation progress"
          className="border-t border-ilf-ivory/10 px-4 py-2 lg:hidden"
        >
          <ol className="mx-auto flex max-w-[1360px] items-center justify-between gap-1">
            {['Deceased', 'Family Tree', 'Estate', 'Review'].map(
              (step, index) => (
                <li
                  key={step}
                  aria-current={index === 1 ? 'step' : undefined}
                  className={`inline-flex min-h-8 items-center gap-1.5 text-[11px] ${
                    index === 1
                      ? 'font-semibold text-ilf-gold'
                      : 'text-ilf-grey'
                  }`}
                >
                  {index === 0 || index === 2 ? (
                    <Link
                      href={index === 0 ? '/start' : '/estate'}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span className="flex size-6 items-center justify-center border border-ilf-olive/60 text-[10px]">
                        {index + 1}
                      </span>
                      <span className="hidden min-[380px]:inline">{step}</span>
                    </Link>
                  ) : (
                    <>
                      <span
                        className={`flex size-6 items-center justify-center border text-[10px] ${
                          index === 1
                            ? 'border-ilf-gold text-ilf-gold'
                            : 'border-ilf-olive/60 text-ilf-grey'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="hidden min-[380px]:inline">{step}</span>
                    </>
                  )}
                </li>
              )
            )}
          </ol>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-44 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-10 xl:px-10">
        <div className="mb-6">
          <p lang="ar" dir="rtl" className="font-arabic text-xl text-ilf-gold">
            شجرة الورثة
          </p>
          <h1 className="font-display mt-2 text-[28px] font-semibold leading-tight text-ilf-ivory sm:text-[34px]">
            Build the Family Tree
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ilf-grey sm:text-base">
            Add living relatives by relationship. Eligibility updates as you
            build the lineage; this step does not calculate or promise shares.
          </p>
        </div>

        {loading ? (
          <p role="status" className="py-12 text-sm text-ilf-grey">
            Loading the saved family details…
          </p>
        ) : loadError ? (
          <section
            role="alert"
            className="max-w-2xl border border-ilf-gold/60 bg-ilf-deep p-5"
          >
            <h2 className="font-display text-lg text-ilf-ivory">
              Family tree unavailable
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
              {loadError}
            </p>
            <Link
              href="/start"
              className="mt-5 inline-flex min-h-12 items-center justify-center border border-ilf-gold px-5 text-sm font-semibold text-ilf-gold hover:bg-ilf-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Return to deceased details
            </Link>
          </section>
        ) : snapshot && draft && report ? (
          <>
            {report.hasBlockingSafeguard ? (
              <section
                aria-label="Active scholarly review safeguards"
                className="mb-5 border border-ilf-gold/70 bg-ilf-deep p-4 sm:p-5"
              >
                <h2 className="text-sm font-semibold text-ilf-gold">
                  Some selected circumstances require scholarly review
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-relaxed text-ilf-ivory">
                  You can continue recording relatives, but this case will not
                  receive automatic inheritance shares while a blocking
                  safeguard remains active.
                </p>
              </section>
            ) : null}

            {inputError ? (
              <p
                role="alert"
                className="mb-4 border-l-2 border-ilf-gold bg-ilf-deep px-4 py-3 text-sm text-ilf-ivory"
              >
                {inputError}
              </p>
            ) : null}
            {storageError ? (
              <p
                role="alert"
                className="mb-4 border-l-2 border-ilf-gold bg-ilf-deep px-4 py-3 text-sm text-ilf-ivory"
              >
                {storageError}
              </p>
            ) : null}

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(17rem,0.88fr)] xl:gap-8">
              <section
                aria-label="Interactive family lineage"
                className="min-w-0"
              >
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-ilf-olive/40 pb-3">
                  <div>
                    <h2 className="font-display text-xl text-ilf-ivory">
                      Lineage
                    </h2>
                    <p className="mt-1 text-xs text-ilf-grey">
                      {selectedCount === 0
                        ? 'Add relatives to see their eligibility.'
                        : `${selectedCount} living ${selectedCount === 1 ? 'relative' : 'relatives'} recorded`}
                    </p>
                  </div>
                  <span className="hidden text-xs text-ilf-grey sm:inline">
                    Select a node to inspect its status
                  </span>
                </div>
                <FamilyTreeGraph
                  snapshot={snapshot}
                  gender={draft.deceasedGender}
                  estateLabel={draft.estateLabel}
                  selectedCount={selectedCount}
                  depthRows={depthRows}
                  relationshipPaths={draft.relationshipPaths}
                  selectedNodeKey={selectedNodeKey}
                  onInspect={handleInspect}
                  onCountChange={handleCountChange}
                  onPathCountChange={handlePathCountChange}
                  onImpedimentChange={handleImpedimentChange}
                  onAddGeneration={addGeneration}
                />

                {selectedCount === 0 ? (
                  <p className="mt-5 border-l border-ilf-gold/50 pl-3 text-sm leading-relaxed text-ilf-grey">
                    The tree is empty. Add only relatives whose circumstances
                    you have established; the eligibility summary will update
                    with each selection.
                  </p>
                ) : null}
              </section>

              <aside className="hidden min-w-0 xl:sticky xl:top-24 xl:block">
                <div className="border border-ilf-olive/40 bg-ilf-deep p-5 xl:p-6">
                  <InspectorContent
                    report={report}
                    selectedNode={selectedNode}
                    selectedLabel={selection?.displayLabel}
                  />
                </div>
              </aside>
            </div>

            <div className="mt-6 hidden border-t border-ilf-olive/40 pt-4 xl:flex xl:items-center xl:justify-between xl:gap-4">
              <Link
                href="/start"
                className="inline-flex min-h-12 items-center gap-2 px-2 text-sm font-medium text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                <span aria-hidden="true">←</span> Deceased details
              </Link>
              <p aria-live="polite" className="text-xs text-ilf-grey">
                Family tree changes save to this browser session.
              </p>
              <Link
                href="/estate"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-ilf-gold px-5 text-sm font-semibold text-ilf-gold hover:bg-ilf-gold hover:text-ilf-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Continue to Estate
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        ) : null}
      </main>

      {!loading && !loadError && snapshot && report ? (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-ilf-olive/40 bg-ilf-deep/95 pb-[env(safe-area-inset-bottom)] xl:hidden">
          <div className="mx-auto max-w-[1360px] px-4 py-2 sm:px-6">
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-1 text-xs text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
                <span>
                  {getClaimantCount(report.eligibleHeirs)} eligible ·{' '}
                  {report.blockedHeirs.length} blocked ·{' '}
                  {report.safeguardNotices.filter(
                    (notice) => notice.requiresScholarReferral
                  ).length}{' '}
                  safeguards
                </span>
                <span className="text-ilf-gold">Inspect</span>
              </summary>
              <div className="max-h-[48vh] overflow-y-auto border-t border-ilf-olive/40 py-4">
                <InspectorContent
                  report={report}
                  selectedNode={selectedNode}
                  selectedLabel={selection?.displayLabel}
                />
              </div>
            </details>
            <div className="flex items-center justify-between gap-3 border-t border-ilf-olive/30 pt-2">
              <Link
                href="/start"
                className="inline-flex min-h-11 items-center gap-2 px-1 text-xs font-medium text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                <span aria-hidden="true">←</span> Deceased
              </Link>
              <Link
                href="/estate"
                className="inline-flex min-h-11 items-center justify-center gap-2 border border-ilf-gold px-3 text-xs font-semibold text-ilf-gold hover:bg-ilf-gold hover:text-ilf-deep"
              >
                Continue to Estate
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
