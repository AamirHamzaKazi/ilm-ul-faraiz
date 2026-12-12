import type { SpecialCaseFlags } from '@/domain';
import {
  SPECIAL_CASE_FLAG_KEYS,
  type SpecialCircumstanceDetails,
  type VisibleSpecialCaseKey,
} from './special-circumstance-types';

export { SPECIAL_CASE_FLAG_KEYS };
export type { SpecialCircumstanceDetails, VisibleSpecialCaseKey };

interface Condition {
  readonly key: VisibleSpecialCaseKey;
  readonly label: string;
  readonly description: string;
  readonly reviewReason: string;
}

const CONDITION_GROUPS: readonly {
  readonly label: string;
  readonly conditions: readonly Condition[];
}[] = [
  {
    label: 'Family timing and survival',
    conditions: [
      {
        key: 'unbornFetusHaml',
        label: 'Unborn child',
        description: 'A pregnancy may be relevant to the estate.',
        reviewReason:
          'A possible unborn heir can affect the shares and whether distribution should wait or an amount should be reserved. The current rules do not model that reservation.',
      },
      {
        key: 'missingPersonMafqud',
        label: 'Missing person',
        description: 'A possible heir or ancestor is missing or their status is unknown.',
        reviewReason:
          'The person’s survival or legal status may change eligibility. The application cannot make a judicial declaration or decide how long an estate should be reserved.',
      },
      {
        key: 'simultaneousDeathsGharqaHadma',
        label: 'Deaths in the same incident',
        description: 'The order in which relatives died may be uncertain.',
        reviewReason:
          'Whether one relative survived another can determine the order in which separate estates pass. This screen records uncertainty but cannot establish that order.',
      },
      {
        key: 'chainedDeathsMunasakhah',
        label: 'More than one undistributed estate',
        description: 'A potential heir may have died before an earlier estate was divided.',
        reviewReason:
          'An heir who died before distribution may require a separate calculation for their own estate. Chained succession is not implemented in the current calculation workflow.',
      },
    ],
  },
  {
    label: 'Heir status and disputed circumstances',
    conditions: [
      {
        key: 'ambiguousSexKhuntha',
        label: 'Unresolved heir classification',
        description: 'A possible heir’s relevant classification has not been determined.',
        reviewReason:
          'Classical allocation may depend on a specific scholarly determination. The application must not choose a classification or invent a share.',
      },
      {
        key: 'deathbedDivorceTalaqAlFarar',
        label: 'Divorce during or near a final illness',
        description: 'The circumstances of a divorce may be relevant to a surviving spouse.',
        reviewReason:
          'A former spouse’s possible inheritance depends on who initiated or pronounced the separation and the circumstances. Deceased gender alone does not determine eligibility.',
      },
      {
        key: 'homicideBoundaryDispute',
        label: 'Disputed death circumstances',
        description: 'A possible heir’s role or the circumstances of a death are disputed.',
        reviewReason:
          'Some homicide circumstances may affect inheritance, but the relevant Hanafi boundaries remain unresolved. Recording facts here does not decide eligibility.',
      },
    ],
  },
];

interface SpecialCircumstancesProps {
  readonly values: SpecialCaseFlags;
  readonly details: SpecialCircumstanceDetails;
  readonly onToggle: (key: VisibleSpecialCaseKey, checked: boolean) => void;
  readonly onDetailChange: (
    key: keyof SpecialCircumstanceDetails,
    value: string
  ) => void;
}

