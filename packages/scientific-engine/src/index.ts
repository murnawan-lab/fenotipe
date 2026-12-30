import {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  QUANT_SPECS_V3,
  RWMA_GROUPS,
  SEGMENT_DEFINITIONS_17,
  SegmentKey,
  Study1Result,
  Study2Result,
  Study3Result,
  ValidationNotice,
  WallMotion17Input,
  WallMotionIndices,
} from "@fenotipe/data-schema";

import study1RidgeModel from "../../../models/release-approved/study1_ridge_f3_v3.json";
import study1LogitModel from "../../../models/release-approved/study1_logit_f3_lt40_v3.json";
import study2LogitModel from "../../../models/release-approved/study2_b5_logit_l2_v3.json";
import study3EfaModel from "../../../models/release-approved/study3_oriented_efa_varimax4_v3.json";
import modelManifest from "../../../models/manifests/fenotipe-v3-model-manifest.json";

export const MODEL_MANIFEST = modelManifest;
export const LOCKED_MODELS = {
  study1Ridge: study1RidgeModel,
  study1LogitLt40: study1LogitModel,
  study2LogitMr: study2LogitModel,
  study3OrientedEfa: study3EfaModel,
} as const;

export const RESEARCH_USE_STATEMENT =
  "For research and educational use only. Not intended for clinical diagnosis, treatment decisions, or replacement of standard echocardiographic assessment.";

