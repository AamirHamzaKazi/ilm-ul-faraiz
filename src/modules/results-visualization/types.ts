import type {
  AdjustmentType,
  CalculationResult,
  HeirId,
  InheritanceCapacity,
} from '@/domain';

export interface DistributionChartDatum {
  readonly heirId: HeirId;
  readonly label: string;
  readonly arabicLabel: string;
  readonly percentage: number;
  readonly formattedFraction: string;
  readonly formattedAmount: string;
  readonly capacity: InheritanceCapacity;
}

export interface EstateWaterfallDatum {
  readonly stage: string;
  readonly amountMinorUnits: bigint;
  readonly formattedAmount: string;
}

export interface ResultsDashboardViewModel {
  readonly adjustmentType: AdjustmentType;
  readonly chartData: readonly DistributionChartDatum[];
  readonly waterfallData: readonly EstateWaterfallDatum[];
  readonly sourceResult: CalculationResult;
}