function FollowUpField({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ilf-ivory">
        {label}
        {required ? (
          <span className="ml-1 text-ilf-gold" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="mt-2 min-h-11 w-full rounded-xl border border-ilf-olive/40 bg-ilf-midnight px-3 text-sm text-ilf-ivory focus:border-ilf-gold focus:outline-2 focus:outline-offset-2 focus:outline-ilf-gold"
      >
        <option value="">Choose an answer</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CircumstanceNotes({
  id,
  label,
  value,
  onChange,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ilf-ivory">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={500}
        rows={2}
        className="mt-2 w-full resize-y rounded-xl border border-ilf-olive/40 bg-ilf-midnight px-3 py-2 text-sm leading-relaxed text-ilf-ivory placeholder:text-ilf-grey/80 focus:border-ilf-gold focus:outline-2 focus:outline-offset-2 focus:outline-ilf-gold"
        placeholder="Optional factual context for scholarly review"
      />
    </div>
  );
}

function ConditionFollowUp({
  condition,
  details,
  onDetailChange,
}: {
  readonly condition: Condition;
  readonly details: SpecialCircumstanceDetails;
  readonly onDetailChange: SpecialCircumstancesProps['onDetailChange'];
}) {
  switch (condition.key) {
    case 'unbornFetusHaml':
      return (
        <FollowUpField
          id="pregnancy-status"
          label="At the time of death, was a pregnancy known or suspected?"
          value={details.pregnancyStatus}
          onChange={(value) => onDetailChange('pregnancyStatus', value)}
          options={[
            { value: 'known', label: 'Known' },
            { value: 'suspected', label: 'Suspected' },
            { value: 'uncertain', label: 'Not sure' },
          ]}
        />
      );
    case 'missingPersonMafqud':
      return (
        <FollowUpField
          id="missing-person-status"
          label="What is uncertain?"
          value={details.missingPersonStatus}
          onChange={(value) => onDetailChange('missingPersonStatus', value)}
          options={[
            { value: 'whereabouts', label: 'Whereabouts' },
            { value: 'survival', label: 'Whether the person is alive' },
            { value: 'both', label: 'Both whereabouts and survival' },
            { value: 'uncertain', label: 'Not sure' },
          ]}
        />
      );
    case 'ambiguousSexKhuntha':
      return (
        <CircumstanceNotes
          id="classification-notes"
          label="What classification fact should be reviewed?"
          value={details.ambiguousClassificationNotes}
          onChange={(value) =>
            onDetailChange('ambiguousClassificationNotes', value)
          }
        />
      );
    case 'deathbedDivorceTalaqAlFarar':
      return (
        <>
          <p className="text-sm leading-relaxed text-ilf-grey">
            Record the reported facts only. These answers do not decide whether
            anyone is eligible to inherit.
          </p>
          <FollowUpField
            id="divorce-direction"
            label="Who pronounced or sought the separation?"
            value={details.divorceDirection}
            onChange={(value) => onDetailChange('divorceDirection', value)}
            required
            options={[
              {
                value: 'husband-pronounced',
                label: 'Husband pronounced a divorce to the wife',
              },
              {
                value: 'wife-sought',
                label: 'Wife sought khulʿ or another form of separation',
              },
              { value: 'uncertain', label: 'Not sure or disputed' },
            ]}
          />
          <FollowUpField
            id="divorce-timing"
            label="When was it pronounced or sought?"
            value={details.divorceTiming}
            onChange={(value) => onDetailChange('divorceTiming', value)}
            required
            options={[
              {
                value: 'during-final-illness',
                label: 'During an illness described as final at the time',
              },
              { value: 'before-final-illness', label: 'Before that illness' },
              { value: 'uncertain', label: 'Timing or illness status is uncertain' },
            ]}
          />
          <CircumstanceNotes
            id="divorce-circumstances"
            label="Other relevant circumstances (optional)"
            value={details.divorceCircumstances}
            onChange={(value) =>
              onDetailChange('divorceCircumstances', value)
            }
          />
        </>
      );
    case 'simultaneousDeathsGharqaHadma':
      return (
        <FollowUpField
          id="death-order"
          label="Is a reliable order of death established?"
          value={details.deathOrder}
          onChange={(value) => onDetailChange('deathOrder', value)}
          options={[
            { value: 'established', label: 'Yes' },
            { value: 'uncertain', label: 'No' },
            { value: 'not-sure', label: 'Not sure' },
          ]}
        />
      );
    case 'chainedDeathsMunasakhah':
      return (
        <FollowUpField
          id="successive-estate-status"
          label="Did a potential heir die before the first estate was distributed?"
          value={details.successiveEstateStatus}
          onChange={(value) =>
            onDetailChange('successiveEstateStatus', value)
          }
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' },
            { value: 'not-sure', label: 'Not sure' },
          ]}
        />
      );
    case 'homicideBoundaryDispute':
      return (
        <>
          <FollowUpField
            id="homicide-circumstances"
            label="Which circumstance is disputed?"
            value={details.homicideCircumstances}
            onChange={(value) =>
              onDetailChange('homicideCircumstances', value)
            }
            options={[
              { value: 'causation', label: 'Direct or indirect causation' },
              { value: 'intent-capacity', label: 'Intent or capacity' },
              { value: 'justification', label: 'Self-defence or justification' },
              { value: 'other-uncertain', label: 'Other or not sure' },
            ]}
          />
          <CircumstanceNotes
            id="homicide-notes"
            label="Factual context (optional)"
            value={details.homicideNotes}
            onChange={(value) => onDetailChange('homicideNotes', value)}
          />
        </>
      );
  }
}

export function SpecialCircumstances({
  values,
  details,
  onToggle,
  onDetailChange,
}: SpecialCircumstancesProps) {
  const selectedCount = CONDITION_GROUPS.flatMap((group) =>
    group.conditions.filter((condition) => values[condition.key])
  ).length;

  return (
    <details className="group rounded-2xl border border-ilf-olive/35 bg-ilf-deep/80 px-4 sm:px-5">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-sm font-medium text-ilf-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold [&::-webkit-details-marker]:hidden">
        <span>
          Special circumstances
          <span className="mt-1 block text-xs font-normal text-ilf-grey">
            Optional screening; select only what applies
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {selectedCount > 0 ? (
            <span className="rounded-full bg-ilf-gold/15 px-2.5 py-0.5 text-xs font-semibold text-ilf-gold">
              {selectedCount} active
            </span>
          ) : null}
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-full border border-ilf-olive/40 text-base text-ilf-gold transition-transform duration-200 group-open:rotate-45"
          >
            +
          </span>
        </span>
      </summary>
      <p className="max-w-[52rem] border-t border-ilf-olive/20 pb-4 pt-3 text-sm leading-relaxed text-ilf-grey">
        Some situations need facts established before an inheritance result can
        be considered. They may apply regardless of the deceased’s gender. These
        questions record context; they do not determine eligibility or calculate
        shares.
      </p>
      <div className="space-y-5 pb-5">
        {CONDITION_GROUPS.map((group) => (
          <fieldset key={group.label}>
            <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ilf-gold">
              {group.label}
            </legend>
            <div className="space-y-2.5">
              {group.conditions.map((condition) => {
                const checked = values[condition.key];
                return (
                  <div
                    key={condition.key}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      checked
                        ? 'border-ilf-gold/55 bg-ilf-midnight/75'
                        : 'border-ilf-olive/25 bg-ilf-midnight/35'
                    }`}
                  >
                    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ilf-ivory">
                          {condition.label}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-ilf-grey">
                          {condition.description}
                        </span>
                      </span>
                      <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
                        <input
                          type="checkbox"
                          role="switch"
                          checked={checked}
                          onChange={(event) =>
                            onToggle(condition.key, event.target.checked)
                          }
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`h-6 w-11 rounded-full border transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ilf-gold ${
                            checked
                              ? 'border-ilf-gold bg-ilf-gold'
                              : 'border-ilf-olive/50 bg-ilf-deep'
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-0.5 size-5 rounded-full transition-transform duration-200 ${
                            checked
                              ? 'translate-x-5 bg-ilf-deep'
                              : 'translate-x-0 bg-ilf-grey'
                          }`}
                        />
                      </span>
                    </label>
                    {checked ? (
                      <div className="mt-3 space-y-3 border-t border-ilf-olive/20 pt-3">
                        <div>
                          <p className="text-xs font-semibold text-ilf-gold">
                            Why this may need review
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-ilf-grey">
                            {condition.reviewReason}
                          </p>
                        </div>
                        <ConditionFollowUp
                          condition={condition}
                          details={details}
                          onDetailChange={onDetailChange}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </details>
  );
}
