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
 * Industry-specific productivity multipliers based on IDC predictions and
 * cross-vendor maturity model analysis. These adjust the base ROI to reflect
 * industry-specific adoption curves, regulatory overhead, and automation potential.
 */
export const INDUSTRY_ROI_MULTIPLIERS: Record<string, {
  productivityMultiplier: number;
  adoptionCurveMonths: number;   // additional months to baseline adoption
  regulatoryOverhead: number;     // 0-1 scale, reduces benefit by this factor
  automationCeiling: number;      // max % of FTE capacity that can be freed
  idcPrediction: string;          // IDC/analyst prediction for context
}> = {
  'Generic': {
    productivityMultiplier: 1.0,
    adoptionCurveMonths: 0,
    regulatoryOverhead: 0.05,
    automationCeiling: 0.70,
    idcPrediction: 'Organizations with agentic systems achieve 25% higher productivity (IDC, 2028)',
  },
  'Financial services': {
    productivityMultiplier: 1.15,
    adoptionCurveMonths: 3,
    regulatoryOverhead: 0.20,
    automationCeiling: 0.55,
    idcPrediction: 'Financial services leads agentic adoption but regulatory compliance adds 20% overhead (Gartner)',
  },
  'Retail': {
    productivityMultiplier: 1.25,
    adoptionCurveMonths: -1,
    regulatoryOverhead: 0.03,
    automationCeiling: 0.80,
    idcPrediction: 'Retail sees fastest agentic ROI via customer-facing agents; 18% average conversion uplift (IDC)',
  },
  'Healthcare': {
    productivityMultiplier: 0.85,
    adoptionCurveMonths: 4,
    regulatoryOverhead: 0.25,
    automationCeiling: 0.45,
    idcPrediction: 'Healthcare agentic adoption constrained by HIPAA/clinical validation; highest per-case value when deployed (IDC)',
  },
  'Manufacturing': {
    productivityMultiplier: 1.10,
    adoptionCurveMonths: 2,
    regulatoryOverhead: 0.10,
    automationCeiling: 0.75,
    idcPrediction: 'Manufacturing sees highest ROI in predictive maintenance and supply-chain optimization agents (IDC)',
  },
  'Media & entertainment': {
    productivityMultiplier: 1.30,
    adoptionCurveMonths: -2,
    regulatoryOverhead: 0.02,
    automationCeiling: 0.85,
    idcPrediction: 'Media sees fastest content generation ROI; 22% engagement lift from personalized recommendations (IDC)',
  },
  'Energy & utilities': {
    productivityMultiplier: 0.95,
    adoptionCurveMonths: 3,
    regulatoryOverhead: 0.15,
    automationCeiling: 0.60,
    idcPrediction: 'Energy sector agentic adoption driven by asset monitoring and predictive maintenance (Gartner)',
  },
  'Government': {
    productivityMultiplier: 0.80,
    adoptionCurveMonths: 6,
    regulatoryOverhead: 0.30,
    automationCeiling: 0.40,
    idcPrediction: 'Government adoption constrained by sovereignty requirements and procurement cycles (IDC)',
  },
  'Telecom': {
    productivityMultiplier: 1.20,
    adoptionCurveMonths: 1,
    regulatoryOverhead: 0.08,
    automationCeiling: 0.75,
    idcPrediction: 'Telecom leads in network-scale agent deployment; 40% of B2B interactions agent-mediated by 2028 (IDC)',
  },
  'Insurance': {
    productivityMultiplier: 1.15,
    adoptionCurveMonths: 2,
    regulatoryOverhead: 0.18,
    automationCeiling: 0.60,
    idcPrediction: 'Insurance sees highest per-case ROI in claims automation and underwriting agents (Gartner)',
  },
  'Life sciences': {
    productivityMultiplier: 0.90,
    adoptionCurveMonths: 5,
    regulatoryOverhead: 0.28,
    automationCeiling: 0.45,
    idcPrediction: 'Life sciences agentic adoption focused on drug discovery and clinical trial optimization (IDC)',
  },
};

/**
 * Maturity readiness discount — maps overall capability readiness percentage
 * to a realization factor. Lower maturity = higher execution risk = lower
 * expected benefit realization. Based on cross-vendor maturity model analysis
 * (Gartner, AWS, Google, Arsanjani).
 */
export const MATURITY_REALIZATION_CURVE: { threshold: number; factor: number; label: string }[] = [
  { threshold: 80, factor: 1.0,  label: 'Full realization — production-ready foundation' },
  { threshold: 60, factor: 0.85, label: 'Scaling with gaps — expect 15% benefit leakage' },
  { threshold: 40, factor: 0.65, label: 'Foundation in place — significant execution risk' },
  { threshold: 0,  factor: 0.40, label: 'Early stage — high execution risk, pilot-only benefits' },
];
