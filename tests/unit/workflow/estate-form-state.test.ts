import { describe, expect, it } from 'vitest';
import { createRational } from '@/lib/math';
import {
  buildDetailedEstateInput,
  DEFAULT_ESTATE_FORM_STATE,
} from '@/components/workflow/estate-form-state';

describe('estate form input conversion', () => {
  it('converts money strings to exact minor-unit BigInts and preserves ownership fractions', () => {
    const built = buildDetailedEstateInput({
      ...DEFAULT_ESTATE_FORM_STATE,
      assets: [
        {
          id: 'asset-home',
          label: 'Home',
          category: 'PROPRIETARY_MAL',
          grossValue: '12345.67',
          isJointlyOwned: true,
          ownershipNumerator: '2',
          ownershipDenominator: '3',
        },
      ],
      funeralExpenses: '125.05',
    });

    expect(built.issues).toEqual([]);
    expect(built.input.assets[0]?.grossValueMinorUnits).toBe(1_234_567n);
    expect(built.input.assets[0]?.deceasedOwnershipShare).toEqual(
      createRational(2n, 3n)
    );
    expect(built.input.funeralExpensesMinorUnits).toBe(12_505n);
  });

  it('blocks malformed or over-precision monetary values instead of calculating with them', () => {
    const built = buildDetailedEstateInput({
      ...DEFAULT_ESTATE_FORM_STATE,
      assets: [
        {
          id: 'asset-cash',
          label: 'Cash',
          category: 'PROPRIETARY_MAL',
          grossValue: '10.001',
          isJointlyOwned: false,
          ownershipNumerator: '',
          ownershipDenominator: '',
        },
      ],
    });

    expect(built.issues).toContainEqual(
      expect.objectContaining({
        path: 'assets[0].grossValueMinorUnits',
      })
    );
  });

  it('requires an explicitly entered joint-ownership fraction', () => {
    const built = buildDetailedEstateInput({
      ...DEFAULT_ESTATE_FORM_STATE,
      assets: [
        {
          id: 'asset-land',
          label: 'Land',
          category: 'PROPRIETARY_MAL',
          grossValue: '100',
          isJointlyOwned: true,
          ownershipNumerator: '',
          ownershipDenominator: '',
        },
      ],
    });

    expect(built.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'assets[0].deceasedOwnershipShare.numerator',
        }),
        expect.objectContaining({
          path: 'assets[0].deceasedOwnershipShare.denominator',
        }),
      ])
    );
  });
});
