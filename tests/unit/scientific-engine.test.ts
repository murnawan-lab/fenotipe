import { describe, it, expect } from "vitest";
import {
  cleanQuantitativeValue,
  computeWallMotionIndices,
  LOCKED_MODELS,
  runIntegratedResearchAssessment,
  runStudy1LvefCalibration,
  runStudy2MrCharacterization,
  runStudy3ContinuousPhenomapping,
} from "@fenotipe/scientific-engine";
import { EchocardiographicInput, SegmentKey } from "@fenotipe/data-schema";
import syntheticCases from "../../data/synthetic/synthetic-cases.json";

describe("FENOTIPE Shared Scientific Engine — Unit, Schema & Boundary Tests", () => {
  it("verifies resolved locked hyperparameters directly from extracted artifacts", () => {
    expect(LOCKED_MODELS.study1Ridge.alpha).toBe(1.0);
    expect(LOCKED_MODELS.study1LogitLt40.C).toBe(3.0);
    expect(LOCKED_MODELS.study1LogitLt40.threshold).toBe(0.5162);
    expect(LOCKED_MODELS.study2LogitMr.C).toBe(0.03);
    expect(LOCKED_MODELS.study2LogitMr.threshold).toBe(0.0458);
    expect(LOCKED_MODELS.study2LogitMr.zero_mr_defining_features).toBe(true);
    expect(LOCKED_MODELS.study3OrientedEfa.factor_perm).toEqual([1, 0, 2, 3]);
    expect(LOCKED_MODELS.study3OrientedEfa.factor_sign).toEqual([1, 1, 1, 1]);
  });

  it("enforces physiological bounds and locked unit conversions (cm->mm, mm->cm, frac->pct)", () => {
    expect(cleanQuantitativeValue(5.2, "lvidd_mm", 55)).toEqual({ value: 52, flag: "UNIT_CM_TO_MM" });
    expect(cleanQuantitativeValue(22, "tapse_cm", 55)).toEqual({ value: 2.2, flag: "UNIT_MM_TO_CM" });
    expect(cleanQuantitativeValue(0.45, "lvef_teich_pct", 55)).toEqual({ value: 45, flag: "UNIT_FRAC_TO_PCT" });
    // Out-of-range rejected cleanly as null
    expect(cleanQuantitativeValue(250, "lvef_teich_pct", 55)).toEqual({ value: null, flag: "OUT_OF_RANGE_NA" });
    // LVIDs cm->mm guard prevents converting LVIDs >= LVIDd
    expect(cleanQuantitativeValue(5.5, "lvids_mm", 55, 50)).toEqual({ value: null, flag: "OUT_OF_RANGE_GUARD_NO_CM_CONV" });
    // Pediatric valid lower bound without false cm->mm conversion
    expect(cleanQuantitativeValue(10, "lvidd_mm", 8)).toEqual({ value: 10, flag: "OK_PEDIATRIC_VALID" });
  });

  it("enforces strict M >= 12 segment completeness and population SD denominator M (ddof=0)", () => {
    // 11 segments -> MUST return null for WMSI and SD_WMSI
    const elevenKeys: SegmentKey[] = [
      "seg_ant_b", "seg_antsept_b", "seg_infsept_b", "seg_inf_b", "seg_post_b", "seg_antlat_b",
      "seg_ant_m", "seg_antsept_m", "seg_infsept_m", "seg_inf_m", "seg_post_m",
    ];
    const seg11 = Object.fromEntries(elevenKeys.map((k) => [k, 1 as const]));
    const wm11 = computeWallMotionIndices(seg11);
    expect(wm11.visualized_count).toBe(11);
    expect(wm11.wmsi_ge12_valid).toBe(false);
    expect(wm11.wmsi_17seg).toBeNull();
    expect(wm11.wmsi_spatial_dispersion_sd).toBeNull();

    // 12 segments: six 1s and six 3s -> mean = 2.0, population SD = sqrt(((6*1 + 6*1)/12)) = 1.0000 exactly!
    const seg12: Record<string, 1 | 3> = {};
    elevenKeys.forEach((k, i) => {
      seg12[k] = i < 6 ? 1 : 3;
    });
    seg12["seg_antlat_m"] = 3;
    const wm12 = computeWallMotionIndices(seg12);
    expect(wm12.visualized_count).toBe(12);
    expect(wm12.wmsi_ge12_valid).toBe(true);
    expect(wm12.wmsi_17seg).toBe(2.0);
    expect(wm12.wmsi_spatial_dispersion_sd).toBe(1.0); // ddof=0 exact (ddof=1 would be 1.0445!)
  });

  it("enforces strict model-specific eligibility and NEVER silently imputes Study 3", () => {
    // Pediatric case (<18) ineligible for all 3 adult models
    const pedInput: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      age_years: 12,
    };
    const pedRes = runIntegratedResearchAssessment(pedInput);
    expect(pedRes.study1.eligible).toBe(false);
    expect(pedRes.study2.eligible).toBe(false);
    expect(pedRes.study3.eligible).toBe(false);

    // RHD / primary valve exclusion blocks Study 2 only
    const rhdInput: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      has_rhd_or_primary_valve_dx: true,
    };
    const rhdRes = runIntegratedResearchAssessment(rhdInput);
    expect(rhdRes.study1.eligible).toBe(true);
    expect(rhdRes.study2.eligible).toBe(false);
    expect(rhdRes.study3.eligible).toBe(true);

    // Synthetic Case 6 (incomplete: 8 segments, missing MR/TR/LVMI/E/e') -> C1 & C2 eligible with transparent imputation, C3 strictly ineligible!
    const incRes = runIntegratedResearchAssessment(syntheticCases[5].input as EchocardiographicInput);
    expect(incRes.study1.eligible).toBe(true);
    expect(incRes.study1.imputedFeatures.length).toBeGreaterThan(0);
    expect(incRes.study2.eligible).toBe(true);
    expect(incRes.study2.imputedFeatures.length).toBeGreaterThan(0);
    expect(incRes.study3.eligible).toBe(false);
    expect(incRes.study3.missingRequiredFeatures).toContain("wmsi_17seg");
    expect(incRes.study3.missingRequiredFeatures).toContain("mr_severity_ord");
    expect(incRes.study3.missingRequiredFeatures).toContain("tr_severity_ord");
  });

  it("preserves cross-model independence: changing Teichholz LVEF NEVER alters Study 2 or Study 3 outputs", () => {
    const baseInput = syntheticCases[1].input as EchocardiographicInput;
    const altTeichInput: EchocardiographicInput = {
      ...baseInput,
      lvef_teich_pct: 68, // changed drastically while lvef_primary_pct stays 38
    };
    const r1 = runIntegratedResearchAssessment(baseInput);
    const r2 = runIntegratedResearchAssessment(altTeichInput);

    expect(r1.study1.calibratedLvefPct).not.toBe(r2.study1.calibratedLvefPct);
    expect(r1.study2.probMrGe3).toBe(r2.study2.probMrGe3);
    expect(r1.study3.scores).toEqual(r2.study3.scores);
  });

  it("produces clinically directional and finite outputs across all 5 complete synthetic cases", () => {
    const resNormal = runIntegratedResearchAssessment(syntheticCases[0].input as EchocardiographicInput);
    const resAnterior = runIntegratedResearchAssessment(syntheticCases[1].input as EchocardiographicInput);
    const resDilated = runIntegratedResearchAssessment(syntheticCases[4].input as EchocardiographicInput);

    // Case 2 (anterior + apical akinesis with preserved basal PLAX): Ridge calibrates Teichholz 51% downward
    expect(resAnterior.study1.calibratedLvefPct!).toBeLessThan(51);
    // Case 5 (severe dilated) has much higher MR>=3 probability and higher F1/F2/F4 than Case 1 (normal)
    expect(resDilated.study2.probMrGe3!).toBeGreaterThan(resNormal.study2.probMrGe3!);
    expect(resDilated.study3.scores!.F1).toBeGreaterThan(resNormal.study3.scores!.F1);
    expect(resDilated.study3.scores!.F2).toBeGreaterThan(resNormal.study3.scores!.F2);
    expect(resDilated.study3.scores!.F4).toBeGreaterThan(resNormal.study3.scores!.F4);
    // Case 4 (concentric HHD) has highest F3 concentric remodeling score
    const resConcentric = runIntegratedResearchAssessment(syntheticCases[3].input as EchocardiographicInput);
    expect(resConcentric.study3.scores!.F3).toBeGreaterThan(resDilated.study3.scores!.F3);
    expect(resConcentric.study3.scores!.F3).toBeGreaterThan(resNormal.study3.scores!.F3);
  });

  it("flags out-of-distribution inputs without silently clipping calibrated outputs", () => {
    const extremeInput: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      lvef_teich_pct: 94,
      lvmi_g_m2: 420,
      e_e_prime_ratio: 55,
    };
    const res = runIntegratedResearchAssessment(extremeInput);
    expect(res.outOfDistributionWarnings.length).toBeGreaterThan(0);
    expect(res.study1.eligible).toBe(true);
    expect(Number.isFinite(res.study1.calibratedLvefPct)).toBe(true);
  });

  // ── ENG-04 Extended Boundary, Applicability & Safeguard Suite ────────────────

  it("ENG-04(1): handles invalid or missing age (null, pediatric 15, out-of-range 150, NaN) as locked ineligibility", () => {
    for (const badAge of [null, 15, 150, Number.NaN] as Array<number | null>) {
      const inp: EchocardiographicInput = {
        ...(syntheticCases[0].input as EchocardiographicInput),
        age_years: badAge as number | null,
      };
      const res = runIntegratedResearchAssessment(inp);
      expect(res.study1.eligible).toBe(false);
      expect(res.study1.lockedInclusionCriteriaMet).toBe(false);
      expect(res.study2.eligible).toBe(false);
      expect(res.study2.lockedInclusionCriteriaMet).toBe(false);
      expect(res.study3.eligible).toBe(false);
      expect(res.study3.lockedInclusionCriteriaMet).toBe(false);
      if (badAge === 150) {
        expect(res.validationNotices.some((n) => n.field === "age_years" && n.flag === "OUT_OF_RANGE_NA")).toBe(true);
      }
    }
  });

  it("ENG-04(2): distinguishes confirmed RHD exclusion (true), unconfirmed/unknown status (null/undefined), and confirmed absent (false)", () => {
    const base = syntheticCases[0].input as EchocardiographicInput;

    const rhdTrue = runStudy2MrCharacterization({ ...base, has_rhd_or_primary_valve_dx: true });
    expect(rhdTrue.eligible).toBe(false);
    expect(rhdTrue.lockedInclusionCriteriaMet).toBe(false);
    expect(rhdTrue.lockedIneligibilityReasons.length).toBeGreaterThan(0);

    for (const unk of [null, undefined] as Array<null | undefined>) {
      const rhdUnk = runStudy2MrCharacterization({ ...base, has_rhd_or_primary_valve_dx: unk });
      expect(rhdUnk.eligible).toBe(true);
      expect(rhdUnk.lockedInclusionCriteriaMet).toBe(true);
      expect(rhdUnk.applicabilityWarnings.some((w) => /unconfirmed \(unknown\)/i.test(w))).toBe(true);
    }

    const rhdFalse = runStudy2MrCharacterization({ ...base, has_rhd_or_primary_valve_dx: false });
    expect(rhdFalse.eligible).toBe(true);
    expect(rhdFalse.applicabilityWarnings.some((w) => /RHD/i.test(w))).toBe(false);
  });

  it("ENG-04(3) & ENG-03: validates direct_wmsi overrides, rejects out-of-range, flags inconsistencies, and prioritizes 17-segment scores", () => {
    const baseNoSeg: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      segments_17: undefined,
    };

    // Valid direct override without segments -> UNVERIFIED_DIRECT_OVERRIDE & wmsi_ge12_valid MUST stay false
    const validOverride = runIntegratedResearchAssessment({
      ...baseNoSeg,
      direct_wmsi: {
        wmsi_17seg: 1.8,
        wmsi_basal: 1.5,
        wmsi_mid: 1.8,
        wmsi_apical: 2.2,
        rwma_basal_plax_pair: 1.5,
        wmsi_pm_posteromedial: 2.0,
        wmsi_spatial_dispersion_sd: 0.65,
      },
    });
    expect(validOverride.wallMotion.provenance).toBe("UNVERIFIED_DIRECT_OVERRIDE");
    expect(validOverride.wallMotion.wmsi_ge12_valid).toBe(false);
    expect(validOverride.wallMotion.wmsi_17seg).toBe(1.8);
    expect(validOverride.outOfDistributionWarnings.some((w) => /Unverified wall-motion provenance/i.test(w))).toBe(true);
    expect(validOverride.study1.applicabilityWarnings.some((w) => /unverified direct WMSI override/i.test(w))).toBe(true);
    expect(validOverride.study2.applicabilityWarnings.some((w) => /unverified direct override/i.test(w))).toBe(true);
    expect(validOverride.study3.eligible).toBe(true);
    expect(validOverride.study3.applicabilityWarnings.some((w) => /unverified direct WMSI override/i.test(w))).toBe(true);

    // Out-of-range direct override values rejected cleanly as null
    const badRange = runIntegratedResearchAssessment({
      ...baseNoSeg,
      direct_wmsi: {
        wmsi_17seg: 7.5,
        wmsi_spatial_dispersion_sd: -0.4,
      },
    });
    expect(badRange.wallMotion.wmsi_17seg).toBeNull();
    expect(badRange.wallMotion.wmsi_spatial_dispersion_sd).toBeNull();
    expect(badRange.validationNotices.filter((n) => n.flag === "DIRECT_WMSI_OUT_OF_RANGE_NA").length).toBe(2);

    // Internally inconsistent direct override flagged explicitly
    const inconsistent = runIntegratedResearchAssessment({
      ...baseNoSeg,
      direct_wmsi: {
        wmsi_17seg: 1.0,
        wmsi_basal: 1.0,
        wmsi_mid: 1.5,
        wmsi_apical: 2.5,
        wmsi_spatial_dispersion_sd: 0.7,
      },
    });
    expect(inconsistent.outOfDistributionWarnings.filter((w) => w.includes("DIRECT_WMSI_INCONSISTENCY_WARNING")).length).toBeGreaterThanOrEqual(2);

    // When 17-segment scores are present alongside direct_wmsi, 17-segment computation takes strict precedence
    const bothSupplied = runIntegratedResearchAssessment({
      ...(syntheticCases[0].input as EchocardiographicInput),
      direct_wmsi: { wmsi_17seg: 3.5 },
    });
    expect(bothSupplied.wallMotion.provenance).toBe("DERIVED_FROM_17_SEGMENTS");
    expect(bothSupplied.wallMotion.wmsi_17seg).toBe(1.0);
    expect(bothSupplied.validationNotices.some((n) => n.flag === "DIRECT_WMSI_IGNORED_SEGMENTS_PRESENT")).toBe(true);
  });

  it("ENG-04(5) & ENG-01/ENG-02: exposes heavy imputation transparency in C1 and separates software safeguards from locked criteria in C2", () => {
    // Component 1 with only age + Teichholz -> locked math preserved, heavyImputationWarning true
    const sparseC1: EchocardiographicInput = {
      age_years: 60,
      sex_M: null,
      lvef_teich_pct: 52,
      lvef_primary_pct: null,
      has_rhd_or_primary_valve_dx: false,
    };
    const rC1 = runStudy1LvefCalibration(sparseC1);
    expect(rC1.eligible).toBe(true);
    expect(rC1.lockedInclusionCriteriaMet).toBe(true);
    expect(rC1.observedFeatureCount).toBe(2);
    expect(rC1.totalFeatureCount).toBe(14);
    expect(rC1.imputedFeatures.length).toBe(12);
    expect(rC1.heavyImputationWarning).toBe(true);
    expect(rC1.applicabilityWarnings.some((w) => /not a clinically validated cutoff/i.test(w))).toBe(true);
    expect(Number.isFinite(rC1.calibratedLvefPct)).toBe(true);

    // Component 2 with only 2 echo features -> lockedInclusionCriteriaMet TRUE, eligible FALSE strictly via softwareSafeguardReasons!
    const sparseC2Blocked: EchocardiographicInput = {
      age_years: 60,
      sex_M: 1,
      lvef_primary_pct: 55,
      la_dim_mm: 36,
      has_rhd_or_primary_valve_dx: false,
    };
    const rC2Blocked = runStudy2MrCharacterization(sparseC2Blocked);
    expect(rC2Blocked.eligible).toBe(false);
    expect(rC2Blocked.lockedInclusionCriteriaMet).toBe(true);
    expect(rC2Blocked.lockedIneligibilityReasons).toEqual([]);
    expect(rC2Blocked.softwareSafeguardReasons.length).toBe(1);
    expect(rC2Blocked.softwareSafeguardReasons[0]).toMatch(/not a locked research inclusion criterion/i);

    // Component 2 with 4 echo features (13/19 imputed -> >= 10) -> eligible TRUE with heavyImputationWarning
    const sparseC2Warn = runStudy2MrCharacterization({
      ...sparseC2Blocked,
      lvidd_mm: 50,
      tapse_cm: 2.0,
    });
    expect(sparseC2Warn.eligible).toBe(true);
    expect(sparseC2Warn.heavyImputationWarning).toBe(true);
    expect(sparseC2Warn.applicabilityWarnings.some((w) => /not a clinically validated cutoff/i.test(w))).toBe(true);
  });

  it("ENG-04(7): handles missing MR/TR grades transparently without silent Study 3 imputation", () => {
    const noValveGrades: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      mr_severity_ord: null,
      tr_severity_ord: null,
    };
    const res = runIntegratedResearchAssessment(noValveGrades);
    expect(res.study1.eligible).toBe(true);
    expect(res.study2.eligible).toBe(true);
    expect(res.study2.imputedFeatures).toContain("tr_severity_ord");
    expect(res.study2.imputedFeatures).not.toContain("mr_severity_ord"); // zero MR-defining features
    expect(res.study3.eligible).toBe(false);
    expect(res.study3.missingRequiredFeatures).toEqual(["mr_severity_ord", "tr_severity_ord"]);
  });

  it("ENG-04(8): enforces model-specific eligibility when Teichholz is missing (blocks Study 1 only)", () => {
    const noTeich: EchocardiographicInput = {
      ...(syntheticCases[0].input as EchocardiographicInput),
      lvef_teich_pct: null,
    };
    const res = runIntegratedResearchAssessment(noTeich);
    expect(res.study1.eligible).toBe(false);
    expect(res.study1.lockedInclusionCriteriaMet).toBe(false);
    expect(res.study2.eligible).toBe(true);
    expect(res.study3.eligible).toBe(true);
  });

  it("ENG-04(9): verifies exact classification threshold transitions around locked thresholds 0.5162 (C1) and 0.0458 (C2)", () => {
    // Component 1 companion classifier threshold = 0.5162 (LVEF < 40%) — monotonically decreasing in lvef_teich_pct
    const baseC1 = { ...(syntheticCases[1].input as EchocardiographicInput) };
    let loEf = 20.0; // high prob (>= 0.5162)
    let hiEf = 65.0; // low prob (< 0.5162)
    expect(runStudy1LvefCalibration({ ...baseC1, lvef_teich_pct: loEf }).probLvefLt40!).toBeGreaterThan(0.5162);
    expect(runStudy1LvefCalibration({ ...baseC1, lvef_teich_pct: hiEf }).probLvefLt40!).toBeLessThan(0.5162);
    for (let iter = 0; iter < 30; iter++) {
      const mid = (loEf + hiEf) / 2;
      if (runStudy1LvefCalibration({ ...baseC1, lvef_teich_pct: mid }).probLvefLt40! >= 0.5162) {
        loEf = mid;
      } else {
        hiEf = mid;
      }
    }
    const aboveC1 = runStudy1LvefCalibration({ ...baseC1, lvef_teich_pct: loEf });
    const belowC1 = runStudy1LvefCalibration({ ...baseC1, lvef_teich_pct: hiEf });
    expect(aboveC1.probLvefLt40!).toBeGreaterThanOrEqual(0.5162);
    expect(aboveC1.probLvefLt40! - 0.5162).toBeLessThan(1e-4);
    expect(aboveC1.predLvefLt40AtDevThreshold).toBe(true);
    expect(belowC1.probLvefLt40!).toBeLessThan(0.5162);
    expect(0.5162 - belowC1.probLvefLt40!).toBeLessThan(1e-4);
    expect(belowC1.predLvefLt40AtDevThreshold).toBe(false);

    // Component 2 multidomain MR >= 3 classifier threshold = 0.0458 — monotonically increasing in la_dim_mm
    const baseC2 = { ...(syntheticCases[1].input as EchocardiographicInput), tr_severity_ord: 0 as const };
    let loLa = 22.0; // low prob (< 0.0458)
    let hiLa = 72.0; // high prob (>= 0.0458)
    expect(runStudy2MrCharacterization({ ...baseC2, la_dim_mm: loLa }).probMrGe3!).toBeLessThan(0.0458);
    expect(runStudy2MrCharacterization({ ...baseC2, la_dim_mm: hiLa }).probMrGe3!).toBeGreaterThan(0.0458);
    for (let iter = 0; iter < 30; iter++) {
      const mid = (loLa + hiLa) / 2;
      if (runStudy2MrCharacterization({ ...baseC2, la_dim_mm: mid }).probMrGe3! >= 0.0458) {
        hiLa = mid;
      } else {
        loLa = mid;
      }
    }
    const belowC2 = runStudy2MrCharacterization({ ...baseC2, la_dim_mm: loLa });
    const aboveC2 = runStudy2MrCharacterization({ ...baseC2, la_dim_mm: hiLa });
    expect(belowC2.probMrGe3!).toBeLessThan(0.0458);
    expect(0.0458 - belowC2.probMrGe3!).toBeLessThan(1e-4);
    expect(belowC2.predMrGe3AtDevThreshold).toBe(false);
    expect(aboveC2.probMrGe3!).toBeGreaterThanOrEqual(0.0458);
    expect(aboveC2.probMrGe3! - 0.0458).toBeLessThan(1e-4);
    expect(aboveC2.predMrGe3AtDevThreshold).toBe(true);
  });
});

