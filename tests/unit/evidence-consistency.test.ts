import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";

const REPO = path.resolve(__dirname, "../..");

describe("FENOTIPE Automated Scientific Evidence Consistency (Anti-Regression SCI-01..SCI-04)", () => {
  it("SCI-01: enforces exact N=13,745 valve documentation reconciliation across all 6 valves", () => {
    const expected: Record<string, { known: number; unknown: number; expAbs: number; posGrade: number }> = {
      MR: { known: 13385, unknown: 360, expAbs: 8874, posGrade: 4511 },
      TR: { known: 13619, unknown: 126, expAbs: 9850, posGrade: 3769 },
      PR: { known: 13520, unknown: 225, expAbs: 11354, posGrade: 2166 },
      MS: { known: 9194, unknown: 4551, expAbs: 8896, posGrade: 298 },
      AR: { known: 5300, unknown: 8445, expAbs: 3274, posGrade: 2026 },
      AS: { known: 3470, unknown: 10275, expAbs: 3318, posGrade: 152 },
    };

    const docs = AGGREGATE_EVIDENCE.dataset.valve_documentation;
    expect(docs).toHaveLength(6);

    for (const row of docs) {
      const exp = expected[row.valve];
      expect(exp).toBeDefined();
      const known = row.explicit_absent + row.documented_grade;
      const unknown = row.unspecified + row.present_ungraded + row.blank + row.conflict;
      expect(row.documented_grade).toBeGreaterThan(0);
      expect(row.explicit_absent).toBe(exp.expAbs);
      expect(row.documented_grade).toBe(exp.posGrade);
      expect(known).toBe(exp.known);
      expect(unknown).toBe(exp.unknown);
      expect(known + unknown).toBe(13745);
      expect(row.strict_missing_total).toBe(exp.unknown);
    }

    // MR exact 6-category breakdown check
    const mr = docs.find((d) => d.valve === "MR")!;
    expect(mr.unspecified).toBe(296);
    expect(mr.present_ungraded).toBe(14);
    expect(mr.blank).toBe(14);
    expect(mr.conflict).toBe(36);
  });

  it("SCI-02 & SCI-03: verifies exact Study 2 locked metrics (B0, B5, RF, HGB, B6) and guards against stale values in UI pages", () => {
    const rows = AGGREGATE_EVIDENCE.study2.ablation_fixed_thr;
    const get = (block: string, model: string) =>
      rows.find((r) => r.block === block && r.model === model)!;

    expect(Number(get("B0_Global", "Logit_L2").auroc)).toBeCloseTo(0.7539, 4);
    expect(Number(get("B5_Full_NoReg17", "Logit_L2").auroc)).toBeCloseTo(0.8863, 4);
    expect(Number(get("B5_Full_NoReg17", "Logit_L2").auprc)).toBeCloseTo(0.379, 4);
    expect(Number(get("B5_Full_NoReg17", "Logit_L2").brier)).toBeCloseTo(0.0518, 4);
    expect(Number(get("B5_Full_NoReg17", "RF").auroc)).toBeCloseTo(0.8891, 4);
    expect(Number(get("B5_Full_NoReg17", "HGB").auroc)).toBeCloseTo(0.8812, 4);
    expect(Number(get("B6_Full_WithReg17", "Logit_L2").auroc)).toBeCloseTo(0.8812, 4);

    // Paired comparisons check
    const comps = AGGREGATE_EVIDENCE.study2.metrics.paired_eval_comparisons;
    expect(comps.RF_vs_L2_B5.p_d_auroc).toBeCloseTo(0.6, 3);
    expect(comps.HGB_vs_L2_B5.p_d_auroc).toBeCloseTo(0.358, 3);
    expect(comps.B6_vs_B5_L2.p_d_auroc).toBeCloseTo(0.114, 3);
    expect(comps.B5_DxOnlyAF_vs_B5.p_d_auroc).toBeCloseTo(0.39, 3);

    // Ensure stale numbers never reappear in UI source pages or model cards
    const checkedFiles = [
      "apps/research-platform/src/pages/OverviewPage.tsx",
      "apps/research-platform/src/pages/FindingsPage.tsx",
      "apps/research-platform/src/pages/SynthesisPage.tsx",
      "apps/research-platform/src/pages/MethodologyPage.tsx",
      "models/model-cards/study2-mr-multidomain-logit-v3.md",
    ];
    for (const rel of checkedFiles) {
      const txt = fs.readFileSync(path.join(REPO, rel), "utf8");
      expect(txt, `${rel} contains stale RF AUROC 0.880`).not.toMatch(/AUROC\s*0\.880\b|0\.880\s*\/\s*0\.875/);
      expect(txt, `${rel} contains stale HGB AUROC 0.875`).not.toMatch(/AUROC\s*0\.875\b/);
      expect(txt, `${rel} contains stale AUPRC 0.3822`).not.toMatch(/0\.3822|AUPRC\s*0\.382\b/);
      expect(txt, `${rel} contains erroneous PISA n=39`).not.toMatch(/PISA[^\n]*n\s*=\s*39\b/i);
      expect(txt, `${rel} contains MAE 2.84% instead of pp`).not.toMatch(/MAE\s*2\.84%/);
    }
  });

  it("SCI-04: verifies PISA authoritative counts and Study 1/3 exact denominators", () => {
    const pisa = AGGREGATE_EVIDENCE.study2.metrics.pisa_summary;
    expect(pisa.ero_n).toBe(1739);
    expect(pisa.vol_n).toBe(1497);
    expect(pisa.ero_ge_0_20_graded_lt3).toBe("83/563");

    const s1 = AGGREGATE_EVIDENCE.study1.metrics.eval_all_1624;
    expect(s1.raw.mae).toBeCloseTo(3.6267, 4);
    expect(s1.f3_ridge.mae).toBeCloseTo(2.8419, 4);
    expect(s1.f3_ridge.r2).toBeCloseTo(0.8619, 4);

    const k4 = AGGREGATE_EVIDENCE.study3.k3_k4_k5_stability.find((r) => Number(r.k) === 4)!;
    expect(Number(k4.dev_boot50_phi_min_worst)).toBeCloseTo(0.9771, 4);
    expect(Number(k4.dev_internal_temp_phi_min)).toBeCloseTo(0.9837, 4);
    expect(Number(k4.eval_2025_26_phi_min)).toBeCloseTo(0.9872, 4);
  });
});
