// SPDX-License-Identifier: Apache-2.0
// Turns ADR choices into table rows.
import type { ADR, ADRImpact, ADROption } from '../types';

export interface ADRDecisionRow {
  num: string;
  title: string;
  domain: string;
  impact: ADRImpact;
  choiceName: string;
  effort: ADROption['effort'] | null;
  status: 'Decided' | 'Open';
  optionIndex: number;
}

type ADRRowInput = Pick<ADR, 'num' | 'title' | 'domain' | 'impact'> & {
  options: Pick<ADROption, 'name' | 'effort'>[];
};

export function buildADRDecisionRows(
  adrs: ADRRowInput[],
  choices: number[],
): ADRDecisionRow[] {
  return adrs.map((adr, index) => {
    const optionIndex = choices[index] ?? -1;
    const option = adr.options[optionIndex];

    return {
      num: adr.num,
      title: adr.title,
      domain: adr.domain,
      impact: adr.impact,
      choiceName: option?.name ?? 'Not selected',
      effort: option?.effort ?? null,
      status: option ? 'Decided' : 'Open',
      optionIndex,
    };
  });
}
