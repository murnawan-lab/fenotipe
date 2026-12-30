import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { LOCKED_MODELS } from "@fenotipe/scientific-engine";
import {
  formatLocaleInt,
  formatLocaleNumber,
  formatLongitudinalPath,
  formatScenarioLabel,
  formatSubgroupLabel,
  formatTargetLabel,
  getClinicalParamLabel,
} from "@fenotipe/data-schema";
import { FigureFrame, MetricTile, PageToc, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import {
  BullsEye17Chart,
  CalibrationCurveChart,
  CalibrationDecileScatterChart,
  ClinicalTargetDiscriminationChart,
  CommunalityBarChart,
  ConfusionMatrix3x3,
  FactorLoadingHeatmap,
  ForestPlotChart,
  FourDimensionPhenotypeDiagram,
  MultiCurveChart,
  ScreeParallelChart,
  SubgroupMaeComparisonChart,
  TuckerStabilityChart,
} from "@fenotipe/visualization";
import fig44BlandAltmanEnUrl from "../assets/fig4_4_bland_altman_en.png?inline";
import fig44BlandAltmanIdUrl from "../assets/fig4_4_bland_altman_id.png?inline";
import figS1ScatterEnUrl from "../assets/fig_s1_scatter_en.png?inline";
import figS1ScatterIdUrl from "../assets/fig_s1_scatter_id.png?inline";

export function FindingsPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const [tab, setTab] = useState<"c1" | "c2" | "c3">("c1");

  const s1 = AGGREGATE_EVIDENCE.study1;
  const s2 = AGGREGATE_EVIDENCE.study2;
  const s3 = AGGREGATE_EVIDENCE.study3;
  const s1Eval = s1.metrics.eval_all_1624;
  const s1New = s1.metrics.eval_genuinely_new_db;
  const s1Bin = s1.metrics.binary_lt40_fixed_dev_oof_thr;
  const s1Ipw = s1.metrics.ipw_corrected;

  const { rawMat, ridgeMat } = useMemo(() => {
    const extract = (method: string) =>
      s1.confusion_3band
        .filter((r) => r.method === method)
        .map((r) => [Number(r.pred_lt40), Number(r.pred_40_49), Number(r.pred_ge50)]);
    return { rawMat: extract("RAW_Teichholz"), ridgeMat: extract("F3_Ridge_v3") };
  }, [s1]);

  const s1SubgroupChartRows = useMemo(() => {
    const pick = new Set([
      "PLAX_normal_RWMA+",
      "Apical_predominant",
      "Diffuse_or_Mid",
      "Basal_predominant",
      "No_RWMA",
      "WMSI_lt12_or_Missing",
      "Biplane<40",
      "Biplane_40_49",
      "Biplane>=50",
      "Genuinely_New_Full_DB",
    ]);
    return s1.subgroups
      .filter((r) => pick.has(r.subgroup))
      .map((r) => ({
        label: formatSubgroupLabel(r.group_type, r.subgroup, locale).name,
        rawMae: Number(r.raw_mae),
        calMae: Number(r.f3_mae),
        n: Number(r.n),
      }));
  }, [s1, locale]);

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

  const forestRows = useMemo(() => {
    return s2.sensitivities_compound_pisa
      .filter((r) => r.predictor === "wmsi_pm_posteromedial" || r.predictor === "seg_inf_m")
      .slice(0, 12)
      .map((r) => ({
        label: `${r.predictor === "seg_inf_m" ? t("Seg. 10 (Mid-Inf)", "Seg. 10 (Inf. Tengah)") : t("PM Wall Index", "Indeks Dinding PM")} · ${formatScenarioLabel(r.scenario, locale)}`,
        or: Number(r.adj_or),
        lo: Number(r.ci_lo),
        hi: Number(r.ci_hi),
        highlight: r.predictor === "seg_inf_m" && r.scenario === "Primary_Upper_KnownMR",
      }));
  }, [s2, locale, t]);

  // Use exact locked EFA loadings so FindingsPage and Workstation M06 agree identically to 3 decimal places
  const efaModel = LOCKED_MODELS.study3OrientedEfa;
  const heatmapRows = useMemo(
    () =>
      efaModel.features.map((feat, i) => ({
        label: getClinicalParamLabel(feat, locale, { short: true, includeUnit: true }),
        f1: efaModel.loadings_oriented[i][0],
        f2: efaModel.loadings_oriented[i][1],
        f3: efaModel.loadings_oriented[i][2],
        f4: efaModel.loadings_oriented[i][3],
        h2: efaModel.communalities[i],
      })),
    [efaModel, locale],
  );

  const kStabilityGroups = useMemo(
    () =>
      s3.k3_k4_k5_stability.map((r) => ({
        label: isId ? `k = ${r.k} Faktor` : `k = ${r.k} Factors`,
        values: [
          { series: isId ? "Rerata Bootstrap φ" : "Bootstrap Mean φ", val: Number(r.dev_boot50_phi_mean), color: "#0F2537" },
          { series: isId ? "Belah Internal Min φ" : "Internal Split Min φ", val: Number(r.dev_internal_temp_phi_min), color: "#B45309" },
          { series: isId ? "Evaluasi Temporal Min φ" : "Temporal Eval Min φ", val: Number(r.eval_2025_26_phi_min), color: "#0E6B74" },
        ],
      })),
    [s3, isId],
  );

  const varSetGroups = useMemo(
    () => [
      {
        label: isId ? "F1: Sistolik" : "F1: Systolic",
        values: [
          { series: isId ? "14 vs 12 (Tanpa Katup, N=7.163)" : "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[0], color: "#0F2537" },
          { series: isId ? "14 vs 16 (+AR/MS, N=976)" : "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[0], color: "#B45309" },
        ],
      },
      {
        label: isId ? "F2: Dilatasi LV" : "F2: LV Dilation",
        values: [
          { series: isId ? "14 vs 12 (Tanpa Katup, N=7.163)" : "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[1], color: "#0F2537" },
          { series: isId ? "14 vs 16 (+AR/MS, N=976)" : "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[1], color: "#B45309" },
        ],
      },
      {
        label: isId ? "F3: Konsentrik" : "F3: Concentric",
        values: [
          { series: isId ? "14 vs 12 (Tanpa Katup, N=7.163)" : "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[2], color: "#0F2537" },
          { series: isId ? "14 vs 16 (+AR/MS, N=976)" : "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[2], color: "#B45309" },
        ],
      },
      {
        label: isId ? "F4: Katup/Pengisian" : "F4: Valve/Filling",
        values: [
          { series: isId ? "14 vs 12 (Tanpa Katup, N=7.163)" : "14 vs 12 (No Valve, N=7,163)", val: s3.metrics.congruence_vars14_vs_vars12_overlap[3], color: "#0F2537" },
          { series: isId ? "14 vs 16 (+AR/MS, N=976)" : "14 vs 16 (+AR/MS, N=976)", val: s3.metrics.congruence_vars14_vs_vars16_overlap[3], color: "#B45309" },
        ],
      },
    ],
    [s3, isId],
  );

  const s3TargetChartRows = useMemo(
    () =>
      s3.leakfree_targets.map((r) => {
        const lbl = formatTargetLabel(r.target, r.feature_set, locale);
        return {
          label: lbl.targetName.length > 36 ? `${lbl.targetName.slice(0, 35)}…` : lbl.targetName,
          base: Number(r.eval_LVEF_WMSI_2),
          pca: Number(r.eval_PCA_4),
          efa: Number(r.eval_Varimax_4),
        };
      }),
    [s3, locale],
  );

  const c1Toc = [
    { id: "c1-summary", label: t("Summary & Aim", "Ringkasan & Tujuan") },
    { id: "c1-primary", label: t("Agreement & Scatter", "Kesepakatan & Sebaran") },
    { id: "c1-class", label: t("Reclassification & <40%", "Reklasifikasi & <40%") },
    { id: "c1-subgroups", label: t("Subgroups, Longitudinal & IPW", "Subkelompok, Longitudinal & IPW") },
    { id: "c1-limits", label: t("Negative Findings & Limits", "Temuan Negatif & Keterbatasan") },
  ];

  const c2Toc = [
    { id: "c2-summary", label: t("Summary & Aim", "Ringkasan & Tujuan") },
    { id: "c2-models", label: t("Model Comparison & Curves", "Perbandingan Model & Kurva") },
    { id: "c2-regional", label: t("17-Segment Regional ORs", "Asosiasi Regional 17 Segmen") },
    { id: "c2-sens", label: t("Sensitivities, PISA & Slopes", "Sensitivitas, PISA & Kemiringan") },
    { id: "c2-limits", label: t("Negative Findings & Limits", "Temuan Negatif & Keterbatasan") },
  ];

  const c3Toc = [
    { id: "c3-summary", label: t("Summary & Four Axes", "Ringkasan & Empat Dimensi") },
    { id: "c3-loadings", label: t("Loadings & Communalities", "Muatan & Komunalitas") },
    { id: "c3-stability", label: t("Parallel Analysis & Stability", "Analisis Paralel & Stabilitas") },
    { id: "c3-targets", label: t("Clustering & Clinical Targets", "Klasterisasi & Target Klinis") },
    { id: "c3-limits", label: t("Negative Findings & Limits", "Temuan Negatif & Keterbatasan") },
  ];

  const formatS2ModelRow = (block: string, model: string) => {
    const bMap: Record<string, { en: string; id: string }> = {
      B0_Global: { en: "Four Conventional Global Indices (4 params)", id: "Empat Indeks Global Konvensional (4 parameter)" },
      B5_Full_NoReg17: { en: "Multidomain Model — Primary (19 params, zero MR inputs)", id: "Model Multidomain Utama (19 parameter, nol fitur MR)" },
      B5_DxOnlyAF_NoKes: { en: "Multidomain Sensitivity — Diagnosis-Only AF (19 params)", id: "Sensitivitas Multidomain — FA Diagnosis Klinis Saja (19 parameter)" },
      B6_Full_WithReg17: { en: "Multidomain + All 17 Individual Segments (40 params)", id: "Multidomain + Seluruh 17 Segmen Individual (40 parameter)" },
    };
    const mMap: Record<string, { en: string; id: string }> = {
      Logit_L2: { en: "L2 Logistic Regression", id: "Regresi Logistik L2" },
      RF: { en: "Random Forest", id: "Random Forest" },
      HGB: { en: "Histogram Gradient Boosting", id: "Histogram Gradient Boosting" },
    };
    return {
      blockName: bMap[block]?.[locale] ?? block,
      algoName: mMap[model]?.[locale] ?? model,
    };
  };

  return (
    <article>
      <SectionHeader
        code={t("SECTION E · EMPIRICAL RESEARCH FINDINGS", "BAGIAN E · HASIL PENELITIAN")}
        title={t("Comprehensive Empirical Results Across the Three Analytical Components", "Hasil Penelitian Empiris Komprehensif pada Ketiga Komponen Analisis")}
        subtitle={t(
          "All results presented in this section originate from the final doctoral dissertation analysis. Primary findings, sensitivity and subgroup analyses, negative findings, and study limitations are presented together to support transparent scientific interpretation.",
          "Seluruh hasil yang disajikan pada bagian ini berasal dari analisis final penelitian disertasi. Penyajian mencakup hasil utama, analisis sensitivitas dan subkelompok, temuan negatif, serta keterbatasan penelitian agar interpretasi ilmiah dapat dilakukan secara menyeluruh dan transparan.",
        )}
      />

      <div className="fn-tabs" role="tablist" aria-label={t("Analytical Components", "Komponen Analisis")}>
        <button role="tab" type="button" aria-selected={tab === "c1"} className={`fn-tab-btn ${tab === "c1" ? "active" : ""}`} onClick={() => setTab("c1")}>
          {t("Component I · LVEF Calibration", "Komponen I · Kalibrasi LVEF")}
        </button>
        <button role="tab" type="button" aria-selected={tab === "c2"} className={`fn-tab-btn ${tab === "c2" ? "active" : ""}`} onClick={() => setTab("c2")}>
          {t("Component II · MR Characterization", "Komponen II · Karakterisasi MR")}
        </button>
        <button role="tab" type="button" aria-selected={tab === "c3"} className={`fn-tab-btn ${tab === "c3" ? "active" : ""}`} onClick={() => setTab("c3")}>
          {t("Component III · Continuous Phenomapping", "Komponen III · Fenomapping Kontinu")}
        </button>
      </div>

      {/* ======================== COMPONENT I ======================== */}
      {tab === "c1" && (
        <div>
          <PageToc items={c1Toc} label={t("Component I sections", "Navigasi Komponen I")} />

          <section id="c1-summary" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 1 · Summary of Primary Findings", "Ringkasan Hasil Utama")}</span>
            <h2>{t("Component I: Calibration of Linear Teichholz LVEF Against Biplane Simpson", "Komponen I: Kalibrasi LVEF Metode Teichholz terhadap Biplane Simpson")}</h2>
            <p>
              <strong>{t("Scientific Question & Objective:", "Pertanyaan Ilmiah & Tujuan:")}</strong>{" "}
              {t(
                "To determine whether incorporating left ventricular geometry and 17-segment regional wall-motion parameters reduces systematic overestimation and measurement discordance between linear Teichholz LVEF and volumetric Biplane Simpson LVEF.",
                "Menilai apakah integrasi geometri ventrikel kiri dan parameter gerak dinding regional 17 segmen mampu menurunkan kelebihan taksir sistematis serta diskordansi pengukuran antara LVEF linear Teichholz dan volumetrik Biplane Simpson.",
              )}
            </p>
            <p>
              <strong>{t("Analytic Population & Method:", "Populasi Analitik & Metode:")}</strong>{" "}
              {t(
                "Adult Tier-1 paired Teichholz–Biplane cohort totaling 3,793 examinations (2,169 development examinations from 1,976 patients in 2019–2024; 1,624 temporal evaluation examinations from 1,504 separate patients in 2025–2026), modeled with 14-parameter Ridge regression (α = 1.0) and companion L2 logistic regression for Biplane LVEF < 40% (C = 3.0; frozen threshold 0.5162).",
                "Kohort dewasa Tier-1 berpasangan Teichholz–Biplane sebanyak 3.793 pemeriksaan (2.169 pemeriksaan pengembangan dari 1.976 pasien periode 2019–2024; 1.624 pemeriksaan evaluasi temporal dari 1.504 pasien terpisah periode 2025–2026), dimodelkan dengan regresi Ridge 14 parameter (α = 1,0) serta regresi logistik L2 pendamping untuk LVEF Biplane < 40% (C = 3,0; ambang beku 0,5162).",
              )}
            </p>

            <div className="fn-metrics-grid" style={{ marginTop: 14, marginBottom: 4 }}>
              <MetricTile
                label={t("Uncalibrated Teichholz MAE", "MAE Teichholz Awal")}
                value={`${formatLocaleNumber(s1Eval.raw.mae, locale, 2)} pp`}
                sublabel={t("95% CI 3.48–3.78 · Bias +1.60 pp · LoA 17.73 pp", "IK 95% 3,48–3,78 · Bias +1,60 pp · LoA 17,73 pp")}
                accent="slate"
              />
              <MetricTile
                label={t("Ridge-Calibrated MAE", "MAE Kalibrasi Ridge")}
                value={`${formatLocaleNumber(s1Eval.f3_ridge.mae, locale, 2)} pp`}
                sublabel={t("95% CI 2.70–2.97 · Δ −0.78 pp (0/1,000 opp. tail; res. 0.002)", "IK 95% 2,70–2,97 · Δ −0,78 pp (0/1.000 ekor berlawanan; res. 0,002)")}
                accent="teal"
              />
              <MetricTile
                label={t("Calibrated Bias & 95% LoA", "Bias & LoA 95% Terkalibrasi")}
                value={`${formatLocaleNumber(s1Eval.f3_ridge.bias, locale, 2, true)} pp`}
                sublabel={t("LoA −7.90 to +7.69 pp (width 15.59 pp) · R² 0.8619", "LoA −7,90 hingga +7,69 pp (lebar 15,59 pp) · R² 0,8619")}
                accent="navy"
              />
              <MetricTile
                label={t("Companion LVEF < 40% Model", "Model Pendamping LVEF < 40%")}
                value={`AUROC ${formatLocaleNumber(s1Bin.auroc, locale, 4)}`}
                sublabel={t("AUPRC 0.9778 · Sens 91.7% · Spec 93.0% · Brier 0.0552", "AUPRC 0,9778 · Sens 91,7% · Spes 93,0% · Brier 0,0552")}
                accent="teal"
              />
            </div>
          </section>

          {/* Detailed Continuous & Bland-Altman Results */}
          <section id="c1-primary" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 2 · Detailed Continuous Agreement Results", "Hasil Penelitian Terperinci")}</span>
            <h2>{t("1. Continuous Measurement Agreement Before and After Calibration", "1. Kesepakatan Pengukuran Kontinu Sebelum dan Sesudah Kalibrasi")}</h2>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>{t("Performance Metric (Temporal Eval)", "Metrik Kinerja (Evaluasi Temporal)")}</th>
                    <th className="fn-num">{t("All Eval Raw (n = 1,624)", "Eval Awal (n = 1.624)")}</th>
                    <th className="fn-num">{t("All Eval Calibrated (n = 1,624)", "Eval Terkalibrasi (n = 1.624)")}</th>
                    <th className="fn-num">{t("Genuinely New Raw (n = 1,559)", "Pasien Baru Awal (n = 1.559)")}</th>
                    <th className="fn-num">{t("Genuinely New Calibrated (n = 1,559)", "Pasien Baru Terkalibrasi (n = 1.559)")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t("Mean Absolute Error (MAE, pp)", "Galat Absolut Rerata / MAE (pp)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.mae, locale, 2)} ({formatLocaleNumber(s1Eval.ci_raw_cluster_boot.mae_ci[0], locale, 2)}–{formatLocaleNumber(s1Eval.ci_raw_cluster_boot.mae_ci[1], locale, 2)})</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.mae, locale, 2)}</strong> ({formatLocaleNumber(s1Eval.ci_f3_cluster_boot.mae_ci[0], locale, 2)}–{formatLocaleNumber(s1Eval.ci_f3_cluster_boot.mae_ci[1], locale, 2)})</td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.mae, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.mae, locale, 2)}</strong> ({formatLocaleNumber(s1New.ci_f3_cluster_boot.mae_ci[0], locale, 2)}–{formatLocaleNumber(s1New.ci_f3_cluster_boot.mae_ci[1], locale, 2)})</td>
                  </tr>
                  <tr>
                    <td><strong>{t("Root Mean Square Error (RMSE, pp)", "Akar Kuadrat Galat Rerata / RMSE (pp)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.rmse, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.rmse, locale, 2)}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.rmse, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.rmse, locale, 2)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Coefficient of Determination (R²)", "Koefisien Determinasi (R²)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.r2, locale, 4)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.r2, locale, 4)}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.r2, locale, 4)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.r2, locale, 4)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Mean Bias (Estimate − Biplane, pp)", "Bias Rerata (Estimasi − Biplane, pp)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.bias, locale, 2, true)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.bias, locale, 2, true)}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.bias, locale, 2, true)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.bias, locale, 2, true)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("95% Limits of Agreement Width (pp)", "Lebar Batas Kesepakatan 95% (pp)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.loa_width, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.loa_width, locale, 2)}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.loa_width, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.loa_width, locale, 2)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Calibration Slope / Intercept", "Kemiringan / Intersep Kalibrasi")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.cal_slope, locale, 3)} / {formatLocaleNumber(s1Eval.raw.cal_intercept, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.cal_slope, locale, 3)} / {formatLocaleNumber(s1Eval.f3_ridge.cal_intercept, locale, 2)}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.cal_slope, locale, 3)} / {formatLocaleNumber(s1New.raw.cal_intercept, locale, 2)}</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.cal_slope, locale, 3)} / {formatLocaleNumber(s1New.f3_ridge.cal_intercept, locale, 2)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Three-Band Discordance (<40 / 40–<50 / ≥50%)", "Diskordansi Tiga Kategori (<40 / 40–<50 / ≥50%)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.reclass_3band_pct, locale, 2)}%</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.reclass_3band_pct, locale, 2)}%</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.reclass_3band_pct, locale, 2)}%</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.reclass_3band_pct, locale, 2)}%</strong></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Universal 2021 Discordance (≤40 / 41–49 / ≥50%)", "Diskordansi Universal 2021 (≤40 / 41–49 / ≥50%)")}</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1Eval.raw.reclass_u2021_pct, locale, 2)}%</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1Eval.f3_ridge.reclass_u2021_pct, locale, 2)}%</strong></td>
                    <td className="fn-num">{formatLocaleNumber(s1New.raw.reclass_u2021_pct, locale, 2)}%</td>
                    <td className="fn-num"><strong>{formatLocaleNumber(s1New.f3_ridge.reclass_u2021_pct, locale, 2)}%</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <FigureFrame
              figureId="FIG-E1"
              title={t("Bland–Altman Agreement Before and After LVEF Calibration", "Kesepakatan Bland–Altman Sebelum dan Sesudah Kalibrasi LVEF")}
              population={t("Temporal Evaluation Cohort (n = 1,624 examinations; 1,504 Tier-1 patients)", "Kohort Evaluasi Temporal (n = 1.624 pemeriksaan; 1.504 pasien Tier-1)")}
              source={t("Final Dissertation Analysis (Chapter IV, Component I)", "Analisis Final Disertasi (BAB IV, Komponen I)")}
              locale={locale}
              preExplanation={t(
                "Bland–Altman plots directly visualize systematic bias and dispersion of differences between linear Teichholz (Panel A) or Ridge-calibrated LVEF (Panel B) and the Biplane Simpson comparator.",
                "Plot Bland–Altman memvisualisasikan bias sistematis dan sebaran selisih antara LVEF Teichholz awal (Panel A) atau LVEF terkalibrasi Ridge (Panel B) terhadap pembanding Biplane Simpson.",
              )}
              explanation={t(
                "Horizontal axis shows the mean of the two methods (%); vertical axis shows Estimate minus Biplane Simpson in percentage points (pp). Dashed navy line indicates mean bias; dotted amber lines mark the 95% limits of agreement (LoA).",
                "Sumbu horizontal menunjukkan rerata kedua metode (%); sumbu vertikal menunjukkan selisih Estimasi dikurangi Biplane Simpson dalam poin persen (pp). Garis biru putus-putus menandai bias rerata; garis kuning bertitik menandai batas kesepakatan 95% (LoA).",
              )}
              interpretation={t(
                "Calibration eliminates the +1.60 pp systematic positive bias (−0.10 pp post-calibration) and narrows the 95% limits of agreement by 2.14 pp (17.73 to 15.59 pp). Performance remains stable among genuinely new patients with zero prior hospital echocardiograms (n = 1,559; MAE 3.57 to 2.79 pp; LoA 16.38 to 14.38 pp).",
                "Kalibrasi menghilangkan bias positif sistematis +1,60 pp menjadi −0,10 pp serta menyempitkan lebar batas kesepakatan 95% sebesar 2,14 pp (17,73 menjadi 15,59 pp). Kinerja tetap konsisten pada pasien baru murni tanpa riwayat ekokardiografi sebelumnya (n = 1.559; MAE 3,57 menjadi 2,79 pp; LoA 16,38 menjadi 14,38 pp).",
              )}
              abbreviations={t("LVEF: left ventricular ejection fraction; LoA: limits of agreement; pp: percentage points.", "LVEF: fraksi ejeksi ventrikel kiri; LoA: batas kesepakatan; pp: poin persen.")}
              limitations={t(
                "Population-level Bland–Altman limits of agreement (15.59 pp) must NOT be interpreted as individual prediction intervals and remain too wide for individual device-therapy thresholds. Biplane Simpson is a clinical comparator rather than an error-free biological gold standard.",
                "Batas kesepakatan Bland–Altman tingkat populasi (15,59 pp) tidak boleh ditafsirkan sebagai interval prediksi individual dan masih terlalu lebar untuk keputusan terapi alat individual. Biplane Simpson merupakan pembanding klinis, bukan baku emas biologis tanpa galat.",
              )}
            >
              <img
                src={isId ? fig44BlandAltmanIdUrl : fig44BlandAltmanEnUrl}
                alt={t("Bland–Altman Agreement Before and After LVEF Calibration", "Kesepakatan Bland–Altman Sebelum dan Sesudah Kalibrasi LVEF")}
              />
            </FigureFrame>

            <div className="fn-two-col">
              <FigureFrame
                figureId="FIG-E1B"
                title={t("Scatter Plot: Observed Biplane Simpson vs Uncalibrated and Calibrated LVEF", "Diagram Sebar: LVEF Biplane Simpson terhadap Teichholz Awal dan Terkalibrasi")}
                population={t("Temporal Evaluation (n = 1,624)", "Evaluasi Temporal (n = 1.624)")}
                source={t("Final Dissertation Analysis (Chapter IV, Component I)", "Analisis Final Disertasi (BAB IV, Komponen I)")}
                locale={locale}
                explanation={t(
                  "Compares individual estimated LVEF against observed Biplane Simpson relative to the identity diagonal (y = x) and the 40% clinical threshold.",
                  "Membandingkan estimasi LVEF terhadap nilai Biplane Simpson teramati relatif terhadap garis identitas (y = x) serta garis ambang 40%.",
                )}
                interpretation={t(
                  "Ridge calibration pulls systematically overestimated Teichholz values back toward the diagonal, increasing explained variance from R² = 0.7993 to R² = 0.8619.",
                  "Kalibrasi Ridge mengembalikan titik-titik Teichholz yang semula terlalu tinggi mendekati garis identitas, meningkatkan R² dari 0,7993 menjadi 0,8619.",
                )}
              >
                <img
                  src={isId ? figS1ScatterIdUrl : figS1ScatterEnUrl}
                  alt={t("Scatter Plot of Biplane vs Teichholz and Calibrated LVEF", "Diagram Sebar Biplane terhadap Teichholz dan LVEF Terkalibrasi")}
                />
              </FigureFrame>

              <FigureFrame
                figureId="FIG-E1C"
                title={t("Decile Calibration Alignment Across the LVEF Spectrum", "Keselarasan Kalibrasi per Desil Lintas Spektrum LVEF")}
                population={t("Temporal Evaluation Decile Bins (n = 1,624)", "Kelompok Desil Evaluasi Temporal (n = 1.624)")}
                source={t("Final Dissertation Analysis (Chapter IV, Component I)", "Analisis Final Disertasi (BAB IV, Komponen I)")}
                locale={locale}
                explanation={t(
                  "Each point plots mean estimated LVEF against mean observed Biplane LVEF across ten equal-sized deciles.",
                  "Setiap titik memetakan rerata LVEF estimasi terhadap rerata LVEF Biplane teramati pada sepuluh kelompok desil berukuran setara.",
                )}
                interpretation={t(
                  "Calibration slope improves from 0.862 (intercept +4.11 pp) to 0.976 (intercept +1.04 pp), closely tracking the ideal identity line across reduced and mid-range LVEF deciles.",
                  "Kemiringan kalibrasi membaik dari 0,862 (intersep +4,11 pp) menjadi 0,976 (intersep +1,04 pp), mengikuti garis identitas secara rapat di sebagian besar rentang desil.",
                )}
              >
                <CalibrationDecileScatterChart
                  rawDeciles={s1.aggregate_curves.raw_teichholz_deciles}
                  calDeciles={s1.aggregate_curves.ridge_calibrated_deciles}
                  locale={locale}
                />
              </FigureFrame>
            </div>
          </section>

          {/* Reclassification Matrices & Companion LVEF < 40% */}
          <section id="c1-class" className="fn-panel">
            <h2>{t("2. LVEF Category Reclassification and Companion LVEF < 40% Classification", "2. Reklasifikasi Kategori LVEF dan Klasifikasi Pendamping LVEF < 40%")}</h2>

            <FigureFrame
              figureId="FIG-E2"
              title={t("Three-Band LVEF Classification Matrices (<40%, 40–<50%, ≥50%)", "Matriks Klasifikasi Tiga Kategori LVEF (<40%, 40–<50%, ≥50%)")}
              population={t("Temporal Evaluation (n = 1,624)", "Evaluasi Temporal (n = 1.624)")}
              source={t("Final Dissertation Analysis (Chapter IV, Table 4.4)", "Analisis Final Disertasi (BAB IV, Tabel 4.4)")}
              locale={locale}
              explanation={t(
                "Rows denote Biplane Simpson comparator bands; columns denote estimated bands. Teal diagonal cells denote agreement; amber off-diagonal cells denote discordant classifications. Rightmost column shows within-band agreement (row recall).",
                "Baris menunjukkan kategori pembanding Biplane Simpson; kolom menunjukkan kategori estimasi. Sel diagonal hijau menunjukkan kesesuaian tepat; sel kuning di luar diagonal menunjukkan reklasifikasi. Kolom paling kanan menunjukkan kesesuaian per kategori.",
              )}
              interpretation={t(
                "Overall three-band discordance fell from 18.17% to 15.21%, driven by substantial gains in Biplane <40% (agreement rose from 88.4% to 93.5%; discordance 11.62% to 6.50%) and 40–<50% (agreement rose from 71.1% to 80.5%; discordance 28.87% to 19.52%). Crucially, however, agreement within the Biplane ≥50% category DECREASED from 88.6% to 71.9% (discordance rose from 11.39% to 28.11%; mean bias −2.00 pp) because regression shrinkage pulls borderline preserved LVEF downward.",
                "Diskordansi keseluruhan menurun dari 18,17% menjadi 15,21%, terutama berkat perbaikan tajam pada kategori Biplane <40% (kesesuaian naik dari 88,4% menjadi 93,5%) dan kategori 40–<50% (kesesuaian naik dari 71,1% menjadi 80,5%). Sebaliknya, pada kategori Biplane ≥50% (n = 281), kesesuaian justru MENURUN dari 88,6% menjadi 71,9% (diskordansi meningkat dari 11,39% menjadi 28,11%; bias −2,00 pp) akibat efek penyusutan regresi ke arah rerata kohort.",
              )}
              limitations={t(
                "This band-specific trade-off demonstrates that calibration improves detection of reduced LVEF at the cost of downward reclassification among borderline preserved LVEF examinations.",
                "Pertukaran antarkategori ini menegaskan bahwa kalibrasi meningkatkan deteksi LVEF menurun tetapi meningkatkan reklasifikasi ke bawah pada pemeriksaan LVEF batas normal.",
              )}
            >
              <div className="fn-matrix-grid">
                <ConfusionMatrix3x3 title={t("Uncalibrated Teichholz vs Biplane", "Teichholz Awal vs Biplane")} matrix={rawMat} locale={locale} />
                <ConfusionMatrix3x3 title={t("Ridge Calibrated (α = 1.0) vs Biplane", "Kalibrasi Ridge (α = 1,0) vs Biplane")} matrix={ridgeMat} locale={locale} />
              </div>
            </FigureFrame>

            <h3>{t("Companion Binary Classification: Biplane LVEF < 40%", "Klasifikasi Biner Pendamping: LVEF Biplane < 40%")}</h3>
            <p>
              {t(
                `At the frozen development Youden threshold (0.5162), the companion L2 logistic classifier achieved AUROC ${s1Bin.auroc.toFixed(4)} (95% CI ${s1Bin.cluster_boot_ci.auroc_ci[0].toFixed(4)}–${s1Bin.cluster_boot_ci.auroc_ci[1].toFixed(4)}), AUPRC ${s1Bin.auprc.toFixed(4)} (95% CI ${s1Bin.cluster_boot_ci.auprc_ci[0].toFixed(4)}–${s1Bin.cluster_boot_ci.auprc_ci[1].toFixed(4)}), sensitivity ${(s1Bin.sens_fixed * 100).toFixed(1)}% (95% CI ${(s1Bin.cluster_boot_ci.sens_ci[0] * 100).toFixed(1)}–${(s1Bin.cluster_boot_ci.sens_ci[1] * 100).toFixed(1)}%), specificity ${(s1Bin.spec_fixed * 100).toFixed(1)}% (95% CI ${(s1Bin.cluster_boot_ci.spec_ci[0] * 100).toFixed(1)}–${(s1Bin.cluster_boot_ci.spec_ci[1] * 100).toFixed(1)}%), PPV ${(s1Bin.ppv_fixed * 100).toFixed(1)}%, NPV ${(s1Bin.npv_fixed * 100).toFixed(1)}%, Brier score ${s1Bin.brier.toFixed(4)}, and ECE ${s1Bin.ece.toFixed(4)} (calibration slope ${s1Bin.cal_slope.toFixed(3)}, intercept ${s1Bin.cal_intercept.toFixed(3)}).`,
                `Pada ambang Youden pengembangan beku (0,5162), model logistik L2 pendamping mencapai AUROC ${formatLocaleNumber(s1Bin.auroc, locale, 4)} (IK 95% ${formatLocaleNumber(s1Bin.cluster_boot_ci.auroc_ci[0], locale, 4)}–${formatLocaleNumber(s1Bin.cluster_boot_ci.auroc_ci[1], locale, 4)}), AUPRC ${formatLocaleNumber(s1Bin.auprc, locale, 4)} (IK 95% ${formatLocaleNumber(s1Bin.cluster_boot_ci.auprc_ci[0], locale, 4)}–${formatLocaleNumber(s1Bin.cluster_boot_ci.auprc_ci[1], locale, 4)}), sensitivitas ${formatLocaleNumber(s1Bin.sens_fixed * 100, locale, 1)}%, spesifisitas ${formatLocaleNumber(s1Bin.spec_fixed * 100, locale, 1)}%, nilai prediktif positif (PPV) ${formatLocaleNumber(s1Bin.ppv_fixed * 100, locale, 1)}%, nilai prediktif negatif (NPV) ${formatLocaleNumber(s1Bin.npv_fixed * 100, locale, 1)}%, skor Brier ${formatLocaleNumber(s1Bin.brier, locale, 4)}, serta ECE ${formatLocaleNumber(s1Bin.ece, locale, 4)} (kemiringan kalibrasi ${formatLocaleNumber(s1Bin.cal_slope, locale, 3)}).`,
              )}
            </p>
            <div className="fn-two-col">
              <FigureFrame
                figureId="FIG-E2B"
                title={t("Companion LVEF < 40% ROC and Precision–Recall Curves", "Kurva ROC dan Presisi–Sensitivitas Model LVEF < 40%")}
                population={t("Temporal Evaluation (n = 1,624; 723 events <40%)", "Evaluasi Temporal (n = 1.624; 723 kejadian <40%)")}
                source={t("Final Dissertation Analysis (Chapter IV, Component I)", "Analisis Final Disertasi (BAB IV, Komponen I)")}
                locale={locale}
                explanation={t(
                  "Discrimination curves derived from locked evaluation operating bins for identifying Biplane Simpson LVEF < 40%.",
                  "Kurva diskriminasi berdasarkan titik operasi evaluasi temporal untuk mengidentifikasi LVEF Biplane Simpson < 40%.",
                )}
                interpretation={t(
                  "High discrimination (AUROC 0.9803; AUPRC 0.9778) confirms accurate ranking near the 40% boundary, though probability calibration slope (1.293) indicates mild under-confidence at extreme probabilities.",
                  "Diskriminasi tinggi (AUROC 0,9803; AUPRC 0,9778) menunjukkan pemeringkatan yang kuat di sekitar batas 40%, sementara kemiringan kalibrasi 1,293 menandai sedikit kehati-hatian pada probabilitas ekstrem.",
                )}
              >
                <MultiCurveChart
                  kind="roc"
                  locale={locale}
                  series={[
                    {
                      name: t("L2 Logistic (<40%)", "Logistik L2 (<40%)"),
                      color: "#0E6B74",
                      metricLabel: `AUROC ${formatLocaleNumber(s1Bin.auroc, locale, 4)}`,
                      points: s1.aggregate_curves.lt40_roc.map((p) => ({ x: p.fpr, y: p.tpr })),
                    },
                  ]}
                />
              </FigureFrame>

              <FigureFrame
                figureId="FIG-E2C"
                title={t("Companion LVEF < 40% Probability Calibration Plot", "Plot Kalibrasi Probabilitas Model LVEF < 40%")}
                population={t("Temporal Evaluation Decile Bins (n = 1,624)", "Kelompok Desil Evaluasi Temporal (n = 1.624)")}
                source={t("Final Dissertation Analysis (Chapter IV, Component I)", "Analisis Final Disertasi (BAB IV, Komponen I)")}
                locale={locale}
                explanation={t(
                  "Mean predicted probability versus observed proportion of Biplane LVEF < 40% across ten probability deciles.",
                  "Rerata probabilitas estimasi dibandingkan proporsi teramati LVEF Biplane < 40% pada sepuluh desil probabilitas.",
                )}
                interpretation={t(
                  "Low expected calibration error (0.0393) and Brier score (0.0552) indicate coherent probability estimates across most deciles.",
                  "Galat kalibrasi harapan rendah (0,0393) dan skor Brier 0,0552 menunjukkan estimasi probabilitas yang selaras di sebagian besar desil.",
                )}
              >
                <CalibrationCurveChart bins={s1.aggregate_curves.lt40_calibration} maxAxis={1.0} locale={locale} />
              </FigureFrame>
            </div>
          </section>

          {/* Subgroups, Longitudinal & IPW */}
          <section id="c1-subgroups" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 3 · Subgroup, Longitudinal, and Selection-Bias Sensitivity Analyses", "Analisis Subkelompok, Longitudinal, dan Sensitivitas IPW")}</span>
            <h2>{t("3. Subgroup Error Reduction, Longitudinal Method Switching, and Exploratory IPW", "3. Penurunan Galat per Subkelompok, Pergantian Metode Longitudinal, dan IPW Eksploratori")}</h2>

            <FigureFrame
              figureId="FIG-E2D"
              title={t("Subgroup MAE Before and After Ridge Calibration", "Perbandingan MAE Subkelompok Sebelum dan Sesudah Kalibrasi Ridge")}
              population={t("Temporal Evaluation Subgroups (n = 1,624)", "Subkelompok Evaluasi Temporal (n = 1.624)")}
              source={t("Final Dissertation Analysis (Chapter IV, Table 4.3)", "Analisis Final Disertasi (BAB IV, Tabel 4.3)")}
              locale={locale}
              explanation={t(
                "Slate dots show uncalibrated Teichholz MAE; teal dots show improved calibrated MAE; amber indicates the small incomplete-segment subgroup (n = 8) where MAE increased.",
                "Titik abu-abu menunjukkan MAE Teichholz awal; titik hijau menunjukkan perbaikan MAE setelah kalibrasi; warna kuning menandai subkelompok kecil dengan segmen tidak lengkap (n = 8) di mana MAE meningkat.",
              )}
              interpretation={t(
                "The largest absolute error reduction occurs in examinations with normal basal parasternal walls accompanied by mid/apical RWMA (−1.28 pp: 4.06 to 2.78 pp, n = 253), directly confirming the geometric ellipsoid-distortion mechanism. Conversely, when fewer than 12 segments are available (n = 8), MAE worsens by +0.44 pp (3.50 to 3.94 pp).",
                "Penurunan galat terbesar terjadi pada pemeriksaan dengan dinding basal parasternal normal yang disertai RWMA tengah/apikal (−1,28 pp: 4,06 menjadi 2,78 pp; n = 253), mengonfirmasi mekanisme distorsi geometri elipsoid. Sebaliknya, pada subkelompok kecil dengan kurang dari 12 segmen (n = 8), MAE justru memburuk sebesar +0,44 pp (3,50 menjadi 3,94 pp).",
              )}
            >
              <SubgroupMaeComparisonChart rows={s1SubgroupChartRows} locale={locale} />
            </FigureFrame>

            <div className="fn-two-col">
              <div>
                <h3>{t("Longitudinal Method-Switching Discordance (868 Eligible Pairs; 853 Complete Pre/Post)", "Diskordansi Pergantian Metode Longitudinal (868 Pasangan; 853 Lengkap Pra/Pasca)")}</h3>
                <div className="fn-table-scroll">
                  <table className="fn-table">
                    <thead>
                      <tr>
                        <th>{t("Serial Measurement Path", "Jalur Pengukuran Serial")}</th>
                        <th className="fn-num">n</th>
                        <th className="fn-num">{t("Raw Discordance", "Diskordansi Awal")}</th>
                        <th className="fn-num">{t("Post-Calibration Residual", "Sisa Pascakalibrasi")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s1.longitudinal_868.map((r) => (
                        <tr key={r.method_path}>
                          <td><strong>{formatLongitudinalPath(r.method_path, locale)}</strong></td>
                          <td className="fn-num">{formatLocaleInt(Number(r.n_harmonized_before_after), locale)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.mean_cross_method_discordance), locale, 2, true)} pp</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.mean_post_f3_oos_oof_resid_switch), locale, 2, true)} pp</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: 13 }}>
                  {t(
                    "Of 868 eligible adult longitudinal pairs (≥1 day apart), 853 had complete pre- and post-harmonization covariates. Calibration reduced cross-method discordance from −2.30 to −0.37 pp for Teichholz→Biplane switches (n = 110; Wilcoxon p = 0.000016) and from +3.06 to +0.61 pp for Biplane→Teichholz switches (n = 72; p = 0.0047). Even same-method changes cannot be assumed purely biological without clinical correlation.",
                    "Dari 868 pasangan longitudinal dewasa yang memenuhi syarat (jarak ≥1 hari), 853 memiliki kovariat pra/pasca lengkap. Kalibrasi menurunkan diskordansi antarmetode dari −2,30 menjadi −0,37 pp pada pergantian Teichholz→Biplane (n = 110; Wilcoxon p = 0,000016) dan dari +3,06 menjadi +0,61 pp pada Biplane→Teichholz (n = 72; p = 0,0047). Perubahan pada metode yang sama sekalipun tetap memerlukan korelasi klinis.",
                  )}
                </p>
              </div>

              <div>
                <h3>{t("Exploratory Inverse Probability Weighting (IPW) Selection Sensitivity", "Analisis Sensitivitas Bias Seleksi Pembobotan Probabilitas Terbalik (IPW)")}</h3>
                <div className="fn-table-scroll">
                  <table className="fn-table">
                    <thead>
                      <tr>
                        <th>{t("Weighting Scheme (Target N = 10,404)", "Skema Pembobotan (Target N = 10.404)")}</th>
                        <th className="fn-num">ESS</th>
                        <th className="fn-num">{t("Raw MAE", "MAE Awal")}</th>
                        <th className="fn-num">{t("Ridge MAE", "MAE Ridge")}</th>
                        <th className="fn-num">{t("3-Band Reclass.", "Reklas. 3 Pita")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        [t("Untrimmed IPW", "IPW Tanpa Pemangkasan"), s1Ipw.untrimmed],
                        [t("Trimmed 1st–99th %ile", "Pangkas Persentil 1–99"), s1Ipw.trimmed_1_99],
                        [t("Trimmed 5th–95th %ile", "Pangkas Persentil 5–95"), s1Ipw.trimmed_5_95],
                      ].map(([lbl, obj]) => {
                        const d = obj as typeof s1Ipw.untrimmed;
                        return (
                          <tr key={String(lbl)}>
                            <td><strong>{String(lbl)}</strong></td>
                            <td className="fn-num">{formatLocaleNumber(d.ess, locale, 1)}</td>
                            <td className="fn-num">{formatLocaleNumber(d.raw_teich.mae, locale, 2)} pp</td>
                            <td className="fn-num"><strong>{formatLocaleNumber(d.f3_ridge.mae, locale, 2)} pp</strong></td>
                            <td className="fn-num">{formatLocaleNumber(d.raw_teich.reclass_3band_pct, locale, 2)}% → {formatLocaleNumber(d.f3_ridge.reclass_3band_pct, locale, 2)}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: 13 }}>
                  {t(
                    "Strong clinical indication confounding (propensity AUROC 0.9528) causes extreme inverse weights (max weight 181.5) and sharp effective sample size shrinkage (untrimmed ESS = 236.7). Direction of MAE reduction remains consistent across all trimming regimes, but IPW is strictly exploratory.",
                    "Perancu indikasi klinis yang kuat (AUROC propensitas 0,9528) menimbulkan bobot ekstrem (maksimum 181,5) dan penyusutan ukuran sampel efektif (ESS 236,7). Arah penurunan MAE tetap konsisten pada seluruh skema pemangkasan, namun hasil IPW bersifat eksploratori murni.",
                  )}
                </p>
              </div>
            </div>

            <details className="fn-details-academic">
              <summary>{t("Expand Complete 23-Subgroup Performance Table and Standardized Ridge Model Coefficients", "Buka Tabel Lengkap 23 Subkelompok dan Koefisien Model Regresi Ridge Terstandar")}</summary>
              <div className="fn-table-scroll">
                <table className="fn-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>{t("Stratum", "Strata")}</th>
                      <th>{t("Subgroup", "Subkelompok")}</th>
                      <th className="fn-num">n</th>
                      <th className="fn-num">{t("Raw MAE", "MAE Awal")}</th>
                      <th className="fn-num">{t("Ridge MAE", "MAE Ridge")}</th>
                      <th className="fn-num">Δ MAE</th>
                      <th className="fn-num">{t("3-Band Discordance", "Diskordansi 3 Pita")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s1.subgroups.map((r) => {
                      const lbl = formatSubgroupLabel(r.group_type, r.subgroup, locale);
                      return (
                        <tr key={`${r.group_type}_${r.subgroup}`}>
                          <td>{lbl.group}</td>
                          <td><strong>{lbl.name}</strong></td>
                          <td className="fn-num">{formatLocaleInt(Number(r.n), locale)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.raw_mae), locale, 2)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.f3_mae), locale, 2)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.delta_mae), locale, 2, true)} pp</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.raw_reclass_3b_pct), locale, 1)}% → {formatLocaleNumber(Number(r.f3_reclass_3b_pct), locale, 1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h4 style={{ marginTop: 14 }}>{t("Standardized Ridge Model Coefficients (Model Contributions, Not Causal Effects)", "Koefisien Model Regresi Ridge Terstandar (Kontribusi Model, Bukan Efek Kausal)")}</h4>
              <div className="fn-table-scroll">
                <table className="fn-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>{t("Clinical Research Parameter", "Parameter Penelitian Klinis")}</th>
                      <th className="fn-num">{t("Training Median", "Median Latih")}</th>
                      <th className="fn-num">{t("Standardized Coefficient (β, pp / SD)", "Koefisien Terstandar (β, pp / SD)")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOCKED_MODELS.study1Ridge.features.map((feat, idx) => (
                      <tr key={feat}>
                        <td>{getClinicalParamLabel(feat, locale, { includeUnit: true })}</td>
                        <td className="fn-num">{formatLocaleNumber(LOCKED_MODELS.study1Ridge.imputer_statistics[idx], locale, 2)}</td>
                        <td className="fn-num"><strong>{formatLocaleNumber(LOCKED_MODELS.study1Ridge.coefficients[idx], locale, 4, true)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>

          <section id="c1-limits" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 4 · Negative Findings, Limitations & Component Conclusion", "Temuan Negatif, Keterbatasan & Simpulan Komponen I")}</span>
            <h2>{t("4. Negative Findings, Clinical Interpretation Boundaries, and Conclusion", "4. Temuan Negatif, Batas Interpretasi Klinis, dan Simpulan")}</h2>
            <ul>
              <li><strong>{t("Wide Residual Individual Limits:", "Lebar Batas Kesepakatan Residual:")}</strong> {t("Even after calibration, 95% limits of agreement remain 15.59 pp wide, precluding replacement of direct Biplane Simpson acquisition for individual therapeutic thresholds.", "Batas kesepakatan 95% pascakalibrasi tetap selebar 15,59 pp sehingga model tidak boleh menggantikan pengukuran Biplane Simpson langsung untuk keputusan klinis individual.")}</li>
              <li><strong>{t("Decreased Concordance in Preserved LVEF ≥ 50%:", "Penurunan Kesesuaian pada LVEF ≥ 50%:")}</strong> {t("Classification discordance rose from 11.39% to 28.11% in examinations with Biplane LVEF ≥ 50% (mean bias −2.00 pp).", "Diskordansi kategori meningkat dari 11,39% menjadi 28,11% pada pemeriksaan dengan LVEF Biplane ≥ 50% (bias −2,00 pp).")}</li>
              <li><strong>{t("Degradation When Regional Segments Are Incomplete:", "Penurunan Kinerja saat Segmen Tidak Lengkap:")}</strong> {t("When fewer than 12 segments were scored (n = 8), MAE worsened by +0.44 pp.", "Ketika kurang dari 12 segmen tersedia (n = 8), MAE meningkat sebesar +0,44 pp.")}</li>
              <li><strong>{t("Component Conclusion:", "Simpulan Komponen I:")}</strong> {t("Multivariable Ridge calibration materially reduces systematic Teichholz-versus-Biplane bias, overall error, and method-switching discordance as a research harmonization instrument, while remaining complementary to direct volumetric echocardiography.", "Kalibrasi regresi Ridge multivariabel secara nyata menurunkan bias sistematis Teichholz terhadap Biplane, galat keseluruhan, dan diskordansi pergantian metode sebagai instrumen harmonisasi riset, namun tetap tidak menggantikan ekokardiografi volumetrik langsung.")}</li>
            </ul>
          </section>
        </div>
      )}

      {/* ======================== COMPONENT II ======================== */}
      {tab === "c2" && (() => {
        const rowB0 = s2.ablation_fixed_thr.find((r) => r.block === "B0_Global" && r.model === "Logit_L2");
        const rowB5 = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "Logit_L2");
        const rowRf = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "RF");
        const rowHgb = s2.ablation_fixed_thr.find((r) => r.block === "B5_Full_NoReg17" && r.model === "HGB");
        const b0Auroc = Number(rowB0?.auroc ?? 0.7539);
        const b0Auprc = Number(rowB0?.auprc ?? 0.1989);
        const b5Auroc = Number(rowB5?.auroc ?? 0.8863);
        const b5Auprc = Number(rowB5?.auprc ?? 0.379);
        const b5Brier = Number(rowB5?.brier ?? 0.0518);
        const b5Ece = Number(rowB5?.ece ?? 0.0162);
        const rfAuroc = Number(rowRf?.auroc ?? 0.8891);
        const hgbAuroc = Number(rowHgb?.auroc ?? 0.8812);
        const pisa = s2.metrics.pisa_summary;

        return (
          <div>
            <PageToc items={c2Toc} label={t("Component II sections", "Navigasi Komponen II")} />

            <section id="c2-summary" className="fn-panel">
              <span className="fn-tier-band">{t("Tier 1 · Summary of Primary Findings", "Ringkasan Hasil Utama")}</span>
              <h2>{t("Component II: Multidomain Cross-Sectional Characterization of Documented Mitral Regurgitation", "Komponen II: Karakterisasi Lintas-Seksional Multidomain Regurgitasi Mitral Terdokumentasi")}</h2>
              <p>
                <strong>{t("Scientific Question & Objective:", "Pertanyaan Ilmiah & Tujuan:")}</strong>{" "}
                {t(
                  "To quantify how much integrating multidomain cardiac parameters improves cross-sectional characterization of documented moderate-to-severe or severe mitral regurgitation (MR ≥ 3) beyond four conventional global indices, and to evaluate independent regional wall-motion associations.",
                  "Mengkuantifikasi sejauh mana integrasi parameter jantung multidomain meningkatkan karakterisasi lintas-seksional regurgitasi mitral terdokumentasi derajat sedang-berat atau berat (MR ≥ 3) dibandingkan kombinasi empat indeks global konvensional, serta menguji asosiasi independen gerak dinding regional.",
                )}
              </p>
              <p>
                <strong>{t("Analytic Population & Target Definition:", "Populasi Analitik & Definisi Target:")}</strong>{" "}
                {t(
                  "Examinations with known MR severity after excluding documented rheumatic heart disease and primary valvular diagnoses (N = 8,732 patients/examinations; 5,832 development with 348 MR ≥ 3 events [5.97%]; 2,900 temporal evaluation with 199 MR ≥ 3 events [6.86%]). All classifiers strictly exclude MR-defining variables.",
                  "Pemeriksaan dengan derajat MR diketahui pascaeksklusi diagnosis penyakit jantung rematik dan kelainan katup primer terdokumentasi (N = 8.732 pasien/pemeriksaan; 5.832 pengembangan dengan 348 kejadian MR ≥ 3 [5,97%]; 2.900 evaluasi temporal dengan 199 kejadian MR ≥ 3 [6,86%]). Seluruh model mengecualikan variabel pendefinisi MR secara ketat.",
                )}
              </p>

              <div className="fn-metrics-grid" style={{ marginTop: 14, marginBottom: 4 }}>
                <MetricTile
                  label={t("Four Global Indices Baseline", "Pembanding Empat Indeks Global")}
                  value={`AUROC ${formatLocaleNumber(b0Auroc, locale, 4)}`}
                  sublabel={t("AUPRC 0.1989 · Brier 0.0593 (n = 2,900)", "AUPRC 0,1989 · Brier 0,0593 (n = 2.900)")}
                  accent="slate"
                />
                <MetricTile
                  label={t("Multidomain L2 Logistic (Primary)", "Regresi Logistik L2 Multidomain (Utama)")}
                  value={`AUROC ${formatLocaleNumber(b5Auroc, locale, 4)}`}
                  sublabel={t("95% CI 0.8650–0.9058 · AUPRC 0.3790 · Δ+0.1324", "IK 95% 0,8650–0,9058 · AUPRC 0,3790 · Δ+0,1324")}
                  accent="teal"
                />
                <MetricTile
                  label={t("Nonlinear Ensembles (RF / HistGB)", "Model Nonlinier (RF / HistGB)")}
                  value={`${formatLocaleNumber(rfAuroc, locale, 4)} / ${formatLocaleNumber(hgbAuroc, locale, 4)}`}
                  sublabel={t("No discernible gain vs L2 (p = 0.600 / 0.358; not equivalence)", "Tidak ada peningkatan bermakna vs L2 (p = 0,600 / 0,358)")}
                  accent="amber"
                />
                <MetricTile
                  label={t("Mid-Inferior Seg. 10 / PM Wall Index", "Segmen Inferior Tengah 10 / Indeks PM")}
                  value={isId ? "OR 1,462 / 1,450" : "OR 1.462 / 1.450"}
                  sublabel={t("FDR q = 0.0166 (sig.) / q = 0.0504 (not sig. at 0.05)", "FDR q = 0,0166 (sig.) / q = 0,0504 (tidak sig. pada 0,05)")}
                  accent="navy"
                />
              </div>
            </section>

            {/* Model Comparison & Curves */}
            <section id="c2-models" className="fn-panel">
              <span className="fn-tier-band">{t("Tier 2 · Model Ablation, Discrimination & Calibration", "Perbandingan Model, Diskriminasi & Kalibrasi")}</span>
              <h2>{t("1. Global vs Multidomain Comparison and Linear vs Nonlinear Evaluation", "1. Perbandingan Indeks Global terhadap Multidomain serta Model Linier terhadap Nonlinier")}</h2>

              <div className="fn-table-scroll">
                <table className="fn-table" style={{ fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>{t("Parameter Group", "Kelompok Parameter Model")}</th>
                      <th>{t("Algorithm", "Metode")}</th>
                      <th className="fn-num">AUROC</th>
                      <th className="fn-num">AUPRC</th>
                      <th className="fn-num">Brier</th>
                      <th className="fn-num">ECE</th>
                      <th className="fn-num">{t("Sens.", "Sens.")}</th>
                      <th className="fn-num">{t("Spec.", "Spes.")}</th>
                      <th className="fn-num">PPV</th>
                      <th className="fn-num">NPV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s2.ablation_fixed_thr.map((r) => {
                      const { blockName, algoName } = formatS2ModelRow(r.block, r.model);
                      const isPrimary = r.block === "B5_Full_NoReg17" && r.model === "Logit_L2";
                      return (
                        <tr key={`${r.block}_${r.model}`} style={isPrimary ? { background: "#F0FDFA" } : undefined}>
                          <td>{isPrimary ? <strong>{blockName}</strong> : blockName}</td>
                          <td>{isPrimary ? <strong>{algoName}</strong> : algoName}</td>
                          <td className="fn-num"><strong>{formatLocaleNumber(Number(r.auroc), locale, 4)}</strong></td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.auprc), locale, 4)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.brier), locale, 4)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.ece), locale, 4)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.sens) * 100, locale, 1)}%</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.spec) * 100, locale, 1)}%</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.ppv) * 100, locale, 1)}%</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.npv) * 100, locale, 1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="fn-two-col">
                <FigureFrame
                  figureId="FIG-E3"
                  title={t("ROC Discrimination Curves for Cross-Sectional MR ≥ 3", "Kurva ROC Perbandingan Model Karakterisasi MR ≥ 3")}
                  population={t("Temporal Evaluation (n = 2,900; 199 events; prevalence 6.86%)", "Evaluasi Temporal (n = 2.900; 199 kejadian; prevalensi 6,86%)")}
                  source={t("Final Dissertation Analysis (Chapter IV, Component II)", "Analisis Final Disertasi (BAB IV, Komponen II)")}
                  locale={locale}
                  explanation={t(
                    "Compares four conventional global indices (dashed gray) against 19-parameter multidomain L2 logistic regression (solid teal), Random Forest (navy), and Histogram Gradient Boosting (amber).",
                    "Membandingkan empat indeks global konvensional (abu-abu putus-putus) terhadap regresi logistik L2 multidomain 19 parameter (hijau padat), Random Forest (biru tua), dan Histogram Gradient Boosting (kuning).",
                  )}
                  interpretation={t(
                    "Multidomain integration increases AUROC by +0.1324 (95% CI +0.1022 to +0.1640; 0/1,000 opposite-tail bootstrap resamples; empirical resolution 0.002). Neither Random Forest (0.8891; Δ +0.0028, 95% CI −0.0075 to +0.0130, p = 0.600) nor Histogram Gradient Boosting (0.8812; Δ −0.0051, 95% CI −0.0158 to +0.0056, p = 0.358) outperformed linear L2 logistic regression; nonsignificance does not prove equivalence.",
                    "Integrasi multidomain menaikkan AUROC sebesar +0,1324 (IK 95% +0,1022 hingga +0,1640; 0/1.000 ulangan bootstrap ekor berlawanan; resolusi empiris 0,002). Baik Random Forest (0,8891; p = 0,600) maupun Histogram Gradient Boosting (0,8812; p = 0,358) tidak menunjukkan keunggulan bermakna secara statistik dibanding regresi logistik L2 (tanpa mengklaim kesetaraan).",
                  )}
                >
                  <MultiCurveChart
                    kind="roc"
                    locale={locale}
                    series={[
                      { name: t("Multidomain L2 (19 params)", "Logistik L2 Multidomain"), color: "#0E6B74", metricLabel: `AUROC ${formatLocaleNumber(b5Auroc, locale, 4)}`, points: s2.aggregate_curves.b5_l2.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                      { name: "Random Forest", color: "#0F2537", dashed: true, metricLabel: `AUROC ${formatLocaleNumber(rfAuroc, locale, 4)}`, points: s2.aggregate_curves.b5_rf.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                      { name: "HistGradientBoosting", color: "#B45309", dashed: true, metricLabel: `AUROC ${formatLocaleNumber(hgbAuroc, locale, 4)}`, points: s2.aggregate_curves.b5_hgb.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                      { name: t("4 Global Indices", "4 Indeks Global"), color: "#64748B", dashed: true, metricLabel: `AUROC ${formatLocaleNumber(b0Auroc, locale, 4)}`, points: s2.aggregate_curves.b0_l2.roc.map((p) => ({ x: p.fpr, y: p.tpr })) },
                    ]}
                  />
                </FigureFrame>

                <FigureFrame
                  figureId="FIG-E4"
                  title={t("Precision–Recall Curve and Decile Probability Calibration", "Kurva Presisi–Sensitivitas dan Kalibrasi Probabilitas Desil")}
                  population={t("Temporal Evaluation (n = 2,900; prevalence 6.86%)", "Evaluasi Temporal (n = 2.900; prevalensi 6,86%)")}
                  source={t("Final Dissertation Analysis (Chapter IV, Component II)", "Analisis Final Disertasi (BAB IV, Komponen II)")}
                  locale={locale}
                  explanation={t(
                    `Top: Precision–Recall curves against the 6.86% prevalence reference line. Bottom: Decile-binned estimated versus observed MR ≥ 3 rates for the primary multidomain L2 model (Brier ${b5Brier.toFixed(4)}, ECE ${b5Ece.toFixed(4)}, calibration slope 1.059).`,
                    `Atas: Kurva Presisi–Sensitivitas terhadap garis dasar prevalensi 6,86%. Bawah: Kalibrasi desil probabilitas estimasi dibanding proporsi teramati model logistik L2 multidomain utama (Brier 0,0518; ECE 0,0162; kemiringan kalibrasi 1,059).`,
                  )}
                  interpretation={t(
                    "AUPRC nearly doubles from 0.1989 to 0.3790 (95% CI 0.3138–0.4536), and probability estimates align closely with observed MR ≥ 3 rates across deciles.",
                    "AUPRC meningkat hampir dua kali lipat dari 0,1989 menjadi 0,3790 (IK 95% 0,3138–0,4536), disertai kalibrasi probabilitas yang selaras di seluruh rentang desil.",
                  )}
                >
                  <MultiCurveChart
                    kind="pr"
                    baselineY={199 / 2900}
                    locale={locale}
                    series={[
                      { name: t("Multidomain L2", "Logistik L2 Multidomain"), color: "#0E6B74", metricLabel: `AUPRC ${formatLocaleNumber(b5Auprc, locale, 4)}`, points: s2.aggregate_curves.b5_l2.pr.map((p) => ({ x: p.recall, y: p.precision })) },
                      { name: t("4 Global Indices", "4 Indeks Global"), color: "#64748B", dashed: true, metricLabel: `AUPRC ${formatLocaleNumber(b0Auprc, locale, 4)}`, points: s2.aggregate_curves.b0_l2.pr.map((p) => ({ x: p.recall, y: p.precision })) },
                    ]}
                  />
                  <CalibrationCurveChart bins={s2.aggregate_curves.b5_l2.calibration} maxAxis={0.45} locale={locale} />
                </FigureFrame>
              </div>

              <details className="fn-details-academic">
                <summary>{t("Expand 19-Parameter Multidomain Standardized Log-Odds Coefficients (Not Causal Effects)", "Buka Tabel 19 Koefisien Log-Odds Terstandar Model Multidomain (Bukan Efek Kausal)")}</summary>
                <div className="fn-table-scroll">
                  <table className="fn-table" style={{ fontSize: 12 }}>
                    <thead>
                      <tr>
                        <th>{t("Clinical Research Parameter", "Parameter Penelitian Klinis")}</th>
                        <th className="fn-num">{t("Training Median", "Median Latih")}</th>
                        <th className="fn-num">{t("Standardized Log-Odds Coefficient (β)", "Koefisien Log-Odds Terstandar (β)")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LOCKED_MODELS.study2LogitMr.features
                        .map((feat, idx) => ({ feat, med: LOCKED_MODELS.study2LogitMr.imputer_statistics[idx], coef: LOCKED_MODELS.study2LogitMr.coefficients[idx] }))
                        .sort((a, b) => Math.abs(b.coef) - Math.abs(a.coef))
                        .map((row) => (
                          <tr key={row.feat}>
                            <td>{getClinicalParamLabel(row.feat, locale, { includeUnit: true })}</td>
                            <td className="fn-num">{formatLocaleNumber(row.med, locale, 2)}</td>
                            <td className="fn-num"><strong>{formatLocaleNumber(row.coef, locale, 4, true)}</strong></td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>

            {/* Regional Associations */}
            <section id="c2-regional" className="fn-panel">
              <h2>{t("2. Regional Wall-Motion Associations After Confounder Adjustment and FDR Correction", "2. Asosiasi Gerak Dinding Regional Pascakendali Perancu dan Koreksi FDR")}</h2>

              <FigureFrame
                figureId="FIG-E5"
                title={t("Interactive 17-Segment Adjusted Odds Ratio Map for Cross-Sectional MR ≥ 3", "Peta Interaktif Rasio Peluang Tersesuaikan 17 Segmen terhadap MR ≥ 3")}
                population={t("Complete-case adjusted regional regressions (n = 8,399 of 8,732 eligible)", "Regresi regional tersesuaikan kasus lengkap (n = 8.399 dari 8.732)")}
                source={t("Final Dissertation Regional Association Analysis (Chapter IV)", "Analisis Asosiasi Regional Final Disertasi (BAB IV)")}
                locale={locale}
                explanation={t(
                  "Hover any myocardial segment to view its confounder-adjusted odds ratio (per +1 wall-motion score unit) and Benjamini–Hochberg FDR q-value. Amber outlines mark the four posteromedial-supporting wall segments (segments 4, 5, 10, and 11).",
                  "Arahkan kursor ke setiap segmen miokardium untuk melihat rasio peluang tersesuaikan (per +1 unit skor gerak dinding) dan nilai q Benjamini–Hochberg FDR. Garis kuning menandai empat segmen dinding penyangga posteromedial (segmen 4, 5, 10, dan 11).",
                )}
                interpretation={t(
                  "Mid-inferior segment 10 remained statistically significant after Benjamini–Hochberg FDR adjustment (OR 1.462; 95% CI 1.166–1.831; raw p = 0.00097; q = 0.0166). In contrast, the composite posteromedial-supporting wall index showed a nominal association (raw p = 0.0126; OR 1.450; 95% CI 1.083–1.941) that did NOT reach the 0.05 significance threshold after FDR correction (q = 0.0504). Moreover, adding all 17 individual segments to the multidomain classifier did not improve discrimination (AUROC 0.8812 vs 0.8863; Δ −0.0051; 95% CI −0.0105 to +0.0010; p = 0.114).",
                  "Segmen inferior tengah (segmen 10) tetap signifikan secara statistik pascakoreksi Benjamini–Hochberg FDR (OR 1,462; IK 95% 1,166–1,831; p mentah = 0,00097; q = 0,0166). Sebaliknya, indeks gabungan dinding penyangga posteromedial menunjukkan asosiasi nominal (p mentah = 0,0126; OR 1,450; IK 95% 1,083–1,941) namun TIDAK signifikan pada ambang 0,05 pascakoreksi FDR (q = 0,0504). Penambahan seluruh 17 segmen individual ke model klasifikasi multidomain juga tidak meningkatkan AUROC (0,8812 dibanding 0,8863; p = 0,114).",
                )}
                limitations={t(
                  "Segment wall-motion scores are anatomical wall proxies, not direct functional measurements of papillary muscles. Associations are cross-sectional and do not establish causality.",
                  "Skor gerak dinding merupakan proksi anatomis dinding miokardium, bukan pengukuran langsung fungsi otot papilaris. Seluruh asosiasi bersifat potong-lintang nonkausal.",
                )}
              >
                <BullsEye17Chart mode="mr-association" orOverlay={segOrOverlay} locale={locale} />
              </FigureFrame>
            </section>

            {/* Sensitivities, PISA & Cumulative Threshold Slope Test */}
            <section id="c2-sens" className="fn-panel">
              <span className="fn-tier-band">{t("Tier 3 · Sensitivity, Quantitative PISA Discordance & Slope Homogeneity", "Analisis Sensitivitas, Diskordansi PISA & Homogenitas Kemiringan")}</span>
              <h2>{t("3. Sensitivity Analyses, Quantitative PISA Discordance, and Proportional-Odds Evaluation", "3. Analisis Sensitivitas, Ketidakselarasan PISA Kuantitatif, dan Uji Peluang Proporsional")}</h2>

              <FigureFrame
                figureId="FIG-E6"
                title={t("Sensitivity Forest Plot: Mid-Inferior Segment 10 and Posteromedial Wall Index", "Forest Plot Sensitivitas: Segmen Inferior Tengah 10 dan Indeks Dinding Posteromedial")}
                population={t("Primary, compound-grade, non-organic, complete-17-segment, diagnosis-only AF, and structured-field sensitivities", "Skenario utama, derajat gabungan, non-organik, 17 segmen lengkap, FA diagnosis saja, dan bidang terstruktur")}
                source={t("Final Dissertation Sensitivity Analyses (Chapter IV)", "Analisis Sensitivitas Final Disertasi (BAB IV)")}
                locale={locale}
                explanation={t(
                  "Horizontal bars depict 95% confidence intervals around adjusted odds ratios per +1 wall-motion score unit relative to the null reference line (OR = 1.00).",
                  "Garis horizontal menampilkan interval kepercayaan 95% dari rasio peluang tersesuaikan per +1 unit skor gerak dinding relatif terhadap garis nol (OR = 1,00).",
                )}
                interpretation={t(
                  "Positive directionality persists across compound-grade, organic-descriptor-excluded (n = 8,022), complete-17-segment, and structured-field sensitivities, while attenuating in quantitative PISA endpoints where substantial discordance exists with ordinal clinical grades.",
                  "Arah asosiasi positif tetap terjaga pada skenario derajat gabungan, eksklusi deskriptor organik (n = 8.022), 17 segmen lengkap, dan bidang terstruktur, namun melemah pada target PISA kuantitatif yang memperlihatkan ketidakselarasan nyata terhadap derajat MR ordinal.",
                )}
              >
                <ForestPlotChart rows={forestRows} locale={locale} />
              </FigureFrame>

              <h3>{t("Quantitative PISA Availability and Discordance Against Documented MR Grades", "Ketersediaan dan Ketidakselarasan Parameter Kuantitatif PISA terhadap Derajat MR Terdokumentasi")}</h3>
              <div className="fn-table-scroll">
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th>{t("Quantitative PISA Parameter", "Parameter Kuantitatif PISA")}</th>
                      <th className="fn-num">{t("Available Exams (n)", "Pemeriksaan Tersedia (n)")}</th>
                      <th className="fn-num">{t("Spearman ρ vs Ordinal MR", "Spearman ρ vs MR Ordinal")}</th>
                      <th>{t("Observed Threshold Discordance", "Ketidakselarasan Ambang Teramati")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>{t("Effective Regurgitant Orifice Area (EROA, cm²)", "Luas Orifisium Regurgitasi Efektif (EROA, cm²)")}</strong></td>
                      <td className="fn-num">{formatLocaleInt(pisa.ero_n, locale)}</td>
                      <td className="fn-num">{formatLocaleNumber(pisa.ero_spearman_rho, locale, 4)}</td>
                      <td>{t(`${pisa.ero_ge_0_20_graded_lt3} with EROA ≥ 0.20 cm² graded < MR 3; ${pisa.ero_ge_0_40_graded_lt4} with EROA ≥ 0.40 cm² graded < MR 4`, `${pisa.ero_ge_0_20_graded_lt3} dengan EROA ≥ 0,20 cm² berderajat < MR 3; ${pisa.ero_ge_0_40_graded_lt4} dengan EROA ≥ 0,40 cm² berderajat < MR 4`)}</td>
                    </tr>
                    <tr>
                      <td><strong>{t("Regurgitant Volume (mL)", "Volume Regurgitasi (mL)")}</strong></td>
                      <td className="fn-num">{formatLocaleInt(pisa.vol_n, locale)}</td>
                      <td className="fn-num">{formatLocaleNumber(pisa.vol_spearman_rho, locale, 4)}</td>
                      <td>{t(`${pisa.vol_ge_30_graded_lt3} with RegVol ≥ 30 mL graded < MR 3`, `${pisa.vol_ge_30_graded_lt3} dengan volume regurgitasi ≥ 30 mL berderajat < MR 3`)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 style={{ marginTop: 18 }}>{t("Proportional-Odds Assumption Evaluation Across Four Cumulative MR Thresholds (n = 5,577)", "Evaluasi Asumsi Peluang Proporsional Lintas Empat Ambang Kumulatif MR (n = 5.577)")}</h3>
              <p style={{ fontSize: 13.5 }}>
                {t(
                  "Five of nine clinical covariates violated the proportional-odds assumption (clustered robust Wald χ², df = 3; LVEF p < 0.0001; LA dimension p < 0.0001; LVIDd p = 0.00082; Age p = 0.01605; WMSI p = 0.04459), proving that pooling all ordinal MR grades into one proportional-odds slope is statistically inappropriate.",
                  "Lima dari sembilan kovariat melanggar asumsi peluang proporsional (uji Wald χ² robust tertumpuk, df = 3: LVEF p < 0,0001; dimensi LA p < 0,0001; LVIDd p = 0,00082; usia p = 0,01605; WMSI p = 0,04459), membuktikan bahwa penggabungan seluruh derajat MR ke satu kemiringan proporsional tunggal tidak tepat secara statistik.",
                )}
              </p>
              <div className="fn-table-scroll">
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th>{t("Clinical Research Parameter", "Parameter Penelitian Klinis")}</th>
                      <th className="fn-num">OR MR≥1</th>
                      <th className="fn-num">OR MR≥2</th>
                      <th className="fn-num">OR MR≥3</th>
                      <th className="fn-num">OR MR=4</th>
                      <th className="fn-num">Wald χ²</th>
                      <th className="fn-num">{t("Parametric p", "Nilai p Parametrik")}</th>
                      <th>{t("Assumption Status", "Status Asumsi")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s2.cumulative_slope_test.map((r) => {
                      const pv = Number(r.p_slope_heterogeneity);
                      const isHet = r.po_assumption_status === "SLOPE_HETEROGENEOUS_DO_NOT_POOL";
                      return (
                        <tr key={r.predictor}>
                          <td><strong>{getClinicalParamLabel(r.predictor, locale, { short: true })}</strong></td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.or_ge1), locale, 3)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.or_ge2), locale, 3)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.or_ge3), locale, 3)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.or_eq4), locale, 3)}</td>
                          <td className="fn-num">{formatLocaleNumber(Number(r.sandwich_wald_chi2_df3), locale, 2)}</td>
                          <td className="fn-num">{pv < 0.0001 ? (isId ? "< 0,0001" : "< 0.0001") : formatLocaleNumber(pv, locale, 5)}</td>
                          <td>{isHet ? t("Heterogeneous (do not pool)", "Heterogen (jangan digabung)") : t("Compatible", "Kompatibel")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="c2-limits" className="fn-panel">
              <span className="fn-tier-band">{t("Tier 4 · Negative Findings, Limitations & Component Conclusion", "Temuan Negatif, Keterbatasan & Simpulan Komponen II")}</span>
              <h2>{t("4. Negative Findings, Clinical Boundaries, and Conclusion", "4. Temuan Negatif, Batas Klinis, dan Simpulan")}</h2>
              <ul>
                <li><strong>{t("No Discernible Gain from Nonlinear Ensembles or Adding 17 Segments:", "Tidak Ada Keunggulan Bermakna dari Model Nonlinier maupun Penambahan 17 Segmen:")}</strong> {t("Random Forest (0.8891, p = 0.600), Histogram Gradient Boosting (0.8812, p = 0.358), and adding all 17 individual segments (0.8812, p = 0.114) did not significantly improve discrimination over the parsimonious 19-parameter L2 logistic model.", "Random Forest (0,8891; p = 0,600), Histogram Gradient Boosting (0,8812; p = 0,358), dan penambahan seluruh 17 segmen individual (0,8812; p = 0,114) tidak meningkatkan diskriminasi secara bermakna dibanding regresi logistik L2 19 parameter.")}</li>
                <li><strong>{t("Borderline Composite Posteromedial Index After FDR:", "Indeks Gabungan Posteromedial Tidak Signifikan pada Ambang 0,05:")}</strong> {t("The composite posteromedial-supporting wall index yielded q = 0.0504 after Benjamini–Hochberg correction and is therefore reported honestly as not significant at the 0.05 threshold.", "Indeks gabungan dinding penyangga posteromedial menghasilkan q = 0,0504 pascakoreksi Benjamini–Hochberg sehingga dilaporkan secara jujur tidak signifikan pada ambang 0,05.")}</li>
                <li><strong>{t("Cross-Sectional & Non-Confirmed-FMR Scope:", "Batas Potong-Lintang & Bukan Konfirmasi MR Fungsional:")}</strong> {t("This model characterizes documented MR severity at the time of examination; it does NOT predict future incident MR and does NOT confirm pure functional MR etiology.", "Model ini mengkarakterisasi derajat MR yang terdokumentasi pada pemeriksaan yang sama; model tidak memprediksi kejadian MR di masa depan dan tidak mengonfirmasi bahwa seluruh kasus adalah MR fungsional murni.")}</li>
              </ul>
            </section>
          </div>
        );
      })()}

      {/* ======================== COMPONENT III ======================== */}
      {tab === "c3" && (
        <div>
          <PageToc items={c3Toc} label={t("Component III sections", "Navigasi Komponen III")} />

          <section id="c3-summary" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 1 · Summary of Primary Findings", "Ringkasan Hasil Utama")}</span>
            <h2>{t("Component III: Continuous Multidimensional Echocardiographic Phenomapping", "Komponen III: Fenomapping Ekokardiografi Multidimensional Kontinu")}</h2>
            <p>
              <strong>{t("Scientific Question & Objective:", "Pertanyaan Ilmiah & Tujuan:")}</strong>{" "}
              {t(
                "To derive a temporally stable, clinically interpretable continuous latent representation of cardiac structure and function from 14 routine echocardiographic parameters while explicitly evaluating whether discrete clustering is supported.",
                "Menurunkan representasi laten kontinu struktur dan fungsi jantung yang stabil secara temporal dan bermakna klinis dari 14 parameter ekokardiografi rutin sekaligus mengevaluasi secara objektif dukungan terhadap pengelompokan diskrit.",
              )}
            </p>
            <p>
              <strong>{t("Analytic Population & Complete-Case Policy:", "Populasi Analitik & Kebijakan Kasus Lengkap:")}</strong>{" "}
              {t(
                "Strict complete-case adult cohort of 7,061 examinations/patients across 14 core parameters (4,533 development in 2019–2024; 2,528 temporal evaluation in 2025–2026) with zero silent imputation.",
                "Kohort kasus lengkap ketat dewasa sebanyak 7.061 pemeriksaan/pasien pada 14 parameter inti (4.533 pengembangan periode 2019–2024; 2.528 evaluasi temporal periode 2025–2026) tanpa imputasi tersembunyi.",
              )}
            </p>

            <div className="fn-metrics-grid" style={{ marginTop: 14, marginBottom: 4 }}>
              <MetricTile
                label={t("Complete-Case Cohort", "Kohort Kasus Lengkap")}
                value={`N = ${formatLocaleInt(s3.metrics.cohorts.primary_vars14_n, locale)}`}
                sublabel={t("4,533 dev (2019–2024) · 2,528 eval (2025–2026)", "4.533 dev (2019–2024) · 2.528 eval (2025–2026)")}
                accent="navy"
              />
              <MetricTile
                label={t("Bootstrap & Temporal Stability (φ)", "Stabilitas Bootstrap & Temporal (φ)")}
                value={isId ? "0,977 / 0,987" : "0.977 / 0.987"}
                sublabel={t("Minimum Tucker congruence across all four continuous axes", "Kongruensi Tucker minimum lintas keempat dimensi kontinu")}
                accent="teal"
              />
              <MetricTile
                label={t("Clustering Tendency Diagnostic", "Diagnostik Kecenderungan Klaster")}
                value={isId ? "Hopkins 0,601" : "Hopkins 0.601"}
                sublabel={t("Gaussian null (silhouette 0.372; ARI 0.589) → Continuous", "Nol-Gaussian (silhouette 0,372; ARI 0,589) → Kontinu")}
                accent="amber"
              />
              <MetricTile
                label={t("Oblique Sensitivity (Promax max |φᵢⱼ|)", "Sensitivitas Oblique (Promax maks |φᵢⱼ|)")}
                value={formatLocaleNumber(0.6239, locale, 4)}
                sublabel={t("Confirms expected physiological cross-domain coupling", "Mengonfirmasi keterkaitan fisiologis antardomain")}
                accent="slate"
              />
            </div>

            <FigureFrame
              figureId="DIAGRAM 11"
              title={t("Clinical Interpretation of the Four Continuous Phenotypic Dimensions", "Diagram Interpretasi Klinis Empat Dimensi Fenotipe Kontinu")}
              population={t("Oriented Four-Factor Varimax EFA (N = 7,061 complete cases)", "EFA Varimax Empat Faktor Terorientasi (N = 7.061 kasus lengkap)")}
              source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
              locale={locale}
              explanation={t(
                "Each panel lists the final factor name, dominant anchor parameters with loading signs, clinical interpretation of higher positive scores, and temporal Tucker congruence on the 2025–2026 evaluation cohort.",
                "Setiap panel menampilkan nama faktor final, parameter jangkar dominan beserta arah muatannya, makna klinis skor positif lebih tinggi, serta kongruensi Tucker temporal pada kohort evaluasi 2025–2026.",
              )}
              interpretation={t(
                "The four dimensions capture complementary continuous physiological axes rather than mutually exclusive clinical diagnoses. No unvalidated normal–abnormal cutoffs or disease labels are imposed.",
                "Keempat dimensi merepresentasikan sumbu fisiologis kontinu yang saling melengkapi, bukan empat kategori diagnosis yang saling terpisah. Tidak ditetapkan batas normal–abnormal maupun kategori risiko baru yang belum divalidasi.",
              )}
            >
              <FourDimensionPhenotypeDiagram locale={locale} />
            </FigureFrame>
          </section>

          {/* Factor Loadings & Communalities */}
          <section id="c3-loadings" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 2 · Factor Loadings & Communalities", "Muatan Faktor & Komunalitas")}</span>
            <h2>{t("1. Varimax-Rotated Factor Loading Matrix and Parameter Communalities", "1. Matriks Muatan Faktor Rotasi Varimax dan Komunalitas Parameter")}</h2>

            <FigureFrame
              figureId="FIG-E7"
              title={t("Four-Factor Varimax Loading Matrix Across 14 Echocardiographic Parameters", "Matriks Muatan Empat Faktor Varimax pada 14 Parameter Ekokardiografi")}
              population={t("Development Complete-Case Cohort (n = 4,533)", "Kohort Pengembangan Kasus Lengkap (n = 4.533)")}
              source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
              locale={locale}
              explanation={t(
                "Teal cells indicate positive factor loadings; amber cells indicate negative loadings; asterisks (*) highlight dominant loadings (|loading| ≥ 0.40). Communality (h²) indicates the share of each parameter's variance captured by the four factors.",
                "Sel hijau menunjukkan muatan positif; sel kuning menunjukkan muatan negatif; tanda (*) menyoroti muatan dominan (|muatan| ≥ 0,40). Komunalitas (h²) menunjukkan proporsi varians masing-masing parameter yang dijelaskan oleh keempat faktor.",
              )}
              interpretation={t(
                "A clean simple structure emerges: F1 captures systolic dysfunction and regional wall motion (WMSI +0.939, LVEF −0.815), F2 captures LV dilation and hypertrophy (LVMI +0.826, LVIDd +0.727), F3 captures concentric LV remodeling (RWT +0.877, LVIDd −0.521), and F4 captures valvular regurgitation and ventricular filling (E/e′ +0.517, TR +0.511, E/A +0.494, MR +0.481).",
                "Terbentuk struktur sederhana yang sangat konsisten secara klinis: F1 menangkap disfungsi sistolik dan gerak dinding regional (WMSI +0,939; LVEF −0,815), F2 menangkap dilatasi dan hipertrofi LV (LVMI +0,826; LVIDd +0,727), F3 menangkap remodeling konsentrik LV (RWT +0,877; LVIDd −0,521), dan F4 menangkap regurgitasi katup serta pengisian ventrikel (E/e′ +0,517; TR +0,511; E/A +0,494; MR +0,481).",
              )}
            >
              <FactorLoadingHeatmap rows={heatmapRows} locale={locale} />
            </FigureFrame>

            <FigureFrame
              figureId="FIG-E7B"
              title={t("Shared Variance (Communality h²) versus Unique Variance (1 − h²)", "Proporsi Varians Bersama (Komunalitas h²) dibanding Varians Unik (1 − h²)")}
              population={t("Development Complete-Case Cohort (n = 4,533)", "Kohort Pengembangan Kasus Lengkap (n = 4.533)")}
              source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
              locale={locale}
              explanation={t(
                "Bars rank all 14 parameters from highest to lowest communality (h²). Amber bars highlight low-communality parameters (< 0.25) retaining substantial unique variance outside the four-factor space.",
                "Batang mengurutkan seluruh 14 parameter dari komunalitas tertinggi ke terendah. Warna kuning menyoroti parameter berkomunalitas rendah (< 0,25) yang mempertahankan varians unik besar di luar ruang empat faktor.",
              )}
              interpretation={t(
                "TAPSE (h² = 0.156) and E-wave deceleration time (h² = 0.099) retain more than 84% unique variance, proving that right ventricular longitudinal function and deceleration time must still be evaluated directly alongside the four factor scores.",
                "TAPSE (h² = 0,156) dan waktu deselerasi gelombang E (h² = 0,099) menyimpan lebih dari 84% varians unik, menegaskan bahwa fungsi sistolik ventrikel kanan dan waktu deselerasi harus tetap dinilai secara terpisah di samping keempat skor faktor.",
              )}
            >
              <CommunalityBarChart rows={heatmapRows.map((r) => ({ label: r.label, h2: r.h2 }))} locale={locale} />
            </FigureFrame>
          </section>

          {/* Parallel Analysis & Stability */}
          <section id="c3-stability" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 3 · Factor Count Selection, Stability & Variable-Set Sensitivity", "Pemilihan Jumlah Faktor, Stabilitas & Sensitivitas Himpunan Parameter")}</span>
            <h2>{t("2. Horn Parallel Analysis, Candidate Factor Solutions (k = 3–5), and Cross-Subset Stability", "2. Analisis Paralel Horn, Perbandingan Kandidat Jumlah Faktor (k = 3–5), dan Stabilitas Lintas Himpunan Parameter")}</h2>

            <div className="fn-table-scroll">
              <table className="fn-table" style={{ fontSize: 12.5 }}>
                <thead>
                  <tr>
                    <th>{t("Candidate Factors (k)", "Kandidat Faktor (k)")}</th>
                    <th className="fn-num">{t("Observed λ_k", "Nilai Eigen λ_k")}</th>
                    <th className="fn-num">{t("Horn 95th %ile", "Horn Persentil ke-95")}</th>
                    <th className="fn-num">AIC</th>
                    <th className="fn-num">BIC</th>
                    <th className="fn-num">{t("Bootstrap Min φ", "Bootstrap Min φ")}</th>
                    <th className="fn-num">{t("Internal Split Min φ", "Belah Internal Min φ")}</th>
                    <th className="fn-num">{t("Temporal Eval Min φ", "Eval Temporal Min φ")}</th>
                  </tr>
                </thead>
                <tbody>
                  {s3.k3_k4_k5_stability.map((r) => {
                    const isSelected = Number(r.k) === 4;
                    return (
                      <tr key={r.k} style={isSelected ? { background: "#F0FDFA" } : undefined}>
                        <td><strong>{isId ? `k = ${r.k} Faktor` : `k = ${r.k} Factors`}{isSelected ? (isId ? " (Terpilih)" : " (Selected)") : ""}</strong></td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.pca_eig_k), locale, 4)}</td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.horn_p95_k), locale, 4)}</td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.fa_aic), locale, 1)}</td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.fa_bic), locale, 1)}</td>
                        <td className="fn-num"><strong>{formatLocaleNumber(Number(r.dev_boot50_phi_min_worst), locale, 4)}</strong></td>
                        <td className="fn-num"><strong>{formatLocaleNumber(Number(r.dev_internal_temp_phi_min), locale, 4)}</strong></td>
                        <td className="fn-num"><strong>{formatLocaleNumber(Number(r.eval_2025_26_phi_min), locale, 4)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="fn-two-col">
              <FigureFrame
                figureId="FIG-E8"
                title={t("Scree Plot and Horn Parallel Analysis (14 Parameters)", "Plot Scree dan Analisis Paralel Horn (14 Parameter)")}
                population={t("Development Cohort (n = 4,533; 200 random permutations)", "Kohort Pengembangan (n = 4.533; 200 permutasi acak)")}
                source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
                locale={locale}
                explanation={t(
                  "Solid navy line displays observed correlation eigenvalues; dashed amber line displays 95th-percentile random Gaussian eigenvalues.",
                  "Garis biru padat menunjukkan nilai eigen teramati; garis kuning putus-putus menunjukkan persentil ke-95 analisis paralel Horn.",
                )}
                interpretation={t(
                  "Exactly four factors exceed the Horn 95th-percentile threshold (λ₄ = 1.1618 > 1.0594; λ₅ = 0.9035 < 1.0454). Whereas k = 3 had slightly higher temporal congruence (0.9900 vs 0.9872) and k = 5 had lower AIC/BIC, both k = 3 (internal split min φ = 0.5579) and k = 5 (bootstrap min φ = 0.0936; temporal min φ = 0.3215) suffered severe instability.",
                  "Tepat empat faktor melampaui ambang persentil ke-95 Horn (λ₄ = 1,1618 > 1,0594; λ₅ = 0,9035 < 1,0454). Meskipun k = 3 memiliki kongruensi temporal sedikit lebih tinggi (0,9900) dan k = 5 memiliki AIC/BIC lebih rendah, baik k = 3 (belah internal min φ = 0,5579) maupun k = 5 (bootstrap min φ = 0,0936; temporal min φ = 0,3215) mengalami ketidakstabilan tajam.",
                )}
              >
                <ScreeParallelChart data={s3.scree_parallel_14} locale={locale} />
              </FigureFrame>

              <FigureFrame
                figureId="FIG-E9"
                title={t("Tucker Congruence Stability Across k = 3–5 and 12/16-Parameter Sensitivities", "Stabilitas Kongruensi Tucker Lintas k = 3–5 dan Sensitivitas 12/16 Parameter")}
                population={t("Dev n = 4,533 · Eval n = 2,528 · 12-param N = 7,163 · 16-param (+AR/MS) N = 976", "Dev n = 4.533 · Eval n = 2.528 · 12 parameter N = 7.163 · 16 parameter (+AR/MS) N = 976")}
                source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
                locale={locale}
                explanation={t(
                  "Top panel compares stability metrics across k = 3, 4, and 5; bottom panel shows factor congruence when excluding valve grades (12 parameters) or adding aortic regurgitation and mitral stenosis grades (16 parameters).",
                  "Panel atas membandingkan stabilitas lintas k = 3, 4, dan 5; panel bawah menampilkan kongruensi tiap faktor ketika derajat katup dikeluarkan (12 parameter) atau AR dan MS ditambahkan (16 parameter).",
                )}
                interpretation={t(
                  "Excluding valve grades preserves all four factors (φ = 0.943–1.000). Adding AR and MS (complete-case subsample n = 976) preserves F1–F3 (φ ≥ 0.970) while shifting F4 (φ = 0.691), potentially reflecting subsample composition differences.",
                  "Pengecualian derajat katup mempertahankan keempat faktor (φ = 0,943–1,000). Penambahan AR dan MS pada subsampel kasus lengkap (n = 976) mempertahankan F1–F3 (φ ≥ 0,970) sementara F4 bergeser (φ = 0,691) yang berpotensi terkait perbedaan komposisi subsampel.",
                )}
              >
                <TuckerStabilityChart groups={kStabilityGroups} locale={locale} />
                <TuckerStabilityChart groups={varSetGroups} locale={locale} />
              </FigureFrame>
            </div>
          </section>

          {/* Clustering Diagnostics & Clinical Target Discrimination */}
          <section id="c3-targets" className="fn-panel">
            <h2>{t("3. Clustering Tendency Diagnostics and Clinical Target Discrimination", "3. Evaluasi Kecenderungan Pengelompokan dan Diskriminasi Target Klinis")}</h2>
            <p>
              {t(
                "Under a realistic Gaussian null reference, the Hopkins statistic averaged 0.6013 (SD 0.0053; naive uniform-box Hopkins 0.8408 reflects elliptical correlation rather than clusters). Best-case two-cluster partitioning yielded weak-to-moderate silhouette (0.3717) and modest cross-algorithm agreement between K-means and Gaussian Mixture Models (ARI = 0.5893). These diagnostics support retaining continuous factor coordinates rather than forcing discrete patient subtypes.",
                "Dengan acuan nol-Gaussian yang realistis, statistik Hopkins menunjukkan rerata 0,6013 (SD 0,0053; nilai kotak seragam naif 0,8408 mencerminkan korelasi eliptis, bukan klaster terpisah). Partisi dua klaster terbaik hanya menghasilkan silhouette 0,3717 dan kesesuaian moderat antara K-means dan Gaussian Mixture Model (ARI = 0,5893), sehingga mendukung representasi kontinu dibanding pengelompokan diskrit.",
              )}
            </p>

            <FigureFrame
              figureId="FIG-E10"
              title={t("Clinical Target Discrimination: LVEF + WMSI vs 4-Component PCA vs 4-Factor Varimax EFA", "Diskriminasi Target Klinis: LVEF + WMSI dibanding PCA-4 dan EFA Varimax-4")}
              population={t("Temporal Evaluation (n = 2,528; target-defining parameters excluded)", "Evaluasi Temporal (n = 2.528; indikator pendefinisi target dikeluarkan)")}
              source={t("Final Dissertation Analysis (Chapter IV, Component III)", "Analisis Final Disertasi (BAB IV, Komponen III)")}
              locale={locale}
              explanation={t(
                "Compares temporal evaluation AUROC across documented clinical diagnoses and MR ≥ 3 using LVEF + WMSI alone (gray), 4-component PCA (amber), and 4-factor Varimax EFA (teal).",
                "Membandingkan AUROC evaluasi temporal lintas diagnosis klinis terdokumentasi dan MR ≥ 3 menggunakan LVEF + WMSI saja (abu-abu), PCA 4 komponen (kuning), dan EFA Varimax 4 faktor (hijau).",
              )}
              interpretation={t(
                "Four-factor Varimax substantially outperformed LVEF + WMSI on hypertensive heart disease, rheumatic/valvular disease, and MR ≥ 3, while 4-component PCA achieved marginally higher AUROC on several targets—confirming EFA is selected for structural interpretability and rotational invariance rather than universal AUROC superiority. Rare atrial fibrillation (32 eval events) discriminated near chance (AUROC 0.4414).",
                "EFA Varimax 4 faktor mengungguli LVEF + WMSI pada penyakit jantung hipertensi, penyakit jantung rematik/katup, dan MR ≥ 3, namun PCA 4 komponen sedikit lebih tinggi pada sebagian target sehingga pemilihan EFA bertumpu pada interpretabilitas klinis dan stabilitas rotasi. Target langka fibrilasi atrium (32 kejadian evaluasi) hanya mendekati peluang acak (AUROC 0,4414).",
              )}
            >
              <ClinicalTargetDiscriminationChart rows={s3TargetChartRows} locale={locale} />
            </FigureFrame>

            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>{t("Clinical Target", "Target Klinis")}</th>
                    <th>{t("Parameter Set", "Himpunan Parameter")}</th>
                    <th className="fn-num">{t("Eval Events", "Kejadian Eval")}</th>
                    <th className="fn-num">LVEF + WMSI</th>
                    <th className="fn-num">{t("PCA-4 AUROC", "AUROC PCA-4")}</th>
                    <th className="fn-num">{t("Varimax-4 AUROC", "AUROC Varimax-4")}</th>
                  </tr>
                </thead>
                <tbody>
                  {s3.leakfree_targets.map((r) => {
                    const lbl = formatTargetLabel(r.target, r.feature_set, locale);
                    return (
                      <tr key={`${r.target}_${r.feature_set}`}>
                        <td><strong>{lbl.targetName}</strong></td>
                        <td>{lbl.exclusionNote}</td>
                        <td className="fn-num">{formatLocaleInt(Number(r.eval_events), locale)}</td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.eval_LVEF_WMSI_2), locale, 4)}</td>
                        <td className="fn-num">{formatLocaleNumber(Number(r.eval_PCA_4), locale, 4)}</td>
                        <td className="fn-num"><strong>{formatLocaleNumber(Number(r.eval_Varimax_4), locale, 4)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section id="c3-limits" className="fn-panel">
            <span className="fn-tier-band">{t("Tier 4 · Negative Findings, Limitations & Component Conclusion", "Temuan Negatif, Keterbatasan & Simpulan Komponen III")}</span>
            <h2>{t("4. Negative Findings, Interpretation Boundaries, and Conclusion", "4. Temuan Negatif, Batas Interpretasi, dan Simpulan")}</h2>
            <ul>
              <li><strong>{t("Weak Discrete Clustering Support:", "Dukungan Lemah terhadap Klaster Diskrit:")}</strong> {t("Routine echocardiographic variation follows continuous gradients under the examined scaling; discrete disease phenogroups are not imposed.", "Variasi ekokardiografi rutin mengikuti gradien kontinu pada skala parameter yang diuji sehingga tidak dibentuk kelompok penyakit diskrit buatan.")}</li>
              <li><strong>{t("No Universal Discrimination Superiority Over PCA:", "Tidak Ada Keunggulan Universal atas PCA:")}</strong> {t("PCA achieved marginally higher AUROC on several targets, and rare atrial fibrillation performed near chance (AUROC 0.4414).", "PCA mencatat AUROC sedikit lebih tinggi pada beberapa target, dan fibrilasi atrium langka hanya mendekati acak (AUROC 0,4414).")}</li>
              <li><strong>{t("Factor 4 Sensitivity & Low-Communality Indicators:", "Sensitivitas Faktor 4 & Parameter Berkomunalitas Rendah:")}</strong> {t("Adding AR/MS shifted Factor 4 congruence to φ = 0.691 on the n = 976 complete-case subsample, while TAPSE (h² = 0.156) and DT (h² = 0.099) must always be interpreted separately.", "Penambahan AR dan MS menggeser kongruensi Faktor 4 menjadi φ = 0,691 pada subsampel n = 976, sedangkan TAPSE (h² = 0,156) dan DT (h² = 0,099) tetap harus dibaca tersendiri.")}</li>
              <li><strong>{t("Component Conclusion:", "Simpulan Komponen III:")}</strong> {t("Oriented four-factor Varimax analysis establishes a reproducible, clinically coherent continuous multidimensional phenotypic representation across 7,061 complete echocardiographic examinations without unvalidated diagnostic cutoffs.", "Analisis faktor eksploratori Varimax empat dimensi terorientasi menghasilkan representasi fenotipe multidimensional kontinu yang stabil dan bermakna klinis pada 7.061 pemeriksaan lengkap tanpa menetapkan batas diagnosis buatan.")}</li>
            </ul>
          </section>
        </div>
      )}
    </article>
  );
}
