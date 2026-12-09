import { describe, expect, it } from 'vitest';
import {
  SAMPLE_CASES,
  buildSampleWorkflowDraft,
} from '@/components/samples/sample-cases-data';
import {
  buildDetailedEstateInput,
  isEstateFormState,
} from '@/components/workflow/estate-form-state';
import { restoreWorkflowDraft } from '@/components/workflow/workflow-draft';
import { calculateWorkflowDistribution } from '@/components/workflow/workflow-calculation';
import { estateService } from '@/modules/estate-management';

describe('Curated sample cases', () => {
  it('all serialize, restore, evaluate estate, and complete inheritance distribution cleanly', () => {
    for (const sample of SAMPLE_CASES) {
      const draft = buildSampleWorkflowDraft(sample);
      const restored = restoreWorkflowDraft(JSON.parse(JSON.stringify(draft)));
      expect(restored, `Draft restoration failed for ${sample.id}`).not.toBeNull();
      expect(
        isEstateFormState(JSON.parse(JSON.stringify(sample.estateForm))),
        `Estate form validation failed for ${sample.id}`
      ).toBe(true);

      const built = buildDetailedEstateInput(sample.estateForm);
      expect(built.issues, `Estate input issues for ${sample.id}`).toEqual([]);

      const estateOutcome = estateService.tryComputeDetailedTarikah(built.input);
      expect(estateOutcome.ok, `Estate evaluation failed for ${sample.id}`).toBe(
        true
      );
      if (!estateOutcome.ok) {
        continue;
      }
      const calc = calculateWorkflowDistribution(restored!, estateOutcome.result);
      expect(calc.ok, `Calculation failed for ${sample.id}`).toBe(true);
      if (calc.ok) {
        expect(calc.result.status, `Unexpected status for ${sample.id}`).toBe(
          'COMPLETED'
        );
      }
    }
  });
});
