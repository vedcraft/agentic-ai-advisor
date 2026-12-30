// SPDX-License-Identifier: Apache-2.0
// Works out a maturity level from checklist answers. Pure functions, no AI.
// @ts-expect-error Node's test runner needs the explicit TypeScript extension.
import { MATURITY_CHECKLISTS } from '../data/maturity-checklist.ts';

export interface ChecklistItem { id: string; level: number; text: string }

export const checklistItems = (layerNum: string): ChecklistItem[] =>
  (MATURITY_CHECKLISTS[layerNum] ?? []).flatMap((texts, index) => texts.map((text, position) => ({ id: `${index + 1}.${position + 1}`, level: index + 1, text })));

/** The highest level whose statements, and those of every level below it, are all ticked. */
export function checklistLevel(layerNum: string, checked: string[]): number {
  const missing = checklistItems(layerNum).find((item) => !checked.includes(item.id));
  return missing ? missing.level - 1 : 4;
}

/** The answers after ticking or unticking one statement. */
export function withAnswer(checked: string[], id: string, isTrue: boolean): string[] {
  const others = checked.filter((item) => item !== id);
  return isTrue ? [...others, id] : others;
}

/** The unticked statements that keep the layer from the next level. */
export function missingForNextLevel(layerNum: string, checked: string[]): ChecklistItem[] {
  const next = checklistLevel(layerNum, checked) + 1;
  return checklistItems(layerNum).filter((item) => item.level === next && !checked.includes(item.id));
}