function round4(x: number): number {
  return Math.round(x * 1e4) / 1e4;
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/**
 * Exact TypeScript implementation of clean_quant_v3 from FENOTIPE-LOCKED-v3.0-2026-12-26.
 * Applies clinically audited physiological bounds and unit-conversion guards (cm->mm, mm->cm, frac->pct).
 */
export function cleanQuantitativeValue(
  val: number | null | undefined,
  specKey: string,
  ageYears: number | null,
  lviddCleanForGuard: number | null = null
): { value: number | null; flag: string } {
  if (!isFiniteNum(val)) {
    return { value: null, flag: "MISSING" };
  }
  const spec = QUANT_SPECS_V3[specKey];
  if (!spec) {
    return { value: round4(val), flag: "OK" };
  }
  const isPed = isFiniteNum(ageYears) && ageYears < 18.0;
  const effLo = isPed ? spec.pediatricMin : spec.adultMin;
  const conv = spec.conversion;
  const allowCmConv = !(conv && conv.flag === "UNIT_CM_TO_MM" && isPed);

  if (conv && allowCmConv && val >= conv.low && val <= conv.high) {
    const converted = val * conv.factor;
    if (specKey === "lvids_mm" && isFiniteNum(lviddCleanForGuard) && converted >= lviddCleanForGuard) {
      if (val >= effLo && val <= spec.adultMax) {
        return { value: round4(val), flag: "OK_GUARD_NO_CM_CONV" };
      }
      return { value: null, flag: "OUT_OF_RANGE_GUARD_NO_CM_CONV" };
    }
    if (converted >= effLo && converted <= spec.adultMax) {
      return { value: round4(converted), flag: conv.flag };
    }
  }

  if (val >= effLo && val <= spec.adultMax) {
    return {
      value: round4(val),
      flag: isPed && val < spec.adultMin ? "OK_PEDIATRIC_VALID" : "OK",
    };
  }
  return { value: null, flag: "OUT_OF_RANGE_NA" };
}

function meanOptMin(vals: Array<number | null>, minValid: number): number | null {
  const valid = vals.filter((v): v is number => isFiniteNum(v));
  if (valid.length < minValid) return null;
  const sum = valid.reduce((acc, x) => acc + x, 0);
  return round4(sum / valid.length);
}

/**
 * Exact TypeScript implementation of 17-segment regional mechanics (Equations 3.5a and 3.5b).
 * - Strict completeness guard: WMSI and spatial dispersion require M >= 12 valid segments.
 * - Spatial dispersion SD_WMSI uses population SD denominator M (ddof = 0), matching Equation (3.5b).
 * - Never coerces missing/unvisualized segments to normal (1) or zero.
 */
export function computeWallMotionIndices(segments?: WallMotion17Input): WallMotionIndices {
  const scores: Record<SegmentKey, number | null> = {} as Record<SegmentKey, number | null>;
  const validVals: number[] = [];

  for (const def of SEGMENT_DEFINITIONS_17) {
    const raw = segments?.[def.key];
    if (raw === 1 || raw === 2 || raw === 3 || raw === 4 || raw === 5) {
      scores[def.key] = raw;
      validVals.push(raw);
    } else {
      scores[def.key] = null;
    }
  }

  const nVis = validVals.length;
  const ge12 = nVis >= 12;
  const band: WallMotionIndices["completeness_band"] =
    nVis === 0
      ? "0_none"
      : nVis < 12
        ? "1_to_11_insufficient"
        : nVis < 17
          ? "12_to_16_partial"
          : "17_complete";

  const wmsiAll = ge12 ? round4(validVals.reduce((a, b) => a + b, 0) / nVis) : null;
  const wmsiCap4 = ge12 ? round4(validVals.reduce((a, b) => a + Math.min(b, 4), 0) / nVis) : null;

  let dispSd: number | null = null;
  if (ge12) {
    const mu = validVals.reduce((a, b) => a + b, 0) / nVis;
    const variancePop = validVals.reduce((acc, v) => acc + (v - mu) ** 2, 0) / nVis;
    dispSd = round4(Math.sqrt(variancePop));
  }

  const pick = (keys: SegmentKey[]) => keys.map((k) => scores[k]);
  const wLad = meanOptMin(pick(RWMA_GROUPS.LAD), 5);
  const wLcx = meanOptMin(pick(RWMA_GROUPS.LCX), 4);
  const wRca = meanOptMin(pick(RWMA_GROUPS.RCA), 4);
  const wBas = meanOptMin(pick(RWMA_GROUPS.BASAL), 4);
  const wMid = meanOptMin(pick(RWMA_GROUPS.MID), 4);
  const wApi = meanOptMin(pick(RWMA_GROUPS.APICAL), 4);
  const wPmp = meanOptMin(pick(RWMA_GROUPS.PM_POST), 3);
  const wPma = meanOptMin(pick(RWMA_GROUPS.PM_ANT), 3);
  const wPlax = meanOptMin(pick(RWMA_GROUPS.PLAX_PAIR), 2);

  return {
    visualized_count: nVis,
    completeness_band: band,
    provenance: ge12 ? "DERIVED_FROM_17_SEGMENTS" : "INSUFFICIENT_OR_MISSING",
    wmsi_ge12_valid: ge12,
    has_aneurysmal_seg5: validVals.some((v) => v === 5),
    wmsi_17seg: wmsiAll,
    wmsi_17seg_ase1to4_capped: wmsiCap4,
    wmsi_spatial_dispersion_sd: dispSd,
    wmsi_lad: wLad,
    wmsi_lcx: wLcx,
    wmsi_rca: wRca,
    wmsi_basal: wBas,
    wmsi_mid: wMid,
    wmsi_apical: wApi,
    rwma_basal_plax_pair: wPlax,
    wmsi_pm_posteromedial: wPmp,
    wmsi_pm_anterolateral: wPma,
    rwma_apical_minus_basal: isFiniteNum(wApi) && isFiniteNum(wBas) ? round4(wApi - wBas) : null,
    rwma_pm_asymmetry: isFiniteNum(wPmp) && isFiniteNum(wPma) ? round4(wPmp - wPma) : null,
  };
}

function classifyLvefBand(lvef: number | null): "<40%" | "40–<50%" | "≥50%" | null {
  if (!isFiniteNum(lvef)) return null;
  if (lvef < 40.0) return "<40%";
  if (lvef < 50.0) return "40–<50%";
  return "≥50%";
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1.0 / (1.0 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1.0 + ez);
}

interface CleanedFeatureMap {
  values: Record<string, number | null>;
  notices: ValidationNotice[];
  oodWarnings: string[];
  wallMotion: WallMotionIndices;
}

export function prepareCleanFeatures(input: EchocardiographicInput): CleanedFeatureMap {
  const notices: ValidationNotice[] = [];
  const oodWarnings: string[] = [];

  const ageRes = cleanQuantitativeValue(input.age_years, "age_years", input.age_years);
  if (ageRes.flag !== "OK" && ageRes.flag !== "MISSING") {
    notices.push({ field: "age_years", flag: ageRes.flag, rawValue: input.age_years, cleanedValue: ageRes.value });
  }
  const ageClean = ageRes.value;

  const lviddRes = cleanQuantitativeValue(input.lvidd_mm, "lvidd_mm", ageClean);
  if (lviddRes.flag !== "OK" && lviddRes.flag !== "MISSING") {
    notices.push({ field: "lvidd_mm", flag: lviddRes.flag, rawValue: input.lvidd_mm ?? null, cleanedValue: lviddRes.value });
  }

  const cleanField = (field: string, raw: number | null | undefined, specKey: string): number | null => {
    const res = cleanQuantitativeValue(raw, specKey, ageClean, specKey === "lvids_mm" ? lviddRes.value : null);
    if (res.flag !== "OK" && res.flag !== "MISSING") {
      notices.push({ field, flag: res.flag, rawValue: raw ?? null, cleanedValue: res.value });
    }
    return res.value;
  };

  const lvefTeich = cleanField("lvef_teich_pct", input.lvef_teich_pct, "lvef_teich_pct");
  const lvefPrimary = cleanField("lvef_primary_pct", input.lvef_primary_pct, "lvef_primary_pct");
  const lvids = cleanField("lvids_mm", input.lvids_mm, "lvids_mm");
  const ivsd = cleanField("ivsd_mm", input.ivsd_mm, "ivsd_mm");
  const lvpwd = cleanField("lvpwd_mm", input.lvpwd_mm, "lvpwd_mm");
  const lvmi = cleanField("lvmi_g_m2", input.lvmi_g_m2, "lvmi_g_m2");
  const rwt = cleanField("rwt", input.rwt, "rwt");
  const laDim = cleanField("la_dim_mm", input.la_dim_mm, "la_dim_mm");
  const laAo = cleanField("la_ao_ratio", input.la_ao_ratio, "la_ao_ratio");
  const eA = cleanField("e_a_ratio", input.e_a_ratio, "e_a_ratio");
  const eEp = cleanField("e_e_prime_ratio", input.e_e_prime_ratio, "e_e_prime_ratio");
  const dtMs = cleanField("dt_ms", input.dt_ms, "dt_ms");
  const tapse = cleanField("tapse_cm", input.tapse_cm, "tapse_cm");
  const rvDim = cleanField("rv_dim_mm", input.rv_dim_mm, "rv_dim_mm");

  // Compute 17-segment regional indices (or validate explicit direct_wmsi overrides when 17-segment scores are absent)
  const wm = computeWallMotionIndices(input.segments_17);
  const hasAnySegmentScore = wm.visualized_count > 0;
  const hasDirectOverrideObj =
    Boolean(input.direct_wmsi) &&
    Object.values(input.direct_wmsi!).some((v) => v !== null && v !== undefined);

  if (hasAnySegmentScore && hasDirectOverrideObj) {
    notices.push({
      field: "direct_wmsi",
      flag: "DIRECT_WMSI_IGNORED_SEGMENTS_PRESENT",
      rawValue: null,
      cleanedValue: wm.wmsi_17seg,
    });
  }

  const useDirect = !hasAnySegmentScore && hasDirectOverrideObj;
  const cleanDirectScore = (field: string, raw: number | null | undefined, minV: number, maxV: number): number | null => {
    if (raw === null || raw === undefined) return null;
    if (!isFiniteNum(raw) || raw < minV || raw > maxV) {
      notices.push({
        field: `direct_wmsi.${field}`,
        flag: "DIRECT_WMSI_OUT_OF_RANGE_NA",
        rawValue: isFiniteNum(raw) ? raw : null,
        cleanedValue: null,
      });
      return null;
    }
    return round4(raw);
  };

  let wmsi17 = wm.wmsi_17seg;
  let wmsiBasal = wm.wmsi_basal;
  let wmsiMid = wm.wmsi_mid;
  let wmsiApical = wm.wmsi_apical;
  let rwmaPlax = wm.rwma_basal_plax_pair;
  let wmsiPmPost = wm.wmsi_pm_posteromedial;
  let wmsiDispSd = wm.wmsi_spatial_dispersion_sd;
  let effectiveWallMotion: WallMotionIndices = wm;

  if (useDirect && input.direct_wmsi) {
    wmsi17 = cleanDirectScore("wmsi_17seg", input.direct_wmsi.wmsi_17seg, 1.0, 5.0);
    wmsiBasal = cleanDirectScore("wmsi_basal", input.direct_wmsi.wmsi_basal, 1.0, 5.0);
    wmsiMid = cleanDirectScore("wmsi_mid", input.direct_wmsi.wmsi_mid, 1.0, 5.0);
    wmsiApical = cleanDirectScore("wmsi_apical", input.direct_wmsi.wmsi_apical, 1.0, 5.0);
    rwmaPlax = cleanDirectScore("rwma_basal_plax_pair", input.direct_wmsi.rwma_basal_plax_pair, 1.0, 5.0);
    wmsiPmPost = cleanDirectScore("wmsi_pm_posteromedial", input.direct_wmsi.wmsi_pm_posteromedial, 1.0, 5.0);
    wmsiDispSd = cleanDirectScore("wmsi_spatial_dispersion_sd", input.direct_wmsi.wmsi_spatial_dispersion_sd, 0.0, 2.0);

    // Consistency audits for direct overrides (ENG-03)
    if (isFiniteNum(wmsi17) && wmsi17 === 1.0) {
      if (isFiniteNum(wmsiDispSd) && wmsiDispSd > 0) {
        oodWarnings.push("DIRECT_WMSI_INCONSISTENCY_WARNING: direct_wmsi.wmsi_17seg = 1.0 implies uniform normal wall motion, conflicting with positive spatial dispersion SD.");
      }
      const regVals = [wmsiBasal, wmsiMid, wmsiApical, rwmaPlax, wmsiPmPost].filter((v): v is number => isFiniteNum(v));
      if (regVals.some((v) => v > 1.0)) {
        oodWarnings.push("DIRECT_WMSI_INCONSISTENCY_WARNING: direct_wmsi.wmsi_17seg = 1.0 conflicts with regional sub-index > 1.0.");
      }
    }
    if (isFiniteNum(wmsi17) && isFiniteNum(wmsiBasal) && isFiniteNum(wmsiMid) && isFiniteNum(wmsiApical)) {
      const minR = Math.min(wmsiBasal, wmsiMid, wmsiApical);
      const maxR = Math.max(wmsiBasal, wmsiMid, wmsiApical);
      if (wmsi17 < minR - 0.05 || wmsi17 > maxR + 0.05) {
        oodWarnings.push(
          `DIRECT_WMSI_INCONSISTENCY_WARNING: direct_wmsi.wmsi_17seg (${wmsi17}) lies outside the range of basal/mid/apical means ([${minR}, ${maxR}]).`
        );
      }
    }

    const anyValidOverride = [wmsi17, wmsiBasal, wmsiMid, wmsiApical, rwmaPlax, wmsiPmPost, wmsiDispSd].some(isFiniteNum);
    if (anyValidOverride) {
      oodWarnings.push(
        "Unverified wall-motion provenance: Direct WMSI override supplied without underlying 17-segment scores — NOT a verified 17-segment-derived measurement (ENG-03)."
      );
      effectiveWallMotion = {
        ...wm,
        provenance: "UNVERIFIED_DIRECT_OVERRIDE",
        wmsi_ge12_valid: false,
        wmsi_17seg: wmsi17,
        wmsi_spatial_dispersion_sd: wmsiDispSd,
        wmsi_basal: wmsiBasal,
        wmsi_mid: wmsiMid,
        wmsi_apical: wmsiApical,
        rwma_basal_plax_pair: rwmaPlax,
        wmsi_pm_posteromedial: wmsiPmPost,
      };
    }
  }

  const sexM = input.sex_M === 0 || input.sex_M === 1 ? input.sex_M : null;
  const dxAf = input.dx_arrhythmia_af === 0 || input.dx_arrhythmia_af === 1 ? input.dx_arrhythmia_af : null;
  const mrOrd =
    input.mr_severity_ord === 0 ||
    input.mr_severity_ord === 1 ||
    input.mr_severity_ord === 2 ||
    input.mr_severity_ord === 3 ||
    input.mr_severity_ord === 4
      ? input.mr_severity_ord
      : null;
  const trOrd =
    input.tr_severity_ord === 0 ||
    input.tr_severity_ord === 1 ||
    input.tr_severity_ord === 2 ||
    input.tr_severity_ord === 3 ||
    input.tr_severity_ord === 4
      ? input.tr_severity_ord
      : null;

  // Out-of-distribution advisory checks (extreme > 4 SD from development distribution, never alters outputs!)
  const checkOod = (name: string, val: number | null, mean: number, scale: number) => {
    if (isFiniteNum(val) && Math.abs((val - mean) / scale) > 4.0) {
      oodWarnings.push(`${name} (${val}) exceeds 4 SD from the development distribution (mean ${mean.toFixed(2)}, SD ${scale.toFixed(2)}).`);
    }
  };
  study3EfaModel.features.forEach((feat, idx) => {
    const valMap: Record<string, number | null> = {
      lvef_primary_pct: lvefPrimary,
      wmsi_17seg: wmsi17,
      wmsi_spatial_dispersion_sd: wmsiDispSd,
      wmsi_pm_posteromedial: wmsiPmPost,
      lvidd_mm_clean: lviddRes.value,
      lvmi_g_m2_clean: lvmi,
      rwt_clean: rwt,
      la_dim_mm_clean: laDim,
      e_e_prime_ratio: eEp,
      e_a_ratio: eA,
      dt_ms: dtMs,
      tapse_cm_clean: tapse,
      mr_severity_ord: mrOrd,
      tr_severity_ord: trOrd,
    };
    checkOod(feat, valMap[feat] ?? null, study3EfaModel.scaler_mean[idx], study3EfaModel.scaler_scale[idx]);
  });

  if (isFiniteNum(lvids) && isFiniteNum(lviddRes.value) && lvids >= lviddRes.value) {
    oodWarnings.push(`Physiological warning: LVIDs (${lvids} mm) >= LVIDd (${lviddRes.value} mm).`);
  }

  return {
    values: {
      age_years: ageClean,
      sex_M: sexM,
      lvef_teich_pct_clean: lvefTeich,
      lvef_primary_pct: lvefPrimary,
      lvidd_mm_clean: lviddRes.value,
      lvids_mm_clean: lvids,
      ivsd_mm_clean: ivsd,
      lvpwd_mm_clean: lvpwd,
      lvmi_g_m2_clean: lvmi,
      rwt_clean: rwt,
      la_dim_mm_clean: laDim,
      la_ao_ratio_clean: laAo,
      dx_arrhythmia_af: dxAf,
      e_a_ratio: eA,
      e_e_prime_ratio: eEp,
      dt_ms: dtMs,
      mr_severity_ord: mrOrd,
      tr_severity_ord: trOrd,
      tapse_cm_clean: tapse,
      rv_dim_mm_clean: rvDim,
      wmsi_17seg: wmsi17,
      wmsi_basal: wmsiBasal,
      wmsi_mid: wmsiMid,
      wmsi_apical: wmsiApical,
      rwma_basal_plax_pair: rwmaPlax,
      wmsi_pm_posteromedial: wmsiPmPost,
      wmsi_spatial_dispersion_sd: wmsiDispSd,
    },
    notices,
    oodWarnings,
    wallMotion: effectiveWallMotion,
  };
}

/**
 * Component 1: Exact full-precision Ridge Regression LVEF Calibration (alpha=1.0)
 * + Companion LVEF < 40% L2 Logistic Regression (C=3.0, fixed dev-OOF threshold 0.5162).
 * Applies NO undocumented output clipping and preserves exact locked median imputation,
 * while exposing transparent software-level imputation applicability warnings (ENG-01/ENG-02).
 */
export function runStudy1LvefCalibration(
  input: EchocardiographicInput,
  precleaned?: CleanedFeatureMap
): Study1Result {
  const prep = precleaned ?? prepareCleanFeatures(input);
  const lockedReasons: string[] = [];
  const softwareReasons: string[] = [];
  const applicabilityWarnings: string[] = [];
  const totalFeatures = study1RidgeModel.features.length;

  if (!isFiniteNum(prep.values.age_years) || prep.values.age_years < 18.0) {
    lockedReasons.push("Locked analytical criterion: requires valid adult age 18–110 years.");
  }
  if (!isFiniteNum(prep.values.lvef_teich_pct_clean)) {
    lockedReasons.push("Locked analytical criterion: requires valid Teichholz LVEF (5–95%) to perform Teichholz-to-Biplane calibration.");
  }

  const allReasons = [...lockedReasons, ...softwareReasons];
  if (allReasons.length > 0) {
    return {
      eligible: false,
      lockedInclusionCriteriaMet: lockedReasons.length === 0,
      lockedIneligibilityReasons: lockedReasons,
      softwareSafeguardReasons: softwareReasons,
      ineligibilityReasons: allReasons,
      applicabilityWarnings,
      observedFeatureCount: 0,
      totalFeatureCount: totalFeatures,
      imputedFraction: 1,
      heavyImputationWarning: false,
      modelId: study1RidgeModel.model_id,
      calibratedLvefPct: null,
      teichholzInputPct: prep.values.lvef_teich_pct_clean,
      deltaFromTeichholzPct: null,
      lvefBandRaw: classifyLvefBand(prep.values.lvef_teich_pct_clean),
      lvefBandCalibrated: null,
      reclassified: null,
      probLvefLt40: null,
      predLvefLt40AtDevThreshold: null,
      thresholdUsed: study1LogitModel.threshold,
      imputedFeatures: [],
      featureContributions: [],
    };
  }

  const imputedFeatures: string[] = [];
  let yHat = study1RidgeModel.intercept;
  let logitZ = study1LogitModel.intercept;
  const contributions: Study1Result["featureContributions"] = [];

  for (let j = 0; j < totalFeatures; j++) {
    const feat = study1RidgeModel.features[j];
    const rawVal = prep.values[feat];
    let xVal: number;
    if (isFiniteNum(rawVal)) {
      xVal = rawVal;
    } else {
      xVal = study1RidgeModel.imputer_statistics[j];
      imputedFeatures.push(feat);
    }

    const zReg = (xVal - study1RidgeModel.scaler_mean[j]) / study1RidgeModel.scaler_scale[j];
    const contrib = zReg * study1RidgeModel.coefficients[j];
    yHat += contrib;

    // Companion logistic classifier uses its own locked imputer/scaler (identical dev fold, kept explicit for exact parity)
    const xClf = isFiniteNum(rawVal) ? rawVal : study1LogitModel.imputer_statistics[j];
    const zClf = (xClf - study1LogitModel.scaler_mean[j]) / study1LogitModel.scaler_scale[j];
    logitZ += zClf * study1LogitModel.coefficients[j];

    contributions.push({
      feature: feat,
      value: xVal,
      standardized: zReg,
      contribution: contrib,
    });
  }

  const observedCount = totalFeatures - imputedFeatures.length;
  const imputedFraction = imputedFeatures.length / totalFeatures;
  const wmFeats = ["wmsi_17seg", "wmsi_basal", "wmsi_mid", "wmsi_apical", "rwma_basal_plax_pair"];
  const allWmImputed = wmFeats.every((f) => imputedFeatures.includes(f));
  const heavyImputationWarning = imputedFeatures.length >= 7 || allWmImputed;

  if (heavyImputationWarning) {
    applicabilityWarnings.push(
      `Software transparency warning (not a clinically validated cutoff): ${imputedFeatures.length}/${totalFeatures} predictors (${(imputedFraction * 100).toFixed(0)}%) were filled using locked development-set medians${allWmImputed ? ", including all regional wall-motion indices" : ""}. Heavily imputed calibration outputs rely predominantly on training-cohort averages and should be interpreted with heightened caution (ENG-02).`
    );
  }
  if (prep.wallMotion.provenance === "UNVERIFIED_DIRECT_OVERRIDE") {
    applicabilityWarnings.push(
      "Wall-motion inputs came from an unverified direct WMSI override rather than 17-segment scores (ENG-03)."
    );
  }

  const probLt40 = sigmoid(logitZ);
  const teich = prep.values.lvef_teich_pct_clean as number;
  const rawBand = classifyLvefBand(teich);
  const calBand = classifyLvefBand(yHat);

  return {
    eligible: true,
    lockedInclusionCriteriaMet: true,
    lockedIneligibilityReasons: [],
    softwareSafeguardReasons: [],
    ineligibilityReasons: [],
    applicabilityWarnings,
    observedFeatureCount: observedCount,
    totalFeatureCount: totalFeatures,
    imputedFraction,
    heavyImputationWarning,
    modelId: study1RidgeModel.model_id,
    calibratedLvefPct: yHat,
    teichholzInputPct: teich,
    deltaFromTeichholzPct: yHat - teich,
    lvefBandRaw: rawBand,
    lvefBandCalibrated: calBand,
    reclassified: rawBand !== calBand,
    probLvefLt40: probLt40,
    predLvefLt40AtDevThreshold: probLt40 >= study1LogitModel.threshold,
    thresholdUsed: study1LogitModel.threshold,
    imputedFeatures,
    featureContributions: contributions,
  };
}

/**
 * Component 2: Exact full-precision Multidomain L2 Logistic Regression for Cross-Sectional
 * Documented MR >= 3 Characterization (C=0.03, fixed dev-OOF Youden threshold 0.0458).
 * - Zero MR-defining predictors.
 * - Uses recorded lvef_primary_pct (NEVER auto-fed from Component 1 calibrated LVEF).
 * - Strictly separates locked analytical inclusion criteria from software-level safeguards (ENG-01).
 */
export function runStudy2MrCharacterization(
  input: EchocardiographicInput,
  precleaned?: CleanedFeatureMap
): Study2Result {
  const prep = precleaned ?? prepareCleanFeatures(input);
  const lockedReasons: string[] = [];
  const softwareReasons: string[] = [];
  const applicabilityWarnings: string[] = [];
  const totalFeatures = study2LogitModel.features.length;

  if (!isFiniteNum(prep.values.age_years) || prep.values.age_years < 18.0) {
    lockedReasons.push("Locked analytical criterion: requires valid adult age 18–110 years.");
  }
  if (input.has_rhd_or_primary_valve_dx === true) {
    lockedReasons.push(
      "Locked analytical criterion: excluded from Component 2 domain because model was developed after excluding documented RHD and primary/organic valvular diagnoses."
    );
  } else if (input.has_rhd_or_primary_valve_dx === null || input.has_rhd_or_primary_valve_dx === undefined) {
    applicabilityWarnings.push(
      "Software applicability notice: RHD / primary valvular exclusion status is unconfirmed (unknown); Component 2 applies only after excluding documented RHD and primary valvular pathology (ENG-01)."
    );
  }

  // Software-level safeguard ONLY (explicitly distinguished from locked analytical criteria per ENG-01)
  const observedEchoCount = study2LogitModel.features
    .filter((f) => f !== "age_years" && f !== "sex_M")
    .filter((f) => isFiniteNum(prep.values[f])).length;
  if (observedEchoCount < 3) {
    softwareReasons.push(
      "Software safeguard (not a locked research inclusion criterion): fewer than 3 observed echocardiographic measurements beyond age/sex were supplied; scoring is paused to prevent near-empty median-imputed output."
    );
  }

  const allReasons = [...lockedReasons, ...softwareReasons];
  if (allReasons.length > 0) {
    return {
      eligible: false,
      lockedInclusionCriteriaMet: lockedReasons.length === 0,
      lockedIneligibilityReasons: lockedReasons,
      softwareSafeguardReasons: softwareReasons,
      ineligibilityReasons: allReasons,
      applicabilityWarnings,
      observedFeatureCount: observedEchoCount,
      totalFeatureCount: totalFeatures,
      imputedFraction: 1 - observedEchoCount / totalFeatures,
      heavyImputationWarning: false,
      modelId: study2LogitModel.model_id,
      probMrGe3: null,
      predMrGe3AtDevThreshold: null,
      thresholdUsed: study2LogitModel.threshold,
      imputedFeatures: [],
      featureContributions: [],
    };
  }

  const imputedFeatures: string[] = [];
  let logitZ = study2LogitModel.intercept;
  const contributions: Study2Result["featureContributions"] = [];

  for (let j = 0; j < totalFeatures; j++) {
    const feat = study2LogitModel.features[j];
    const rawVal = prep.values[feat];
    let xVal: number;
    if (isFiniteNum(rawVal)) {
      xVal = rawVal;
    } else {
      xVal = study2LogitModel.imputer_statistics[j];
      imputedFeatures.push(feat);
    }
    const zStd = (xVal - study2LogitModel.scaler_mean[j]) / study2LogitModel.scaler_scale[j];
    const logOddsContrib = zStd * study2LogitModel.coefficients[j];
    logitZ += logOddsContrib;
    contributions.push({
      feature: feat,
      value: xVal,
      standardized: zStd,
      logOddsContribution: logOddsContrib,
    });
  }

  const observedCount = totalFeatures - imputedFeatures.length;
  const imputedFraction = imputedFeatures.length / totalFeatures;
  const heavyImputationWarning = imputedFeatures.length >= 10;
  if (heavyImputationWarning) {
    applicabilityWarnings.push(
      `Software transparency warning (not a clinically validated cutoff): ${imputedFeatures.length}/${totalFeatures} predictors (${(imputedFraction * 100).toFixed(0)}%) were median-imputed from the locked development cohort.`
    );
  }
  if (prep.wallMotion.provenance === "UNVERIFIED_DIRECT_OVERRIDE") {
    applicabilityWarnings.push(
      "WMSI input came from an unverified direct override rather than 17-segment scores (ENG-03)."
    );
  }

  const prob = sigmoid(logitZ);

  return {
    eligible: true,
    lockedInclusionCriteriaMet: true,
    lockedIneligibilityReasons: [],
    softwareSafeguardReasons: [],
    ineligibilityReasons: [],
    applicabilityWarnings,
    observedFeatureCount: observedCount,
    totalFeatureCount: totalFeatures,
    imputedFraction,
    heavyImputationWarning,
    modelId: study2LogitModel.model_id,
    probMrGe3: prob,
    predMrGe3AtDevThreshold: prob >= study2LogitModel.threshold,
    thresholdUsed: study2LogitModel.threshold,
    imputedFeatures,
    featureContributions: contributions,
  };
}

/**
 * Component 3: Exact full-precision Oriented 4-Factor EFA (Varimax) Posterior Mean Scorer (Equation 3.18b).
 * Z = (Xs - fa_mean) @ W_oriented, where W_oriented = Psi^-1 L0 (I_4 + L0^T Psi^-1 L0)^-1 P S.
 * - Strictly requires complete cases across all 14 core echocardiographic indicators (ZERO silent imputation).
 * - Uses recorded lvef_primary_pct (NEVER auto-fed from Component 1).
 * - Returns continuous latent factor scores only (NO invented discrete cluster or severity categories).
 */
export function runStudy3ContinuousPhenomapping(
  input: EchocardiographicInput,
  precleaned?: CleanedFeatureMap
): Study3Result {
  const prep = precleaned ?? prepareCleanFeatures(input);
  const lockedReasons: string[] = [];
  const applicabilityWarnings: string[] = [];
  const missingReq: string[] = [];

  if (!isFiniteNum(prep.values.age_years) || prep.values.age_years < 18.0) {
    lockedReasons.push("Locked analytical criterion: requires valid adult age 18–110 years.");
  }

  for (const feat of study3EfaModel.features) {
    if (!isFiniteNum(prep.values[feat])) {
      missingReq.push(feat);
    }
  }

  if (missingReq.length > 0) {
    lockedReasons.push(
      `Locked analytical criterion (complete-case requirement not met): missing ${missingReq.length} of 14 required indicators (${missingReq.join(", ")}). Silent imputation is strictly prohibited for Component 3.`
    );
  }

  if (lockedReasons.length > 0) {
    return {
      eligible: false,
      lockedInclusionCriteriaMet: false,
      lockedIneligibilityReasons: lockedReasons,
      softwareSafeguardReasons: [],
      ineligibilityReasons: lockedReasons,
      applicabilityWarnings,
      missingRequiredFeatures: missingReq,
      modelId: study3EfaModel.model_id,
      scores: null,
    };
  }

  if (prep.wallMotion.provenance === "UNVERIFIED_DIRECT_OVERRIDE") {
    applicabilityWarnings.push(
      "Wall-motion inputs came from an unverified direct WMSI override rather than verified 17-segment scores (ENG-03)."
    );
  }

  const xCentered: number[] = new Array(14);
  for (let j = 0; j < 14; j++) {
    const feat = study3EfaModel.features[j];
    const xVal = prep.values[feat] as number;
    const xs = (xVal - study3EfaModel.scaler_mean[j]) / study3EfaModel.scaler_scale[j];
    xCentered[j] = xs - study3EfaModel.fa_mean[j];
  }

  const zScores = [0.0, 0.0, 0.0, 0.0];
  for (let k = 0; k < 4; k++) {
    let acc = 0.0;
    for (let j = 0; j < 14; j++) {
      acc += xCentered[j] * study3EfaModel.posterior_weights_oriented[j][k];
    }
    zScores[k] = acc;
  }

  return {
    eligible: true,
    lockedInclusionCriteriaMet: true,
    lockedIneligibilityReasons: [],
    softwareSafeguardReasons: [],
    ineligibilityReasons: [],
    applicabilityWarnings,
    missingRequiredFeatures: [],
    modelId: study3EfaModel.model_id,
    scores: {
      F1: zScores[0],
      F2: zScores[1],
      F3: zScores[2],
      F4: zScores[3],
    },
  };
}

/**
 * Runs all three independent FENOTIPE analytical components on a single structured input.
 * Cross-model independence is strictly preserved: Component 1 calibrated LVEF is NEVER
 * injected into Component 2 or Component 3.
 */
export function runIntegratedResearchAssessment(input: EchocardiographicInput): IntegratedResearchAssessment {
  const prep = prepareCleanFeatures(input);
  return {
    baselineVersion: "FENOTIPE-LOCKED-v3.0-2026-12-26",
    researchUseLimitation: RESEARCH_USE_STATEMENT,
    validationNotices: prep.notices,
    outOfDistributionWarnings: prep.oodWarnings,
    wallMotion: prep.wallMotion,
    study1: runStudy1LvefCalibration(input, prep),
    study2: runStudy2MrCharacterization(input, prep),
    study3: runStudy3ContinuousPhenomapping(input, prep),
  };
}
