// SPDX-License-Identifier: Apache-2.0
// Industry maturity presets, assumption choices and multipliers.
import { IndustryPreset } from '@/types';

export const INDUSTRY_PRESETS: Record<string, IndustryPreset> = {
  'Generic':            { levels: [3, 2, 2, 3, 2, 2, 1, 3, 2, 2, 3], tagline: 'Cross-industry baseline' },
  'Financial services': { levels: [3, 3, 3, 2, 3, 2, 2, 3, 3, 2, 3], tagline: 'Regulated, identity-first' },
  'Retail':             { levels: [2, 2, 2, 3, 2, 2, 1, 3, 2, 2, 2], tagline: 'High-volume, conversion-led' },
  'Healthcare':         { levels: [2, 2, 2, 2, 1, 1, 1, 2, 3, 2, 2], tagline: 'Privacy-critical, audited' },
  'Manufacturing':      { levels: [2, 2, 2, 2, 2, 3, 2, 3, 2, 2, 3], tagline: 'OT-integrated, supply-chain focused' },
  'Media & entertainment': { levels: [3, 2, 3, 3, 2, 2, 1, 2, 2, 2, 2], tagline: 'Content-driven, engagement-optimized' },
  'Energy & utilities': { levels: [2, 2, 2, 2, 1, 2, 2, 3, 3, 2, 3], tagline: 'Asset-heavy, safety-first' },
  'Government':         { levels: [1, 1, 2, 2, 1, 1, 1, 2, 3, 2, 2], tagline: 'Compliance-driven, sovereignty-first' },
  'Telecom':            { levels: [3, 3, 2, 2, 2, 3, 1, 3, 2, 2, 3], tagline: 'Network-scale, real-time operations' },
  'Insurance':          { levels: [2, 2, 3, 2, 2, 2, 2, 3, 3, 2, 2], tagline: 'Claims-intensive, actuarial-grade' },
  'Life sciences':      { levels: [2, 2, 2, 3, 1, 1, 2, 3, 3, 2, 2], tagline: 'Research-intensive, heavily regulated' },
};

export const INDUSTRIES = ['Generic', 'Financial services', 'Retail', 'Healthcare', 'Manufacturing', 'Media & entertainment', 'Energy & utilities', 'Government', 'Telecom', 'Insurance', 'Life sciences'];
export const LEVEL_LABELS = ['Not started', 'Ad-hoc', 'Defined', 'Managed', 'Optimized'];
export const AMBITION_OPTIONS = ['Conservative', 'Balanced', 'Aggressive'] as const;
export const CONFIDENCE_OPTIONS = ['Cautious', 'Expected', 'Confident'] as const;

export const AMBITION_MULTIPLIERS: Record<string, number> = {
  'Conservative': 0.7,
  'Balanced': 1.0,
  'Aggressive': 1.3,
};

export const CONFIDENCE_MULTIPLIERS: Record<string, number> = {
  'Cautious': 0.6,
  'Expected': 0.78,
  'Confident': 0.92,
};

/**
 * Industry productivity multipliers. These are model assumptions, not published
 * benchmarks: replace them with your own figures before relying on the result. They
 * adjust the base ROI for adoption time, regulatory overhead and automation potential.
 */
export const INDUSTRY_ROI_MULTIPLIERS: Record<string, {
  productivityMultiplier: number;
  adoptionCurveMonths: number;   // additional months to baseline adoption
  regulatoryOverhead: number;     // 0-1 scale, reduces benefit by this factor
  automationCeiling: number;      // max % of FTE capacity that can be freed
}> = {
  'Generic': {
    productivityMultiplier: 1.0,
    adoptionCurveMonths: 0,
    regulatoryOverhead: 0.05,
    automationCeiling: 0.70,
  },
  'Financial services': {
    productivityMultiplier: 1.15,
    adoptionCurveMonths: 3,
    regulatoryOverhead: 0.20,
    automationCeiling: 0.55,
  },
  'Retail': {
    productivityMultiplier: 1.25,
    adoptionCurveMonths: -1,
    regulatoryOverhead: 0.03,
    automationCeiling: 0.80,
  },
  'Healthcare': {
    productivityMultiplier: 0.85,
    adoptionCurveMonths: 4,
    regulatoryOverhead: 0.25,
    automationCeiling: 0.45,
  },
  'Manufacturing': {
    productivityMultiplier: 1.10,
    adoptionCurveMonths: 2,
    regulatoryOverhead: 0.10,
    automationCeiling: 0.75,
  },
  'Media & entertainment': {
    productivityMultiplier: 1.30,
    adoptionCurveMonths: -2,
    regulatoryOverhead: 0.02,
    automationCeiling: 0.85,
  },
  'Energy & utilities': {
    productivityMultiplier: 0.95,
    adoptionCurveMonths: 3,
    regulatoryOverhead: 0.15,
    automationCeiling: 0.60,
  },
  'Government': {
    productivityMultiplier: 0.80,
    adoptionCurveMonths: 6,
    regulatoryOverhead: 0.30,
    automationCeiling: 0.40,
  },
  'Telecom': {
    productivityMultiplier: 1.20,
    adoptionCurveMonths: 1,
    regulatoryOverhead: 0.08,
    automationCeiling: 0.75,
  },
  'Insurance': {
    productivityMultiplier: 1.15,
    adoptionCurveMonths: 2,
    regulatoryOverhead: 0.18,
    automationCeiling: 0.60,
  },
  'Life sciences': {
    productivityMultiplier: 0.90,
    adoptionCurveMonths: 5,
    regulatoryOverhead: 0.28,
    automationCeiling: 0.45,
  },
};

/**
 * Maturity readiness discount — maps overall capability readiness percentage
 * to a realization factor. Lower maturity = higher execution risk = lower
 * expected benefit realization. The factors are model assumptions.
 */
export const MATURITY_REALIZATION_CURVE: { threshold: number; factor: number; label: string }[] = [
  { threshold: 80, factor: 1.0,  label: 'Full realization — production-ready foundation' },
  { threshold: 60, factor: 0.85, label: 'Scaling with gaps — expect 15% benefit leakage' },
  { threshold: 40, factor: 0.65, label: 'Foundation in place — significant execution risk' },
  { threshold: 0,  factor: 0.40, label: 'Early stage — high execution risk, pilot-only benefits' },
];
