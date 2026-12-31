// SPDX-License-Identifier: Apache-2.0
// Works out a maturity level from checklist answers. Pure functions, no AI.
import { scoreGroups } from '../../interactive-maturity-model/scoring.mjs';
// @ts-expect-error Node's test runner needs the explicit TypeScript extension.
import { MATURITY_CHECKLISTS } from '../data/maturity-checklist.ts';

export interface ChecklistItem { id: string; level: number; text: string }

export const checklistItems = (layerNum: string): ChecklistItem[] =>
  (MATURITY_CHECKLISTS[layerNum] ?? []).flatMap((texts, index) => texts.map((text, position) => ({ id: `${index + 1}.${position + 1}`, level: index + 1, text })));

export function checklistScore(layerNum: string, checked: string[]) {
  return scoreGroups((MATURITY_CHECKLISTS[layerNum] ?? []).map((group, level) =>
    group.map((_, index) => checked.includes(`${level + 1}.${index + 1}`))));
}

export function checklistLevel(layerNum: string, checked: string[]): number {
  return checklistScore(layerNum, checked).level;
}

/** Older snapshots did not label overrides. Preserve ratings that differ from the old automatic result. */
export function upgradeChecklistLevel(layerNum: string, checked: string[], saved: number): number {
  const gap = checklistItems(layerNum).find(item => !checked.includes(item.id));
  const previous = gap ? gap.level - 1 : 4;
  return saved === previous ? checklistLevel(layerNum, checked) : saved;
}

/** The answers after ticking or unticking one statement. */
export function withAnswer(checked: string[], id: string, isTrue: boolean): string[] {
  const others = checked.filter((item) => item !== id);
  return isTrue ? [...others, id] : others;
}

/** Suggest the earliest gaps without making them prerequisites. */
export function firstChecklistGaps(layerNum: string, checked: string[]): ChecklistItem[] {
  const gaps = checklistItems(layerNum).filter(item => !checked.includes(item.id));
  return gaps.filter(item => item.level === gaps[0].level);
}
