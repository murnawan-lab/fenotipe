export type Locale = "en" | "id";

export type SegmentKey =
  | "seg_ant_b"
  | "seg_antsept_b"
  | "seg_infsept_b"
  | "seg_inf_b"
  | "seg_post_b"
  | "seg_antlat_b"
  | "seg_ant_m"
  | "seg_antsept_m"
  | "seg_infsept_m"
  | "seg_inf_m"
  | "seg_post_m"
  | "seg_antlat_m"
  | "seg_ant_a"
  | "seg_sept_a"
  | "seg_inf_a"
  | "seg_lat_a"
  | "seg_apical";

export interface SegmentDefinition {
  id: number;
  key: SegmentKey;
  ring: "basal" | "mid" | "apical" | "apex";
  territory: "LAD" | "LCx" | "RCA";
  nameEn: string;
  nameId: string;
  shortLabel: string;
  isPosteromedialProxy: boolean;
  isAnterolateralProxy: boolean;
  isBasalPlaxPair: boolean;
  /** Start angle in degrees (0 = 12 o'clock / Anterior, clockwise) */
  startDeg: number;
  endDeg: number;
}

/**
 * Authoritative 17-segment LV AHA/ASE myocardial model matching FENOTIPE-LOCKED-v3.0-2026-12-26.
 * Note: "Post B/M" corresponds to inferolateral (posterior) segments in the RSUDZA hospital archive.
 */
export const SEGMENT_DEFINITIONS_17: readonly SegmentDefinition[] = [
  // Basal ring (1-6)
  { id: 1, key: "seg_ant_b", ring: "basal", territory: "LAD", nameEn: "Basal Anterior", nameId: "Anterior Basal", shortLabel: "Ant B", isPosteromedialProxy: false, isAnterolateralProxy: true, isBasalPlaxPair: false, startDeg: -30, endDeg: 30 },
  { id: 2, key: "seg_antsept_b", ring: "basal", territory: "LAD", nameEn: "Basal Anteroseptal", nameId: "Anteroseptal Basal", shortLabel: "Antsept B", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: true, startDeg: -90, endDeg: -30 },
  { id: 3, key: "seg_infsept_b", ring: "basal", territory: "RCA", nameEn: "Basal Inferoseptal", nameId: "Inferoseptal Basal", shortLabel: "Infsept B", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: -150, endDeg: -90 },
  { id: 4, key: "seg_inf_b", ring: "basal", territory: "RCA", nameEn: "Basal Inferior", nameId: "Inferior Basal", shortLabel: "Inf B", isPosteromedialProxy: true, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 150, endDeg: 210 },
  { id: 5, key: "seg_post_b", ring: "basal", territory: "LCx", nameEn: "Basal Inferolateral (Posterior)", nameId: "Inferolateral (Posterior) Basal", shortLabel: "Post B", isPosteromedialProxy: true, isAnterolateralProxy: false, isBasalPlaxPair: true, startDeg: 90, endDeg: 150 },
  { id: 6, key: "seg_antlat_b", ring: "basal", territory: "LCx", nameEn: "Basal Anterolateral", nameId: "Anterolateral Basal", shortLabel: "Antlat B", isPosteromedialProxy: false, isAnterolateralProxy: true, isBasalPlaxPair: false, startDeg: 30, endDeg: 90 },
  // Mid ring (7-12)
  { id: 7, key: "seg_ant_m", ring: "mid", territory: "LAD", nameEn: "Mid Anterior", nameId: "Anterior Tengah", shortLabel: "Ant M", isPosteromedialProxy: false, isAnterolateralProxy: true, isBasalPlaxPair: false, startDeg: -30, endDeg: 30 },
  { id: 8, key: "seg_antsept_m", ring: "mid", territory: "LAD", nameEn: "Mid Anteroseptal", nameId: "Anteroseptal Tengah", shortLabel: "Antsept M", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: -90, endDeg: -30 },
  { id: 9, key: "seg_infsept_m", ring: "mid", territory: "RCA", nameEn: "Mid Inferoseptal", nameId: "Inferoseptal Tengah", shortLabel: "Infsept M", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: -150, endDeg: -90 },
  { id: 10, key: "seg_inf_m", ring: "mid", territory: "RCA", nameEn: "Mid Inferior", nameId: "Inferior Tengah", shortLabel: "Inf M", isPosteromedialProxy: true, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 150, endDeg: 210 },
  { id: 11, key: "seg_post_m", ring: "mid", territory: "LCx", nameEn: "Mid Inferolateral (Posterior)", nameId: "Inferolateral (Posterior) Tengah", shortLabel: "Post M", isPosteromedialProxy: true, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 90, endDeg: 150 },
  { id: 12, key: "seg_antlat_m", ring: "mid", territory: "LCx", nameEn: "Mid Anterolateral", nameId: "Anterolateral Tengah", shortLabel: "Antlat M", isPosteromedialProxy: false, isAnterolateralProxy: true, isBasalPlaxPair: false, startDeg: 30, endDeg: 90 },
  // Apical ring (13-16)
  { id: 13, key: "seg_ant_a", ring: "apical", territory: "LAD", nameEn: "Apical Anterior", nameId: "Anterior Apikal", shortLabel: "Ant A", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: -45, endDeg: 45 },
  { id: 14, key: "seg_sept_a", ring: "apical", territory: "LAD", nameEn: "Apical Septal", nameId: "Septal Apikal", shortLabel: "Sept A", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: -135, endDeg: -45 },
  { id: 15, key: "seg_inf_a", ring: "apical", territory: "RCA", nameEn: "Apical Inferior", nameId: "Inferior Apikal", shortLabel: "Inf A", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 135, endDeg: 225 },
  { id: 16, key: "seg_lat_a", ring: "apical", territory: "LCx", nameEn: "Apical Lateral", nameId: "Lateral Apikal", shortLabel: "Lat A", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 45, endDeg: 135 },
  // Apex (17)
  { id: 17, key: "seg_apical", ring: "apex", territory: "LAD", nameEn: "Apical Cap (Apex)", nameId: "Apeks", shortLabel: "Apical", isPosteromedialProxy: false, isAnterolateralProxy: false, isBasalPlaxPair: false, startDeg: 0, endDeg: 360 },
] as const;

