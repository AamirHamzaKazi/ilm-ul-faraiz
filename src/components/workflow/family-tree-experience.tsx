'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  FloatingHeaderShell,
  MobileWorkflowStepperBar,
  WorkflowStepperBar,
  type WorkflowStepItem,
} from '@/components/layout/floating-header';
import { HEIR_DEFINITIONS } from '@/domain';
import type {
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

const EMPTY_IMPEDIMENTS: HeirImpedimentFlags = {
  differenceOfReligionCount: 0,
  directUnlawfulHomicideCount: 0,
  disputedHomicideCount: 0,
};

type NodeIdentity = {
  readonly heirId: HeirId;
  readonly depth?: number;
};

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
    case 'ELIGIBLE_DHAWU_AL_ARHAM':
      return 'Dhawu al-Arham';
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

  const TREE_STEPS: readonly WorkflowStepItem[] = [
    { label: 'Deceased', mobileLabel: 'Deceased', href: '/start', status: 'completed' },
    { label: 'Family Tree', mobileLabel: 'Tree', status: 'current' },
    { label: 'Estate', mobileLabel: 'Estate', href: '/estate', status: 'upcoming' },
    { label: 'Review', mobileLabel: 'Report', status: 'upcoming' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-ilf-midnight text-ilf-ivory">
      <FloatingHeaderShell
        centerSlot={<WorkflowStepperBar steps={TREE_STEPS} />}
        mobileBottomSlot={<MobileWorkflowStepperBar steps={TREE_STEPS} />}
        rightSlot={
          <>
            <details className="group relative">
              <summary className="flex min-h-10 cursor-pointer list-none items-center rounded-full px-2.5 text-xs font-medium text-ilf-ivory/90 transition-colors hover:bg-ilf-olive/15 hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
                <span className="hidden sm:inline">Methodology &amp; </span>
                Sources
              </summary>
              <div className="ilf-floating-bar absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl p-4 text-left text-sm leading-relaxed text-ilf-grey">
                Eligibility is evaluated from the selected relatives. This
                screen does not calculate inheritance shares, and unresolved
                cases remain subject to scholarly review.
              </div>
            </details>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-10 cursor-pointer rounded-full border border-ilf-olive/40 px-3 text-xs font-medium text-ilf-ivory transition-all hover:border-ilf-gold hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              {confirmReset ? 'Confirm' : 'Reset'}
            </button>
            {confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-10 cursor-pointer rounded-full px-2 text-xs text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Cancel
              </button>
            ) : null}
          </>
        }
      />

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
            className="max-w-2xl rounded-2xl border border-ilf-gold/60 bg-ilf-deep p-5 sm:p-6"
          >
            <h2 className="font-display text-lg text-ilf-ivory">
              Family tree unavailable
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ilf-grey">
              {loadError}
            </p>
            <Link
              href="/start"
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full border border-ilf-gold px-5 text-sm font-semibold text-ilf-gold hover:bg-ilf-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
            >
              Return to deceased details
            </Link>
          </section>
        ) : snapshot && draft && report ? (
          <>
            {report.hasBlockingSafeguard ? (
              <section
                aria-label="Active scholarly review safeguards"
                className="mb-5 rounded-2xl border border-ilf-gold/60 bg-ilf-deep p-4 sm:p-5"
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
                <div className="ilf-editorial-card rounded-2xl border border-ilf-olive/35 bg-ilf-deep p-5 xl:p-6">
                  <InspectorContent
                    report={report}
                    selectedNode={selectedNode}
                    selectedLabel={selection?.displayLabel}
                  />
                  <div className="mt-5 border-t border-ilf-olive/25 pt-4">
                    <Link
                      href="/estate"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ilf-gold px-5 text-sm font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                    >
                      Continue to Estate
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </aside>
            </div>

            <div className="mt-6 hidden border-t border-ilf-olive/30 pt-4 xl:flex xl:items-center xl:justify-between xl:gap-4">
              <Link
                href="/start"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-sm font-medium text-ilf-grey transition-colors hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                <span aria-hidden="true">←</span> Deceased details
              </Link>
              <p aria-live="polite" className="text-xs text-ilf-grey">
                Family tree changes save to this browser session.
              </p>
              <Link
                href="/estate"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ilf-gold px-6 text-sm font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                Continue to Estate
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        ) : null}
      </main>

      {!loading && !loadError && snapshot && report ? (
        <footer className="fixed inset-x-0 bottom-0 z-20 pointer-events-none px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] xl:hidden">
          <div className="ilf-floating-bar pointer-events-auto mx-auto max-w-[1360px] rounded-2xl px-3.5 py-2.5 sm:px-5">
            <details className="group">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 py-0.5 text-xs text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
                <span>
                  {getClaimantCount(report.eligibleHeirs)} eligible ·{' '}
                  {report.blockedHeirs.length} blocked ·{' '}
                  {report.safeguardNotices.filter(
                    (notice) => notice.requiresScholarReferral
                  ).length}{' '}
                  safeguards
                </span>
                <span className="rounded-full border border-ilf-gold/35 bg-ilf-gold/10 px-2.5 py-0.5 font-medium text-ilf-gold">
                  Inspect
                </span>
              </summary>
              <div className="max-h-[45vh] overflow-y-auto border-t border-ilf-olive/25 py-3">
                <InspectorContent
                  report={report}
                  selectedNode={selectedNode}
                  selectedLabel={selection?.displayLabel}
                />
              </div>
            </details>
            <div className="mt-1.5 flex items-center justify-between gap-3 border-t border-ilf-olive/20 pt-2">
              <Link
                href="/start"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-ilf-grey hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
              >
                <span aria-hidden="true">←</span> Deceased
              </Link>
              <Link
                href="/estate"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ilf-gold px-4 text-xs font-semibold text-ilf-deep shadow-xs transition-all hover:bg-ilf-ivory active:scale-[0.98]"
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
