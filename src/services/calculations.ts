// SPDX-License-Identifier: Apache-2.0
// Financial and readiness formulas. Pure functions, no I/O.
import { UseCase, FinancialAssumptions, UseCaseMetrics, PortfolioMetrics, Layer } from '@/types';
import { INDUSTRY_ROI_MULTIPLIERS, MATURITY_REALIZATION_CURVE } from '@/data/presets';

// The formulas use these copies, not the ones exported by src/data/presets.ts. Change both together.
const AMBITION_MULTIPLIERS: Record<string, number> = {
  'Conservative': 0.7,
  'Balanced': 1.0,
  'Aggressive': 1.3,
};

const CONFIDENCE_MULTIPLIERS: Record<string, number> = {
  'Cautious': 0.6,
  'Expected': 0.78,
  'Confident': 0.92,
};

const DISCOUNT_RATE = 0.1;

/**
 * Risk-adjusted financials for one use case.
 * Revenue cases: revenue x share x lift. Cost cases: FTEs in scope x loaded cost x capacity gain.
 * Both are scaled by the ambition and confidence multipliers.
 */
export function calculateUseCaseMetrics(
  uc: UseCase,
  assumptions: FinancialAssumptions
): UseCaseMetrics {
  const ambMul = AMBITION_MULTIPLIERS[assumptions.ambition] ?? 1;
  const confMul = CONFIDENCE_MULTIPLIERS[assumptions.confidence] ?? 0.78;

  let annualBenefit: number;
  let capacityFreed: number;

  if (uc.kind === 'revenue') {
    annualBenefit = assumptions.revenue * 1_000_000 * (uc.revShare ?? 0) * (uc.revLift ?? 0) * ambMul * confMul;
    capacityFreed = 0;
  } else {
    const ftesInScope = assumptions.ftes * (uc.ftesShare ?? 0);
    annualBenefit = ftesInScope * assumptions.loadedCost * 1000 * (uc.capacityGain ?? 0) * ambMul * confMul;
    capacityFreed = ftesInScope * (uc.capacityGain ?? 0) * ambMul * confMul;
  }

  const yearOneInvest = uc.investBase * ambMul;
  const rampMonths = assumptions.adoption;
  const y1Benefit = annualBenefit * (12 - rampMonths / 2) / 12;
  const paybackMonths = yearOneInvest / (annualBenefit / 12);
  const y1Net = y1Benefit - yearOneInvest;
  const y2Net = annualBenefit;
  const y3Net = annualBenefit;
  const threeYearNpv = y1Net / (1 + DISCOUNT_RATE) + y2Net / Math.pow(1 + DISCOUNT_RATE, 2) + y3Net / Math.pow(1 + DISCOUNT_RATE, 3);
  const totalBenefit = y1Benefit + annualBenefit * 2;
  const threeYearRoi = yearOneInvest > 0 ? ((totalBenefit - yearOneInvest) / yearOneInvest) * 100 : 0;

  return {
    annualBenefit,
    yearOneInvest,
    paybackMonths: Math.max(0, paybackMonths),
    threeYearNpv,
    threeYearRoi,
    capacityFreed,
  };
}

export function calculatePortfolioMetrics(
  useCases: UseCase[],
  assumptions: FinancialAssumptions,
  planIncluded: boolean[]
): PortfolioMetrics {
  let totalAnnual = 0;
  let totalNpv = 0;
  let totalInvest = 0;
  let totalBenefit3yr = 0;
  let totalCapacity = 0;
  let weightedPayback = 0;
  let includedCount = 0;

  useCases.forEach((uc, i) => {
    if (!planIncluded[i]) return;
    const m = calculateUseCaseMetrics(uc, assumptions);
    totalAnnual += m.annualBenefit;
    totalNpv += m.threeYearNpv;
    totalInvest += m.yearOneInvest;
    totalBenefit3yr += m.annualBenefit * 3;
    totalCapacity += m.capacityFreed;
    weightedPayback += m.paybackMonths;
    includedCount++;
  });

  const avgPayback = includedCount > 0 ? weightedPayback / includedCount : 0;
  const totalRoi = totalInvest > 0 ? ((totalBenefit3yr - totalInvest) / totalInvest) * 100 : 0;

  return {
    totalAnnual,
    totalNpv,
    totalRoi: `${Math.round(totalRoi)}%`,
    blendedPayback: `${Math.round(avgPayback)} mo`,
    capacityFreed: Math.round(totalCapacity),
  };
}

