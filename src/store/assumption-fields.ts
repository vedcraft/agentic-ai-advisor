// SPDX-License-Identifier: Apache-2.0
import { AMBITION_OPTIONS, CONFIDENCE_OPTIONS } from '@/data';
import type { ScreenField } from '@/services/screen-fields';
import { useAdvisorStore } from '@/store/advisor-store';

/** Business case assumptions, shared by the intake and business case screens. Ranges match the sliders. */
export function useAssumptionFields(): ScreenField[] {
  const assumptions = useAdvisorStore((state) => state.assumptions);
  const update = useAdvisorStore((state) => state.updateAssumptions);
  return [
    { id: 'revenue', label: 'Annual revenue in millions', value: assumptions.revenue, min: 50, max: 5000, set: (revenue: number) => update({ revenue }) },
    { id: 'ftes', label: 'People in scope', value: assumptions.ftes, min: 20, max: 5000, set: (ftes: number) => update({ ftes }) },
    { id: 'loadedCost', label: 'Loaded cost per FTE in thousands', value: assumptions.loadedCost, min: 40, max: 260, set: (loadedCost: number) => update({ loadedCost }) },
    { id: 'adoption', label: 'Adoption ramp in months', value: assumptions.adoption, min: 1, max: 18, set: (adoption: number) => update({ adoption }) },
    { id: 'ambition', label: 'Ambition', value: assumptions.ambition, options: AMBITION_OPTIONS, set: (ambition: typeof assumptions.ambition) => update({ ambition }) },
    { id: 'confidence', label: 'Confidence stance', value: assumptions.confidence, options: CONFIDENCE_OPTIONS, set: (confidence: typeof assumptions.confidence) => update({ confidence }) },
  ];
}
