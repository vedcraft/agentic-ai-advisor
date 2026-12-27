// SPDX-License-Identifier: Apache-2.0
// Builds the business case table rows.
import type { FinancialAssumptions, UseCase, UseCaseMetrics } from '../types';
import { calculateUseCaseMetrics } from './calculations';

export interface BusinessCaseRow extends UseCaseMetrics {
  index: number;
  num: string;
  title: string;
  department: string;
  valueArea: UseCase['valueArea'];
  inPlan: boolean;
}

export function buildBusinessCaseRows(
  useCases: UseCase[],
  assumptions: FinancialAssumptions,
  planIncluded: boolean[],
): BusinessCaseRow[] {
  return useCases.map((useCase, index) => ({
    index,
    num: String(index + 1).padStart(2, '0'),
    title: useCase.title,
    department: useCase.dept,
    valueArea: useCase.valueArea,
    inPlan: planIncluded[index] === true,
    ...calculateUseCaseMetrics(useCase, assumptions),
  }));
}