export const RWMA_GROUPS = {
  LAD: ["seg_antsept_b", "seg_antsept_m", "seg_sept_a", "seg_ant_b", "seg_ant_m", "seg_ant_a", "seg_apical"] as SegmentKey[],
  LCX: ["seg_antlat_b", "seg_antlat_m", "seg_lat_a", "seg_post_b", "seg_post_m"] as SegmentKey[],
  RCA: ["seg_inf_b", "seg_inf_m", "seg_inf_a", "seg_infsept_b", "seg_infsept_m"] as SegmentKey[],
  BASAL: ["seg_antsept_b", "seg_ant_b", "seg_antlat_b", "seg_post_b", "seg_inf_b", "seg_infsept_b"] as SegmentKey[],
  MID: ["seg_antsept_m", "seg_ant_m", "seg_antlat_m", "seg_post_m", "seg_inf_m", "seg_infsept_m"] as SegmentKey[],
  APICAL: ["seg_sept_a", "seg_ant_a", "seg_lat_a", "seg_inf_a", "seg_apical"] as SegmentKey[],
  PM_POST: ["seg_inf_b", "seg_inf_m", "seg_post_b", "seg_post_m"] as SegmentKey[],
  PM_ANT: ["seg_antlat_b", "seg_antlat_m", "seg_ant_b", "seg_ant_m"] as SegmentKey[],
  PLAX_PAIR: ["seg_antsept_b", "seg_post_b"] as SegmentKey[],
} as const;

export interface QuantValidationSpec {
  key: string;
  unit: string;
  adultMin: number;
  adultMax: number;
  pediatricMin: number;
  conversion?: {
    low: number;
    high: number;
    factor: number;
    flag: string;
  };
}

