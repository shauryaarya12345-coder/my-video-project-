/** Deterministic, explainable scoring computed from a compiled EditDecisionPlan — see retention/retentionAnalysis.ts. */
export interface RetentionAnalysis {
  hookScore: number;
  pacingScore: number;
  visualVariationScore: number;
  /** 0 = lots of unaddressed dead air, 1 = none. */
  deadAirScore: number;
  informationDensity: number;
  overallScore: number;
  recommendations: string[];
}
