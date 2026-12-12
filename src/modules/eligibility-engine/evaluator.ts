import { HEIR_DEFINITIONS } from '@/domain';
import type {
  DeceasedGender,
  EligibilityRecord,
  EligibilityReport,
  EligibilityStatus,
  HeirId,
  HeirInputEntry,
  InheritanceCapacity,
  RuleId,
  SafeguardNotice,
  SpecialCaseFlags,
} from '@/domain';
import {
  getSourceReferencesForRules,
  resolveWorstVerificationStatus,
} from './citations';
import {
  createBaytAlMalEscheatNotice,
  createHigherDegreeGrandmotherNotice,
  createOpenQuestionSafeguardNotice,
  deduplicateSafeguardNotices,
  detectSpecialCaseSafeguards,
} from './safeguards';
import {
  DEFAULT_SPECIAL_CASE_FLAGS,
  EligibilityEngineError,
} from './types';
import type {
  EligibilityEngine,
  EligibilityEvaluationOutcome,
} from './types';
import { validateEligibilityInput } from './validator';

interface NormalizedEntry {
  readonly index: number;
  readonly heirId: HeirId;
  readonly depth: number | undefined;
  readonly inputCount: number;
  readonly diffRelCount: number;
  readonly directQatlCount: number;
  readonly disputedQatlCount: number;
  readonly mahrumCount: number;
  readonly unimpededCount: number;
}

interface AsabahRank {
  readonly direction: 1 | 2 | 3 | 4;
  readonly degree: number;
  readonly bloodWeakness: 0 | 1;
}

interface ActiveAsabahSource {
  readonly heirId: HeirId;
  readonly rank: AsabahRank;
}

const SIBLING_IDS: readonly HeirId[] = [
  'full_brother',
  'full_sister',
  'consanguine_brother',
  'consanguine_sister',
  'uterine_brother',
  'uterine_sister',
];

function compareAsabahRank(a: AsabahRank, b: AsabahRank): number {
  if (a.direction !== b.direction) {
    return a.direction - b.direction;
  }
  if (a.degree !== b.degree) {
    return a.degree - b.degree;
  }
  return a.bloodWeakness - b.bloodWeakness;
}

function appendUniqueRules(target: RuleId[], rules: readonly RuleId[]): void {
  for (const id of rules) {
    if (!target.includes(id)) {
      target.push(id);
    }
  }
}

function deduplicateHeirIds(ids: readonly HeirId[]): readonly HeirId[] {
  const seen = new Set<HeirId>();
  const out: HeirId[] = [];
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return Object.freeze(out);
}

function buildRecord(params: {
  readonly entry: NormalizedEntry;
  readonly eligibleCount: number;
  readonly isEligible: boolean;
  readonly capacity: InheritanceCapacity | null;
  readonly status: EligibilityStatus;
  readonly arabicTerm: string;
  readonly reasonEnglish: string;
  readonly blockedOrReducedBy?: readonly HeirId[];
  readonly ruleIds: readonly RuleId[];
}): EligibilityRecord {
  const {
    entry,
    eligibleCount,
    isEligible,
    capacity,
    status,
    arabicTerm,
    reasonEnglish,
    blockedOrReducedBy = [],
    ruleIds,
  } = params;

  const frozenRules = Object.freeze([...ruleIds]);
  const baseNotes: string[] = [reasonEnglish];

  if (entry.mahrumCount > 0 && entry.unimpededCount > 0) {
    baseNotes.push(
      `Note: ${entry.mahrumCount} claimant(s) in this entry are barred as Mahrum (ka'l-ma'dum) and excluded from inheriting, blocking, or reducing others.`
    );
  }
  if (entry.disputedQatlCount > 0 && entry.unimpededCount > 0) {
    baseNotes.push(
      `Note: ${entry.disputedQatlCount} claimant(s) in this entry have a disputed homicide boundary (QATL-DETAILS-01) flagged for scholarly review.`
    );
  }

  const recordBase = {
    heirId: entry.heirId,
    inputCount: entry.inputCount,
    unimpededCount: entry.unimpededCount,
    eligibleCount,
    mahrumCount: entry.mahrumCount,
    isEligible,
    capacity,
    status,
    arabicTerm,
    reasonEnglish: baseNotes.join(' '),
    blockedOrReducedBy: deduplicateHeirIds(blockedOrReducedBy),
    ruleIds: frozenRules,
    sourceReferences: getSourceReferencesForRules(frozenRules),
    verificationStatus: resolveWorstVerificationStatus(frozenRules),
  };

  if (entry.depth !== undefined) {
    return Object.freeze({
      ...recordBase,
      depth: entry.depth,
    });
  }

  return Object.freeze(recordBase);
}

/**
 * Evaluates Hanafi inheritance eligibility, Mahrum impediments, Hijab al-Hirman,
 * Hijab al-Nuqsan, and verification safeguard gates without computing shares.
 */
