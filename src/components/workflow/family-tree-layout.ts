import { HEIR_DEFINITIONS } from '@/domain';
import type { DeceasedGender, HeirId } from '@/domain';
import type { DynamicEligibilitySnapshot } from '@/modules/eligibility-engine';
import type {
  AuntUncleClaimantPath,
  RelationshipPathCounts,
  SiblingDescendantPath,
} from './workflow-draft';

export type FamilyBranchId =
  | 'maternal'
  | 'paternal'
  | 'spouse'
  | 'full-siblings'
  | 'paternal-siblings'
  | 'maternal-siblings'
  | 'children'
  | 'sons-line'
  | 'daughters-line'
  | 'nephews'
  | 'paternal-uncles'
  | 'cousins'
  | 'distant-kindred';

export type GenealogyNodeKind = 'deceased' | 'relative' | 'lineage';
export type GenealogyEdgeKind = 'parent-child' | 'sibling' | 'spouse';

export interface GenealogyPathReference {
  readonly group: keyof RelationshipPathCounts;
  readonly path: SiblingDescendantPath | AuntUncleClaimantPath;
}

export interface GenealogyNodeDefinition {
  readonly key: string;
  readonly kind: GenealogyNodeKind;
  readonly label: string;
  readonly relationDescription: string;
  readonly heirId?: HeirId;
  readonly depth?: number;
  readonly pathReference?: GenealogyPathReference;
  readonly branch?: FamilyBranchId;
  readonly parentKeys: readonly string[];
  readonly sameGenerationAs?: string;
  readonly spouseOf?: string;
  readonly baseRank?: number;
  readonly order: number;
  readonly side?: 'left' | 'right';
  readonly width: number;
  readonly height: number;
}

export interface PositionedGenealogyNode extends GenealogyNodeDefinition {
  readonly rank: number;
  readonly x: number;
  readonly y: number;
}

export interface GenealogyEdge {
  readonly id: string;
  readonly sourceKey: string;
  readonly targetKey: string;
  readonly kind: GenealogyEdgeKind;
  readonly label: string;
}

export interface GenealogyLayout {
  readonly nodes: readonly PositionedGenealogyNode[];
  readonly edges: readonly GenealogyEdge[];
  readonly width: number;
  readonly height: number;
  readonly deceasedCenterX: number;
  readonly deceasedCenterY: number;
}

const RELATIVE_WIDTH = 184;
const RELATIVE_HEIGHT = 210;
const EXPANDED_IMPEDIMENT_HEIGHT = 180;
const LINEAGE_WIDTH = 176;
const LINEAGE_HEIGHT = 82;
const DECEASED_WIDTH = 232;
const DECEASED_HEIGHT = 174;
const HORIZONTAL_GAP = 28;
const VERTICAL_GAP = 54;
const CANVAS_PADDING = 28;

const PATH_LABELS: Readonly<Record<
  SiblingDescendantPath | AuntUncleClaimantPath,
  string
>> = {
  fullSister: 'Full sister’s line',
  consanguineSister: 'Paternal half-sister’s line',
  uterineSibling: 'Uterine sibling’s line',
  maternalUncleOrAunt: 'Mother’s sibling line',
  paternalAunt: 'Father’s sister line',
  unclassified: 'Lineage not specified',
};

function relativeKey(heirId: HeirId, depth?: number): string {
  return depth === undefined ? heirId : `${heirId}:${depth}`;
}

function pathKey(
  group: keyof RelationshipPathCounts,
  path: string,
  depth: number
): string {
  const heirId =
    group === 'siblingDescendants'
      ? 'sisters_or_non_agnatic_siblings_child'
      : 'maternal_uncle_aunt_or_paternal_aunt';
  return `${heirId}:path:${group}:${path}:${depth}`;
}

function sequentialDepths(depths: readonly number[] | undefined): number[] {
  const maxDepth = Math.max(2, ...(depths ?? [2]));
  return Array.from({ length: maxDepth - 1 }, (_, index) => index + 2);
}

