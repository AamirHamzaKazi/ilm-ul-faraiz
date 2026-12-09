import { describe, expect, it } from 'vitest';
import {
  buildGenealogyLayout,
  type GenealogyLayout,
} from '@/components/workflow/family-tree-layout';
import { DEFAULT_RELATIONSHIP_PATH_COUNTS } from '@/components/workflow/workflow-draft';

function getEdgePairs(layout: GenealogyLayout) {
  return new Set(
    layout.edges.map((edge) => `${edge.sourceKey}->${edge.targetKey}`)
  );
}

describe('family tree genealogy layout', () => {
  it('shows only the spouse compatible with the deceased gender', () => {
    const maleLayout = buildGenealogyLayout(
      'male',
      {},
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false
    );
    const femaleLayout = buildGenealogyLayout(
      'female',
      {},
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false
    );

    expect(maleLayout.nodes.some((node) => node.key === 'wife')).toBe(true);
    expect(maleLayout.nodes.some((node) => node.key === 'husband')).toBe(false);
    expect(femaleLayout.nodes.some((node) => node.key === 'husband')).toBe(true);
    expect(femaleLayout.nodes.some((node) => node.key === 'wife')).toBe(false);
    expect(getEdgePairs(maleLayout)).toContain('deceased->wife');
    expect(getEdgePairs(femaleLayout)).toContain('deceased->husband');
  });

  it('maps parents, grandparents, and each sibling type through the correct parents', () => {
    const layout = buildGenealogyLayout(
      'male',
      {},
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false
    );
    const edges = getEdgePairs(layout);

    expect(edges).toContain('mother->deceased');
    expect(edges).toContain('father->deceased');
    expect(edges).toContain('maternal_grandfather:2->mother');
    expect(edges).toContain('maternal_grandmother:2->mother');
    expect(edges).toContain('paternal_grandfather:2->father');
    expect(edges).toContain('paternal_grandmother:2->father');
    expect(edges).toContain('mother->full_brother');
    expect(edges).toContain('father->full_brother');
    expect(edges).toContain('father->consanguine_brother');
    expect(edges).toContain('mother->uterine_brother');
  });

  it('keeps descendant generations connected through their recorded parent line', () => {
    const layout = buildGenealogyLayout(
      'female',
      {
        sons_son: [2, 3],
        sons_daughter: [2, 3],
        daughters_child: [2, 3],
      },
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false
    );
    const edges = getEdgePairs(layout);

    expect(edges).toContain('son->sons_son:2');
    expect(edges).toContain('sons_son:2->sons_son:3');
    expect(edges).toContain('son->sons_daughter:2');
    expect(edges).toContain('sons_daughter:2->sons_daughter:3');
    expect(edges).toContain('daughter->daughters_child:2');
    expect(edges).toContain('daughters_child:2->daughters_child:3');
  });

  it('maps nephews, uncles, cousins, and known distant-kindred pathways', () => {
    const layout = buildGenealogyLayout(
      'male',
      {
        full_brothers_son: [2, 3],
        consanguine_brothers_son: [2],
        full_paternal_uncles_son: [2],
        consanguine_paternal_uncles_son: [2],
        sisters_or_non_agnatic_siblings_child: [2, 3],
        maternal_uncle_aunt_or_paternal_aunt: [2, 3],
      },
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      true
    );
    const edges = getEdgePairs(layout);

    expect(edges).toContain('full_brother->full_brothers_son:2');
    expect(edges).toContain('consanguine_brother->consanguine_brothers_son:2');
    expect(edges).toContain(
      'paternal_grandfather:2->full_paternal_uncle'
    );
    expect(edges).toContain(
      'full_paternal_uncle->full_paternal_uncles_son:2'
    );
    expect(edges).toContain(
      'lineage:fullSister->sisters_or_non_agnatic_siblings_child:path:siblingDescendants:fullSister:2'
    );
    expect(edges).toContain(
      'sisters_or_non_agnatic_siblings_child:path:siblingDescendants:fullSister:2->sisters_or_non_agnatic_siblings_child:path:siblingDescendants:fullSister:3'
    );
    expect(edges).toContain(
      'mother->maternal_uncle_aunt_or_paternal_aunt:path:auntUncleClaimants:maternalUncleOrAunt:2'
    );
  });

  it('produces deterministic, in-bounds positions without node overlap', () => {
    const depths = {
      maternal_grandfather: [2, 3],
      paternal_grandmother: [2, 3],
      sons_son: [2, 3, 4],
      daughters_child: [2, 3],
      full_brothers_son: [2, 3],
      full_paternal_uncles_son: [2, 3],
      sisters_or_non_agnatic_siblings_child: [2, 3],
      maternal_uncle_aunt_or_paternal_aunt: [2, 3],
    } as const;
    const first = buildGenealogyLayout(
      'female',
      depths,
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      true
    );
    const second = buildGenealogyLayout(
      'female',
      depths,
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      true
    );

    expect(first.nodes.map(({ key, x, y, rank }) => [key, x, y, rank])).toEqual(
      second.nodes.map(({ key, x, y, rank }) => [key, x, y, rank])
    );
    for (const node of first.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.x + node.width).toBeLessThanOrEqual(first.width);
      expect(node.y + node.height).toBeLessThanOrEqual(first.height);
    }

    for (const [firstIndex, firstNode] of first.nodes.entries()) {
      for (const secondNode of first.nodes.slice(firstIndex + 1)) {
        const separated =
          firstNode.x + firstNode.width <= secondNode.x ||
          secondNode.x + secondNode.width <= firstNode.x ||
          firstNode.y + firstNode.height <= secondNode.y ||
          secondNode.y + secondNode.height <= firstNode.y;
        expect(separated).toBe(true);
      }
    }
  });

  it('reserves and animates space for an expanded impediment panel', () => {
    const collapsed = buildGenealogyLayout(
      'male',
      { sons_son: [2], daughters_child: [2] },
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false
    );
    const expanded = buildGenealogyLayout(
      'male',
      { sons_son: [2], daughters_child: [2] },
      DEFAULT_RELATIONSHIP_PATH_COUNTS,
      false,
      ['son']
    );
    const collapsedSon = collapsed.nodes.find((node) => node.key === 'son');
    const expandedSon = expanded.nodes.find((node) => node.key === 'son');
    const collapsedGrandchild = collapsed.nodes.find(
      (node) => node.key === 'sons_son:2'
    );
    const expandedGrandchild = expanded.nodes.find(
      (node) => node.key === 'sons_son:2'
    );

    expect(expandedSon?.height).toBeGreaterThan(collapsedSon?.height ?? 0);
    expect(expandedGrandchild?.y).toBeGreaterThan(collapsedGrandchild?.y ?? 0);

    for (const [firstIndex, firstNode] of expanded.nodes.entries()) {
      for (const secondNode of expanded.nodes.slice(firstIndex + 1)) {
        const separated =
          firstNode.x + firstNode.width <= secondNode.x ||
          secondNode.x + secondNode.width <= firstNode.x ||
          firstNode.y + firstNode.height <= secondNode.y ||
          secondNode.y + secondNode.height <= firstNode.y;
        expect(separated).toBe(true);
      }
    }
  });
});