export function evaluateEligibility(
  deceasedGender: DeceasedGender,
  heirs: readonly HeirInputEntry[],
  specialCases: SpecialCaseFlags = DEFAULT_SPECIAL_CASE_FLAGS
): EligibilityReport {
  const validationErrors = validateEligibilityInput(
    deceasedGender,
    heirs,
    specialCases
  );
  if (validationErrors.length > 0) {
    throw new EligibilityEngineError(validationErrors);
  }

  const safeguards: SafeguardNotice[] = [
    ...detectSpecialCaseSafeguards(heirs, specialCases),
  ];

  const activeEntries: NormalizedEntry[] = [];
  heirs.forEach((entry, index) => {
    if (entry.count === 0) {
      return;
    }
    const def = HEIR_DEFINITIONS[entry.heirId];
    const diffRelCount = entry.impediments?.differenceOfReligionCount ?? 0;
    const directQatlCount = entry.impediments?.directUnlawfulHomicideCount ?? 0;
    const disputedQatlCount = entry.impediments?.disputedHomicideCount ?? 0;
    const mahrumCount = diffRelCount + directQatlCount;
    const unimpededCount = entry.count - mahrumCount - disputedQatlCount;

    activeEntries.push({
      index,
      heirId: entry.heirId,
      depth: def.supportsDepth ? (entry.depth ?? 2) : undefined,
      inputCount: entry.count,
      diffRelCount,
      directQatlCount,
      disputedQatlCount,
      mahrumCount,
      unimpededCount,
    });
  });

  const getUnimpededCount = (heirId: HeirId, depth?: number): number => {
    let total = 0;
    for (const entry of activeEntries) {
      if (entry.heirId !== heirId) {
        continue;
      }
      if (depth !== undefined && entry.depth !== depth) {
        continue;
      }
      total += entry.unimpededCount;
    }
    return total;
  };

  const getMinUnimpededDepth = (heirId: HeirId): number | null => {
    let minDepth: number | null = null;
    for (const entry of activeEntries) {
      if (entry.heirId === heirId && entry.unimpededCount > 0) {
        const d = entry.depth ?? 2;
        if (minDepth === null || d < minDepth) {
          minDepth = d;
        }
      }
    }
    return minDepth;
  };

  // Derived aggregates strictly over unimpededCount (Mahrum is ka'l-ma'dum).
  const hasSon = getUnimpededCount('son') > 0;
  const daughterCount = getUnimpededCount('daughter');
  const minSonsSonDepth = getMinUnimpededDepth('sons_son');
  const sonsDaughterEntries = activeEntries.filter(
    (e) => e.heirId === 'sons_daughter' && e.unimpededCount > 0
  );

  const hasMaleDescendant = hasSon || minSonsSonDepth !== null;
  const hasFemaleDescendant =
    daughterCount > 0 || sonsDaughterEntries.length > 0;
  const hasAnyAgnaticDescendant = hasMaleDescendant || hasFemaleDescendant;

  const activeAgnaticDescendantIds = deduplicateHeirIds([
    ...(hasSon ? (['son'] as const) : []),
    ...(daughterCount > 0 ? (['daughter'] as const) : []),
    ...(minSonsSonDepth !== null ? (['sons_son'] as const) : []),
    ...(sonsDaughterEntries.length > 0 ? (['sons_daughter'] as const) : []),
  ]);

  const hasFather = getUnimpededCount('father') > 0;
  const hasMother = getUnimpededCount('mother') > 0;
  const minGrandfatherDepth = getMinUnimpededDepth('paternal_grandfather');
  const hasEligibleGrandfather = !hasFather && minGrandfatherDepth !== null;
  const hasMaleAscendant = hasFather || hasEligibleGrandfather;

  const activeUnimpededSiblingIds = deduplicateHeirIds(
    SIBLING_IDS.filter((id) => getUnimpededCount(id) > 0)
  );
  const totalUnimpededSiblings = SIBLING_IDS.reduce(
    (sum, id) => sum + getUnimpededCount(id),
    0
  );

  const fullBrotherCount = getUnimpededCount('full_brother');
  const fullSisterCount = getUnimpededCount('full_sister');
  const consanguineBrotherCount = getUnimpededCount('consanguine_brother');
  const fullSisterIsAsabahMaaAlGhayr =
    !hasMaleDescendant &&
    !hasMaleAscendant &&
    fullBrotherCount === 0 &&
    fullSisterCount > 0 &&
    hasFemaleDescendant;

  const consanguineSisterIsAsabahMaaAlGhayr =
    !hasMaleDescendant &&
    !hasMaleAscendant &&
    fullBrotherCount === 0 &&
    fullSisterCount === 0 &&
    consanguineBrotherCount === 0 &&
    getUnimpededCount('consanguine_sister') > 0 &&
    hasFemaleDescendant;

  // Build ordered list of active Tier 2 Asabah sources for Jihah -> Darajah -> Quwwah comparison.
  const activeAsabahSources: ActiveAsabahSource[] = [];
  if (hasSon) {
    activeAsabahSources.push({
      heirId: 'son',
      rank: { direction: 1, degree: 1, bloodWeakness: 0 },
    });
  }
  if (minSonsSonDepth !== null) {
    activeAsabahSources.push({
      heirId: 'sons_son',
      rank: { direction: 1, degree: minSonsSonDepth, bloodWeakness: 0 },
    });
  }
  if (hasFather) {
    activeAsabahSources.push({
      heirId: 'father',
      rank: { direction: 2, degree: 1, bloodWeakness: 0 },
    });
  }
  if (hasEligibleGrandfather && minGrandfatherDepth !== null) {
    activeAsabahSources.push({
      heirId: 'paternal_grandfather',
      rank: { direction: 2, degree: minGrandfatherDepth, bloodWeakness: 0 },
    });
  }
  if (!hasMaleDescendant && !hasMaleAscendant) {
    if (fullBrotherCount > 0) {
      activeAsabahSources.push({
        heirId: 'full_brother',
        rank: { direction: 3, degree: 1, bloodWeakness: 0 },
      });
    } else if (fullSisterIsAsabahMaaAlGhayr) {
      activeAsabahSources.push({
        heirId: 'full_sister',
        rank: { direction: 3, degree: 1, bloodWeakness: 0 },
      });
    }

    if (
      fullBrotherCount === 0 &&
      !fullSisterIsAsabahMaaAlGhayr
    ) {
      if (consanguineBrotherCount > 0) {
        activeAsabahSources.push({
          heirId: 'consanguine_brother',
          rank: { direction: 3, degree: 1, bloodWeakness: 1 },
        });
      } else if (consanguineSisterIsAsabahMaaAlGhayr) {
        activeAsabahSources.push({
          heirId: 'consanguine_sister',
          rank: { direction: 3, degree: 1, bloodWeakness: 1 },
        });
      }
    }
  }

  for (const e of activeEntries) {
    if (e.unimpededCount === 0) {
      continue;
    }
    const d = e.depth ?? 2;
    switch (e.heirId) {
      case 'full_brothers_son':
        activeAsabahSources.push({
          heirId: 'full_brothers_son',
          rank: { direction: 3, degree: d, bloodWeakness: 0 },
        });
        break;
      case 'consanguine_brothers_son':
        activeAsabahSources.push({
          heirId: 'consanguine_brothers_son',
          rank: { direction: 3, degree: d, bloodWeakness: 1 },
        });
        break;
      case 'full_paternal_uncle':
        activeAsabahSources.push({
          heirId: 'full_paternal_uncle',
          rank: { direction: 4, degree: 1, bloodWeakness: 0 },
        });
        break;
      case 'consanguine_paternal_uncle':
        activeAsabahSources.push({
          heirId: 'consanguine_paternal_uncle',
          rank: { direction: 4, degree: 1, bloodWeakness: 1 },
        });
        break;
      case 'full_paternal_uncles_son':
        activeAsabahSources.push({
          heirId: 'full_paternal_uncles_son',
          rank: { direction: 4, degree: d, bloodWeakness: 0 },
        });
        break;
      case 'consanguine_paternal_uncles_son':
        activeAsabahSources.push({
          heirId: 'consanguine_paternal_uncles_son',
          rank: { direction: 4, degree: d, bloodWeakness: 1 },
        });
        break;
      default:
        break;
    }
  }

  let winningAsabahRank: AsabahRank | null = null;
  let winningAsabahIds: readonly HeirId[] = [];
  if (activeAsabahSources.length > 0) {
    let best = activeAsabahSources[0]!.rank;
    for (const source of activeAsabahSources) {
      if (compareAsabahRank(source.rank, best) < 0) {
        best = source.rank;
      }
    }
    winningAsabahRank = best;
    winningAsabahIds = deduplicateHeirIds(
      activeAsabahSources
        .filter((source) => compareAsabahRank(source.rank, best) === 0)
        .map((source) => source.heirId)
    );
  }

  const recordByEntryIndex = new Map<number, EligibilityRecord>();

  // First pass: evaluate impediments, disputed-homicide entries, and Tier 1 & Tier 2 claimants.
  for (const entry of activeEntries) {
    const def = HEIR_DEFINITIONS[entry.heirId];

    // 1. All individuals in this entry barred as Mahrum (or combination of Mahrum + Disputed Qatl with zero unimpeded).
    if (entry.unimpededCount === 0) {
      if (entry.disputedQatlCount > 0) {
        safeguards.push(
          createOpenQuestionSafeguardNotice(
            'QATL-DETAILS-01',
            'Disputed Homicide Boundary (Qatl) Requires Scholarly Review'
          )
        );
        recordByEntryIndex.set(
          entry.index,
          buildRecord({
            entry,
            eligibleCount: 0,
            isEligible: false,
            capacity: null,
            status: 'SAFEGUARD_BLOCKED',
            arabicTerm: 'موقوف للمراجعة الفقهية (شبهة القتل)',
            reasonEnglish: `${def.englishName} has ${entry.disputedQatlCount} claimant(s) involving a disputed homicide boundary (e.g., minor/insane killer, indirect causation tasabbub, or justifiable killing). Exact Hanafi boundaries under QATL-DETAILS-01 require qualified scholarly review.`,
            ruleIds: ['ILF-HAD-004', 'ILF-CLS-001'],
          })
        );
        continue;
      }

      const rules: RuleId[] = [];
      const impedimentLabels: string[] = [];
      if (entry.diffRelCount > 0) {
        rules.push('ILF-HAD-003');
        impedimentLabels.push('difference of religion (ikhtilaf al-din)');
      }
      if (entry.directQatlCount > 0) {
        rules.push('ILF-HAD-004');
        impedimentLabels.push('direct unlawful homicide (qatl mubashir)');
      }
      rules.push('ILF-CLS-001', 'ILF-TRM-004');

      recordByEntryIndex.set(
        entry.index,
        buildRecord({
          entry,
          eligibleCount: 0,
          isEligible: false,
          capacity: null,
          status: 'MAHRUM',
          arabicTerm: 'محروم (مانع من موانع الإرث — كالمعدوم)',
          reasonEnglish: `${def.englishName} is completely barred from inheriting due to ${impedimentLabels.join(' and ')}. Under Hanafi fiqh, a Mahrum claimant is treated as non-existent (ka'l-ma'dum) and neither inherits nor blocks/reduces other heirs.`,
          ruleIds: rules,
        })
      );
      continue;
    }

    if (entry.disputedQatlCount > 0) {
      safeguards.push(
        createOpenQuestionSafeguardNotice(
          'QATL-DETAILS-01',
          'Disputed Homicide Boundary (Qatl) Requires Scholarly Review'
        )
      );
    }

    if (
      def.category === 'DHAWU_AL_ARHAM' ||
      def.category === 'SUBSIDIARY'
    ) {
      // Handled in Second Pass after all Tier 1 & Tier 2 eligibilities are settled.
      continue;
    }

    // Evaluate Tier 1 & Tier 2 with unimpededCount > 0
    const d = entry.depth ?? 2;

    switch (entry.heirId) {
      case 'husband':
      case 'wife': {
        const isHusband = entry.heirId === 'husband';
        if (hasAnyAgnaticDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'MAHJUB_NUQSAN',
              arabicTerm: 'محجوب حجب نقصان (انتقال إلى الفرض الأدنى)',
              reasonEnglish: isHusband
                ? "Husband's prescribed share is reduced from 1/2 to 1/4 (Hijab al-Nuqsan) due to the deceased wife's surviving child or agnatic grandchild."
                : `${entry.unimpededCount > 1 ? 'Wives share' : 'Wife'} is reduced from 1/4 to 1/8 (Hijab al-Nuqsan) due to the deceased husband's surviving child or agnatic grandchild.`,
              blockedOrReducedBy: activeAgnaticDescendantIds,
              ruleIds: ['ILF-QUR-003', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارث بالفرض (أصحاب الفروض)',
              reasonEnglish: isHusband
                ? 'Husband is eligible as a primary Quranic sharer (Ashab-ul-Furood) at the higher unreduced share because the deceased leaves no surviving child or agnatic grandchild.'
                : `${entry.unimpededCount > 1 ? 'Wives are eligible' : 'Wife is eligible'} as a Quranic sharer (Ashab-ul-Furood) at the higher unreduced share because the deceased leaves no surviving child or agnatic grandchild.`,
              ruleIds: ['ILF-QUR-003', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'father': {
        if (hasMaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارث بالفرض فقط (الأب مع الفرع الوارث الذكر)',
              reasonEnglish:
                'Father is eligible strictly as a fixed-share heir (1/6) because a surviving male agnatic descendant takes the residual Asabah.',
              ruleIds: ['ILF-QUR-002', 'ILF-CLS-002'],
            })
          );
        } else if (hasFemaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD_AND_ASABAH',
              status: 'ELIGIBLE_DUAL',
              arabicTerm: 'وارث بالفرض والتعصيب (الأب مع الفرع الوارث الأنثى)',
              reasonEnglish:
                'Father is eligible in dual capacity: fixed 1/6 share (Fard) plus any residue as Asabah because the deceased leaves female agnatic descendants without a male descendant.',
              ruleIds: ['ILF-QUR-002', 'ILF-HAD-002', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالنفس (الأب عند عدم الفرع الوارث)',
              reasonEnglish:
                'Father is eligible as Asabah bi-nafsihi because the deceased leaves no surviving children or agnatic grandchildren.',
              ruleIds: ['ILF-QUR-002', 'ILF-HAD-002', 'ILF-CLS-003'],
            })
          );
        }
        break;
      }

      case 'mother': {
        const reducedBySiblings = totalUnimpededSiblings >= 2;
        if (hasAnyAgnaticDescendant || reducedBySiblings) {
          const reducers: HeirId[] = [];
          const reasonParts: string[] = [];
          if (hasAnyAgnaticDescendant) {
            reducers.push(...activeAgnaticDescendantIds);
            reasonParts.push('surviving child or agnatic grandchild');
          }
          if (reducedBySiblings) {
            reducers.push(...activeUnimpededSiblingIds);
            reasonParts.push(
              `two or more siblings (${totalUnimpededSiblings} unimpeded sibling(s), who reduce the mother under Hanafi/Sunni fiqh even when themselves blocked by the father or grandfather)`
            );
          }

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'MAHJUB_NUQSAN',
              arabicTerm: 'محجوب حجب نقصان (نقصان الأم من الثلث إلى السدس)',
              reasonEnglish: `Mother's prescribed share is reduced from 1/3 to 1/6 (Hijab al-Nuqsan) due to ${reasonParts.join(' and ')}.`,
              blockedOrReducedBy: reducers,
              ruleIds: ['ILF-QUR-002', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else {
          const hasSpouse =
            getUnimpededCount('husband') > 0 || getUnimpededCount('wife') > 0;
          const umariyyataynNote =
            hasSpouse && hasFather
              ? ' Note: alongside a surviving spouse and father with no children or 2+ siblings, Hanafi fiqh applies the Umariyyatayn principle (1/3 of remainder after the spouse share).'
              : '';

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارث بالفرض (الأم بالثلث أو ثلث الباقي)',
              reasonEnglish: `Mother is eligible as a Quranic sharer (Ashab-ul-Furood) unreduced by descendants or 2+ siblings.${umariyyataynNote}`,
              ruleIds: ['ILF-QUR-002', 'ILF-TRM-001', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'paternal_grandfather': {
        if (hasFather) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الجد محجوب بالأب)',
              reasonEnglish:
                'True Paternal Grandfather (Jadd Sahih) is completely excluded (Hijab al-Hirman) because the deceased father is alive.',
              blockedOrReducedBy: ['father'],
              ruleIds: ['ILF-TRM-004', 'ILF-TRM-005', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        } else if (minGrandfatherDepth !== null && minGrandfatherDepth < d) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الجد الأبعد محجوب بالأقرب)',
              reasonEnglish: `True Paternal Grandfather at generational depth ${d} is completely excluded (Hijab al-Hirman) by a closer True Paternal Grandfather at depth ${minGrandfatherDepth}.`,
              blockedOrReducedBy: ['paternal_grandfather'],
              ruleIds: ['ILF-TRM-004', 'ILF-TRM-005', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        } else if (hasMaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'الجد الصحيح — وارث بالفرض (١/٦)',
              reasonEnglish:
                'True Paternal Grandfather stands in place of the absent father and is eligible strictly as a fixed-share heir (1/6) because a male agnatic descendant exists.',
              ruleIds: ['ILF-QUR-002', 'ILF-QUR-004', 'ILF-CLS-002'],
            })
          );
        } else if (hasFemaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD_AND_ASABAH',
              status: 'ELIGIBLE_DUAL',
              arabicTerm: 'الجد الصحيح — وارث بالفرض والتعصيب',
              reasonEnglish:
                'True Paternal Grandfather stands in place of the absent father in dual capacity (fixed 1/6 plus residual Asabah alongside female agnatic descendants).',
              ruleIds: ['ILF-QUR-002', 'ILF-QUR-004', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'الجد الصحيح — عصبة بالنفس (ويحجب الإخوة على المفتى به)',
              reasonEnglish:
                "True Paternal Grandfather is eligible as Asabah bi-nafsihi in the father's absence (taking the father's place and blocking all siblings under Imam Abu Hanifah's adopted fatwa).",
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-002', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        }
        break;
      }

      case 'maternal_grandmother': {
        if (hasMother) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الجدة لأم محجوبة بالأم)',
              reasonEnglish:
                'True Maternal Grandmother is completely excluded (Hijab al-Hirman) by the surviving mother.',
              blockedOrReducedBy: ['mother'],
              ruleIds: ['ILF-HAD-007', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else if (d >= 3) {
          safeguards.push(createHigherDegreeGrandmotherNotice());
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'SAFEGUARD_BLOCKED',
              arabicTerm: 'موقوف للمراجعة الفقهية (الجدات العاليات)',
              reasonEnglish: `True Maternal Grandmother at generational depth ${d} requires scholar-verified proximity and intervening-false-ancestor checks (queued module 11-grandparents-and-grandchildren.md).`,
              ruleIds: ['ILF-HAD-007', 'ILF-CLS-002'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'الجدة الصحيحة لأم — وارثة بالفرض (١/٦)',
              reasonEnglish:
                'True Maternal Grandmother is eligible for the grandmother fixed share (1/6, shared equally with any other equally close true grandmother) in the mother’s absence.',
              ruleIds: ['ILF-HAD-007', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'paternal_grandmother': {
        if (hasMother || hasFather) {
          const blockers: HeirId[] = [];
          if (hasMother) blockers.push('mother');
          if (hasFather) blockers.push('father');
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الجدة لأب محجوبة بالأم أو الأب)',
              reasonEnglish: `True Paternal Grandmother is completely excluded (Hijab al-Hirman) under Hanafi fiqh by the surviving ${blockers.map((b) => HEIR_DEFINITIONS[b].englishName.toLowerCase()).join(' and ')}.`,
              blockedOrReducedBy: blockers,
              ruleIds: ['ILF-HAD-007', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else if (d >= 3) {
          safeguards.push(createHigherDegreeGrandmotherNotice());
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'SAFEGUARD_BLOCKED',
              arabicTerm: 'موقوف للمراجعة الفقهية (الجدات العاليات)',
              reasonEnglish: `True Paternal Grandmother at generational depth ${d} (including potential blocking via intervening paternal grandfather or higher-degree rules) requires scholarly review (queued module 11-grandparents-and-grandchildren.md).`,
              ruleIds: ['ILF-HAD-007', 'ILF-CLS-002'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'الجدة الصحيحة لأب — وارثة بالفرض (١/٦)',
              reasonEnglish:
                'True Paternal Grandmother is eligible for the grandmother fixed share (1/6, shared equally with the maternal grandmother if present) because both mother and father are absent.',
              ruleIds: ['ILF-HAD-007', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'son': {
        recordByEntryIndex.set(
          entry.index,
          buildRecord({
            entry,
            eligibleCount: entry.unimpededCount,
            isEligible: true,
            capacity: 'ASABAH_BI_NAFSIHI',
            status: 'ELIGIBLE_ASABAH',
            arabicTerm: 'عصبة بالنفس (أقرب العصبات — جهة البنوة)',
            reasonEnglish:
              'Son is eligible unconditionally as primary Asabah bi-nafsihi (Direction 1: Bunuwwah), never totally blocked and absorbing residue (or co-inheriting 2:1 with daughters).',
            ruleIds: ['ILF-QUR-002', 'ILF-HAD-002', 'ILF-CLS-003'],
          })
        );
        break;
      }

      case 'daughter': {
        if (hasSon) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_GHAYRIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالغير (البنت مع الابن — للذكر مثل حظ الأنثيين)',
              reasonEnglish:
                'Daughter transitions from fixed-share heir to Asabah bi-ghayrihi alongside surviving son(s) under the Quranic 2:1 residual rule.',
              ruleIds: ['ILF-QUR-002', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارثة بالفرض (البنت عند عدم الابن)',
              reasonEnglish:
                'Daughter is eligible as a fixed-share heir (Ashab-ul-Furood) in the absence of a surviving son.',
              ruleIds: ['ILF-QUR-002', 'ILF-HAD-006', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'sons_son': {
        if (hasSon) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (ابن الابن محجوب بالابن)',
              reasonEnglish: `Agnatic grandson (depth ${d}) is completely excluded (Hijab al-Hirman) by the deceased's surviving son.`,
              blockedOrReducedBy: ['son'],
              ruleIds: ['ILF-QUR-002', 'ILF-TRM-004', 'ILF-CLS-003'],
            })
          );
        } else if (minSonsSonDepth !== null && minSonsSonDepth < d) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (ابن الابن الأبعد محجوب بالأقرب)',
              reasonEnglish: `Agnatic descendant at generational depth ${d} is completely excluded (Hijab al-Hirman) by a closer agnatic male descendant (son's son at depth ${minSonsSonDepth}).`,
              blockedOrReducedBy: ['sons_son'],
              ruleIds: ['ILF-QUR-002', 'ILF-TRM-004', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالنفس (ابن الابن عند عدم من هو أقرب منه من الذكور)',
              reasonEnglish: `Son's son (depth ${d}) is eligible as Asabah bi-nafsihi (Direction 1: Bunuwwah) in the absence of a son or closer agnatic grandson.`,
              ruleIds: ['ILF-QUR-002', 'ILF-HAD-002', 'ILF-CLS-003'],
            })
          );
        }
        break;
      }

      case 'sons_daughter': {
        const hasHigherSonsSon =
          minSonsSonDepth !== null && minSonsSonDepth < d;
        if (hasSon || hasHigherSonsSon) {
          const blockerIds: HeirId[] = hasSon ? ['son'] : ['sons_son'];
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوبة حجب حرمان (بنت الابن محجوبة بالذكر الأعلى)',
              reasonEnglish: hasSon
                ? `Son's daughter (depth ${d}) is completely excluded (Hijab al-Hirman) by the surviving son.`
                : `Son's daughter (depth ${d}) is completely excluded (Hijab al-Hirman) by a higher agnatic grandson (depth ${minSonsSonDepth}).`,
              blockedOrReducedBy: blockerIds,
              ruleIds: ['ILF-QUR-002', 'ILF-TRM-004', 'ILF-CLS-003'],
            })
          );
          break;
        }

        const hasEqualSonsSon = getUnimpededCount('sons_son', d) > 0;
        if (hasEqualSonsSon) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_GHAYRIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالغير (بنت الابن مع ابن الابن المساوي)',
              reasonEnglish: `Son's daughter (depth ${d}) becomes Asabah bi-ghayrihi unconditionally alongside an equal-degree son's son (depth ${d}).`,
              ruleIds: ['ILF-QUR-002', 'ILF-CLS-003'],
            })
          );
          break;
        }

        const higherSonsDaughterCount = sonsDaughterEntries
          .filter((sd) => (sd.depth ?? 2) < d)
          .reduce((sum, sd) => sum + sd.unimpededCount, 0);
        const higherFemalesCount = daughterCount + higherSonsDaughterCount;
        const higherFemaleIds: HeirId[] = [
          ...(daughterCount > 0 ? (['daughter'] as const) : []),
          ...(higherSonsDaughterCount > 0 ? (['sons_daughter'] as const) : []),
        ];

        if (higherFemalesCount === 0) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارثة بالفرض (بنت الابن عند عدم البنت والابن)',
              reasonEnglish: `Son's daughter (depth ${d}) is eligible as a fixed-share heir (1/2 if one, 2/3 if multiple) because no higher female descendant or equal male counterpart is present.`,
              ruleIds: ['ILF-QUR-002', 'ILF-CLS-002'],
            })
          );
        } else if (higherFemalesCount === 1) {
          // Even if a lower sons_son exists, ILF-CLS-003 affirms she retains her fixed 1/6 share.
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'MAHJUB_NUQSAN',
              arabicTerm: 'محجوبة حجب نقصان (تكملة الثلثين بالسدس)',
              reasonEnglish: `Son's daughter (depth ${d}) is reduced (Hijab al-Nuqsan) to the 1/6 fixed complement completing the 2/3 ceiling alongside one higher female descendant.`,
              blockedOrReducedBy: higherFemaleIds,
              ruleIds: ['ILF-HAD-008', 'ILF-TRM-004', 'ILF-CLS-002', 'ILF-CLS-003'],
            })
          );
        } else {
          // Two or more higher females exhausted the 2/3 female descendant ceiling.
          const lowerSonsSonEntry = activeEntries.find(
            (e) =>
              e.heirId === 'sons_son' &&
              e.unimpededCount > 0 &&
              (e.depth ?? 2) > d
          );

          if (lowerSonsSonEntry !== undefined) {
            recordByEntryIndex.set(
              entry.index,
              buildRecord({
                entry,
                eligibleCount: entry.unimpededCount,
                isEligible: true,
                capacity: 'ASABAH_BI_GHAYRIHI',
                status: 'ELIGIBLE_ASABAH',
                arabicTerm: 'عصبة بالغير (ابن الابن الأنزل المبارك يعصبها عند استغراق الثلثين)',
                reasonEnglish: `Although higher female descendants exhausted the 2/3 fixed share, Son's daughter (depth ${d}) is rescued as Asabah bi-ghayrihi by a lower agnatic grandson (depth ${lowerSonsSonEntry.depth ?? 3}).`,
                ruleIds: ['ILF-QUR-002', 'ILF-CLS-003'],
              })
            );
          } else {
            recordByEntryIndex.set(
              entry.index,
              buildRecord({
                entry,
                eligibleCount: 0,
                isEligible: false,
                capacity: null,
                status: 'MAHJUB_HIRMAN',
                arabicTerm: 'محجوبة حجب حرمان (استغراق الثلثين وعدم المعصب)',
                reasonEnglish: `Son's daughter (depth ${d}) is completely excluded (Hijab al-Hirman) because two or more higher female descendants already exhaust the 2/3 female ceiling and no equal or lower agnatic grandson is present.`,
                blockedOrReducedBy: higherFemaleIds,
                ruleIds: ['ILF-QUR-002', 'ILF-TRM-004', 'ILF-CLS-003'],
              })
            );
          }
        }
        break;
      }

      case 'uterine_brother':
      case 'uterine_sister': {
        const isBrother = entry.heirId === 'uterine_brother';
        if (hasAnyAgnaticDescendant || hasFather || hasEligibleGrandfather) {
          const blockers: HeirId[] = [...activeAgnaticDescendantIds];
          if (hasFather) {
            blockers.push('father');
          } else if (hasEligibleGrandfather) {
            blockers.push('paternal_grandfather');
          }

          const grandfatherNote =
            !hasFather && hasEligibleGrandfather
              ? ' (Under the adopted Hanafi fatwa of Imam Abu Hanifah, the True Paternal Grandfather completely blocks all siblings.)'
              : '';

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (أولاد الأم يحجبهم الفرع والأصل الذكر)',
              reasonEnglish: `${isBrother ? 'Uterine brother' : 'Uterine sister'} is completely excluded (Hijab al-Hirman) because Kalalah conditions are absent: a surviving child/agnatic grandchild, father, or true paternal grandfather blocks all uterine siblings.${grandfatherNote}`,
              blockedOrReducedBy: blockers,
              ruleIds: hasEligibleGrandfather
                ? ['ILF-QUR-003', 'ILF-QUR-004', 'ILF-TRM-004', 'ILF-TRM-005']
                : ['ILF-QUR-003', 'ILF-TRM-004', 'ILF-TRM-005'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارث بالفرض (أولاد الأم في الكلالة)',
              reasonEnglish: `${isBrother ? 'Uterine brother' : 'Uterine sister'} is eligible as a fixed-share heir (Ashab-ul-Furood) in Kalalah because no descendant, father, or true grandfather survives.`,
              ruleIds: ['ILF-QUR-003', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'full_brother': {
        if (hasMaleDescendant || hasFather || hasEligibleGrandfather) {
          const blockers: HeirId[] = [];
          if (hasSon) {
            blockers.push('son');
          } else if (minSonsSonDepth !== null) {
            blockers.push('sons_son');
          }
          if (hasFather) {
            blockers.push('father');
          } else if (hasEligibleGrandfather) {
            blockers.push('paternal_grandfather');
          }

          const grandfatherClause =
            !hasFather && hasEligibleGrandfather
              ? " Under Imam Abu Hanifah's adopted Hanafi fatwa (mufta bihi), the True Paternal Grandfather (Jadd Sahih) completely blocks full siblings (differing from the Sahibayn and Jumhur position)."
              : '';

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm:
                'محجوب حجب حرمان (الأخ الشقيق يحجبه الفرع الذكر والأب والجد الصحيح)',
              reasonEnglish: `Full Brother is completely excluded (Hijab al-Hirman) by ${blockers.map((b) => HEIR_DEFINITIONS[b].englishName.toLowerCase()).join(' and ')}.${grandfatherClause}`,
              blockedOrReducedBy: blockers,
              ruleIds: ['ILF-QUR-004', 'ILF-TRM-004', 'ILF-TRM-005'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالنفس (الأخ الشقيق في الكلالة)',
              reasonEnglish:
                'Full Brother is eligible as Asabah bi-nafsihi in Kalalah (Note: in Hanafi Al-Mushtarakah cases, if fixed shares exhaust 100% of the estate, the residual entitlement is zero at distribution).',
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-002', 'ILF-CLS-003'],
            })
          );
        }
        break;
      }

      case 'full_sister': {
        if (hasMaleDescendant || hasFather || hasEligibleGrandfather) {
          const blockers: HeirId[] = [];
          if (hasSon) {
            blockers.push('son');
          } else if (minSonsSonDepth !== null) {
            blockers.push('sons_son');
          }
          if (hasFather) {
            blockers.push('father');
          } else if (hasEligibleGrandfather) {
            blockers.push('paternal_grandfather');
          }

          const grandfatherClause =
            !hasFather && hasEligibleGrandfather
              ? " Under Imam Abu Hanifah's adopted Hanafi fatwa (mufta bihi), the True Paternal Grandfather completely blocks all siblings."
              : '';

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm:
                'محجوبة حجب حرمان (الأخت الشقيقة يحجبها الفرع الذكر والأب والجد الصحيح)',
              reasonEnglish: `Full Sister is completely excluded (Hijab al-Hirman) by ${blockers.map((b) => HEIR_DEFINITIONS[b].englishName.toLowerCase()).join(' and ')}.${grandfatherClause}`,
              blockedOrReducedBy: blockers,
              ruleIds: ['ILF-QUR-004', 'ILF-TRM-004', 'ILF-TRM-005'],
            })
          );
        } else if (fullBrotherCount > 0) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_GHAYRIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالغير (الأخت الشقيقة مع الأخ الشقيق)',
              reasonEnglish:
                'Full Sister becomes Asabah bi-ghayrihi alongside Full Brother(s) in Kalalah (2:1 male-to-female ratio).',
              ruleIds: ['ILF-QUR-004', 'ILF-CLS-003'],
            })
          );
        } else if (hasFemaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_MAA_AL_GHAYR',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm:
                'عصبة مع الغير (الأخت الشقيقة مع البنت أو بنت الابن)',
              reasonEnglish:
                "Full Sister becomes Asabah ma'a al-ghayr alongside daughter(s) or son's daughter(s), taking the residue and assuming a full brother's blocking force over consanguine siblings, nephews, and uncles.",
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-008', 'ILF-HAD-012', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارثة بالفرض (الأخت الشقيقة في الكلالة)',
              reasonEnglish:
                'Full Sister is eligible as a fixed-share Quranic heir (Ashab-ul-Furood) in Kalalah.',
              ruleIds: ['ILF-QUR-004', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      case 'consanguine_brother': {
        const blockedByHigherPrimary =
          hasMaleDescendant || hasFather || hasEligibleGrandfather;
        if (
          blockedByHigherPrimary ||
          fullBrotherCount > 0 ||
          fullSisterIsAsabahMaaAlGhayr
        ) {
          const blockers: HeirId[] = [];
          if (hasSon) blockers.push('son');
          else if (minSonsSonDepth !== null) blockers.push('sons_son');
          if (hasFather) blockers.push('father');
          else if (hasEligibleGrandfather) blockers.push('paternal_grandfather');
          if (!blockedByHigherPrimary && fullBrotherCount > 0) {
            blockers.push('full_brother');
          }
          if (fullSisterIsAsabahMaaAlGhayr) blockers.push('full_sister');

          const extraNotes: string[] = [];
          if (!hasFather && hasEligibleGrandfather) {
            extraNotes.push(
              "Under Imam Abu Hanifah's mufta bihi position, the True Paternal Grandfather completely blocks all siblings."
            );
          }
          if (fullSisterIsAsabahMaaAlGhayr) {
            extraNotes.push(
              "A Full Sister acting as Asabah ma'a al-ghayr assumes the blocking strength of a Full Brother and blocks consanguine siblings."
            );
          }

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الأخ لأب)',
              reasonEnglish: `Consanguine Brother is completely excluded (Hijab al-Hirman) by ${blockers.map((b) => HEIR_DEFINITIONS[b].englishName.toLowerCase()).join(', ')}.${extraNotes.length > 0 ? ' ' + extraNotes.join(' ') : ''}`,
              blockedOrReducedBy: blockers,
              ruleIds: ['ILF-QUR-004', 'ILF-TRM-004', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالنفس (الأخ لأب)',
              reasonEnglish:
                'Consanguine Brother is eligible as Asabah bi-nafsihi because no descendant, father, true grandfather, full brother, or residuary full sister blocks him.',
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-002', 'ILF-CLS-003'],
            })
          );
        }
        break;
      }

      case 'consanguine_sister': {
        const blockedByHigherPrimary =
          hasMaleDescendant || hasFather || hasEligibleGrandfather;
        if (
          blockedByHigherPrimary ||
          fullBrotherCount > 0 ||
          fullSisterIsAsabahMaaAlGhayr
        ) {
          const blockers: HeirId[] = [];
          if (hasSon) blockers.push('son');
          else if (minSonsSonDepth !== null) blockers.push('sons_son');
          if (hasFather) blockers.push('father');
          else if (hasEligibleGrandfather) blockers.push('paternal_grandfather');
          if (!blockedByHigherPrimary && fullBrotherCount > 0) {
            blockers.push('full_brother');
          }
          if (fullSisterIsAsabahMaaAlGhayr) blockers.push('full_sister');

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوبة حجب حرمان (الأخت لأب)',
              reasonEnglish: `Consanguine Sister is completely excluded (Hijab al-Hirman) by ${blockers.map((b) => HEIR_DEFINITIONS[b].englishName.toLowerCase()).join(', ')}.`,
              blockedOrReducedBy: blockers,
              ruleIds: ['ILF-QUR-004', 'ILF-TRM-004', 'ILF-CLS-003'],
            })
          );
        } else if (consanguineBrotherCount > 0) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_GHAYRIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالغير (الأخت لأب مع الأخ لأب)',
              reasonEnglish:
                'Consanguine Sister becomes Asabah bi-ghayrihi alongside Consanguine Brother(s) (even when two or more Full Sisters are present).',
              ruleIds: ['ILF-QUR-004', 'ILF-CLS-003'],
            })
          );
        } else if (fullSisterCount >= 2) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm:
                'محجوبة حجب حرمان (استغراق الشقيقتين للثلثين وعدم الأخ لأب)',
              reasonEnglish:
                'Consanguine Sister is completely excluded (Hijab al-Hirman) because two or more Full Sisters exhaust the 2/3 female sibling share and no Consanguine Brother is present to make her Asabah.',
              blockedOrReducedBy: ['full_sister'],
              ruleIds: ['ILF-QUR-004', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else if (fullSisterCount === 1) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'MAHJUB_NUQSAN',
              arabicTerm: 'محجوبة حجب نقصان (تكملة الثلثين بالسدس مع الشقيقة الواحدة)',
              reasonEnglish:
                'Consanguine Sister is reduced (Hijab al-Nuqsan) to the 1/6 complement completing the 2/3 ceiling alongside one Full Sister.',
              blockedOrReducedBy: ['full_sister'],
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-008', 'ILF-TRM-004', 'ILF-CLS-002'],
            })
          );
        } else if (hasFemaleDescendant) {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_MAA_AL_GHAYR',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm:
                'عصبة مع الغير (الأخت لأب مع البنت أو بنت الابن عند عدم الأشقاء)',
              reasonEnglish:
                "Consanguine Sister becomes Asabah ma'a al-ghayr alongside daughter(s) or son's daughter(s) in the absence of full siblings, blocking nephews and paternal uncles.",
              ruleIds: ['ILF-QUR-004', 'ILF-HAD-012', 'ILF-CLS-003'],
            })
          );
        } else {
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'FARD',
              status: 'ELIGIBLE_FARD',
              arabicTerm: 'وارثة بالفرض (الأخت لأب في الكلالة)',
              reasonEnglish:
                'Consanguine Sister is eligible as a fixed-share Quranic heir (Ashab-ul-Furood) in Kalalah.',
              ruleIds: ['ILF-QUR-004', 'ILF-CLS-002'],
            })
          );
        }
        break;
      }

      // Extended Tier 2 Collateral Agnates (Jihah -> Darajah -> Quwwah)
      case 'full_brothers_son':
      case 'consanguine_brothers_son':
      case 'full_paternal_uncle':
      case 'consanguine_paternal_uncle':
      case 'full_paternal_uncles_son':
      case 'consanguine_paternal_uncles_son': {
        const rankByHeir: Record<
          | 'full_brothers_son'
          | 'consanguine_brothers_son'
          | 'full_paternal_uncle'
          | 'consanguine_paternal_uncle'
          | 'full_paternal_uncles_son'
          | 'consanguine_paternal_uncles_son',
          AsabahRank
        > = {
          full_brothers_son: { direction: 3, degree: d, bloodWeakness: 0 },
          consanguine_brothers_son: { direction: 3, degree: d, bloodWeakness: 1 },
          full_paternal_uncle: { direction: 4, degree: 1, bloodWeakness: 0 },
          consanguine_paternal_uncle: {
            direction: 4,
            degree: 1,
            bloodWeakness: 1,
          },
          full_paternal_uncles_son: { direction: 4, degree: d, bloodWeakness: 0 },
          consanguine_paternal_uncles_son: {
            direction: 4,
            degree: d,
            bloodWeakness: 1,
          },
        };

        const myRank = rankByHeir[entry.heirId];
        if (
          winningAsabahRank !== null &&
          compareAsabahRank(winningAsabahRank, myRank) < 0
        ) {
          const rules: RuleId[] =
            entry.heirId === 'full_paternal_uncle'
              ? ['ILF-HAD-002', 'ILF-TRM-003', 'ILF-TRM-004', 'ILF-CLS-003']
              : ['ILF-HAD-002', 'ILF-TRM-003', 'ILF-TRM-004', 'ILF-CLS-003'];

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: 'محجوب حجب حرمان (الأقرب عصوبة يحجب الأبعد)',
              reasonEnglish: `${HEIR_DEFINITIONS[entry.heirId].englishName} is completely excluded (Hijab al-Hirman) by closer active Asabah (${winningAsabahIds.map((id) => HEIR_DEFINITIONS[id].englishName).join(', ')}) under the Hanafi priority hierarchy (Jihah -> Darajah -> Quwwah).`,
              blockedOrReducedBy: winningAsabahIds,
              ruleIds: rules,
            })
          );
        } else {
          const rules: RuleId[] =
            entry.heirId === 'full_paternal_uncle'
              ? ['ILF-HAD-002', 'ILF-HAD-006', 'ILF-CLS-003']
              : ['ILF-HAD-002', 'ILF-CLS-003'];

          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: entry.unimpededCount,
              isEligible: true,
              capacity: 'ASABAH_BI_NAFSIHI',
              status: 'ELIGIBLE_ASABAH',
              arabicTerm: 'عصبة بالنفس (أولى رجل ذكر)',
              reasonEnglish: `${HEIR_DEFINITIONS[entry.heirId].englishName} is the closest surviving male agnatic residuary (Asabah bi-nafsihi) and is eligible to inherit any remaining residue.`,
              ruleIds: rules,
            })
          );
        }
        break;
      }

      default:
        break;
    }
  }

  // Collect confirmed eligible blood Tier 1 / Tier 2 heirs (excluding spouses) for Tiers 6-9 gating.
  const eligibleBloodPrimaryHeirIds: HeirId[] = [];
  let hasEligibleSpouse = false;
  let hasHigherGrandmotherSafeguard = false;

  for (const entry of activeEntries) {
    const rec = recordByEntryIndex.get(entry.index);
    if (!rec) {
      continue;
    }
    if (rec.status === 'SAFEGUARD_BLOCKED') {
      if (
        entry.heirId === 'maternal_grandmother' ||
        entry.heirId === 'paternal_grandmother'
      ) {
        hasHigherGrandmotherSafeguard = true;
      }
      continue;
    }
    if (rec.isEligible) {
      if (rec.heirId === 'husband' || rec.heirId === 'wife') {
        hasEligibleSpouse = true;
      } else {
        eligibleBloodPrimaryHeirIds.push(rec.heirId);
      }
    }
  }

  const dedupedBloodPrimaryIds = deduplicateHeirIds(eligibleBloodPrimaryHeirIds);
  const DHAWU_ASNAF_ORDER: Readonly<Record<string, number>> = {
    daughters_child: 1,
    maternal_grandfather: 2,
    sisters_or_non_agnatic_siblings_child: 3,
    maternal_uncle_aunt_or_paternal_aunt: 4,
  };

  // Second pass: evaluate Tier 6 (Dhawu al-Arham) and Tiers 7-9 (Subsidiary claimants).
  const pendingSecondaryEntries = activeEntries.filter(
    (entry) => !recordByEntryIndex.has(entry.index)
  );
  const activeDhawuEntries =
    dedupedBloodPrimaryIds.length === 0
      ? pendingSecondaryEntries.filter(
          (entry) =>
            HEIR_DEFINITIONS[entry.heirId].category === 'DHAWU_AL_ARHAM'
        )
      : [];
  const activeSubsidiaryEntries =
    dedupedBloodPrimaryIds.length === 0
      ? pendingSecondaryEntries.filter(
          (entry) => HEIR_DEFINITIONS[entry.heirId].category === 'SUBSIDIARY'
        )
      : [];

  if (dedupedBloodPrimaryIds.length > 0) {
    for (const entry of pendingSecondaryEntries) {
      const def = HEIR_DEFINITIONS[entry.heirId];
      const rules: RuleId[] =
        def.category === 'DHAWU_AL_ARHAM'
          ? ['ILF-CLS-004', 'ILF-CLS-005', 'ILF-TRM-004']
          : ['ILF-CLS-006', 'ILF-TRM-004'];

      recordByEntryIndex.set(
        entry.index,
        buildRecord({
          entry,
          eligibleCount: 0,
          isEligible: false,
          capacity: null,
          status: 'MAHJUB_HIRMAN',
          arabicTerm:
            def.category === 'DHAWU_AL_ARHAM'
              ? 'محجوب حجب حرمان (ذوو الأرحام مع وجود أصحاب الفروض النسبيين أو العصبات)'
              : `محجوب حجب حرمان (المرتبة ${def.primaryTier} محجوبة بالمراتب المتقدمة)`,
          reasonEnglish: `${def.englishName} (Tier ${def.primaryTier}) is completely excluded because verified blood-related Tier 1/Tier 2 heirs (${dedupedBloodPrimaryIds.map((id) => HEIR_DEFINITIONS[id].englishName).join(', ')}) take precedence in the 10-tier Hanafi order.`,
          blockedOrReducedBy: dedupedBloodPrimaryIds,
          ruleIds: rules,
        })
      );
    }
  } else {
    if (activeDhawuEntries.length > 0) {
      const minClassRank = Math.min(
        ...activeDhawuEntries.map(
          (entry) => DHAWU_ASNAF_ORDER[entry.heirId] ?? 99
        )
      );
      const entriesInWinningClass = activeDhawuEntries.filter(
        (entry) => (DHAWU_ASNAF_ORDER[entry.heirId] ?? 99) === minClassRank
      );
      const winningClassHeirIds = deduplicateHeirIds(
        entriesInWinningClass.map((entry) => entry.heirId)
      );

      for (const entry of activeDhawuEntries) {
        const rank = DHAWU_ASNAF_ORDER[entry.heirId] ?? 99;
        if (rank <= minClassRank) {
          continue;
        }
        const def = HEIR_DEFINITIONS[entry.heirId];
        recordByEntryIndex.set(
          entry.index,
          buildRecord({
            entry,
            eligibleCount: 0,
            isEligible: false,
            capacity: null,
            status: 'MAHJUB_HIRMAN',
            arabicTerm:
              'محجوب حجب حرمان (تقديم الصنف الأقرب من ذوي الأرحام)',
            reasonEnglish: `${def.englishName} (Sub-Class ${rank}) is completely excluded under Hanafi Ahl al-Qarabah precedence by Sub-Class ${minClassRank} (${winningClassHeirIds.map((id) => HEIR_DEFINITIONS[id].englishName).join(', ')}).`,
            blockedOrReducedBy: winningClassHeirIds,
            ruleIds: ['ILF-HAD-009', 'ILF-CLS-005', 'ILF-TRM-004'],
          })
        );
      }

      const minDepthInWinningClass = Math.min(
        ...entriesInWinningClass.map((entry) => entry.depth ?? 2)
      );
      const closestWinningDhawu = entriesInWinningClass.filter(
        (entry) => (entry.depth ?? 2) === minDepthInWinningClass
      );
      const closestWinningIds = deduplicateHeirIds(
        closestWinningDhawu.map((entry) => entry.heirId)
      );

      for (const entry of entriesInWinningClass) {
        const d = entry.depth ?? 2;
        if (d <= minDepthInWinningClass) {
          continue;
        }
        const def = HEIR_DEFINITIONS[entry.heirId];
        recordByEntryIndex.set(
          entry.index,
          buildRecord({
            entry,
            eligibleCount: 0,
            isEligible: false,
            capacity: null,
            status: 'MAHJUB_HIRMAN',
            arabicTerm:
              'محجوب حجب حرمان (الأقرب درجة من ذوي الأرحام يحجب الأبعد)',
            reasonEnglish: `${def.englishName} at generational depth ${d} is excluded under Hanafi Ahl al-Qarabah by a closer degree (depth ${minDepthInWinningClass}) in the same sub-class.`,
            blockedOrReducedBy: closestWinningIds,
            ruleIds: ['ILF-HAD-009', 'ILF-CLS-005', 'ILF-TRM-004'],
          })
        );
      }

      const isSingleImmediateDhawu =
        closestWinningDhawu.length === 1 &&
        closestWinningDhawu[0]!.unimpededCount === 1 &&
        minDepthInWinningClass === 2 &&
        !hasHigherGrandmotherSafeguard;

      if (isSingleImmediateDhawu) {
        const winner = closestWinningDhawu[0]!;
        const def = HEIR_DEFINITIONS[winner.heirId];
        recordByEntryIndex.set(
          winner.index,
          buildRecord({
            entry: winner,
            eligibleCount: 1,
            isEligible: true,
            capacity: 'DHAWU_AL_ARHAM',
            status: 'ELIGIBLE_DHAWU_AL_ARHAM',
            arabicTerm:
              'ذوو الأرحام (أهل القرابة — وارث عند عدم أصحاب الفروض النسبيين والعصبات)',
            reasonEnglish: hasEligibleSpouse
              ? `${def.englishName} (Tier 6, Sub-Class ${minClassRank}) inherits the entire remainder after the surviving spouse’s fixed Quranic share because no blood-related Ashab-ul-Furood or Asabah exist (spouse receives no Radd while Dhawu al-Arham survive).`
              : `${def.englishName} (Tier 6, Sub-Class ${minClassRank}) is the sole active closest-degree relative under Hanafi Ahl al-Qarabah and inherits the entire net estate in the absence of primary blood heirs.`,
            ruleIds: ['ILF-HAD-009', 'ILF-CLS-005'],
          })
        );
      } else {
        safeguards.push(
          createOpenQuestionSafeguardNotice(
            'DHAWU-ARHAM-01',
            'Distant Kindred (Dhawu al-Arham — Tier 6) Requires Scholarly Review'
          )
        );
        for (const entry of closestWinningDhawu) {
          const def = HEIR_DEFINITIONS[entry.heirId];
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'SAFEGUARD_BLOCKED',
              arabicTerm: 'ذوو الأرحام (أهل القرابة — موقوف للمراجعة الفقهية)',
              reasonEnglish: `${def.englishName} has multiple claimants or deeper generational branches (${entry.unimpededCount} at depth ${minDepthInWinningClass}), where gender ratios (2:1), paternal/maternal line splits, and Abu Yusuf vs. Muhammad methods (DHAWU-ARHAM-01) require explicit branch/gender review.`,
              ruleIds: ['ILF-HAD-009', 'ILF-CLS-005'],
            })
          );
        }
      }
    }

    if (activeSubsidiaryEntries.length > 0) {
      if (activeDhawuEntries.length > 0) {
        const tier6Blockers = deduplicateHeirIds(
          activeDhawuEntries.map((entry) => entry.heirId)
        );
        for (const entry of activeSubsidiaryEntries) {
          const def = HEIR_DEFINITIONS[entry.heirId];
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'MAHJUB_HIRMAN',
              arabicTerm: `محجوب حجب حرمان (المرتبة ${def.primaryTier} محجوبة بذوي الأرحام)`,
              reasonEnglish: `${def.englishName} (Tier ${def.primaryTier}) is excluded because Tier 6 (Dhawu al-Arham) takes precedence in the 10-tier Hanafi hierarchy.`,
              blockedOrReducedBy: tier6Blockers,
              ruleIds: ['ILF-CLS-005', 'ILF-CLS-006', 'ILF-TRM-004'],
            })
          );
        }
      } else {
        for (const entry of activeSubsidiaryEntries) {
          const def = HEIR_DEFINITIONS[entry.heirId];
          if (entry.heirId === 'universal_legatee') {
            safeguards.push(
              createOpenQuestionSafeguardNotice(
                'WAQF-UNIVERSAL-LEGATEE-01',
                'Universal Legatee Beyond One-Third (Tier 9) Requires Review'
              )
            );
          }
          safeguards.push(
            createOpenQuestionSafeguardNotice(
              'RADD-SPOUSE-TIERS-01',
              'Subsidiary Tiers 7–9 vs. Sole-Spouse Radd Requires Review'
            )
          );
          recordByEntryIndex.set(
            entry.index,
            buildRecord({
              entry,
              eligibleCount: 0,
              isEligible: false,
              capacity: null,
              status: 'SAFEGUARD_BLOCKED',
              arabicTerm: `المرتبة ${def.primaryTier} — موقوف للمراجعة الفقهية`,
              reasonEnglish: `${def.englishName} (Tier ${def.primaryTier}) cannot be resolved automatically because Tier 7–9 subsidiary rules and sole-spouse Radd precedence (RADD-SPOUSE-TIERS-01 / WAQF-UNIVERSAL-LEGATEE-01) require qualified Hanafi scholarly review.`,
              ruleIds: ['ILF-CLS-006'],
            })
          );
        }
      }
    }
  }

  // Sole surviving spouse without primary blood heirs, Tier 6 Dhawu al-Arham, or Tiers 7-9:
  // Apply the adopted later Hanafi fatwa returning the surplus by Radd absent an organized Bayt al-Mal.
  if (
    hasEligibleSpouse &&
    dedupedBloodPrimaryIds.length === 0 &&
    !hasHigherGrandmotherSafeguard &&
    activeDhawuEntries.length === 0
  ) {
    if (activeSubsidiaryEntries.length > 0) {
      safeguards.push(
        createOpenQuestionSafeguardNotice(
          'RADD-SPOUSE-TIERS-01',
          'Sole Surviving Spouse Surplus (Radd vs. Tiers 7–10) Requires Review'
        )
      );
    } else {
      for (const entry of activeEntries) {
        if (entry.heirId !== 'husband' && entry.heirId !== 'wife') {
          continue;
        }
        const existingSpouse = recordByEntryIndex.get(entry.index);
        if (!existingSpouse || !existingSpouse.isEligible) {
          continue;
        }
        const isHusband = entry.heirId === 'husband';
        recordByEntryIndex.set(
          entry.index,
          buildRecord({
            entry,
            eligibleCount: existingSpouse.eligibleCount,
            isEligible: true,
            capacity: 'FARD_AND_RADD',
            status: 'ELIGIBLE_RADD',
            arabicTerm: isHusband
              ? 'الزوج — فرض (١/٢) مع الردّ لعدم وجود وارث نسبي أو بيت مال منظم'
              : 'الزوجة — فرض (١/٤) مع الردّ لعدم وجود وارث نسبي أو بيت مال منظم',
            reasonEnglish: isHusband
              ? 'Husband is the sole surviving heir (no blood relatives across Tiers 1–6 and no Tier 7–9 claimants). Under the adopted later Hanafi fatwa (muta’akhkhirun, absent an organized Bayt al-Mal), the surplus returns by Radd after his 1/2 fixed share, awarding him the full estate.'
              : `${existingSpouse.eligibleCount > 1 ? 'Wives are' : 'Wife is'} the sole surviving ${existingSpouse.eligibleCount > 1 ? 'heirs' : 'heir'} (no blood relatives across Tiers 1–6 and no Tier 7–9 claimants). Under the adopted later Hanafi fatwa (muta’akhkhirun, absent an organized Bayt al-Mal), the surplus returns by Radd after the 1/4 fixed share, awarding ${existingSpouse.eligibleCount > 1 ? 'them the full estate equally' : 'her the full estate'}.`,
            ruleIds: ['ILF-QUR-003', 'ILF-TRM-007', 'ILF-CLS-002'],
          })
        );
      }
    }
  }

  const orderedRecords: EligibilityRecord[] = [];
  const triggeredRuleIds: RuleId[] = [];

  for (const entry of activeEntries) {
    const rec = recordByEntryIndex.get(entry.index);
    if (rec) {
      orderedRecords.push(rec);
      appendUniqueRules(triggeredRuleIds, rec.ruleIds);
    }
  }

  const eligibleHeirs = orderedRecords.filter((r) => r.isEligible);
  const blockedHeirs = orderedRecords.filter(
    (r) => r.status === 'MAHJUB_HIRMAN'
  );
  const reducedHeirs = orderedRecords.filter(
    (r) => r.status === 'MAHJUB_NUQSAN'
  );
  const mahrumClaimants = orderedRecords.filter((r) => r.status === 'MAHRUM');
  const scholarReviewRecords = orderedRecords.filter(
    (r) => r.status === 'SAFEGUARD_BLOCKED'
  );

  // If claimants exist (e.g., all Mahrum) leaving zero eligible heirs and no other safeguard yet:
  if (
    orderedRecords.length > 0 &&
    eligibleHeirs.length === 0 &&
    safeguards.length === 0
  ) {
    safeguards.push(createBaytAlMalEscheatNotice());
    appendUniqueRules(triggeredRuleIds, ['ILF-CLS-006']);
  }

  const uniqueSafeguards = deduplicateSafeguardNotices(safeguards);
  const hasBlockingSafeguard = uniqueSafeguards.some(
    (n) => n.requiresScholarReferral
  );

  return Object.freeze({
    records: Object.freeze(orderedRecords),
    eligibleHeirs: Object.freeze(eligibleHeirs),
    blockedHeirs: Object.freeze(blockedHeirs),
    reducedHeirs: Object.freeze(reducedHeirs),
    mahrumClaimants: Object.freeze(mahrumClaimants),
    scholarReviewRecords: Object.freeze(scholarReviewRecords),
    safeguardNotices: uniqueSafeguards,
    hasBlockingSafeguard,
    triggeredRuleIds: Object.freeze(triggeredRuleIds),
  });
}

/**
 * Non-throwing wrapper returning EligibilityValidationError[] or EligibilityReport.
 */
export function tryEvaluateEligibility(
  deceasedGender: DeceasedGender,
  heirs: readonly HeirInputEntry[],
  specialCases: SpecialCaseFlags = DEFAULT_SPECIAL_CASE_FLAGS
): EligibilityEvaluationOutcome {
  const errors = validateEligibilityInput(deceasedGender, heirs, specialCases);
  if (errors.length > 0) {
    return Object.freeze({
      ok: false,
      errors,
    });
  }
  return Object.freeze({
    ok: true,
    report: evaluateEligibility(deceasedGender, heirs, specialCases),
  });
}

/** Creates the pure deterministic Hanafi EligibilityEngine implementation. */
export function createEligibilityEngine(): EligibilityEngine {
  return {
    validate: validateEligibilityInput,
    evaluate: evaluateEligibility,
    tryEvaluate: tryEvaluateEligibility,
  };
}

/** Default frozen singleton EligibilityEngine instance. */
export const eligibilityEngine: EligibilityEngine = Object.freeze(
  createEligibilityEngine()
);