function getPathCount(
  paths: RelationshipPathCounts,
  group: keyof RelationshipPathCounts,
  path: string,
  depth: number
): number {
  return paths[group].find(
    (entry) => entry.path === path && entry.depth === depth
  )?.count ?? 0;
}

function getOrderedChildren(
  node: GenealogyNodeDefinition,
  nodes: readonly GenealogyNodeDefinition[]
): readonly GenealogyNodeDefinition[] {
  return nodes
    .filter((candidate) => candidate.parentKeys.includes(node.key))
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
}

function resolveRanks(
  nodes: readonly GenealogyNodeDefinition[]
): ReadonlyMap<string, number> {
  const byKey = new Map(nodes.map((node) => [node.key, node]));
  const ranks = new Map<string, number>();
  const visiting = new Set<string>();

  function getRank(key: string): number {
    const cached = ranks.get(key);
    if (cached !== undefined) {
      return cached;
    }

    const node = byKey.get(key);
    if (!node) {
      throw new Error(`Unknown genealogy node reference: ${key}`);
    }
    if (visiting.has(key)) {
      throw new Error(`Genealogy relationship cycle detected at ${key}`);
    }

    visiting.add(key);
    let rank: number;
    if (node.baseRank !== undefined) {
      rank = node.baseRank;
    } else if (node.sameGenerationAs) {
      rank = getRank(node.sameGenerationAs);
    } else if (node.spouseOf) {
      rank = getRank(node.spouseOf);
    } else if (node.parentKeys.length > 0) {
      rank =
        Math.max(...node.parentKeys.map((parentKey) => getRank(parentKey))) +
        1;
    } else {
      throw new Error(`Genealogy node has no generational anchor: ${key}`);
    }
    visiting.delete(key);
    ranks.set(key, rank);
    return rank;
  }

  for (const node of nodes) {
    getRank(node.key);
  }

  for (const node of nodes) {
    if (node.sameGenerationAs && getRank(node.sameGenerationAs) !== ranks.get(node.key)) {
      throw new Error(`Sibling relationship has inconsistent generations: ${node.key}`);
    }
    if (node.spouseOf && getRank(node.spouseOf) !== ranks.get(node.key)) {
      throw new Error(`Spouse relationship has inconsistent generations: ${node.key}`);
    }
  }

  return ranks;
}

