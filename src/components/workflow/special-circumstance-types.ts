import type { SpecialCaseFlags } from '@/domain';

export type VisibleSpecialCaseKey = Exclude<
  keyof SpecialCaseFlags,
  'waqfUniversalBequest'
>;

export interface SpecialCircumstanceDetails {
  readonly pregnancyStatus: string;
  readonly missingPersonStatus: string;
  readonly ambiguousClassificationNotes: string;
  readonly divorceDirection: string;
  readonly divorceTiming: string;
  readonly divorceCircumstances: string;
  readonly deathOrder: string;
  readonly successiveEstateStatus: string;
  readonly homicideCircumstances: string;
  readonly homicideNotes: string;
}

export const DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS: SpecialCircumstanceDetails =
  Object.freeze({
    pregnancyStatus: '',
    missingPersonStatus: '',
    ambiguousClassificationNotes: '',
    divorceDirection: '',
    divorceTiming: '',
    divorceCircumstances: '',
    deathOrder: '',
    successiveEstateStatus: '',
    homicideCircumstances: '',
    homicideNotes: '',
  });

export const SPECIAL_CASE_FLAG_KEYS: readonly (keyof SpecialCaseFlags)[] = [
  'unbornFetusHaml',
  'missingPersonMafqud',
  'ambiguousSexKhuntha',
  'deathbedDivorceTalaqAlFarar',
  'simultaneousDeathsGharqaHadma',
  'chainedDeathsMunasakhah',
  'homicideBoundaryDispute',
  'waqfUniversalBequest',
];
