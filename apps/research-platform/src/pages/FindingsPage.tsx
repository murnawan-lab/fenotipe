import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { FigureFrame, MetricTile, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import {
  BullsEye17Chart,
  CalibrationCurveChart,
  ConfusionMatrix3x3,
  FactorLoadingHeatmap,
  ForestPlotChart,
  MultiCurveChart,
  ScreeParallelChart,
  TuckerStabilityChart,
} from "@fenotipe/visualization";
import fig44BlandAltmanUrl from "../assets/fig4_4_bland_altman_approved.png?inline";

const VAR_LABELS: Record<string, string> = {
  lvef_primary_pct: "Primary LVEF (%)",
  wmsi_17seg: "WMSI (17 segments)",
  wmsi_spatial_dispersion_sd: "Spatial Wall-Motion Dispersion (SD)",
  wmsi_pm_posteromedial: "Posteromedial-Supporting Wall WMSI",
  lvidd_mm_clean: "LVIDd (mm)",
  lvmi_g_m2_clean: "LVMI (g/m²)",
  rwt_clean: "Relative Wall Thickness (RWT)",
  la_dim_mm_clean: "Left Atrial Dimension (mm)",
  e_e_prime_ratio: "Mitral E/e' Ratio",
  e_a_ratio: "Mitral E/A Ratio",
  dt_ms: "E-Wave Deceleration Time (ms)",
  tapse_cm_clean: "TAPSE (cm)",
  mr_severity_ord: "Ordinal MR Severity (strict)",
  tr_severity_ord: "Ordinal TR Severity (strict)",
};

export function FindingsPage() {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<"c1" | "c2" | "c3">("c1");

  const s1 = AGGREGATE_EVIDENCE.study1;
  const s2 = AGGREGATE_EVIDENCE.study2;
  const s3 = AGGREGATE_EVIDENCE.study3;

  // Reconstruct 3x3 confusion matrices directly from locked JSON
  const { rawMat, ridgeMat } = useMemo(() => {
    const extract = (method: string) =>
      s1.confusion_3band
        .filter((r) => r.method === method)
        .map((r) => [Number(r.pred_lt40), Number(r.pred_40_49), Number(r.pred_ge50)]);
    return { rawMat: extract("RAW_Teichholz"), ridgeMat: extract("F3_Ridge_v3") };
  }, [s1]);

  // Extract 17-segment OR overlay for Component 2 primary cohort MR >= 3
  const segOrOverlay = useMemo(() => {
    const map: Record<string, { or: number; q: number }> = {};
    for (const r of s2.regional_ors_bh_fdr) {
      if (
        r.cohort === "NonRHD_NonValvDx_KnownMR" &&
        r.endpoint === "MR_ge3_Upper_Primary" &&
        r.predictor.startsWith("seg_")
      ) {
        map[r.predictor] = { or: Number(r.adj_or), q: Number(r.q_bh_fdr) };
      }
    }
    return map;
  }, [s2]);

  // Forest plot rows from sensitivity scenarios for posteromedial proxy & mid-inferior segment
  const forestRows = useMemo(() => {
    const niceLabel: Record<string, string> = {
      Primary_Upper_KnownMR: "Primary MR ≥ 3 (Upper bound)",
      Sens_Lower_Compound_KnownMR: "Compound MR Lower Bound",
      Sens_Exclude_Compound_KnownMR: "Exclude Compound MR",
      Sens_NonOrganic_Excluded: "Organic Keyword Excluded",
      Sens_Moderate_Or_Worse_ge2: "MR ≥ 2 (Mild+)",
      Sens_Severe_eq4: "MR = 4 (Severe)",
      Sens_Biplane_Only: "Biplane LVEF Subgroup",
      Sens_Ischemic_CAD_Only: "Ischemic / CAD Subgroup",
    };
    return s2.sensitivities_compound_pisa
      .filter((r) => r.predictor === "wmsi_pm_posteromedial" || r.predictor === "seg_inf_m")
      .slice(0, 10)
      .map((r) => ({
        label: `${r.predictor === "seg_inf_m" ? "Mid-Inf (Seg 10)" : "PM Proxy"} · ${niceLabel[r.scenario] ?? r.scenario}`,
        or: Number(r.adj_or),
        lo: Number(r.ci_lo),
        hi: Number(r.ci_hi),
        highlight: r.predictor === "seg_inf_m" && r.scenario === "Primary_Upper_KnownMR",
      }));
  }, [s2]);

  // Study 3 heatmap rows directly from locked loadings CSV
  const heatmapRows = useMemo(
    () =>
      s3.loadings_and_weights.map((r) => ({
        label: VAR_LABELS[r.variable] ?? r.variable,
        f1: Number(r.varimax_F1_Systolic_RWMA),
        f2: Number(r.varimax_F2_LV_Dilation_Mass),
        f3: Number(r.varimax_F3_Concentric_Remodeling),
        f4: Number(r.varimax_F4_Valve_FillingPressure),
        h2: Number(r.communality_h2),
      })),
    [s3]
  );

  // Study 3 Tucker stability groups across k=3,4,5
  const kStabilityGroups = useMemo(
    () =>
      s3.k3_k4_k5_stability.map((r) => ({
        label: `k = ${r.k} Factors`,
        values: [
          { series: "Bootstrap Mean φ", val: Number(r.dev_boot50_phi_mean), color: "#0F2537" },
          { series: "Internal Split Min φ", val: Number(r.dev_internal_temp_phi_min), color: "#B45309" },
          { series: "Temporal Eval Min φ", val: Number(r.eval_2025_26_phi_min), color: "#0E6B74" },
        ],
      })),
    [s3]
  );

  // Study 3 cross-variable-set Tucker congruence (12 & 16 vs 14)
  const varSetGroups = [
    { label: "F1: Systolic", values: [{ series: "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[0], color: "#0F2537" }, { series: "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[0], color: "#B45309" }] },
    { label: "F2: Dilation", values: [{ series: "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[1], color: "#0F2537" }, { series: "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[1], color: "#B45309" }] },
    { label: "F3: Concentric", values: [{ series: "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[2], color: "#0F2537" }, { series: "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[2], color: "#B45309" }] },
    { label: "F4: Valve/Fill", values: [{ series: "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[3], color: "#0F2537" }, { series: "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[3], color: "#B45309" }] },
  ];

  const basePath = import.meta.env.BASE_URL;

  return (
    <article>
      <SectionHeader
        code={t("SECTION E · EMPIRICAL RESEARCH FINDINGS", "BAGIAN E · HASIL PENELITIAN EMPIRIS")}
        title={t("Locked Empirical Results Across All Three Analytical Components", "Hasil Empiris Terkunci pada Ketiga Komponen Analisis")}
        subtitle={t(
          "Every value, curve, matrix, and negative finding below is sourced directly from FENOTIPE-LOCKED-v3.0-2026-12-26.",
          "Seluruh angka, kurva, matriks, dan temuan negatif di bawah ini bersumber langsung dari FENOTIPE-LOCKED-v3.0-2026-12-26."
        )}
      />

      <div className="fn-tabs" role="tablist" aria-label="Analytical Components">
        <button role="tab" aria-selected={tab === "c1"} className={`fn-tab-btn ${tab === "c1" ? "active" : ""}`} onClick={() => setTab("c1")}>
          {t("Component 1 · LVEF Calibration", "Komponen 1 · Kalibrasi LVEF")}
        </button>
        <button role="tab" aria-selected={tab === "c2"} className={`fn-tab-btn ${tab === "c2" ? "active" : ""}`} onClick={() => setTab("c2")}>
          {t("Component 2 · MR Characterization", "Komponen 2 · Karakterisasi MR")}
        </button>
        <button role="tab" aria-selected={tab === "c3"} className={`fn-tab-btn ${tab === "c3" ? "active" : ""}`} onClick={() => setTab("c3")}>
          {t("Component 3 · Continuous Phenomapping", "Komponen 3 · Fenomapping Kontinu")}
        </button>
      </div>

      {/* ======================== COMPONENT 1 ======================== */}
      {tab === "c1" && (
        <div>
          <div className="fn-metrics-grid">
            <MetricTile label="Raw Teichholz MAE" value="3.63 pp" sublabel="Bias +1.60 pp · LoA width 17.73 pp" accent="slate" />
            <MetricTile label="Ridge Calibrated MAE" value="2.84 pp" sublabel="ΔMAE −0.78 pp (0/1,000 opp-tail boot; res. 0.002)" accent="teal" />
            <MetricTile label="Calibrated Bias & LoA" value="−0.10 pp" sublabel="LoA −7.90 to +7.69 (width 15.59 pp)" accent="navy" />
            <MetricTile label="Companion LVEF < 40%" value="AUROC 0.980" sublabel="AUPRC 0.978 · Brier 0.055 · Thr 0.5162" accent="teal" />
          </div>

          <FigureFrame
            figureId="FIG-E1"
            title={t("LVEF Agreement Before and After Ridge Calibration (Approved Disclosure-Safe Figure)", "Kesepakatan LVEF Sebelum dan Sesudah Kalibrasi (Figur Publikasi Terverifikasi)")}
            population="Temporal Evaluation n = 1,624 (1,504 Tier-1 patient entities)"
            source="FENOTIPE-LOCKED-v3.0-2026-12-26 · Approved static Figure 4.4 (individual scatter coordinates withheld from raw JSON release)"
            explanation={t(
              "Panel A displays uncalibrated Teichholz minus Biplane Simpson; Panel B displays Ridge-calibrated LVEF minus Biplane Simpson on identical vertical scales (−23 to +23 pp). Horizontal dashed/dotted lines mark 95% Bland–Altman limits of agreement (LoA).",
              "Panel A menampilkan Teichholz awal minus Biplane Simpson; Panel B menampilkan model kalibrasi Ridge minus Biplane Simpson pada skala vertikal identik. Garis putus-putus/bertitik menandai batas kesepakatan 95%."
            )}
            interpretation={t(
              "Calibration eliminates positive systematic bias (+1.60 → −0.10 pp) and narrows LoA width by 2.14 pp (17.73 → 15.59 pp), with consistent error reduction across apical RWMA, CAD, and genuinely new database patients (1,559 examinations from 1,445 patients; MAE 3.57 → 2.79 pp).",
              "Kalibrasi menghilangkan bias sistematis positif (+1,60 → −0,10 pp) dan menyempitkan lebar LoA sebesar 2,14 pp (17,73 → 15,59 pp), konsisten pada subkelompok RWMA apikal dan pasien baru murni (1.559 pemeriksaan dari 1.445 pasien; MAE 3,57 → 2,79 pp)."
            )}
            limitations={t(
              "Residual 95% LoA of 15.59 pp remain clinically wide for individual therapeutic cutoffs (e.g., ICD or CRT decisions). Ridge calibration is strictly a research adjustment tool and NEVER replaces direct Biplane Simpson measurement.",
              "Lebar LoA residual 15,59 pp tetap lebar untuk keputusan klinis individual; model kalibrasi tidak pernah menggantikan pengukuran Biplane Simpson langsung."
            )}
          >
            <img src={fig44BlandAltmanUrl} alt="Bland-Altman Agreement Before and After LVEF Calibration" />
          </FigureFrame>

          <FigureFrame
            figureId="FIG-E2"
            title={t("Three-Band LVEF Reclassification Matrices (<40%, 40–<50%, ≥50%)", "Matriks Reklasifikasi Tiga Pita LVEF (<40%, 40–<50%, ≥50%)")}
            population="Temporal Evaluation n = 1,624"
            source="FENOTIPE-LOCKED-v3.0-2026-12-26 · final_v3_table04_s1_3band_confusion_matrix.csv"
            explanation={t(
              "Rows represent Biplane Simpson comparator bands; columns represent predicted bands. Diagonal teal cells indicate exact agreement; amber off-diagonal cells represent discordant classifications.",
              "Baris menunjukkan pita komparator Biplane Simpson; kolom menunjukkan pita prediksi. Sel diagonal hijau menandai kesesuaian tepat; sel luar diagonal kuning menandai reklasifikasi."
            )}
            interpretation={t(
              "Three-band discordance declined from 18.17% (raw Teichholz) to 15.21% (Ridge calibrated), with sensitivity on the <40% band improving substantially while preserving high specificity on ≥50%. Under universal 2021 cutoffs (≤40%/41–49%/≥50%), discordance similarly improved from 20.50% to 16.75%.",
              "Diskordansi tiga pita menurun dari 18,17% menjadi 15,21% (dan dari 20,50% menjadi 16,75% pada batas Universal 2021)."
            )}
          >
            <div className="fn-matrix-grid">
              <ConfusionMatrix3x3 title="Uncalibrated Teichholz vs Biplane" matrix={rawMat} />
              <ConfusionMatrix3x3 title="Ridge Calibrated (α = 1.0) vs Biplane" matrix={ridgeMat} />
            </div>
          </FigureFrame>

          <div className="fn-two-col">
            <section className="fn-panel">
              <h2>{t("Longitudinal Method-Switching Discordance (n = 868 Pairs)", "Diskordansi Pergantian Metode Longitudinal (n = 868 Pasangan)")}</h2>
              <div className="fn-table-scroll">
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th>Method Path</th>
                      <th className="fn-num">n</th>
                      <th className="fn-num">Raw Discordance</th>
                      <th className="fn-num">Post-Calibration Residual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s1.longitudinal_868.map((r) => (
                      <tr key={r.method_path}>
                        <td><code>{r.method_path}</code></td>
                        <td className="fn-num">{r.n_harmonized_before_after}</td>
                        <td className="fn-num">{Number(r.mean_cross_method_discordance).toFixed(2)} pp</td>
                        <td className="fn-num">{Number(r.mean_post_f3_oos_oof_resid_switch).toFixed(2)} pp</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ fontSize: 13 }}>
                {t(
                  "Calibration reduces discordance associated with LVEF method switching (Teichholz→Biplane −2.59 → −0.37 pp; Biplane→Teichholz +3.06 → +0.61 pp), while genuine concurrent biological/clinical change may still occur between serial visits (SC-01).",
                  "Kalibrasi mengurangi diskordansi terkait perpindahan metode LVEF (Teichholz→Biplane −2,59 → −0,37 pp; Biplane→Teichholz +3,06 → +0,61 pp), sementara perubahan klinis sejati tetap dapat berlangsung bersamaan (SC-01)."
                )}
              </p>
            </section>

            <section className="fn-panel">
              <h2>{t("IPW Diagnostic Sensitivity & Subgroup Summary", "Sensitivitas Diagnostik IPW & Ringkasan Subkelompok")}</h2>
              <ul>
                <li><strong>IPW Untrimmed (Target N = 10,404; ESS = 236.7):</strong> Raw MAE 3.00 → Ridge MAE 2.52 pp; 3-band reclassification 11.4% → 8.8%.</li>
                <li><strong>Propensity Separation Warning:</strong> Propensity AUROC = 0.953 yields extreme inverse weights and severe ESS shrinkage (MC-04); interpreted strictly as exploratory diagnostic sensitivity, not causal correction.</li>
                <li><strong>Largest Subgroup Gain:</strong> Mid/apical RWMA and ischemic/CAD subgroups show the largest MAE reduction (up to −1.2 pp), directly validating the geometric ellipsoid-distortion mechanism.</li>
                <li><strong>Negative / Null Subgroups:</strong> Normal-geometry normokinetic scans show minimal bias at baseline, so calibration yields modest incremental gain there.</li>
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* ======================== COMPONENT 2 ======================== */}
      {tab === "c2" && (() => {
        const rowB0 = s2.ablation_fixed_thr.find((r) => r.block === "B0_Global" && r.model === "Logit_L2");
        const rowB5 = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "Logit_L2");
        const rowRf = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "RF");
        const rowHgb = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "HGB");
        const rowB6 = s2.ablation_fixed_thr.find((r) => r.block === "B6_Full_WithReg17" && r.model === "Logit_L2");
        const b0Auroc = Number(rowB0?.auroc ?? 0.7539);
        const b0Auprc = Number(rowB0?.auprc ?? 0.1989);
        const b5Auroc = Number(rowB5?.auroc ?? 0.8863);
        const b5Auprc = Number(rowB5?.auprc ?? 0.379);
        const b5Brier = Number(rowB5?.brier ?? 0.0518);
        const b5Ece = Number(rowB5?.ece ?? 0.0162);
        const rfAuroc = Number(rowRf?.auroc ?? 0.8891);
        const hgbAuroc = Number(rowHgb?.auroc ?? 0.8812);
        const b6Auroc = Number(rowB6?.auroc ?? 0.8812);
        return (
        <div>
          <div className="fn-metrics-grid">
            <MetricTile label="4 Global Indices (B0 L2)" value={`AUROC ${b0Auroc.toFixed(4)}`} sublabel={`AUPRC ${b0Auprc.toFixed(4)} · Brier 0.0593`} accent="slate" />
            <MetricTile label="Multidomain L2 (Primary B5)" value={`AUROC ${b5Auroc.toFixed(4)}`} sublabel={`95% CI [0.8650, 0.9058] · AUPRC ${b5Auprc.toFixed(4)} · Δ+0.1324`} accent="teal" />
            <MetricTile label="Nonlinear ML (RF / HGB)" value={`${rfAuroc.toFixed(4)} / ${hgbAuroc.toFixed(4)}`} sublabel="No statistically discernible gain over L2 (p = 0.600 / 0.358; not equivalence)" accent="amber" />
            <MetricTile label="Mid-Inferior / PM Proxy" value="OR 1.462 / 1.450" sublabel="BH-FDR q = 0.0166 (sig.) / q = 0.0504 (borderline)" accent="navy" />
          </div>

          <div className="fn-two-col">
            <FigureFrame
              figureId="FIG-E3"
              title={t("ROC Discrimination Comparison for Cross-Sectional MR ≥ 3", "Perbandingan Kurva ROC Karakterisasi MR ≥ 3")}
              population="Temporal Evaluation n = 2,900 examinations (199 MR ≥ 3 events; 6.86%)"
              source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s2_ablation_fixed_dev_thr.csv & binned aggregate operating points"
              explanation={t(
                "Compares four conventional global indices (dashed slate) against the 19-feature multidomain L2 logistic regression (solid teal), Random Forest (navy), and HistGradientBoosting (amber)—all using zero MR-defining features.",
                "Membandingkan empat indeks global konvensional (abu-abu putus-putus) terhadap regresi logistik L2 multidomain (hijau padat), Random Forest, dan HistGradientBoosting tanpa variabel pendefinisi MR."
              )}
              interpretation={t(
                `Multidomain integration yields a +0.1324 AUROC improvement over global indices (0/1,000 opposite-tail bootstrap draws; empirical resolution 0.002). Neither Random Forest (AUROC ${rfAuroc.toFixed(4)}; Δ+0.0028, 95% CI −0.0075 to +0.0130, p = 0.600) nor HistGradientBoosting (AUROC ${hgbAuroc.toFixed(4)}; Δ−0.0051, 95% CI −0.0158 to +0.0056, p = 0.358) showed statistically discernible improvement over L2 logistic regression (nonsignificant differences do not prove equivalence).`,
                `Integrasi multidomain meningkatkan AUROC +0,1324 dibandingkan empat indeks global (0/1.000 ulangan ekor berlawanan; resolusi empiris 0,002). Baik Random Forest (AUROC 0,8891; IK 95% selisih −0,0075 hingga +0,0130; p = 0,600) maupun HistGradientBoosting (AUROC 0,8812; IK 95% selisih −0,0158 hingga +0,0056; p = 0,358) tidak menunjukkan peningkatan bermakna secara statistik dibanding regresi logistik L2 (perbedaan tidak bermakna tidak membuktikan kesetaraan).`
              )}
            >
              <MultiCurveChart
                kind="roc"
                series={[
                  { name: "Multidomain L2 (B5, C=0.03)", color: "#0E6B74", metricLabel: `AUROC ${b5Auroc.toFixed(4)}`, points: s2.aggregate_curves.b5_l2.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                  { name: "Random Forest (B5)", color: "#0F2537", dashed: true, metricLabel: `AUROC ${rfAuroc.toFixed(4)}`, points: s2.aggregate_curves.b5_rf.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                  { name: "HistGradientBoosting (B5)", color: "#B45309", dashed: true, metricLabel: `AUROC ${hgbAuroc.toFixed(4)}`, points: s2.aggregate_curves.b5_hgb.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                  { name: "4 Global Indices (B0)", color: "#64748B", dashed: true, metricLabel: `AUROC ${b0Auroc.toFixed(4)}`, points: s2.aggregate_curves.b0_l2.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                ]}
              />
            </FigureFrame>

            <FigureFrame
              figureId="FIG-E4"
              title={t("Precision–Recall & Decile Calibration (Multidomain L2)", "Kurva Presisi–Sensitivitas & Kalibrasi Desil (L2 Multidomain)")}
              population="Temporal Evaluation n = 2,900 examinations · Prevalence 6.86%"
              source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s2_ablation_fixed_dev_thr.csv & decile-binned aggregate calibration"
              explanation={t(
                `Top: Precision–Recall curves relative to baseline 6.86% prevalence. Bottom: Decile-binned predicted vs observed MR ≥ 3 probability for the selected L2 model (Brier = ${b5Brier.toFixed(4)}, ECE = ${b5Ece.toFixed(4)}, calibration slope = 1.059, intercept = 0.175).`,
                `Atas: Kurva PR terhadap prevalensi dasar 6,86%. Bawah: Kalibrasi desil probabilitas prediksi vs teramati untuk model L2 terpilih (Brier = 0,0518; ECE = 0,0162; kemiringan kalibrasi = 1,059; intersep = 0,175).`
              )}
              interpretation={t(
                `AUPRC nearly doubles from ${b0Auprc.toFixed(4)} (four global indices) to ${b5Auprc.toFixed(4)} (multidomain L2, 95% CI [0.3138, 0.4536]), while decile probabilities closely track observed rates across the risk spectrum.`,
                `AUPRC meningkat hampir dua kali lipat dari 0,1989 menjadi 0,3790 (IK 95% [0,3138; 0,4536]) dengan kalibrasi desil yang selaras.`
              )}
            >
              <MultiCurveChart
                kind="pr"
                baselineY={199 / 2900}
                series={[
                  { name: "Multidomain L2 (B5)", color: "#0E6B74", metricLabel: `AUPRC ${b5Auprc.toFixed(4)}`, points: s2.aggregate_curves.b5_l2.pr.map((p) => ({ x: p.recall, y: p.precision })) },
                  { name: "4 Global Indices (B0)", color: "#64748B", dashed: true, metricLabel: `AUPRC ${b0Auprc.toFixed(4)}`, points: s2.aggregate_curves.b0_l2.pr.map((p) => ({ x: p.recall, y: p.precision })) },
                ]}
              />
              <CalibrationCurveChart bins={s2.aggregate_curves.b5_l2.calibration} maxAxis={0.45} />
            </FigureFrame>
          </div>

          <FigureFrame
            figureId="FIG-E5"
            title={t("Interactive 17-Segment Regional Association Map with Cross-Sectional MR ≥ 3", "Peta Interaktif Asosiasi Regional 17 Segmen terhadap MR ≥ 3")}
            population="Primary Non-RHD/Non-Primary-Valvular Cohort (n = 8,399 complete-case regression examinations out of 8,732 eligible)"
            source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s2_regional_ors_all_tests_bh_fdr.csv (126/126 converged; 0 separation)"
            explanation={t(
              "Hover over any segment to view adjusted odds ratio (per +1 score unit, adjusted for age, sex, LVEF, WMSI, LV geometry, LA, AF, Doppler, TR, RV) and BH-FDR q-value. Amber outlines denote the four posteromedial-supporting wall segments (Segs 4, 5, 10, 11).",
              "Arahkan kursor ke segmen mana pun untuk melihat OR tersesuaikan dan nilai q BH-FDR. Garis kuning menandai empat segmen penyangga dinding posteromedial (Segmen 4, 5, 10, 11)."
            )}
            interpretation={t(
              `Mid-inferior segment (Seg 10) survived BH-FDR multiplicity correction (OR 1.462, q = 0.0166), whereas the composite posteromedial-supporting wall proxy was borderline after FDR adjustment (OR 1.450, raw p = 0.0126, q = 0.0504). Adding all 17 individual regional segments to the multidomain classifier (B6, 40 features) did not improve discrimination compared with B5 (AUROC ${b6Auroc.toFixed(4)} vs ${b5Auroc.toFixed(4)}; difference −0.0051; bootstrap 95% CI −0.0105 to +0.0010; p = 0.114). In a separate diagnosis-only atrial fibrillation sensitivity analysis (B5_DxOnlyAF_NoKes vs B5), discrimination remained virtually unchanged (AUROC 0.8863 vs 0.8863; bootstrap 95% CI −0.0000 to +0.0001; p = 0.390).`,
              `Segmen inferior tengah (Seg 10) tetap signifikan pascakoreksi BH-FDR (OR 1,462; q = 0,0166), sedangkan proksi gabungan dinding penyangga posteromedial berada di ambang batas (OR 1,450; p mentah = 0,0126; q = 0,0504). Penambahan seluruh 17 segmen gerak dinding regional ke model multidomain (B6, 40 fitur) tidak meningkatkan diskriminasi dibanding B5 (AUROC 0,8812 vs 0,8863; selisih −0,0051; IK 95% bootstrap −0,0105 hingga +0,0010; p = 0,114). Secara terpisah, pada uji sensitivitas fibrilasi atrium berbasis diagnosis klinis saja (B5_DxOnlyAF_NoKes vs B5), diskriminasi tidak berubah bermakna (AUROC 0,8863 vs 0,8863; IK 95% bootstrap −0,0000 hingga +0,0001; p = 0,390).`
            )}
            limitations={t(
              "Segment wall-motion scores are anatomical proxies, NOT direct measurements of papillary muscle contractility. Associations are cross-sectional and non-causal.",
              "Skor gerak dinding merupakan proksi anatomis, bukan pengukuran langsung kontraktilitas otot papilaris; asosiasi bersifat lintas-seksional non-kausal."
            )}
          >
            <BullsEye17Chart mode="mr-association" orOverlay={segOrOverlay} locale={locale} />
          </FigureFrame>

          <FigureFrame
            figureId="FIG-E6"
            title={t("Sensitivity Forest Plot: Posteromedial Proxy & Mid-Inferior Segment Across Definitions", "Forest Plot Sensitivitas Proksi Posteromedial & Segmen Inferior Tengah")}
            population="Primary & sensitivity cohorts (compound lower/excluded, non-organic, Biplane, CAD)"
            source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s2_sensitivities_compound_and_pisa.csv"
            explanation={t(
              "Horizontal bars represent 95% confidence intervals around adjusted OR per +1 unit wall-motion score relative to the null reference line (OR = 1.00).",
              "Garis horizontal menampilkan interval kepercayaan 95% OR tersesuaikan per +1 unit skor relatif terhadap garis nol (OR = 1,00)."
            )}
            interpretation={t(
              "Directionality remains positive across compound-grade, organic-keyword-excluded, and Biplane sensitivities, while attenuating in severe MR = 4 and demonstrating substantial PISA-vs-ordinal discordance (83/563 with EROA ≥ 0.20 cm² graded < MR 3; 30/101 with EROA ≥ 0.40 cm² graded < MR 4; Spearman ρ = 0.755 across n = 1,739 EROA exams; RegVol Spearman ρ = 0.723 across n = 1,497 exams; adjusted PISA regressions n = 1,727 and n = 1,489).",
              "Arah asosiasi tetap positif lintas skenario sensitivitas utama namun melemah pada MR berat = 4, dengan diskordansi nyata antara PISA dan derajat ordinal (83/563 EROA ≥ 0,20 cm² berderajat < MR 3; 30/101 EROA ≥ 0,40 cm² berderajat < MR 4; Spearman ρ = 0,755 pada n = 1.739 pemeriksaan EROA; RegVol ρ = 0,723 pada n = 1.497 pemeriksaan; regresi PISA tersesuaikan n = 1.727 dan n = 1.489)."
            )}
          >
            <ForestPlotChart rows={forestRows} />
          </FigureFrame>

          <section className="fn-panel">
            <h2>{t("Cumulative Threshold Slope Heterogeneity Test (Development Complete-Case n = 5,577)", "Uji Kesetaraan Kemiringan Lintas Empat Ambang Kumulatif MR (n = 5.577)")}</h2>
            <p>
              {t(
                "Five of nine clinical covariates violated the proportional-odds assumption (clustered robust Wald χ², df = 3; LVEF Wald χ² = 36.60, p < 0.0001; LA dimension Wald χ² = 33.11, p < 0.0001; LVIDd p = 0.00082; Age p = 0.01605; WMSI p = 0.04459), indicating that a single pooled proportional-odds model is inappropriate across the MR severity spectrum (NC-01 corrected parametric Wald probabilities).",
                "Lima dari sembilan kovariat melanggar asumsi peluang proporsional (uji Wald χ² robust tertumpuk df = 3: LVEF p < 0,0001; LA p < 0,0001; LVIDd p = 0,00082; usia p = 0,01605; WMSI p = 0,04459), menunjukkan bahwa model peluang proporsional tergabung tunggal tidak tepat."
              )}
            </p>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>Covariate</th>
                    <th className="fn-num">OR MR≥1</th>
                    <th className="fn-num">OR MR≥2</th>
                    <th className="fn-num">OR MR≥3</th>
                    <th className="fn-num">OR MR=4</th>
                    <th className="fn-num">Wald χ²</th>
                    <th className="fn-num">Parametric p</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {s2.cumulative_slope_test.map((r) => {
                    const pv = Number(r.p_slope_heterogeneity);
                    return (
                      <tr key={r.predictor}>
                        <td><code>{r.predictor}</code></td>
                        <td className="fn-num">{Number(r.or_ge1).toFixed(3)}</td>
                        <td className="fn-num">{Number(r.or_ge2).toFixed(3)}</td>
                        <td className="fn-num">{Number(r.or_ge3).toFixed(3)}</td>
                        <td className="fn-num">{Number(r.or_eq4).toFixed(3)}</td>
                        <td className="fn-num">{Number(r.sandwich_wald_chi2_df3).toFixed(2)}</td>
                        <td className="fn-num">{pv < 0.0001 ? "< 0.0001" : pv.toFixed(5)}</td>
                        <td>{r.po_assumption_status === "SLOPE_HETEROGENEOUS_DO_NOT_POOL" ? "Heterogeneous" : "Compatible"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        );
      })()}

      {/* ======================== COMPONENT 3 ======================== */}
      {tab === "c3" && (
        <div>
          <div className="fn-metrics-grid">
            <MetricTile label="Complete-Case Cohort" value="N = 7,061" sublabel="4,533 dev (2019–2024) · 2,528 eval (2025–2026)" accent="navy" />
            <MetricTile label="Bootstrap & Temporal φ" value="0.977 / 0.987" sublabel="Minimum Tucker congruence across all 4 axes" accent="teal" />
            <MetricTile label="Clustering Diagnostic" value="Hopkins 0.601" sublabel="Gaussian null (silhouette 0.372; ARI 0.589) → Continuous!" accent="amber" />
            <MetricTile label="Promax Max |φ_ij|" value="0.6239" sublabel="Oblique correlation confirms shared physiological coupling" accent="slate" />
          </div>

          <FigureFrame
            figureId="FIG-E7"
            title={t("Factor Loading Matrix and Communalities (Oriented 4-Factor Varimax)", "Matriks Muatan dan Komunalitas Empat Faktor Ekokardiografi")}
            population="Development Complete-Case Cohort n = 4,533 (14 core indicators)"
            source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s3_loadings_and_authoritative_weights.csv"
            explanation={t(
              "Teal cells denote positive loadings; amber cells denote negative loadings; asterisks (*) highlight dominant loadings (|loading| ≥ 0.40). Right column displays communality (h² = proportion of variance shared with the four factors).",
              "Sel hijau menandai muatan positif; sel kuning menandai muatan negatif; tanda (*) menyoroti muatan dominan (|muatan| ≥ 0,40). Kolom kanan menampilkan komunalitas (h²)."
            )}
            interpretation={t(
              "Simple, clinically coherent structure emerges cleanly: F1 captures systolic dysfunction & RWMA (WMSI +0.939, LVEF −0.815), F2 captures LV dilation & mass (LVMI +0.826, LVIDd +0.727), F3 captures concentric remodeling (RWT +0.877, LVIDd −0.521), and F4 captures valvular regurgitation & filling (E/e' +0.517, TR +0.511, E/A +0.494, MR +0.481). Low communalities on TAPSE (0.156) and DT (0.099) indicate substantial unique variance requiring separate clinical interpretation.",
              "Struktur sederhana dan bermakna klinis terbentuk tegas pada F1–F4. Komunalitas rendah pada TAPSE (0,156) dan waktu deselerasi E (0,099) menegaskan perlunya pembacaan terpisah di luar skor faktor."
            )}
          >
            <FactorLoadingHeatmap rows={heatmapRows} />
          </FigureFrame>

          <div className="fn-two-col">
            <FigureFrame
              figureId="FIG-E8"
              title={t("Scree Plot and Horn Parallel Analysis (14 Core Parameters)", "Plot Scree dan Analisis Paralel Horn (14 Parameter Inti)")}
              population="Development n = 4,533 (200 Monte Carlo permutations, 95th percentile)"
              source="FENOTIPE-LOCKED-v3.0-2026-12-26 · scree_parallel_14"
              explanation={t(
                "Observed correlation-matrix eigenvalues (solid navy) compared against 95th-percentile random Gaussian eigenvalues (dashed amber). Exactly four components exceed the parallel-analysis threshold (λ₄ = 1.162 vs Horn 1.059; λ₅ = 0.904 < Horn 1.045).",
                "Nilai eigen teramati (biru padat) dibandingkan persentil ke-95 analisis paralel Horn (kuning putus-putus). Tepat empat komponen melampaui ambang Horn (λ₄ = 1,162 vs Horn 1,059; λ₅ = 0,904 < Horn 1,045)."
              )}
              interpretation={t(
                "Four-factor retention balances Horn parallel analysis, bootstrap stability (min φ = 0.977), internal temporal stability (min φ = 0.984), temporal holdout stability (min φ = 0.987), and clinical interpretability—while honestly noting that k = 3 had marginally higher temporal congruence (0.990) and k = 5 had lower AIC/BIC.",
                "Retensi empat faktor memadukan analisis paralel Horn, stabilitas bootstrap (0,977), stabilitas temporal internal (0,984), stabilitas evaluasi temporal (0,987), dan interpretabilitas klinis, dengan pengakuan jujur bahwa k = 3 sedikit lebih tinggi pada kongruensi temporal (0,990) dan k = 5 memiliki AIC/BIC lebih rendah."
              )}
            >
              <ScreeParallelChart data={s3.scree_parallel_14} />
            </FigureFrame>

            <FigureFrame
              figureId="FIG-E9"
              title={t("Factor Stability Across k = 3–5 Solutions & 12/16-Variable Sensitivities", "Stabilitas Faktor Lintas k = 3–5 & Sensitivitas Himpunan 12/16 Parameter")}
              population="Dev n = 4,533 · Eval n = 2,528 · VARS_12 N = 7,163 · VARS_16 (+AR/MS) N = 976"
              source="FENOTIPE-LOCKED-v3.0-2026-12-26 · v3_s3_k3_k4_k5_stability_comparison.csv"
              explanation={t(
                "Top: Minimum Tucker congruence φ across k = 3, 4, 5 solutions. Bottom: Congruence of each axis when dropping valves (12 vars, N = 7,163) or adding AR & MS severity grades (16 vars, N = 976).",
                "Atas: Kongruensi Tucker minimum untuk k = 3, 4, 5. Bawah: Kongruensi tiap sumbu lintas 12 parameter tanpa katup dan 16 parameter (+AR & MS)."
              )}
              interpretation={t(
                "Removing valve variables yields very high congruence within the evaluated cohort (φ = 0.943–1.000). Restricting to the 16-variable subsample (+AR & MS, N = 976) preserves F1–F3 (φ ≥ 0.970) while shifting F4 (φ = 0.691), potentially related to subsample composition differences without claiming a proven single causal mechanism (SC-03/SC-04).",
                "Penghilangan katup menunjukkan kongruensi sangat tinggi (φ = 0,943–1,000); pada subsampel 16 parameter (+AR & MS, N = 976), F1–F3 tetap ajek sementara F4 bergeser (φ = 0,691) yang berpotensi berkaitan dengan komposisi subsampel."
              )}
            >
              <TuckerStabilityChart groups={kStabilityGroups} />
              <TuckerStabilityChart groups={varSetGroups} />
            </FigureFrame>
          </div>

          <section className="fn-panel">
            <h2>{t("Leak-Free Clinical Target Discrimination & PCA Comparison (Negative Findings Preserved)", "Diskriminasi Target Klinis Bebas Kebocoran Langsung & Perbandingan PCA")}</h2>
            <p>
              {t(
                "To reduce direct target-leakage risk, target-defining indicators were excluded before factor/PCA scoring (residual diagnostic incorporation bias remains possible; SC-02). While 4-factor Varimax outperformed LVEF+WMSI alone across HHD, RHD/Valvular, and MR ≥ 3 targets, 4-component PCA achieved slightly higher AUROC on several targets—demonstrating that Varimax EFA is chosen for latent-structure interpretability and rotational stability rather than universal AUROC superiority. Rare pure-clinical AF (27 dev / 32 eval events) performed near chance (AUROC 0.4414) and showed sensitivity to logistic solver stopping tolerance (MC-03).",
                "Untuk mengurangi risiko kebocoran langsung, indikator pendefinisi target dikeluarkan (bias inkorporasi diagnostik residual tetap dimungkinkan; SC-02). Empat faktor Varimax mengungguli LVEF+WMSI pada beberapa target, namun PCA 4 komponen sedikit lebih tinggi pada sebagian target sehingga pemilihan EFA bertumpu pada interpretabilitas struktur laten. Target langka FA klinis murni mendekati acak (AUROC 0,4414)."
              )}
            </p>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>Clinical Target (Exclusion Set)</th>
                    <th className="fn-num">Eval Events</th>
                    <th className="fn-num">LVEF+WMSI Eval AUROC</th>
                    <th className="fn-num">PCA-4 Eval AUROC</th>
                    <th className="fn-num">Varimax-4 Eval AUROC</th>
                  </tr>
                </thead>
                <tbody>
                  {s3.leakfree_targets.map((r) => (
                    <tr key={`${r.target}_${r.feature_set}`}>
                      <td><code>{r.target}</code> ({r.feature_set})</td>
                      <td className="fn-num">{r.eval_events}</td>
                      <td className="fn-num">{Number(r.eval_LVEF_WMSI_2).toFixed(4)}</td>
                      <td className="fn-num">{Number(r.eval_PCA_4).toFixed(4)}</td>
                      <td className="fn-num"><strong>{Number(r.eval_Varimax_4).toFixed(4)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </article>
  );
}