export function layoutGenealogyGraph(
  definitions: readonly GenealogyNodeDefinition[]
): GenealogyLayout {
  const byKey = new Map<string, GenealogyNodeDefinition>();
  for (const node of definitions) {
    if (byKey.has(node.key)) {
      throw new Error(`Duplicate genealogy node key: ${node.key}`);
    }
    byKey.set(node.key, node);
  }

  for (const node of definitions) {
    for (const relatedKey of [
      ...node.parentKeys,
      ...(node.sameGenerationAs ? [node.sameGenerationAs] : []),
      ...(node.spouseOf ? [node.spouseOf] : []),
    ]) {
      if (!byKey.has(relatedKey)) {
        throw new Error(`Unknown genealogy node reference: ${relatedKey}`);
      }
    }
  }

  const ranks = resolveRanks(definitions);
  const rankGroups = new Map<number, GenealogyNodeDefinition[]>();
  for (const node of definitions) {
    const rank = ranks.get(node.key)!;
    const group = rankGroups.get(rank) ?? [];
    group.push(node);
    rankGroups.set(rank, group);
  }

  const root = byKey.get('deceased');
  if (!root || root.kind !== 'deceased' || ranks.get(root.key) !== 0) {
    throw new Error('Genealogy layout requires a deceased root at generation zero.');
  }

  const rootLayer = rankGroups.get(0) ?? [];
  const leftNodes = rootLayer
    .filter((node) => node.key !== root.key && node.side === 'left')
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
  const rightNodes = rootLayer
    .filter((node) => node.key !== root.key && node.side !== 'left')
    .sort((a, b) => {
      const aIsSpouse = a.spouseOf === root.key ? 0 : 1;
      const bIsSpouse = b.spouseOf === root.key ? 0 : 1;
      return aIsSpouse - bIsSpouse || a.order - b.order || a.key.localeCompare(b.key);
    });

  const leftExtent =
    leftNodes.reduce((width, node) => width + node.width, 0) +
    HORIZONTAL_GAP * leftNodes.length;
  const rightExtent =
    rightNodes.reduce((width, node) => width + node.width, 0) +
    HORIZONTAL_GAP * rightNodes.length;
  const rootRadius = Math.max(leftExtent, rightExtent);
  const width = rootRadius * 2 + root.width + CANVAS_PADDING * 2;
  const deceasedX = CANVAS_PADDING + rootRadius;
  const rootCenter = deceasedX + root.width / 2;
  const provisional = new Map<string, { x: number; y: number }>();

  provisional.set(root.key, {
    x: deceasedX,
    y: 0,
  });

  let leftCursor = deceasedX - HORIZONTAL_GAP;
  for (const node of leftNodes) {
    leftCursor -= node.width;
    provisional.set(node.key, { x: leftCursor, y: 0 });
    leftCursor -= HORIZONTAL_GAP;
  }

  let rightCursor = deceasedX + root.width + HORIZONTAL_GAP;
  for (const node of rightNodes) {
    provisional.set(node.key, { x: rightCursor, y: 0 });
    rightCursor += node.width + HORIZONTAL_GAP;
  }

  const orderedRanks = [...rankGroups.keys()].sort((a, b) => a - b);
  const ranksToPlace = orderedRanks.filter((rank) => rank !== 0);
  const placementOrder = [
    ...ranksToPlace.filter((rank) => rank < 0).sort((a, b) => b - a),
    ...ranksToPlace.filter((rank) => rank > 0).sort((a, b) => a - b),
  ];

  for (const rank of placementOrder) {
    const group = rankGroups.get(rank)!;
    const neighborRank = rank < 0 ? rank + 1 : rank - 1;
    const neighborPositions = group.map((node) => {
      const relatedKeys =
        rank < 0
          ? getOrderedChildren(node, definitions)
              .filter((child) => ranks.get(child.key) === neighborRank)
              .map((child) => child.key)
          : node.parentKeys.filter(
              (parentKey) => ranks.get(parentKey) === neighborRank
            );
      const centers = relatedKeys.map((key) => {
        const position = provisional.get(key)!;
        return position.x + byKey.get(key)!.width / 2;
      });
      return {
        node,
        barycenter:
          centers.length > 0
            ? centers.reduce((sum, center) => sum + center, 0) / centers.length
            : rootCenter,
      };
    });

    const sorted = neighborPositions.sort(
      (a, b) =>
        a.barycenter - b.barycenter ||
        a.node.order - b.node.order ||
        a.node.key.localeCompare(b.node.key)
    );
    const totalWidth =
      sorted.reduce((sum, entry) => sum + entry.node.width, 0) +
      HORIZONTAL_GAP * Math.max(0, sorted.length - 1);
    let cursor = rootCenter - totalWidth / 2;
    for (const { node } of sorted) {
      provisional.set(node.key, { x: cursor, y: 0 });
      cursor += node.width + HORIZONTAL_GAP;
    }
  }

  const maxRankHeight = new Map<number, number>();
  for (const [rank, group] of rankGroups) {
    maxRankHeight.set(
      rank,
      Math.max(...group.map((node) => node.height))
    );
  }

  const yByRank = new Map<number, number>();
  let yCursor = CANVAS_PADDING;
  for (const rank of orderedRanks) {
    yByRank.set(rank, yCursor);
    yCursor += maxRankHeight.get(rank)! + VERTICAL_GAP;
  }

  const nodes: PositionedGenealogyNode[] = definitions.map((node) => ({
    ...node,
    rank: ranks.get(node.key)!,
    x: provisional.get(node.key)!.x,
    y: yByRank.get(ranks.get(node.key)!)!,
  }));
  const leftmost = Math.min(...nodes.map((node) => node.x));
  const rightmost = Math.max(...nodes.map((node) => node.x + node.width));
  const horizontalShift = Math.max(0, CANVAS_PADDING - leftmost);
  const positionedNodes =
    horizontalShift === 0
      ? nodes
      : nodes.map((node) => ({ ...node, x: node.x + horizontalShift }));
  const layoutWidth = Math.max(
    width,
    rightmost + horizontalShift + CANVAS_PADDING
  );
  const positionedByKey = new Map(positionedNodes.map((node) => [node.key, node]));
  const edges: GenealogyEdge[] = [];

  for (const node of positionedNodes) {
    for (const parentKey of node.parentKeys) {
      edges.push({
        id: `${parentKey}->${node.key}`,
        sourceKey: parentKey,
        targetKey: node.key,
        kind: 'parent-child',
        label: node.relationDescription,
      });
    }
    if (node.sameGenerationAs) {
      edges.push({
        id: `${node.sameGenerationAs}~${node.key}`,
        sourceKey: node.sameGenerationAs,
        targetKey: node.key,
        kind: 'sibling',
        label: node.relationDescription,
      });
    }
    if (node.spouseOf) {
      edges.push({
        id: `${node.spouseOf}=${node.key}`,
        sourceKey: node.spouseOf,
        targetKey: node.key,
        kind: 'spouse',
        label: node.relationDescription,
      });
    }
  }

  for (const edge of edges) {
    const source = positionedByKey.get(edge.sourceKey)!;
    const target = positionedByKey.get(edge.targetKey)!;
    if (
      edge.kind === 'parent-child' &&
      source.rank + 1 !== target.rank
    ) {
      throw new Error(`Parent-child edge skips a generation: ${edge.id}`);
    }
    if (
      edge.kind !== 'parent-child' &&
      source.rank !== target.rank
    ) {
      throw new Error(`Same-generation edge spans generations: ${edge.id}`);
    }
  }

  return {
    nodes: positionedNodes,
    edges,
    width: layoutWidth,
    height: yCursor - VERTICAL_GAP + CANVAS_PADDING,
    deceasedCenterX: rootCenter + horizontalShift,
    deceasedCenterY:
      yByRank.get(0)! + root.height / 2,
  };
}