export function calculateReadiness(levels: number[]): { pct: number; label: string; gaps: string[] } {
  const maxPerLayer = 4;
  const total = levels.reduce((s, l) => s + l, 0);
  const max = levels.length * maxPerLayer;
  const pct = Math.round((total / max) * 100);
  
  let label: string;
  if (pct >= 80) label = 'Production-ready';
  else if (pct >= 60) label = 'Scaling with gaps';
  else if (pct >= 40) label = 'Foundation in place';
  else label = 'Early stage';

  const LAYER_NAMES = [
    'Entry & triggers', 'LLM gateway', 'Agent intelligence & reasoning',
    'Context, retrieval & memory', 'Agent orchestration & framework', 'Tools & integration',
    'Context graph', 'Data platform', 'Security & guardrails',
    'Observability', 'Execution fabric'
  ];
  const gaps = levels
    .map((l, i) => (l <= 1 ? LAYER_NAMES[i] : null))
    .filter((g): g is string => g !== null);

  return { pct, label, gaps };
}

// Layer 05 allows several frameworks: stackChoices holds the primary, extraFrameworks the others.
export const FRAMEWORK_LAYER = 4;

// Options the enterprise builds itself have no vendor release status.
export const isOwn = (option: { vendor: string }) => option.vendor === 'Custom' || option.vendor === 'Hybrid';

export function selectedOptions(layers: Layer[], index: number, choices: number[], extraFrameworks: number[] = []) {
  const picks = index === FRAMEWORK_LAYER ? [...new Set([choices[index], ...extraFrameworks])] : [choices[index]];
  return picks.flatMap((pick) => layers[index]?.opts[pick] ?? []);
}

export function calculateStackMix(
  layers: Layer[],
  choices: number[],
  extraFrameworks: number[] = []
): { azure: number; aws: number; gcp: number; cross: number; note: string } {
  let azure = 0, aws = 0, gcp = 0, cross = 0;

  const picks = layers.flatMap((_, i) => selectedOptions(layers, i, choices, extraFrameworks));
  picks.forEach((opt) => {
    switch (opt.vendor) {
      case 'Azure': azure++; break;
      case 'AWS': aws++; break;
      case 'GCP': gcp++; break;
      default: cross++;
    }
  });

  const total = picks.length;
  let note: string;
  if (cross === 0 && (azure === total || aws === total || gcp === total)) note = 'Single-cloud strategy';
  else if (Math.max(azure, aws, gcp) >= Math.ceil(total * 0.7)) note = 'Primary cloud with selective best-of-breed';
  else note = 'Multi-cloud strategy';
  if (cross > 0) note += ` + ${cross} portable or custom pick${cross > 1 ? 's' : ''}`;

  return { azure, aws, gcp, cross, note };
}

export function getMaturityRealizationFactor(readinessPct: number): { factor: number; label: string } {
  for (const band of MATURITY_REALIZATION_CURVE) {
    if (readinessPct >= band.threshold) {
      return { factor: band.factor, label: band.label };
    }
  }
  return { factor: 0.40, label: 'Early stage' };
}

export function calculateIndustryAdjustedMetrics(
  uc: UseCase,
  assumptions: FinancialAssumptions,
  industry: string,
  readinessPct: number,
): UseCaseMetrics & { industryNote: string; maturityNote: string; adjustedAnnualBenefit: number; adjustedAdoptionMonths: number } {
  const base = calculateUseCaseMetrics(uc, assumptions);
  const industryData = INDUSTRY_ROI_MULTIPLIERS[industry] ?? INDUSTRY_ROI_MULTIPLIERS['Generic'];
  const maturity = getMaturityRealizationFactor(readinessPct);

  // Apply industry productivity multiplier
  const industryAdjusted = base.annualBenefit * industryData.productivityMultiplier;

  // Apply regulatory overhead reduction
  const afterRegulatory = industryAdjusted * (1 - industryData.regulatoryOverhead);

  // Apply maturity realization factor
  const adjustedAnnualBenefit = afterRegulatory * maturity.factor;

  // Adjust payback for industry-specific adoption curve
  const adoptionDelta = industryData.adoptionCurveMonths ?? 0;
  const effectiveAdoption = Math.max(1, assumptions.adoption + adoptionDelta);
  const adjustedPaybackMonths = adjustedAnnualBenefit > 0
    ? base.yearOneInvest / (adjustedAnnualBenefit / 12)
    : base.paybackMonths;

  // Cap capacity freed at industry automation ceiling
  const adjustedCapacity = Math.min(
    base.capacityFreed,
    (assumptions.ftes * (uc.ftesShare ?? 0)) * industryData.automationCeiling
  );

  return {
    ...base,
    adjustedAnnualBenefit,
    paybackMonths: Math.max(0, adjustedPaybackMonths),
    capacityFreed: uc.kind === 'cost' ? adjustedCapacity : 0,
    industryNote: `Model assumptions, not benchmarks: ${industryData.productivityMultiplier.toFixed(2)}× productivity, ${Math.round(industryData.regulatoryOverhead * 100)}% regulatory overhead`,
    maturityNote: maturity.label,
    adjustedAdoptionMonths: effectiveAdoption,
  };
}

export function formatCurrency(value: number, currency: string = '$'): string {
  if (Math.abs(value) >= 1_000_000) {
    return `${currency}${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${currency}${(value / 1_000).toFixed(0)}K`;
  }
  return `${currency}${Math.round(value)}`;
}
