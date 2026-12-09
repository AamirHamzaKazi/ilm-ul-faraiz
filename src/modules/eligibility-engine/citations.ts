import { RULE_REGISTRY } from '@/domain';
import type { RuleId, VerificationStatus } from '@/domain';

/**
 * Primary and classical Hanafi source references documented in docs/phase-1/01-06.
 * Page/volume numbers are intentionally omitted until verified against print editions (CLS-EDITIONS-01).
 */
const RULE_SOURCE_MAP: Readonly<Partial<Record<RuleId, readonly string[]>>> = {
  'ILF-QUR-001': [
    'Surah An-Nisa 4:7',
    'Al-Mukhtasar al-Quduri (Kitab al-Faraid); Al-Sirajiyyah',
  ],
  'ILF-QUR-002': [
    'Surah An-Nisa 4:11',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar & Qurrat Uyun al-Akhyar (Kitab al-Faraid)',
  ],
  'ILF-QUR-003': [
    'Surah An-Nisa 4:12',
    'Al-Mukhtasar al-Quduri; Al-Sirajiyyah; Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-QUR-004': [
    'Surah An-Nisa 4:176',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar & Qurrat Uyun al-Akhyar (Kitab al-Faraid) — Imam Abu Hanifah mufta bihi on Jadd Sahih blocking siblings',
  ],
  'ILF-HAD-002': [
    'Sahih al-Bukhari 6732, 6735, 6737, 6746; Sahih Muslim 1615a',
    'Al-Mukhtasar al-Quduri; Al-Sirajiyyah (Bab al-Asabat)',
  ],
  'ILF-HAD-003': [
    'Sahih al-Bukhari 6764; Sahih Muslim 1614',
    'Al-Mukhtasar al-Quduri; Al-Sirajiyyah (Bab al-Mawani)',
  ],
  'ILF-HAD-004': [
    'Jami at-Tirmidhi 2109; Sunan Ibn Majah 2645, 2646, 2735',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-HAD-006': [
    'Sunan Abi Dawud 2892; Jami at-Tirmidhi 2092; Sunan Ibn Majah 2720',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-HAD-007': [
    'Jami at-Tirmidhi 2100, 2101; Sunan Abi Dawud 2894; Sunan Ibn Majah 2724, 2725',
    'Al-Mukhtasar al-Quduri; Al-Sirajiyyah (Bab al-Jaddat)',
  ],
  'ILF-HAD-008': [
    'Sahih al-Bukhari 6736, 6742',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-HAD-009': [
    'Sunan Abi Dawud 2899-2901; Jami at-Tirmidhi 2103; Sunan Ibn Majah 2737, 2738',
    'Al-Sirajiyyah (Bab Dhawi al-Arham); Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-HAD-012': [
    'Sahih al-Bukhari 6741',
    'Al-Mukhtasar al-Quduri; Al-Sirajiyyah (Bab al-Asabat)',
  ],
  'ILF-TRM-001': [
    'Surah An-Nisa 4:11, 4:12, 4:176',
    'Al-Sirajiyyah; Qurrat Uyun al-Akhyar (Kitab al-Faraid)',
  ],
  'ILF-TRM-002': [
    'Sahih al-Bukhari 6735; Sahih Muslim 1615a; Jami at-Tirmidhi 2101',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar (Ashab al-Furud)',
  ],
  'ILF-TRM-003': [
    'Surah An-Nisa 4:11, 4:176; Sahih al-Bukhari 6735, 6736, 6741, 6742',
    'Al-Mukhtasar al-Quduri (Bab Aqrab al-Asabat); Al-Sirajiyyah (Bab al-Asabat)',
  ],
  'ILF-TRM-004': [
    'Surah An-Nisa 4:11, 4:12',
    'Al-Sirajiyyah (Bab al-Hijb); Al-Durr al-Mukhtar (Kitab al-Faraid)',
  ],
  'ILF-TRM-005': [
    'Surah An-Nisa 4:11-12, 4:176',
    'Al-Sirajiyyah (Bab al-Hijb); Qurrat Uyun al-Akhyar',
  ],
  'ILF-TRM-007': [
    'Surah Al-Anfal 8:75; Sunan Abi Dawud 2899-2901',
    'Al-Sirajiyyah (Bab al-Radd); Qurrat Uyun al-Akhyar (Kitab al-Faraid)',
  ],
  'ILF-CLS-001': [
    'Sahih al-Bukhari 6764; Sahih Muslim 1614; Jami at-Tirmidhi 2109; Sunan Ibn Majah 2645, 2646, 2735',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar & Qurrat Uyun al-Akhyar (Arkan, Shurut, Mawani)',
  ],
  'ILF-CLS-002': [
    'Surah An-Nisa 4:11, 4:12, 4:176; Sahih al-Bukhari 6735',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar (Tier 1 Ashab-ul-Furood)',
  ],
  'ILF-CLS-003': [
    'Surah An-Nisa 4:11, 4:176; Sahih al-Bukhari 6735, 6736, 6741, 6742',
    'Al-Sirajiyyah (Bab al-Asabat); Al-Mukhtasar al-Quduri (Tier 2 Asabah Nasabiyyah)',
  ],
  'ILF-CLS-004': [
    'Surah Al-Anfal 8:75; Sahih al-Bukhari 6735',
    'Al-Sirajiyyah (Bab al-Radd); Al-Durr al-Mukhtar (Tiers 3-5)',
  ],
  'ILF-CLS-005': [
    'Surah Al-Anfal 8:75; Surah An-Nisa 4:7; Sunan Abi Dawud 2899-2901; Jami at-Tirmidhi 2103',
    'Al-Sirajiyyah (Bab Dhawi al-Arham); Al-Durr al-Mukhtar (Tier 6 Ahl al-Qarabah)',
  ],
  'ILF-CLS-006': [
    'Surah Al-Anfal 8:75; Sunan Abi Dawud 2899-2901',
    'Al-Sirajiyyah; Al-Durr al-Mukhtar & Qurrat Uyun al-Akhyar (Tiers 7-10)',
  ],
};

/**
 * Returns deduplicated primary and classical Hanafi source citations for a list of RuleIds.
 */
export function getSourceReferencesForRules(
  ruleIds: readonly RuleId[]
): readonly string[] {
  const seen = new Set<string>();
  const refs: string[] = [];

  for (const ruleId of ruleIds) {
    const entries = RULE_SOURCE_MAP[ruleId];
    if (entries) {
      for (const entry of entries) {
        if (!seen.has(entry)) {
          seen.add(entry);
          refs.push(entry);
        }
      }
    } else {
      const def = RULE_REGISTRY[ruleId];
      if (def && !seen.has(def.phase1Doc)) {
        seen.add(def.phase1Doc);
        refs.push(def.phase1Doc);
      }
    }
  }

  return Object.freeze(refs);
}

/**
 * Computes the most conservative VerificationStatus across all cited Phase 1 rules.
 * Never elevates to SCHOLARLY VERIFIED.
 */
export function resolveWorstVerificationStatus(
  ruleIds: readonly RuleId[],
  overrideMinimum?: VerificationStatus
): VerificationStatus {
  const PARTIAL: VerificationStatus =
    'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)';
  const SOURCE_BACKED: VerificationStatus =
    'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)';

  let hasPartial = overrideMinimum === PARTIAL;

  if (overrideMinimum === 'UNVERIFIED') {
    return 'UNVERIFIED';
  }

  for (const ruleId of ruleIds) {
    const status = RULE_REGISTRY[ruleId]?.verificationStatus;
    if (status === 'UNVERIFIED') {
      return 'UNVERIFIED';
    }
    if (status === PARTIAL) {
      hasPartial = true;
    }
  }

  return hasPartial ? PARTIAL : SOURCE_BACKED;
}