export function buildGenealogyLayout(
  gender: DeceasedGender,
  depthRows: Record<string, readonly number[]>,
  relationshipPaths: RelationshipPathCounts,
  includeExtended: boolean,
  expandedNodeKeys: readonly string[] = []
): GenealogyLayout {
  const expandedKeys = new Set(expandedNodeKeys);
  const definitions: GenealogyNodeDefinition[] = [];

  function addNode(node: GenealogyNodeDefinition): void {
    definitions.push(node);
  }

  function addRelative(
    heirId: HeirId,
    options: {
      readonly depth?: number;
      readonly label?: string;
      readonly relationDescription: string;
      readonly parentKeys?: readonly string[];
      readonly sameGenerationAs?: string;
      readonly spouseOf?: string;
      readonly baseRank?: number;
      readonly branch?: FamilyBranchId;
      readonly order: number;
      readonly side?: 'left' | 'right';
    }
  ): void {
    const key = relativeKey(heirId, options.depth);
    addNode({
      key,
      kind: 'relative',
      heirId,
      ...(options.depth !== undefined ? { depth: options.depth } : {}),
      label:
        options.label ??
        (options.depth === undefined
          ? HEIR_DEFINITIONS[heirId].englishName
          : `${HEIR_DEFINITIONS[heirId].englishName} · Generation ${options.depth}`),
      relationDescription: options.relationDescription,
      parentKeys: options.parentKeys ?? [],
      ...(options.sameGenerationAs
        ? { sameGenerationAs: options.sameGenerationAs }
        : {}),
      ...(options.spouseOf ? { spouseOf: options.spouseOf } : {}),
      ...(options.baseRank !== undefined
        ? { baseRank: options.baseRank }
        : {}),
      ...(options.branch ? { branch: options.branch } : {}),
      order: options.order,
      ...(options.side ? { side: options.side } : {}),
      width: RELATIVE_WIDTH,
      height: RELATIVE_HEIGHT,
    });
  }

  function addAncestorChain(
    heirId: HeirId,
    branch: 'maternal' | 'paternal',
    order: number
  ): string {
    const depths = sequentialDepths(depthRows[heirId]);
    for (const depth of [...depths].reverse()) {
      const key = relativeKey(heirId, depth);
      const parentDepth = depth + 1;
      const hasHigherAncestor = depths.includes(parentDepth);
      addRelative(heirId, {
        depth,
        label:
          depth === 2
            ? HEIR_DEFINITIONS[heirId].englishName
            : `Generation ${depth} ancestor · ${branch} line`,
        relationDescription:
          depth === 2
            ? `Generation 2 ${branch} grandparent`
            : `Generation ${depth} ancestor in the ${branch} line`,
        parentKeys: hasHigherAncestor
          ? [relativeKey(heirId, parentDepth)]
          : [],
        ...(!hasHigherAncestor ? { baseRank: -depth } : {}),
        branch,
        order: order + depth,
      });
    }
    return relativeKey(heirId, 2);
  }

  const maternalGrandfatherKey = addAncestorChain(
    'maternal_grandfather',
    'maternal',
    10
  );
  const maternalGrandmotherKey = addAncestorChain(
    'maternal_grandmother',
    'maternal',
    20
  );
  const paternalGrandfatherKey = addAncestorChain(
    'paternal_grandfather',
    'paternal',
    10
  );
  const paternalGrandmotherKey = addAncestorChain(
    'paternal_grandmother',
    'paternal',
    20
  );

  addRelative('mother', {
    relationDescription: 'Mother of the deceased',
    parentKeys: [maternalGrandfatherKey, maternalGrandmotherKey],
    branch: 'maternal',
    order: 10,
  });
  addRelative('father', {
    relationDescription: 'Father of the deceased',
    parentKeys: [paternalGrandfatherKey, paternalGrandmotherKey],
    branch: 'paternal',
    order: 20,
  });

  addNode({
    key: 'deceased',
    kind: 'deceased',
    label: 'Deceased',
    relationDescription: 'Central reference person for this family tree',
    parentKeys: ['mother', 'father'],
    order: 0,
    width: DECEASED_WIDTH,
    height: DECEASED_HEIGHT,
  });

  const spouseId: HeirId = gender === 'male' ? 'wife' : 'husband';
  addRelative(spouseId, {
    relationDescription: 'Surviving spouse of the deceased',
    spouseOf: 'deceased',
    branch: 'spouse',
    order: 0,
    side: 'right',
  });

  for (const [heirId, order] of [
    ['full_brother', 20],
    ['full_sister', 20],
  ] as const) {
    addRelative(heirId, {
      relationDescription: 'Full sibling; shares both parents with the deceased',
      parentKeys: ['mother', 'father'],
      branch: 'full-siblings',
      order,
      side: heirId === 'full_brother' ? 'left' : 'right',
    });
  }
  for (const [heirId, order] of [
    ['consanguine_brother', 30],
    ['consanguine_sister', 30],
  ] as const) {
    addRelative(heirId, {
      relationDescription: 'Paternal sibling; shares the father with the deceased',
      parentKeys: ['father'],
      branch: 'paternal-siblings',
      order,
      side: 'right',
    });
  }
  for (const [heirId, order] of [
    ['uterine_brother', 10],
    ['uterine_sister', 10],
  ] as const) {
    addRelative(heirId, {
      relationDescription: 'Maternal sibling; shares the mother with the deceased',
      parentKeys: ['mother'],
      branch: 'maternal-siblings',
      order,
      side: 'left',
    });
  }

  addRelative('son', {
    relationDescription: 'Child of the deceased',
    parentKeys: ['deceased'],
    branch: 'children',
    order: 10,
    side: 'left',
  });
  addRelative('daughter', {
    relationDescription: 'Child of the deceased',
    parentKeys: ['deceased'],
    branch: 'children',
    order: 20,
    side: 'right',
  });

  function addDescendantChain(
    heirId: HeirId,
    rootParentKey: string,
    branch: FamilyBranchId,
    order: number,
    include: boolean,
    rootParentLabel: string
  ): void {
    if (!include) {
      return;
    }
    const depths = sequentialDepths(depthRows[heirId]);
    for (const depth of depths) {
      addRelative(heirId, {
        depth,
        relationDescription:
          depth === 2
            ? `Generation 2 descendant through ${rootParentLabel}`
            : `Generation ${depth} descendant through the preceding generation`,
        parentKeys: [
          depth === 2
            ? rootParentKey
            : relativeKey(heirId, depth - 1),
        ],
        branch,
        order: order + depth,
      });
    }
  }

  addDescendantChain(
    'sons_son',
    'son',
    'sons-line',
    10,
    true,
    'a son'
  );
  addDescendantChain(
    'sons_daughter',
    'son',
    'sons-line',
    20,
    true,
    'a son'
  );
  addDescendantChain(
    'daughters_child',
    'daughter',
    'daughters-line',
    10,
    true,
    'a daughter'
  );

  if (includeExtended) {
    addDescendantChain(
      'full_brothers_son',
      'full_brother',
      'nephews',
      10,
      true,
      'a full brother'
    );
    addDescendantChain(
      'consanguine_brothers_son',
      'consanguine_brother',
      'nephews',
      20,
      true,
      'a consanguine brother'
    );
    addRelative('full_paternal_uncle', {
      relationDescription:
        'Full paternal uncle; shares both parents with the deceased’s father',
      parentKeys: [paternalGrandfatherKey, paternalGrandmotherKey],
      branch: 'paternal-uncles',
      order: 10,
    });
    addRelative('consanguine_paternal_uncle', {
      relationDescription:
        'Consanguine paternal uncle; shares the father with the deceased’s father',
      parentKeys: [paternalGrandfatherKey],
      branch: 'paternal-uncles',
      order: 20,
    });
    addDescendantChain(
      'full_paternal_uncles_son',
      'full_paternal_uncle',
      'cousins',
      10,
      true,
      'a full paternal uncle'
    );
    addDescendantChain(
      'consanguine_paternal_uncles_son',
      'consanguine_paternal_uncle',
      'cousins',
      20,
      true,
      'a consanguine paternal uncle'
    );

    const siblingPathAnchors: Readonly<
      Record<Exclude<SiblingDescendantPath, 'unclassified'>, {
        readonly parentKeys: readonly string[];
        readonly side: 'left' | 'right';
        readonly order: number;
      }>
    > = {
      fullSister: {
        parentKeys: ['mother', 'father'],
        side: 'left',
        order: 40,
      },
      consanguineSister: {
        parentKeys: ['father'],
        side: 'right',
        order: 40,
      },
      uterineSibling: {
        parentKeys: ['mother'],
        side: 'left',
        order: 50,
      },
    };

    for (const path of Object.keys(siblingPathAnchors) as Exclude<
      SiblingDescendantPath,
      'unclassified'
    >[]) {
      const anchor = siblingPathAnchors[path];
      const anchorKey = `lineage:${path}`;
      addNode({
        key: anchorKey,
        kind: 'lineage',
        label: PATH_LABELS[path],
        relationDescription: `Sibling lineage: ${PATH_LABELS[path]}`,
        parentKeys: anchor.parentKeys,
        branch: 'distant-kindred',
        order: anchor.order,
        side: anchor.side,
        width: LINEAGE_WIDTH,
        height: LINEAGE_HEIGHT,
      });
      const depths = sequentialDepths(
        depthRows.sisters_or_non_agnatic_siblings_child
      );
      for (const depth of depths) {
        const key = pathKey('siblingDescendants', path, depth);
        addNode({
          key,
          kind: 'relative',
          heirId: 'sisters_or_non_agnatic_siblings_child',
          depth,
          pathReference: { group: 'siblingDescendants', path },
          label:
            depth === 2
              ? `Child through a ${path === 'fullSister' ? 'full sister' : path === 'consanguineSister' ? 'paternal half-sister' : 'uterine sibling'}`
              : `Generation ${depth} through ${PATH_LABELS[path].toLowerCase()}`,
          relationDescription:
            depth === 2
              ? `Child of ${PATH_LABELS[path].toLowerCase()}`
              : `Descendant through the preceding ${path} generation`,
          parentKeys: [
            depth === 2
              ? anchorKey
              : pathKey('siblingDescendants', path, depth - 1),
          ],
          branch: 'distant-kindred',
          order: anchor.order + depth,
          width: RELATIVE_WIDTH,
          height: RELATIVE_HEIGHT,
        });
      }
    }

    const auntPaths: readonly {
      readonly path: Exclude<AuntUncleClaimantPath, 'unclassified'>;
      readonly siblingKey: string;
      readonly label: string;
      readonly order: number;
    }[] = [
      {
        path: 'maternalUncleOrAunt',
        siblingKey: 'mother',
        label: 'Maternal uncle or aunt',
        order: 10,
      },
      {
        path: 'paternalAunt',
        siblingKey: 'father',
        label: 'Paternal aunt',
        order: 20,
      },
    ];
    const auntDepths = sequentialDepths(
      depthRows.maternal_uncle_aunt_or_paternal_aunt
    );
    for (const entry of auntPaths) {
      for (const depth of auntDepths) {
        const key = pathKey('auntUncleClaimants', entry.path, depth);
        addNode({
          key,
          kind: 'relative',
          heirId: 'maternal_uncle_aunt_or_paternal_aunt',
          depth,
          pathReference: {
            group: 'auntUncleClaimants',
            path: entry.path,
          },
          label:
            depth === 2
              ? entry.label
              : `Generation ${depth} through ${entry.label.toLowerCase()}`,
          relationDescription:
            depth === 2
              ? `${entry.label} of the deceased’s ${entry.siblingKey}`
              : `Descendant through the preceding ${entry.label.toLowerCase()} generation`,
          ...(depth === 2
            ? { parentKeys: [], sameGenerationAs: entry.siblingKey }
            : {
                parentKeys: [
                  pathKey('auntUncleClaimants', entry.path, depth - 1),
                ],
              }),
          branch: 'distant-kindred',
          order: entry.order + depth,
          width: RELATIVE_WIDTH,
          height: RELATIVE_HEIGHT,
        });
      }
    }
  }

  return layoutGenealogyGraph(
    definitions.map((node) =>
      node.kind === 'relative' && expandedKeys.has(node.key)
        ? { ...node, height: node.height + EXPANDED_IMPEDIMENT_HEIGHT }
        : node
    )
  );
}

export function getGenealogyNodeCount(
  node: PositionedGenealogyNode,
  snapshot: DynamicEligibilitySnapshot,
  relationshipPaths: RelationshipPathCounts
): number {
  if (node.pathReference) {
    return getPathCount(
      relationshipPaths,
      node.pathReference.group,
      node.pathReference.path,
      node.depth ?? 2
    );
  }
  return (
    snapshot.entries.find(
      (entry) =>
        entry.heirId === node.heirId &&
        (entry.depth ?? 2) === (node.depth ?? 2)
    )?.count ?? 0
  );
}
