// SPDX-License-Identifier: Apache-2.0
/**
 * Architecture Builder Types
 * 
 * 14 horizontal layers with vendor-neutral options.
 * Selections map to 11 capability maturity layers for gap analysis.
 */

export interface ArchOption {
  id: string;
  label: string;
  description: string;
  impliedLevel: number; // 1-5, maturity required to implement this option
  tradeoffs: string[];
}

export interface ArchLayer {
  num: string; // "01" through "14"
  name: string;
  purpose: string;
  options: ArchOption[];
  maturityRefs: string[]; // Capability layer nums this arch layer maps to (e.g., ["01", "02"])
  adrRefs: string[]; // ADR nums that decide this layer, most relevant first
}

export interface ArchSelection {
  layerNum: string;
  optionId: string;
}

export type GapStatus = 'addressed' | 'neutral' | 'gap';

export interface ArchGap {
  archLayerNum: string;
  archLayerName: string;
  maturityLayerNum: string;
  maturityLayerName: string;
  choiceLabel: string;
  requiredLevel: number;
  currentLevel: number;
  status: GapStatus;
}