/** Exact physiological validation & unit conversion specs matching locked V3 pipeline */
export const QUANT_SPECS_V3: Record<string, QuantValidationSpec> = {
  lvef_teich_pct: { key: "lvef_teich_pct", unit: "%", adultMin: 5.0, adultMax: 95.0, pediatricMin: 5.0, conversion: { low: 0.10, high: 0.95, factor: 100.0, flag: "UNIT_FRAC_TO_PCT" } },
  lvef_biplane_pct: { key: "lvef_biplane_pct", unit: "%", adultMin: 5.0, adultMax: 95.0, pediatricMin: 5.0, conversion: { low: 0.10, high: 0.95, factor: 100.0, flag: "UNIT_FRAC_TO_PCT" } },
  lvef_primary_pct: { key: "lvef_primary_pct", unit: "%", adultMin: 5.0, adultMax: 95.0, pediatricMin: 5.0, conversion: { low: 0.10, high: 0.95, factor: 100.0, flag: "UNIT_FRAC_TO_PCT" } },
  lvidd_mm: { key: "lvidd_mm", unit: "mm", adultMin: 12.0, adultMax: 110.0, pediatricMin: 5.0, conversion: { low: 2.0, high: 8.5, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  lvids_mm: { key: "lvids_mm", unit: "mm", adultMin: 6.0, adultMax: 95.0, pediatricMin: 3.0, conversion: { low: 1.2, high: 7.5, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  ivsd_mm: { key: "ivsd_mm", unit: "mm", adultMin: 2.0, adultMax: 40.0, pediatricMin: 1.5, conversion: { low: 0.3, high: 1.9, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  lvpwd_mm: { key: "lvpwd_mm", unit: "mm", adultMin: 2.0, adultMax: 35.0, pediatricMin: 1.5, conversion: { low: 0.3, high: 1.9, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  lvmi_g_m2: { key: "lvmi_g_m2", unit: "g/m²", adultMin: 15.0, adultMax: 450.0, pediatricMin: 15.0 },
  rwt: { key: "rwt", unit: "ratio", adultMin: 0.10, adultMax: 1.50, pediatricMin: 0.10 },
  la_dim_mm: { key: "la_dim_mm", unit: "mm", adultMin: 8.0, adultMax: 100.0, pediatricMin: 5.0, conversion: { low: 1.2, high: 7.5, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  la_ao_ratio: { key: "la_ao_ratio", unit: "ratio", adultMin: 0.3, adultMax: 4.0, pediatricMin: 0.3 },
  rv_dim_mm: { key: "rv_dim_mm", unit: "mm", adultMin: 6.0, adultMax: 80.0, pediatricMin: 4.0, conversion: { low: 0.8, high: 5.5, factor: 10.0, flag: "UNIT_CM_TO_MM" } },
  tapse_cm: { key: "tapse_cm", unit: "cm", adultMin: 0.4, adultMax: 4.5, pediatricMin: 0.3, conversion: { low: 5.0, high: 35.0, factor: 0.1, flag: "UNIT_MM_TO_CM" } },
  e_a_ratio: { key: "e_a_ratio", unit: "ratio", adultMin: 0.2, adultMax: 8.0, pediatricMin: 0.2 },
  e_e_prime_ratio: { key: "e_e_prime_ratio", unit: "ratio", adultMin: 2.0, adultMax: 60.0, pediatricMin: 2.0 },
  dt_ms: { key: "dt_ms", unit: "ms", adultMin: 40.0, adultMax: 600.0, pediatricMin: 40.0 },
  age_years: { key: "age_years", unit: "years", adultMin: 18.0, adultMax: 110.0, pediatricMin: 0.0 },
};

export type WallMotionScore = 1 | 2 | 3 | 4 | 5 | null;
export type WallMotion17Input = Partial<Record<SegmentKey, WallMotionScore>>;
export type ValveOrdinalGrade = 0 | 1 | 2 | 3 | 4 | null;

/**
 * Disclosure-safe structured echocardiographic input for FENOTIPE inference.
 * Deliberately contains ZERO patient identifier fields (no MRN, name, DOB, or exam date).
 */
export interface EchocardiographicInput {
  age_years: number | null;
  /** 1 = Male, 0 = Female, null = Unknown (never coerced to Female) */
  sex_M: 0 | 1 | null;
  /** Recorded Teichholz LVEF (%) — required for Component 1 */
  lvef_teich_pct?: number | null;
  /** Recorded primary LVEF (%) — used independently by Component 2 & Component 3 (NEVER auto-replaced with calibrated LVEF) */
  lvef_primary_pct?: number | null;
  lvidd_mm?: number | null;
  lvids_mm?: number | null;
  ivsd_mm?: number | null;
  lvpwd_mm?: number | null;
  lvmi_g_m2?: number | null;
  rwt?: number | null;
  la_dim_mm?: number | null;
  la_ao_ratio?: number | null;
  dx_arrhythmia_af?: 0 | 1 | null;
  /** True if documented RHD or primary/organic valvular dx (excludes C2); false if confirmed absent; null/undefined if unknown/unconfirmed */
  has_rhd_or_primary_valve_dx?: boolean | null;
  e_a_ratio?: number | null;
  e_e_prime_ratio?: number | null;
  dt_ms?: number | null;
  /** Strict ordinal MR severity: 0=Explicit absent, 1=Trace/Trivial, 2=Mild, 3=Moderate, 4=Severe, null=Unknown/Undocumented */
  mr_severity_ord?: ValveOrdinalGrade;
  /** Strict ordinal TR severity: 0=Explicit absent, 1=Trace/Trivial, 2=Mild, 3=Moderate, 4=Severe, null=Unknown/Undocumented */
  tr_severity_ord?: ValveOrdinalGrade;
  tapse_cm?: number | null;
  rv_dim_mm?: number | null;
  /** Optional 17-segment myocardial wall motion scores (1=Normal, 2=Hypokinetic, 3=Akinetic, 4=Dyskinetic, 5=Aneurysmal, null=Not visualized) */
  segments_17?: WallMotion17Input;
  /** Optional direct override wall motion indices when 17-segment array is not supplied (unverified provenance) */
  direct_wmsi?: {
    wmsi_17seg?: number | null;
    wmsi_basal?: number | null;
    wmsi_mid?: number | null;
    wmsi_apical?: number | null;
    rwma_basal_plax_pair?: number | null;
    wmsi_pm_posteromedial?: number | null;
    wmsi_spatial_dispersion_sd?: number | null;
  };
}

export type WallMotionProvenance =
  | "DERIVED_FROM_17_SEGMENTS"
  | "UNVERIFIED_DIRECT_OVERRIDE"
  | "INSUFFICIENT_OR_MISSING";

export interface WallMotionIndices {
  visualized_count: number;
  completeness_band: "0_none" | "1_to_11_insufficient" | "12_to_16_partial" | "17_complete";
  provenance: WallMotionProvenance;
  wmsi_ge12_valid: boolean;
  has_aneurysmal_seg5: boolean;
  wmsi_17seg: number | null;
  wmsi_17seg_ase1to4_capped: number | null;
  wmsi_spatial_dispersion_sd: number | null;
  wmsi_lad: number | null;
  wmsi_lcx: number | null;
  wmsi_rca: number | null;
  wmsi_basal: number | null;
  wmsi_mid: number | null;
  wmsi_apical: number | null;
  rwma_basal_plax_pair: number | null;
  wmsi_pm_posteromedial: number | null;
  wmsi_pm_anterolateral: number | null;
  rwma_apical_minus_basal: number | null;
  rwma_pm_asymmetry: number | null;
}

export interface ValidationNotice {
  field: string;
  flag: string;
  rawValue: number | null;
  cleanedValue: number | null;
}

export interface Study1Result {
  eligible: boolean;
  lockedInclusionCriteriaMet: boolean;
  lockedIneligibilityReasons: string[];
  softwareSafeguardReasons: string[];
  ineligibilityReasons: string[];
  applicabilityWarnings: string[];
  observedFeatureCount: number;
  totalFeatureCount: number;
  imputedFraction: number;
  heavyImputationWarning: boolean;
  modelId: string;
  calibratedLvefPct: number | null;
  teichholzInputPct: number | null;
  deltaFromTeichholzPct: number | null;
  lvefBandRaw: "<40%" | "40–<50%" | "≥50%" | null;
  lvefBandCalibrated: "<40%" | "40–<50%" | "≥50%" | null;
  reclassified: boolean | null;
  probLvefLt40: number | null;
  predLvefLt40AtDevThreshold: boolean | null;
  thresholdUsed: number;
  imputedFeatures: string[];
  featureContributions: Array<{ feature: string; value: number; standardized: number; contribution: number }>;
}

export interface Study2Result {
  eligible: boolean;
  lockedInclusionCriteriaMet: boolean;
  lockedIneligibilityReasons: string[];
  softwareSafeguardReasons: string[];
  ineligibilityReasons: string[];
  applicabilityWarnings: string[];
  observedFeatureCount: number;
  totalFeatureCount: number;
  imputedFraction: number;
  heavyImputationWarning: boolean;
  modelId: string;
  probMrGe3: number | null;
  predMrGe3AtDevThreshold: boolean | null;
  thresholdUsed: number;
  imputedFeatures: string[];
  featureContributions: Array<{ feature: string; value: number; standardized: number; logOddsContribution: number }>;
}

export interface Study3Result {
  eligible: boolean;
  lockedInclusionCriteriaMet: boolean;
  lockedIneligibilityReasons: string[];
  softwareSafeguardReasons: string[];
  ineligibilityReasons: string[];
  applicabilityWarnings: string[];
  missingRequiredFeatures: string[];
  modelId: string;
  scores: {
    F1: number;
    F2: number;
    F3: number;
    F4: number;
  } | null;
}

export interface IntegratedResearchAssessment {
  baselineVersion: "FENOTIPE-LOCKED-v3.0-2026-12-26";
  researchUseLimitation: string;
  validationNotices: ValidationNotice[];
  outOfDistributionWarnings: string[];
  wallMotion: WallMotionIndices;
  study1: Study1Result;
  study2: Study2Result;
  study3: Study3Result;
}

export * from "./clinical-dictionary";

