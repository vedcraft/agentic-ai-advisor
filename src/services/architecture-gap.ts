// SPDX-License-Identifier: Apache-2.0
// Compares architecture choices with maturity levels. Pure functions.
import type { ArchGap, ArchLayer, ArchSelection, GapStatus } from '../types/architecture';
import { ARCHITECTURE_LAYERS } from '../data/architecture-layers';

import { LAYERS } from '../data/layers';

/**
 * Get the implied maturity level for a specific option within a layer.
 */
export function getImpliedLevel(layer: ArchLayer, optionId: string): number {
  const option = layer.options.find((o) => o.id === optionId);
  if (!option) {
    throw new Error(`Option ${optionId} not found in layer ${layer.num}`);
  }
  return option.impliedLevel;
}

/**
 * Get an architecture layer by its number (e.g., "01").
 */
export function getLayerByNum(num: string): ArchLayer | undefined {
  return ARCHITECTURE_LAYERS.find((l) => l.num === num);
}

/**
 * Calculate capability maturity gaps based on architecture selections.
 * 
 * Pure function. No I/O. No store reads.
 * 
 * Gap logic:
 * - addressed: choice level <= user level
 * - neutral: choice level === user level + 1
 * - gap: choice level > user level + 1
 * 
 * Returns one ArchGap per maturityRef per selected layer.
 */
export function calculateGaps(
  choices: ArchSelection[],
  maturityLevels: number[]
): ArchGap[] {
  const gaps: ArchGap[] = [];

  for (const choice of choices) {
    const archLayer = getLayerByNum(choice.layerNum);
    if (!archLayer) {
      continue; // Skip invalid layer nums
    }

    const option = archLayer.options.find((o) => o.id === choice.optionId);
    if (!option) {
      continue; // Skip invalid option ids
    }

    const requiredLevel = option.impliedLevel;

    // For each maturity layer this arch layer maps to, create a gap entry
    for (const maturityRef of archLayer.maturityRefs) {
      const maturityLayerIndex = parseInt(maturityRef, 10) - 1;
      const currentLevel = maturityLevels[maturityLayerIndex] ?? 1;
      const maturityLayerName = LAYERS[maturityLayerIndex]?.name ?? `Layer ${maturityRef}`;

      let status: GapStatus;
      if (requiredLevel <= currentLevel) {
        status = 'addressed';
      } else if (requiredLevel === currentLevel + 1) {
        status = 'neutral';
      } else {
        status = 'gap';
      }

      gaps.push({
        archLayerNum: archLayer.num,
        archLayerName: archLayer.name,
        maturityLayerNum: maturityRef,
        maturityLayerName,
        choiceLabel: option.label,
        requiredLevel,
        currentLevel,
        status,
      });
    }
  }

  return gaps;
}
