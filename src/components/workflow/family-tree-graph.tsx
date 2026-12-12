'use client';

import { MotionConfig, motion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { HEIR_DEFINITIONS } from '@/domain';
import type {
  DeceasedGender,
  HeirId,
  HeirImpedimentFlags,
} from '@/domain';
import type {
  DynamicEligibilitySnapshot,
  EligibilityTreeNode,
} from '@/modules/eligibility-engine';
import {
  buildGenealogyLayout,
  getGenealogyNodeCount,
} from './family-tree-layout';
import type {
  FamilyBranchId,
  GenealogyEdge,
  GenealogyLayout,
  PositionedGenealogyNode,
} from './family-tree-layout';
import { DEFAULT_RELATIONSHIP_PATH_COUNTS } from './workflow-draft';
import type {
  AuntUncleClaimantPath,
  RelationshipPathCounts,
  SiblingDescendantPath,
} from './workflow-draft';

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

const NON_GENEALOGICAL_HEIRS: readonly HeirId[] = [
  'mawla_al_muwalah',
  'muqarr_lahu',
  'universal_legatee',
];

const GENERATION_BRANCH_BY_HEIR: Partial<
  Readonly<Record<HeirId, FamilyBranchId>>
> = {
  full_brothers_son: 'nephews',
  consanguine_brothers_son: 'nephews',
  full_paternal_uncles_son: 'cousins',
  consanguine_paternal_uncles_son: 'cousins',
  sisters_or_non_agnatic_siblings_child: 'distant-kindred',
  maternal_uncle_aunt_or_paternal_aunt: 'distant-kindred',
};

type PathGroup = keyof RelationshipPathCounts;
type PathKey = SiblingDescendantPath | AuntUncleClaimantPath;

interface FamilyTreeGraphProps {
  readonly snapshot: DynamicEligibilitySnapshot;
  readonly gender: DeceasedGender;
  readonly estateLabel: string;
  readonly selectedCount: number;
  readonly depthRows: Record<string, readonly number[]>;
  readonly relationshipPaths: RelationshipPathCounts;
  readonly selectedNodeKey: string | null;
  readonly onInspect: (
    node: EligibilityTreeNode,
    graphKey: string,
    displayLabel?: string
  ) => void;
  readonly onCountChange: (node: EligibilityTreeNode, count: number) => void;
  readonly onPathCountChange: (
    group: PathGroup,
    key: PathKey,
    depth: number,
    count: number
  ) => void;
  readonly onImpedimentChange: (
    node: EligibilityTreeNode,
    field: keyof HeirImpedimentFlags,
    count: number
  ) => void;
  readonly onAddGeneration: (heirId: HeirId) => void;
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
  return (
    found ?? {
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
    }
  );
}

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

function getStatusClass(status: EligibilityTreeNode['status']): string {
  switch (status) {
    case 'ELIGIBLE_FARD':
    case 'ELIGIBLE_ASABAH':
    case 'ELIGIBLE_DUAL':
    case 'ELIGIBLE_RADD':
    case 'ELIGIBLE_DHAWU_AL_ARHAM':
      return 'border border-ilf-gold/35 bg-ilf-gold/12 text-ilf-gold';
    case 'MAHJUB_NUQSAN':
    case 'SAFEGUARD_BLOCKED':
      return 'border border-ilf-olive/45 bg-ilf-olive/15 text-ilf-ivory';
    case 'MAHJUB_HIRMAN':
    case 'MAHRUM':
      return 'border border-dashed border-ilf-olive/40 bg-ilf-midnight/60 text-ilf-grey';
    default:
      return 'text-ilf-grey/75';
  }
}

function RelativeNode({
  node,
  graphKey,
  displayLabel,
  displayCount,
  selected,
  impediments: suppliedImpediments,
  impedimentsOpen,
  isMobileLayout = false,
  onInspect,
  onCountChange,
  onImpedimentChange,
  onImpedimentsToggle,
}: {
  readonly node: EligibilityTreeNode;
  readonly graphKey: string;
  readonly displayLabel?: string;
  readonly displayCount?: number;
  readonly selected: boolean;
  readonly impediments?: HeirImpedimentFlags;
  readonly impedimentsOpen: boolean;
  readonly isMobileLayout?: boolean;
  readonly onInspect: (
    node: EligibilityTreeNode,
    graphKey: string,
    displayLabel?: string
  ) => void;
  readonly onCountChange: (node: EligibilityTreeNode, count: number) => void;
  readonly onImpedimentChange: (
    node: EligibilityTreeNode,
    field: keyof HeirImpedimentFlags,
    count: number
  ) => void;
  readonly onImpedimentsToggle: (graphKey: string) => void;
}) {
  const instanceId = useId().replaceAll(':', '');
  const definition = HEIR_DEFINITIONS[node.heirId];
  const count = displayCount ?? node.count;
  const impediments = suppliedImpediments ?? EMPTY_IMPEDIMENTS;
  const displayName =
    displayLabel ??
    (node.depth === undefined
      ? definition.englishName
      : `${definition.englishName} · Generation ${node.depth}`);
  const impedimentCount =
    impediments.differenceOfReligionCount +
    impediments.directUnlawfulHomicideCount +
    (impediments.disputedHomicideCount ?? 0);

  return (
    <article
      data-genealogy-node={graphKey}
      className={`ilf-editorial-card relative flex w-full flex-col rounded-2xl border bg-ilf-deep px-3.5 py-3 transition-all duration-200 ease-out ${
        isMobileLayout ? 'min-h-[276px]' : 'h-full'
      } ${
        selected
          ? 'border-ilf-gold shadow-sm ring-1 ring-ilf-gold/30'
          : node.status === 'MAHJUB_HIRMAN' || node.status === 'MAHRUM'
            ? 'border-dashed border-ilf-olive/70'
            : 'border-ilf-olive/35 hover:border-ilf-gold/50'
      }`}
    >
      <button
        type="button"
        onClick={() => onInspect(node, graphKey, displayLabel)}
        aria-pressed={selected}
        className="flex w-full shrink-0 flex-col rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
      >
        <span
          lang="ar"
          dir="rtl"
          className="block w-full truncate font-arabic text-base leading-snug text-ilf-gold"
        >
          {node.arabicName}
        </span>
        <span className="mt-1 block min-h-[2.85rem] text-xs font-semibold leading-snug text-ilf-ivory">
          {displayName}
        </span>
        <span className="mt-0.5 block w-full truncate text-[10px] text-ilf-grey">
          {node.transliteration}
        </span>
        <span className="mt-2 flex min-h-6 w-full items-center">
          {count > 0 ? (
            <span
              className={`inline-flex max-w-full items-center truncate rounded-full px-2.5 py-0.5 text-[10px] font-medium ${getStatusClass(node.status)}`}
            >
              {getStatusLabel(node.status)}
            </span>
          ) : definition.safeguardBlocker ? (
            <span className="inline-flex max-w-full items-center truncate rounded-full border border-ilf-gold/30 px-2.5 py-0.5 text-[10px] text-ilf-gold/85">
              Safeguard applies
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex items-center rounded-full border border-ilf-olive/20 px-2.5 py-0.5 text-[10px] text-ilf-grey/60"
            >
              Unselected
            </span>
          )}
        </span>
      </button>

      <div
        role="group"
        aria-label={`${displayName} count`}
        className="mt-2.5 flex min-h-11 shrink-0 items-center justify-between gap-1 border-t border-ilf-olive/20 pt-2"
      >
        <span className="text-[11px] font-medium text-ilf-grey">Living</span>
        <div className="inline-flex items-center gap-0.5">
          <button
            type="button"
            aria-label={`Remove one ${displayName}`}
            onClick={() => onCountChange(node, count - 1)}
            disabled={count === 0 || (count === 1 && impedimentCount > 0)}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-lg text-ilf-ivory transition-all hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold disabled:cursor-not-allowed disabled:opacity-35"
          >
            −
          </button>
          <output
            aria-live="polite"
            className="min-w-5 text-center text-sm font-semibold tabular-nums text-ilf-ivory"
          >
            {count}
          </output>
          <button
            type="button"
            aria-label={`Add one ${displayName}`}
            onClick={() => onCountChange(node, count + 1)}
            disabled={count >= definition.maxCount}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-lg text-ilf-gold transition-all hover:bg-ilf-gold/15 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold disabled:cursor-not-allowed disabled:opacity-35"
          >
            +
          </button>
        </div>
      </div>

      {count > 0 ? (
        <div className="relative mt-1.5 shrink-0 border-t border-ilf-olive/20 pt-1.5">
          <button
            type="button"
            aria-expanded={impedimentsOpen}
            aria-controls={`${instanceId}-impediments`}
            onClick={() => onImpedimentsToggle(graphKey)}
            className="flex min-h-8 w-full cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-left text-[11px] font-medium text-ilf-grey transition-colors hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
          >
            <span>{impedimentsOpen ? 'Hide impediments' : 'Record impediments'}</span>
            <span aria-hidden="true" className="text-xs text-ilf-gold">
              {impedimentsOpen ? '−' : '+'}
            </span>
          </button>
          <div
            id={`${instanceId}-impediments`}
            aria-hidden={!impedimentsOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
              impedimentsOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'pointer-events-none grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="mt-1.5 space-y-2 rounded-xl border border-ilf-olive/25 bg-ilf-midnight/55 p-2.5">
                <p className="text-[10px] leading-snug text-ilf-grey">
                  Affected claimants only. Disputed cases trigger review.
                </p>
                {IMPEDIMENT_FIELDS.map(({ key, label }) => (
                  <label
                    key={key}
                    htmlFor={`${instanceId}-${key}`}
                    className="flex items-center justify-between gap-2 text-[10px] leading-tight text-ilf-ivory"
                  >
                    <span>{label}</span>
                    <input
                      id={`${instanceId}-${key}`}
                      type="number"
                      min={0}
                      max={count}
                      step={1}
                      inputMode="numeric"
                      value={impediments[key] ?? 0}
                      tabIndex={impedimentsOpen ? 0 : -1}
                      onChange={(event) =>
                        onImpedimentChange(
                          node,
                          key,
                          event.currentTarget.value === ''
                            ? 0
                            : Number(event.currentTarget.value)
                        )
                      }
                      className="h-8 w-12 shrink-0 rounded-lg border border-ilf-olive/45 bg-ilf-midnight px-1 text-center text-xs tabular-nums text-ilf-ivory focus:border-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="mt-1.5 flex min-h-9 shrink-0 items-center border-t border-ilf-olive/15 px-1 pt-1.5"
        >
          <span className="text-[10px] text-ilf-grey/50">
            Impediments available once added
          </span>
        </div>
      )}
    </article>
  );
}

function DeceasedNode({
  gender,
  selectedCount,
  estateLabel,
}: {
  readonly gender: DeceasedGender;
  readonly selectedCount: number;
  readonly estateLabel: string;
}) {
  return (
    <article
      data-genealogy-node="deceased"
      data-deceased-gender={gender}
      aria-label={`Deceased, ${gender}, ${selectedCount} living relatives recorded`}
      className="flex h-full w-full flex-col justify-center rounded-2xl border-2 border-ilf-gold bg-ilf-deep px-4 py-3 text-center shadow-sm ring-4 ring-ilf-gold/10"
    >
      <span
        lang="ar"
        dir="rtl"
        className="font-arabic text-2xl text-ilf-gold"
      >
        {gender === 'male' ? 'المتوفى' : 'المتوفاة'}
      </span>
      <span className="mt-1 text-lg font-semibold text-ilf-ivory">
        Deceased
      </span>
      <span className="mt-1 inline-block self-center rounded-full bg-ilf-gold/12 px-2.5 py-0.5 text-[11px] font-medium capitalize text-ilf-gold">
        {gender}
      </span>
      {estateLabel ? (
        <span className="mt-1 truncate text-[10px] text-ilf-grey">
          {estateLabel}
        </span>
      ) : null}
      <span className="mt-2 border-t border-ilf-olive/25 pt-2 text-xs text-ilf-grey">
        {selectedCount} living {selectedCount === 1 ? 'relative' : 'relatives'}{' '}
        recorded
      </span>
    </article>
  );
}

function LineageNode({ node }: { readonly node: PositionedGenealogyNode }) {
  return (
    <div
      data-genealogy-node={node.key}
      aria-label={node.label}
      className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-ilf-olive/60 bg-ilf-midnight px-3 py-2 text-center text-xs font-medium leading-snug text-ilf-grey"
    >
      {node.label}
    </div>
  );
}

function getConnectorPath(
  edge: GenealogyEdge,
  layout: GenealogyLayout
): string {
  const source = layout.nodes.find((node) => node.key === edge.sourceKey)!;
  const target = layout.nodes.find((node) => node.key === edge.targetKey)!;
  const sourceCenterX = source.x + source.width / 2;
  const targetCenterX = target.x + target.width / 2;

  if (edge.kind === 'spouse') {
    const left = source.x < target.x ? source : target;
    const right = source.x < target.x ? target : source;
    const centerY = source.y + source.height / 2;
    return `M ${left.x + left.width} ${centerY} H ${right.x}`;
  }

  if (edge.kind === 'sibling') {
    const routeY = source.y + source.height + 20;
    const sourceBottom = source.y + source.height;
    const targetBottom = target.y + target.height;
    return `M ${sourceCenterX} ${sourceBottom} V ${routeY} H ${targetCenterX} V ${targetBottom}`;
  }

  const sourceBottom = source.y + source.height;
  const targetTop = target.y;
  const routeY = sourceBottom + (targetTop - sourceBottom) / 2;
  return `M ${sourceCenterX} ${sourceBottom} V ${routeY} H ${targetCenterX} V ${targetTop}`;
}

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2.0;
const DRAG_SLOP_PX = 7;

function clampZoom(value: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value));
}

function clampPan(
  pan: { readonly x: number; readonly y: number },
  zoom: number,
  viewport: { readonly width: number; readonly height: number },
  layout: GenealogyLayout
) {
  const padding = 24;
  const contentWidth = layout.width * zoom;
  const contentHeight = layout.height * zoom;
  const x =
    contentWidth <= viewport.width - padding * 2
      ? (viewport.width - contentWidth) / 2
      : Math.max(
          viewport.width - contentWidth - padding,
          Math.min(padding, pan.x)
        );
  const y =
    contentHeight <= viewport.height - padding * 2
      ? (viewport.height - contentHeight) / 2
      : Math.max(
          viewport.height - contentHeight - padding,
          Math.min(padding, pan.y)
        );
  return { x, y };
}

function isFormControlTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  return Boolean(target.closest('input, select, textarea'));
}

function MobileBranch({
  title,
  description,
  selectedCount = 0,
  children,
  defaultOpen = false,
  open,
  onToggle,
}: {
  readonly title: string;
  readonly description?: string;
  readonly selectedCount?: number;
  readonly children: React.ReactNode;
  readonly defaultOpen?: boolean;
  readonly open?: boolean;
  readonly onToggle?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  return (
    <details
      open={isOpen}
      onToggle={(event) => {
        const nextOpen = event.currentTarget.open;
        if (open === undefined) {
          setInternalOpen(nextOpen);
        }
        onToggle?.(nextOpen);
      }}
      className="group rounded-2xl border border-ilf-olive/30 bg-ilf-deep/85 px-4 transition-colors open:border-ilf-gold/45"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span>{title}</span>
            {selectedCount > 0 ? (
              <span className="rounded-full bg-ilf-gold/15 px-2 py-0.5 text-[10px] font-semibold text-ilf-gold">
                {selectedCount} added
              </span>
            ) : null}
          </span>
          {description ? (
            <span className="mt-1 block text-xs font-normal text-ilf-grey">
              {description}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-ilf-olive/40 text-base text-ilf-gold transition-transform duration-200 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="space-y-4 border-t border-ilf-olive/20 pb-4 pt-3">{children}</div>
    </details>
  );
}

function getHighlightedEdgeIds(
  selectedNodeKey: string | null,
  layout: GenealogyLayout
): ReadonlySet<string> {
  if (!selectedNodeKey) {
    return new Set();
  }
  const highlighted = new Set<string>();
  const frontier = new Set<string>([selectedNodeKey]);
  const visited = new Set<string>([selectedNodeKey]);

  for (let hop = 0; hop < 4 && frontier.size > 0; hop++) {
    const next = new Set<string>();
    for (const edge of layout.edges) {
      if (frontier.has(edge.targetKey)) {
        highlighted.add(edge.id);
        if (!visited.has(edge.sourceKey) && edge.sourceKey !== 'deceased') {
          visited.add(edge.sourceKey);
          next.add(edge.sourceKey);
        }
      }
      if (hop === 0 && edge.sourceKey === selectedNodeKey) {
        highlighted.add(edge.id);
      }
    }
    frontier.clear();
    for (const key of next) {
      frontier.add(key);
    }
  }
  return highlighted;
}

export function FamilyTreeGraph({
  snapshot,
  gender,
  estateLabel,
  selectedCount,
  depthRows,
  relationshipPaths = DEFAULT_RELATIONSHIP_PATH_COUNTS,
  selectedNodeKey,
  onInspect,
  onCountChange,
  onPathCountChange,
  onImpedimentChange,
  onAddGeneration,
}: FamilyTreeGraphProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointerDragRef = useRef<{
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly startPanX: number;
    readonly startPanY: number;
    active: boolean;
  } | null>(null);
  const touchDragRef = useRef<{
    readonly startX: number;
    readonly startY: number;
    readonly startPanX: number;
    readonly startPanY: number;
    readonly startedOnNode: boolean;
    active: boolean;
  } | null>(null);
  const pinchRef = useRef<{
    readonly startDistance: number;
    readonly startZoom: number;
    readonly worldX: number;
    readonly worldY: number;
  } | null>(null);
  const lastBgTapRef = useRef<{
    readonly time: number;
    readonly x: number;
    readonly y: number;
  } | null>(null);
  const suppressClickUntilRef = useRef(0);
  const lastViewportWidthRef = useRef(0);
  const isInitialFit = useRef(true);
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef(pan);
  panRef.current = pan;
  const [isInteracting, setIsInteracting] = useState(false);
  const [isExtendedOpen, setIsExtendedOpen] = useState(false);
  const [openMobileBranches, setOpenMobileBranches] = useState<
    readonly FamilyBranchId[]
  >([]);
  const [expandedNodeKeys, setExpandedNodeKeys] = useState<readonly string[]>(
    []
  );

  function toggleImpediments(graphKey: string) {
    setExpandedNodeKeys((current) =>
      current.includes(graphKey)
        ? current.filter((key) => key !== graphKey)
        : [...current, graphKey]
    );
  }

  function closeImpediments(graphKey: string) {
    setExpandedNodeKeys((current) =>
      current.filter((key) => key !== graphKey)
    );
  }

  function setMobileBranchOpen(branch: FamilyBranchId, open: boolean) {
    setOpenMobileBranches((current) =>
      open
        ? current.includes(branch)
          ? current
          : [...current, branch]
        : current.filter((entry) => entry !== branch)
    );
  }

  function handleAddGeneration(heirId: HeirId) {
    const branch = GENERATION_BRANCH_BY_HEIR[heirId];
    if (branch) {
      setIsExtendedOpen(true);
      setMobileBranchOpen(branch, true);
    }
    onAddGeneration(heirId);
  }

  const layout = useMemo(
    () =>
      buildGenealogyLayout(
        gender,
        depthRows,
        relationshipPaths,
        isExtendedOpen,
        expandedNodeKeys
      ),
    [gender, depthRows, relationshipPaths, isExtendedOpen, expandedNodeKeys]
  );
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  function applyTransform(
    nextPan: { readonly x: number; readonly y: number },
    nextZoom: number
  ) {
    panRef.current = nextPan;
    zoomRef.current = nextZoom;
    setZoom(nextZoom);
    setPan(nextPan);
  }

  function getFittedZoomFor(
    size: { readonly width: number; readonly height: number },
    currentLayout: GenealogyLayout
  ) {
    const fittedZoom = Math.min(
      1,
      (size.width - 24) / currentLayout.width,
      (size.height - 24) / currentLayout.height
    );
    return Math.max(MIN_ZOOM, fittedZoom);
  }

  function fitToViewport() {
    const viewport = viewportRef.current;
    if (!viewport || viewport.clientWidth === 0 || viewport.clientHeight === 0) {
      return;
    }
    const currentLayout = layoutRef.current;
    const size = {
      width: viewport.clientWidth,
      height: viewport.clientHeight,
    };
    lastViewportWidthRef.current = size.width;
    const nextZoom = getFittedZoomFor(size, currentLayout);
    const nextPan = clampPan(
      {
        x: (size.width - currentLayout.width * nextZoom) / 2,
        y: (size.height - currentLayout.height * nextZoom) / 2,
      },
      nextZoom,
      size,
      currentLayout
    );
    applyTransform(nextPan, nextZoom);
  }

  function focusDeceasedAtReadableZoom() {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const currentLayout = layoutRef.current;
    const size = {
      width: viewport.clientWidth,
      height: viewport.clientHeight,
    };
    const targetZoom = 1;
    const nextPan = clampPan(
      {
        x: size.width / 2 - currentLayout.deceasedCenterX * targetZoom,
        y: size.height / 2 - currentLayout.deceasedCenterY * targetZoom,
      },
      targetZoom,
      size,
      currentLayout
    );
    applyTransform(nextPan, targetZoom);
  }

  function zoomAroundPoint(
    nextZoomRaw: number,
    viewportX: number,
    viewportY: number
  ) {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const currentLayout = layoutRef.current;
    const currentZoom = zoomRef.current;
    const currentPan = panRef.current;
    const nextZoom = clampZoom(nextZoomRaw);
    const size = {
      width: viewport.clientWidth,
      height: viewport.clientHeight,
    };
    const nextPan = clampPan(
      {
        x: viewportX - ((viewportX - currentPan.x) * nextZoom) / currentZoom,
        y: viewportY - ((viewportY - currentPan.y) * nextZoom) / currentZoom,
      },
      nextZoom,
      size,
      currentLayout
    );
    applyTransform(nextPan, nextZoom);
  }

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    if (isInitialFit.current) {
      lastViewportWidthRef.current = viewport.clientWidth;
      fitToViewport();
      isInitialFit.current = false;
    } else {
      const clamped = clampPan(
        panRef.current,
        zoomRef.current,
        { width: viewport.clientWidth, height: viewport.clientHeight },
        layout
      );
      panRef.current = clamped;
      setPan(clamped);
    }

    let ignoreInitialResize = true;
    const observer = new ResizeObserver(() => {
      if (ignoreInitialResize) {
        ignoreInitialResize = false;
        return;
      }
      const width = viewport.clientWidth;
      if (width === 0) {
        return;
      }
      // Only re-fit on real width/orientation changes so iOS toolbar animations
      // or panel expansions do not wipe out the user's current zoom & pan.
      if (Math.abs(width - lastViewportWidthRef.current) > 48) {
        lastViewportWidthRef.current = width;
        fitToViewport();
      } else {
        const clamped = clampPan(
          panRef.current,
          zoomRef.current,
          { width, height: viewport.clientHeight },
          layoutRef.current
        );
        panRef.current = clamped;
        setPan(clamped);
      }
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [layout.width, layout.height]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    function getSize() {
      const el = viewportRef.current!;
      return { width: el.clientWidth, height: el.clientHeight };
    }

    function startPinch(touches: TouchList) {
      const rect = viewport!.getBoundingClientRect();
      const t1 = touches[0]!;
      const t2 = touches[1]!;
      const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
      const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
      const distance = Math.max(
        10,
        Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      );
      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;
      pinchRef.current = {
        startDistance: distance,
        startZoom: currentZoom,
        worldX: (midX - currentPan.x) / currentZoom,
        worldY: (midY - currentPan.y) / currentZoom,
      };
      touchDragRef.current = null;
      suppressClickUntilRef.current = Date.now() + 450;
      setIsInteracting(true);
    }

    function handleTouchStart(event: TouchEvent) {
      if (event.touches.length >= 2) {
        event.preventDefault();
        startPinch(event.touches);
        return;
      }
      if (event.touches.length === 1) {
        if (isFormControlTarget(event.target)) {
          return;
        }
        const touch = event.touches[0]!;
        const target = event.target instanceof Element ? event.target : null;
        touchDragRef.current = {
          startX: touch.clientX,
          startY: touch.clientY,
          startPanX: panRef.current.x,
          startPanY: panRef.current.y,
          startedOnNode: Boolean(target?.closest('[data-genealogy-node]')),
          active: false,
        };
      }
    }

    function handleTouchMove(event: TouchEvent) {
      if (event.touches.length >= 2) {
        event.preventDefault();
        if (!pinchRef.current) {
          startPinch(event.touches);
          return;
        }
        const rect = viewport!.getBoundingClientRect();
        const t1 = event.touches[0]!;
        const t2 = event.touches[1]!;
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        const distance = Math.max(
          10,
          Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
        );
        const nextZoom = clampZoom(
          pinchRef.current.startZoom * (distance / pinchRef.current.startDistance)
        );
        const currentLayout = layoutRef.current;
        const nextPan = clampPan(
          {
            x: midX - pinchRef.current.worldX * nextZoom,
            y: midY - pinchRef.current.worldY * nextZoom,
          },
          nextZoom,
          getSize(),
          currentLayout
        );
        applyTransform(nextPan, nextZoom);
        return;
      }

      const drag = touchDragRef.current;
      if (event.touches.length === 1 && drag) {
        const touch = event.touches[0]!;
        const dx = touch.clientX - drag.startX;
        const dy = touch.clientY - drag.startY;
        if (!drag.active) {
          if (Math.hypot(dx, dy) < DRAG_SLOP_PX) {
            return;
          }
          drag.active = true;
          suppressClickUntilRef.current = Date.now() + 450;
          setIsInteracting(true);
        }
        event.preventDefault();
        const currentLayout = layoutRef.current;
        const currentZoom = zoomRef.current;
        const nextPan = clampPan(
          { x: drag.startPanX + dx, y: drag.startPanY + dy },
          currentZoom,
          getSize(),
          currentLayout
        );
        applyTransform(nextPan, currentZoom);
      }
    }

    function handleTouchEnd(event: TouchEvent) {
      const wasPinching = pinchRef.current !== null;
      if (event.touches.length < 2) {
        pinchRef.current = null;
      }
      if (event.touches.length === 1) {
        // Transition smoothly from two-finger pinch to single-finger pan.
        const touch = event.touches[0]!;
        touchDragRef.current = {
          startX: touch.clientX,
          startY: touch.clientY,
          startPanX: panRef.current.x,
          startPanY: panRef.current.y,
          startedOnNode: false,
          active: true,
        };
        suppressClickUntilRef.current = Date.now() + 350;
        return;
      }
      if (event.touches.length === 0) {
        const drag = touchDragRef.current;
        touchDragRef.current = null;
        setIsInteracting(false);
        if (drag?.active || wasPinching) {
          suppressClickUntilRef.current = Date.now() + 350;
          return;
        }
        // Double-tap empty background to toggle zoomed detail vs overview.
        if (drag && !drag.startedOnNode && event.changedTouches.length === 1) {
          const touch = event.changedTouches[0]!;
          const now = Date.now();
          const lastTap = lastBgTapRef.current;
          if (
            lastTap &&
            now - lastTap.time <= 320 &&
            Math.hypot(touch.clientX - lastTap.x, touch.clientY - lastTap.y) <= 36
          ) {
            lastBgTapRef.current = null;
            const rect = viewport!.getBoundingClientRect();
            const fitZoom = getFittedZoomFor(getSize(), layoutRef.current);
            if (zoomRef.current <= fitZoom * 1.15) {
              const targetZoom = clampZoom(Math.max(1.0, fitZoom * 1.85));
              zoomAroundPoint(
                targetZoom,
                touch.clientX - rect.left,
                touch.clientY - rect.top
              );
            } else {
              fitToViewport();
            }
          } else {
            lastBgTapRef.current = {
              time: now,
              x: touch.clientX,
              y: touch.clientY,
            };
          }
        }
      }
    }

    function handleGestureEvent(event: Event) {
      event.preventDefault();
    }

    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      if (event.ctrlKey) {
        const rect = viewport!.getBoundingClientRect();
        const factor = Math.exp(-event.deltaY * 0.008);
        zoomAroundPoint(
          zoomRef.current * factor,
          event.clientX - rect.left,
          event.clientY - rect.top
        );
        return;
      }
      const currentLayout = layoutRef.current;
      const currentZoom = zoomRef.current;
      const nextPan = clampPan(
        {
          x: panRef.current.x - event.deltaX,
          y: panRef.current.y - event.deltaY,
        },
        currentZoom,
        getSize(),
        currentLayout
      );
      applyTransform(nextPan, currentZoom);
    }

    viewport.addEventListener('touchstart', handleTouchStart, {
      passive: false,
    });
    viewport.addEventListener('touchmove', handleTouchMove, { passive: false });
    viewport.addEventListener('touchend', handleTouchEnd);
    viewport.addEventListener('touchcancel', handleTouchEnd);
    viewport.addEventListener('gesturestart', handleGestureEvent, {
      passive: false,
    });
    viewport.addEventListener('gesturechange', handleGestureEvent, {
      passive: false,
    });
    viewport.addEventListener('gestureend', handleGestureEvent, {
      passive: false,
    });
    viewport.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      viewport.removeEventListener('touchstart', handleTouchStart);
      viewport.removeEventListener('touchmove', handleTouchMove);
      viewport.removeEventListener('touchend', handleTouchEnd);
      viewport.removeEventListener('touchcancel', handleTouchEnd);
      viewport.removeEventListener('gesturestart', handleGestureEvent);
      viewport.removeEventListener('gesturechange', handleGestureEvent);
      viewport.removeEventListener('gestureend', handleGestureEvent);
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, []);

  function panBy(x: number, y: number) {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const currentLayout = layoutRef.current;
    const currentZoom = zoomRef.current;
    const nextPan = clampPan(
      { x: panRef.current.x + x, y: panRef.current.y + y },
      currentZoom,
      { width: viewport.clientWidth, height: viewport.clientHeight },
      currentLayout
    );
    applyTransform(nextPan, currentZoom);
  }

  function zoomBy(factor: number) {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    zoomAroundPoint(
      zoomRef.current * factor,
      viewport.clientWidth / 2,
      viewport.clientHeight / 2
    );
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || isFormControlTarget(event.target)) {
      return;
    }
    if (event.button !== 0) {
      return;
    }
    pointerDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: panRef.current.x,
      startPanY: panRef.current.y,
      active: false,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') {
      return;
    }
    const drag = pointerDragRef.current;
    const viewport = viewportRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !viewport) {
      return;
    }
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < DRAG_SLOP_PX) {
        return;
      }
      drag.active = true;
      suppressClickUntilRef.current = Date.now() + 450;
      setIsInteracting(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if capture is unsupported by this pointer event source.
      }
    }
    const currentLayout = layoutRef.current;
    const currentZoom = zoomRef.current;
    const nextPan = clampPan(
      { x: drag.startPanX + dx, y: drag.startPanY + dy },
      currentZoom,
      { width: viewport.clientWidth, height: viewport.clientHeight },
      currentLayout
    );
    applyTransform(nextPan, currentZoom);
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') {
      return;
    }
    if (pointerDragRef.current?.pointerId === event.pointerId) {
      if (pointerDragRef.current.active) {
        suppressClickUntilRef.current = Date.now() + 350;
      }
      pointerDragRef.current = null;
      setIsInteracting(false);
    }
  }

  function renderGraphNode(node: PositionedGenealogyNode) {
    const style = {
      left: node.x,
      top: node.y,
      width: node.width,
      height: node.height,
    };
    if (node.kind === 'deceased') {
      return (
        <div key={node.key} className="absolute z-10" style={style}>
          <DeceasedNode
            gender={gender}
            selectedCount={selectedCount}
            estateLabel={estateLabel}
          />
        </div>
      );
    }
    if (node.kind === 'lineage') {
      return (
        <div key={node.key} className="absolute z-10" style={style}>
          <LineageNode node={node} />
        </div>
      );
    }

    const heirId = node.heirId!;
    const treeNode = getTreeNode(snapshot, heirId, node.depth);
    const count = getGenealogyNodeCount(node, snapshot, relationshipPaths);
    const changeCount = (relative: EligibilityTreeNode, nextCount: number) => {
      if (nextCount === 0) {
        closeImpediments(node.key);
      }
      if (node.pathReference) {
        onPathCountChange(
          node.pathReference.group,
          node.pathReference.path,
          node.depth ?? 2,
          nextCount
        );
      } else {
        onCountChange(relative, nextCount);
      }
    };

    return (
      <div
        key={node.key}
        className="absolute z-10 transition-[left,top,height] duration-300 ease-out motion-reduce:transition-none"
        style={style}
      >
        <RelativeNode
          node={treeNode}
          graphKey={node.key}
          displayLabel={node.label}
          displayCount={count}
          selected={selectedNodeKey === node.key}
          impedimentsOpen={expandedNodeKeys.includes(node.key)}
          impediments={
            snapshot.entries.find(
              (entry) =>
                entry.heirId === heirId &&
                (entry.depth ?? 2) === (node.depth ?? 2)
            )?.impediments
          }
          onInspect={onInspect}
          onCountChange={changeCount}
          onImpedimentChange={onImpedimentChange}
          onImpedimentsToggle={toggleImpediments}
        />
      </div>
    );
  }

  function renderMobileNode(node: PositionedGenealogyNode) {
    if (node.kind === 'lineage') {
      return (
        <div
          key={node.key}
          className="border-l-2 border-dashed border-ilf-olive/60 py-1 pl-3"
        >
          <p className="mb-2 text-xs text-ilf-grey">{node.label}</p>
        </div>
      );
    }
    if (node.kind !== 'relative') {
      return null;
    }
    const heirId = node.heirId!;
    const treeNode = getTreeNode(snapshot, heirId, node.depth);
    const count = getGenealogyNodeCount(node, snapshot, relationshipPaths);
    const changeCount = (relative: EligibilityTreeNode, nextCount: number) => {
      if (nextCount === 0) {
        closeImpediments(node.key);
      }
      if (node.pathReference) {
        onPathCountChange(
          node.pathReference.group,
          node.pathReference.path,
          node.depth ?? 2,
          nextCount
        );
      } else {
        onCountChange(relative, nextCount);
      }
    };
    return (
      <div key={node.key} className="w-full">
        <RelativeNode
          node={treeNode}
          graphKey={node.key}
          displayLabel={node.label}
          displayCount={count}
          selected={selectedNodeKey === node.key}
          impedimentsOpen={expandedNodeKeys.includes(node.key)}
          isMobileLayout
          impediments={
            snapshot.entries.find(
              (entry) =>
                entry.heirId === heirId &&
                (entry.depth ?? 2) === (node.depth ?? 2)
            )?.impediments
          }
          onInspect={onInspect}
          onCountChange={changeCount}
          onImpedimentChange={onImpedimentChange}
          onImpedimentsToggle={toggleImpediments}
        />
      </div>
    );
  }

  function renderBranch(branch: FamilyBranchId) {
    return layout.nodes
      .filter((node) => node.branch === branch)
      .sort((a, b) => a.rank - b.rank || a.order - b.order)
      .map(renderMobileNode);
  }

  function renderPathwayHelp() {
    return (
      <p className="border-l border-ilf-gold/60 pl-3 text-xs leading-relaxed text-ilf-grey">
        Counts are grouped by the known family pathway. A pathway that was not
        recorded remains unconnected until its actual relationship is known.
      </p>
    );
  }

  function renderGenerationButtons(
    entries: readonly { readonly heirId: HeirId; readonly label: string }[]
  ) {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {entries.map(({ heirId, label }) => (
          <button
            key={heirId}
            type="button"
            onClick={() => handleAddGeneration(heirId)}
            className="min-h-11 text-left text-xs font-medium text-ilf-gold hover:text-ilf-ivory focus-visible:outline-2 focus-visible:outline-ilf-gold"
          >
            + Add generation through {label}
          </button>
        ))}
      </div>
    );
  }

  function renderDesktopGenerationControls() {
    return (
      <details className="hidden rounded-2xl border border-ilf-olive/30 bg-ilf-deep/75 px-4 py-2 md:block">
        <summary className="min-h-11 cursor-pointer py-2.5 text-xs font-semibold text-ilf-gold focus-visible:outline-2 focus-visible:outline-ilf-gold">
          + Add another generation
        </summary>
        <div className="grid gap-4 pb-3 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ilf-grey">
              Ancestors
            </p>
            {renderGenerationButtons([
              { heirId: 'maternal_grandfather', label: 'maternal grandfather' },
              { heirId: 'maternal_grandmother', label: 'maternal grandmother' },
              { heirId: 'paternal_grandfather', label: 'paternal grandfather' },
              { heirId: 'paternal_grandmother', label: 'paternal grandmother' },
            ])}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ilf-grey">
              Descendants
            </p>
            {renderGenerationButtons([
              { heirId: 'sons_son', label: 'a son' },
              { heirId: 'sons_daughter', label: 'a son' },
              { heirId: 'daughters_child', label: 'a daughter' },
            ])}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ilf-grey">
              Extended family
            </p>
            {renderGenerationButtons([
              { heirId: 'full_brothers_son', label: 'a full brother' },
              { heirId: 'consanguine_brothers_son', label: 'a consanguine brother' },
              { heirId: 'full_paternal_uncles_son', label: 'a full paternal uncle' },
              { heirId: 'consanguine_paternal_uncles_son', label: 'a consanguine paternal uncle' },
              {
                heirId: 'sisters_or_non_agnatic_siblings_child',
                label: 'a known sibling pathway',
              },
              {
                heirId: 'maternal_uncle_aunt_or_paternal_aunt',
                label: 'a known aunt or uncle pathway',
              },
            ])}
          </div>
        </div>
      </details>
    );
  }

  function renderUnclassifiedPaths() {
    const unclassified = [
      ...relationshipPaths.siblingDescendants
        .filter((entry) => entry.path === 'unclassified' && entry.count > 0)
        .map((entry) => ({
          group: 'siblingDescendants' as const,
          path: 'unclassified' as const,
          heirId: 'sisters_or_non_agnatic_siblings_child' as const,
          depth: entry.depth,
          count: entry.count,
        })),
      ...relationshipPaths.auntUncleClaimants
        .filter((entry) => entry.path === 'unclassified' && entry.count > 0)
        .map((entry) => ({
          group: 'auntUncleClaimants' as const,
          path: 'unclassified' as const,
          heirId: 'maternal_uncle_aunt_or_paternal_aunt' as const,
          depth: entry.depth,
          count: entry.count,
        })),
    ];
    if (unclassified.length === 0) {
      return null;
    }
    return (
      <section
        aria-label="Unclassified family pathways"
        className="space-y-3 rounded-2xl border border-dashed border-ilf-gold/50 p-4"
      >
        <h3 className="text-sm font-semibold text-ilf-gold">
          Path not yet specified
        </h3>
        {renderPathwayHelp()}
        {unclassified.map((entry) => {
          const node = getTreeNode(snapshot, entry.heirId, entry.depth);
          const label = `Path not specified · Generation ${entry.depth}`;
          return (
            <div key={`${entry.group}:${entry.depth}`} className="max-w-sm">
              <RelativeNode
                node={node}
                graphKey={`${entry.heirId}:path:${entry.group}:unclassified:${entry.depth}`}
                displayLabel={label}
                displayCount={entry.count}
                selected={false}
                impedimentsOpen={expandedNodeKeys.includes(
                  `${entry.heirId}:path:${entry.group}:unclassified:${entry.depth}`
                )}
                isMobileLayout
                onInspect={onInspect}
                onCountChange={(_, count) => {
                  if (count === 0) {
                    closeImpediments(
                      `${entry.heirId}:path:${entry.group}:unclassified:${entry.depth}`
                    );
                  }
                  onPathCountChange(
                    entry.group,
                    entry.path,
                    entry.depth,
                    count
                  );
                }}
                onImpedimentChange={onImpedimentChange}
                onImpedimentsToggle={toggleImpediments}
              />
            </div>
          );
        })}
      </section>
    );
  }

  function renderNonGenealogicalClaimants() {
    return (
      <section
        aria-label="Non-genealogical claimants"
        className="space-y-3 rounded-2xl border border-dashed border-ilf-olive/50 p-4"
      >
        <div>
          <h3 className="text-sm font-semibold text-ilf-ivory">
            Other claimants · no genealogical edge
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ilf-grey">
            These categories are not shown as blood relationships. The
            eligibility engine applies its existing safeguards.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {NON_GENEALOGICAL_HEIRS.map((heirId) => {
            const node = getTreeNode(snapshot, heirId);
            return (
              <RelativeNode
                key={heirId}
                node={node}
                graphKey={heirId}
                selected={selectedNodeKey === heirId}
                impedimentsOpen={expandedNodeKeys.includes(heirId)}
                isMobileLayout
                onInspect={onInspect}
                onCountChange={onCountChange}
                onImpedimentChange={onImpedimentChange}
                onImpedimentsToggle={toggleImpediments}
              />
            );
          })}
        </div>
      </section>
    );
  }

  function renderExtendedDetails() {
    return (
      <details
        open={isExtendedOpen}
        onToggle={(event) => setIsExtendedOpen(event.currentTarget.open)}
        className="group rounded-2xl border border-ilf-olive/30 bg-ilf-deep/75 px-4 py-1"
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
          <span>
            Extended family
            <span className="mt-1 block text-xs font-normal text-ilf-grey">
              Nephews, uncles, cousins, distant kindred and other claimants
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-full border border-ilf-olive/40 text-base text-ilf-gold transition-transform duration-200 group-open:rotate-45"
          >
            +
          </span>
        </summary>
        <div className="space-y-5 pb-4">
          {renderPathwayHelp()}
          <section aria-label="Nephews through brothers" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ilf-grey">
              Nephews · children through brothers
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {renderBranch('nephews')}
            </div>
          </section>
          <section aria-label="Paternal uncles" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ilf-grey">
              Paternal uncles · siblings of the father
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {renderBranch('paternal-uncles')}
            </div>
          </section>
          <section aria-label="Cousins through paternal uncles" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ilf-grey">
              Cousins · children through paternal uncles
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {renderBranch('cousins')}
            </div>
          </section>
          <section aria-label="Distant kindred pathways" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ilf-grey">
              Distant kindred · scholarly review
            </h3>
            {renderPathwayHelp()}
            <div className="grid gap-3 sm:grid-cols-2">
              {renderBranch('distant-kindred')}
            </div>
          </section>
          {renderUnclassifiedPaths()}
          {renderNonGenealogicalClaimants()}
        </div>
      </details>
    );
  }

  function renderDesktopCanvas() {
    const activeKeys = new Set(
      layout.nodes
        .filter(
          (node) =>
            node.kind === 'relative' &&
            getGenealogyNodeCount(node, snapshot, relationshipPaths) > 0
        )
        .map((node) => node.key)
    );
    const highlightedEdges = getHighlightedEdgeIds(selectedNodeKey, layout);

    return (
      <section
        aria-label="Genealogy canvas"
        className="hidden overflow-hidden rounded-2xl border border-ilf-olive/35 bg-ilf-deep md:block"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ilf-olive/25 px-4 py-2.5">
          <div>
            <h3 className="text-sm font-semibold text-ilf-ivory">
              Family relationships
            </h3>
            <p className="text-[11px] text-ilf-grey">
              Drag with one finger to pan · Pinch with two fingers to zoom · Tap any relative to trace lineage
            </p>
          </div>
          <span className="hidden rounded-full border border-ilf-olive/30 px-2.5 py-0.5 text-[10px] font-medium text-ilf-grey lg:inline-block">
            {Math.round(zoom * 100)}% zoom
          </span>
        </div>
        <div
          ref={viewportRef}
          role="group"
          aria-label="Interactive genealogy map"
          tabIndex={0}
          onClickCapture={(event) => {
            if (Date.now() < suppressClickUntilRef.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) {
              return;
            }
            if (event.key === 'ArrowLeft') panBy(80, 0);
            if (event.key === 'ArrowRight') panBy(-80, 0);
            if (event.key === 'ArrowUp') panBy(0, 80);
            if (event.key === 'ArrowDown') panBy(0, -80);
            if (event.key === '+' || event.key === '=') zoomBy(1.18);
            if (event.key === '-') zoomBy(0.85);
          }}
          className={`relative h-[min(70dvh,52rem)] min-h-[27rem] select-none touch-none overscroll-none overflow-hidden [-webkit-touch-callout:none] [-webkit-user-select:none] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ilf-gold ${
            isInteracting ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            className={`absolute left-0 top-0 origin-top-left touch-none will-change-transform ${
              isInteracting
                ? 'transition-none'
                : 'transition-transform duration-200 ease-out motion-reduce:transition-none'
            }`}
            style={{
              width: layout.width,
              height: layout.height,
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          >
            <MotionConfig reducedMotion="user">
              <svg
                aria-label="Family relationship connectors"
                className="pointer-events-none absolute inset-0"
                width={layout.width}
                height={layout.height}
                viewBox={`0 0 ${layout.width} ${layout.height}`}
              >
                {layout.edges.map((edge) => {
                  const isTraced = highlightedEdges.has(edge.id);
                  const isActive =
                    isTraced ||
                    edge.kind === 'spouse' ||
                    activeKeys.has(edge.sourceKey) ||
                    activeKeys.has(edge.targetKey);
                  return (
                    <motion.path
                      key={edge.id}
                      data-source={edge.sourceKey}
                      data-target={edge.targetKey}
                      data-relationship={edge.kind}
                      initial={false}
                      animate={{ d: getConnectorPath(edge, layout) }}
                      transition={{
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      fill="none"
                      stroke={
                        isTraced || edge.kind === 'spouse'
                          ? 'var(--ilf-gold)'
                          : edge.kind === 'sibling'
                            ? 'var(--ilf-grey)'
                            : activeKeys.has(edge.sourceKey) ||
                                activeKeys.has(edge.targetKey)
                              ? 'var(--ilf-gold)'
                              : 'var(--ilf-olive)'
                      }
                      strokeOpacity={
                        isTraced
                          ? 1
                          : edge.kind === 'parent-child' && isActive
                            ? 0.85
                            : 0.55
                      }
                      strokeWidth={isTraced ? 3 : edge.kind === 'spouse' ? 2.5 : 2}
                      strokeDasharray={edge.kind === 'sibling' ? '5 5' : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <title>{edge.label}</title>
                    </motion.path>
                  );
                })}
              </svg>
            </MotionConfig>
            {layout.nodes.map(renderGraphNode)}
          </div>

          {/* Floating Apple Maps-style pan controls */}
          <div
            role="group"
            aria-label="Pan controls"
            data-genealogy-node="controls-pan"
            className="ilf-floating-bar absolute bottom-3 left-3 z-20 hidden items-center gap-0.5 rounded-full p-1 sm:flex"
          >
            <button
              type="button"
              aria-label="Pan canvas left"
              onClick={() => panBy(180, 0)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-sm text-ilf-ivory transition-colors hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Pan canvas up"
              onClick={() => panBy(0, 180)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-sm text-ilf-ivory transition-colors hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              ↑
            </button>
            <button
              type="button"
              aria-label="Pan canvas down"
              onClick={() => panBy(0, -180)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-sm text-ilf-ivory transition-colors hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Pan canvas right"
              onClick={() => panBy(-180, 0)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-sm text-ilf-ivory transition-colors hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              →
            </button>
          </div>

          {/* Floating Apple Maps-style zoom & fit controls */}
          <div
            role="group"
            aria-label="Canvas zoom controls"
            data-genealogy-node="controls-zoom"
            className="ilf-floating-bar absolute bottom-3 right-3 z-20 flex items-center gap-0.5 rounded-full p-1"
          >
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => zoomBy(0.85)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full text-base text-ilf-ivory transition-colors hover:bg-ilf-olive/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              −
            </button>
            <button
              type="button"
              aria-label="Zoom to 100% centered on Deceased"
              onClick={focusDeceasedAtReadableZoom}
              className="min-h-10 min-w-12 cursor-pointer rounded-full px-2 text-center text-xs font-medium tabular-nums text-ilf-ivory transition-colors hover:bg-ilf-olive/20 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => zoomBy(1.18)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full text-base text-ilf-gold transition-colors hover:bg-ilf-gold/15 active:scale-90 focus-visible:outline-2 focus-visible:outline-ilf-gold"
            >
              +
            </button>
            <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-ilf-olive/30" />
            <button
              type="button"
              aria-label="Fit entire tree in view"
              onClick={fitToViewport}
              className="min-h-10 cursor-pointer rounded-full bg-ilf-gold/15 px-3 text-xs font-semibold text-ilf-gold transition-all hover:bg-ilf-gold hover:text-ilf-deep active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ilf-gold"
            >
              Fit
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ilf-olive/25 px-4 py-2 text-[10px] text-ilf-grey">
          <span>
            Double-tap background to toggle zoom · Tap % for 100% view
          </span>
          <span>
            Parentage · shared-parent lines · spouse relationship
          </span>
        </div>
      </section>
    );
  }

  function getBranchCount(branches: readonly FamilyBranchId[]): number {
    return layout.nodes
      .filter(
        (node) =>
          node.kind === 'relative' &&
          node.branch &&
          branches.includes(node.branch)
      )
      .reduce(
        (sum, node) =>
          sum + getGenealogyNodeCount(node, snapshot, relationshipPaths),
        0
      );
  }

  function renderMobileBranch(
    title: string,
    description: string,
    branch: FamilyBranchId,
    defaultOpen = false,
    controlledOpen?: boolean
  ) {
    const nodes = layout.nodes
      .filter((node) => node.branch === branch)
      .sort((a, b) => a.rank - b.rank || a.order - b.order);
    return (
      <MobileBranch
        key={branch}
        title={title}
        description={description}
        selectedCount={getBranchCount([branch])}
        defaultOpen={defaultOpen}
        open={controlledOpen}
        onToggle={
          controlledOpen === undefined
            ? undefined
            : (open) => setMobileBranchOpen(branch, open)
        }
      >
        <div className="space-y-3">{nodes.map(renderMobileNode)}</div>
      </MobileBranch>
    );
  }

  function renderMobileTree() {
    const childCount = getBranchCount([
      'children',
      'sons-line',
      'daughters-line',
    ]);
    const extendedCount = getBranchCount([
      'nephews',
      'paternal-uncles',
      'cousins',
      'distant-kindred',
    ]);

    return (
      <section
        aria-label="Expandable family tree"
        className="space-y-3 md:hidden"
      >
        <div className="mx-auto max-w-md rounded-2xl border-2 border-ilf-gold/80 bg-ilf-deep p-5 text-center shadow-xs ring-4 ring-ilf-gold/10">
          <p
            lang="ar"
            dir="rtl"
            className="font-arabic text-2xl text-ilf-gold"
          >
            {gender === 'male' ? 'المتوفى' : 'المتوفاة'}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-ilf-ivory">
            Deceased · {gender === 'male' ? 'Male' : 'Female'}
          </h3>
          <p className="mt-2 inline-block rounded-full bg-ilf-gold/12 px-3 py-0.5 text-xs font-medium text-ilf-gold">
            {selectedCount} living{' '}
            {selectedCount === 1 ? 'relative' : 'relatives'} recorded
          </p>
          {estateLabel ? (
            <p className="mt-1.5 text-xs text-ilf-grey">{estateLabel}</p>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className="mx-auto h-5 w-px bg-ilf-gold/60"
        />
        <div className="space-y-3">
          <MobileBranch
            title="Maternal lineage"
            description="Maternal grandparents are the parents of the mother."
            selectedCount={getBranchCount(['maternal'])}
            defaultOpen
          >
            <div className="space-y-3">
              {renderBranch('maternal')}
              {renderGenerationButtons([
                { heirId: 'maternal_grandfather', label: 'maternal grandfather' },
                { heirId: 'maternal_grandmother', label: 'maternal grandmother' },
              ])}
            </div>
          </MobileBranch>
          <MobileBranch
            title="Paternal lineage"
            description="Paternal grandparents are the parents of the father."
            selectedCount={getBranchCount(['paternal'])}
            defaultOpen
          >
            <div className="space-y-3">
              {renderBranch('paternal')}
              {renderGenerationButtons([
                { heirId: 'paternal_grandfather', label: 'paternal grandfather' },
                { heirId: 'paternal_grandmother', label: 'paternal grandmother' },
              ])}
            </div>
          </MobileBranch>
          {renderMobileBranch(
            'Surviving spouse',
            gender === 'male'
              ? 'Wife or wives of the deceased.'
              : 'Husband of the deceased.',
            'spouse',
            true
          )}
          <MobileBranch
            title="Full siblings"
            description="Share both mother and father with the deceased."
            selectedCount={getBranchCount(['full-siblings'])}
          >
            <div className="space-y-3">{renderBranch('full-siblings')}</div>
          </MobileBranch>
          <MobileBranch
            title="Paternal siblings"
            description="Share the father with the deceased."
            selectedCount={getBranchCount(['paternal-siblings'])}
          >
            <div className="space-y-3">{renderBranch('paternal-siblings')}</div>
          </MobileBranch>
          <MobileBranch
            title="Maternal siblings"
            description="Share the mother with the deceased."
            selectedCount={getBranchCount(['maternal-siblings'])}
          >
            <div className="space-y-3">{renderBranch('maternal-siblings')}</div>
          </MobileBranch>
          <MobileBranch
            title="Children and descendants"
            description="Children connect to the deceased; further generations connect through their selected line."
            selectedCount={childCount}
            defaultOpen
          >
            <div className="space-y-3">
              {renderBranch('children')}
              <div className="border-l-2 border-ilf-olive/40 pl-3">
                <p className="mb-2 text-xs font-medium text-ilf-grey">
                  Descendants through a son
                </p>
                <div className="space-y-3">{renderBranch('sons-line')}</div>
                {(['sons_son', 'sons_daughter'] as const).map((heirId) => (
                  <button
                    key={heirId}
                    type="button"
                    onClick={() => onAddGeneration(heirId)}
                    className="min-h-11 text-left text-xs font-medium text-ilf-gold focus-visible:outline-2 focus-visible:outline-ilf-gold"
                  >
                    + Add a generation through {HEIR_DEFINITIONS[heirId].englishName}
                  </button>
                ))}
              </div>
              <div className="border-l-2 border-ilf-olive/40 pl-3">
                <p className="mb-2 text-xs font-medium text-ilf-grey">
                  Descendants through a daughter · scholarly review
                </p>
                <div className="space-y-3">
                  {renderBranch('daughters-line')}
                </div>
                <button
                  type="button"
                  onClick={() => onAddGeneration('daughters_child')}
                  className="min-h-11 text-left text-xs font-medium text-ilf-gold focus-visible:outline-2 focus-visible:outline-ilf-gold"
                >
                  + Add a generation through a daughter
                </button>
              </div>
            </div>
          </MobileBranch>
          <MobileBranch
            title="Extended family"
            description="Nephews, uncles, cousins and distant kindred."
            selectedCount={extendedCount}
            open={isExtendedOpen}
            onToggle={setIsExtendedOpen}
          >
            <div className="space-y-4 border-l border-ilf-olive/50 pl-3">
              {renderMobileBranch(
                'Nephews through brothers',
                'Agnatic descendants through full or consanguine brothers.',
                'nephews',
                false,
                openMobileBranches.includes('nephews')
              )}
              {renderGenerationButtons([
                { heirId: 'full_brothers_son', label: 'a full brother' },
                { heirId: 'consanguine_brothers_son', label: 'a consanguine brother' },
              ])}
              {renderMobileBranch(
                'Paternal uncles',
                'Siblings of the deceased’s father.',
                'paternal-uncles',
                false,
                openMobileBranches.includes('paternal-uncles')
              )}
              {renderMobileBranch(
                'Cousins through paternal uncles',
                'Children through the corresponding paternal-uncle line.',
                'cousins',
                false,
                openMobileBranches.includes('cousins')
              )}
              {renderGenerationButtons([
                { heirId: 'full_paternal_uncles_son', label: 'a full paternal uncle' },
                { heirId: 'consanguine_paternal_uncles_son', label: 'a consanguine paternal uncle' },
              ])}
              {renderMobileBranch(
                'Distant kindred',
                'Claimant paths remain separate and may require scholarly review.',
                'distant-kindred',
                false,
                openMobileBranches.includes('distant-kindred')
              )}
              {renderGenerationButtons([
                {
                  heirId: 'sisters_or_non_agnatic_siblings_child',
                  label: 'a known sibling pathway',
                },
                {
                  heirId: 'maternal_uncle_aunt_or_paternal_aunt',
                  label: 'a known aunt or uncle pathway',
                },
              ])}
              {renderUnclassifiedPaths()}
              {renderNonGenealogicalClaimants()}
            </div>
          </MobileBranch>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {renderDesktopCanvas()}
      {renderDesktopGenerationControls()}
      {renderMobileTree()}
      <div className="hidden md:block">{renderExtendedDetails()}</div>
      {renderUnclassifiedPaths()}
    </div>
  );
}
