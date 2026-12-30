import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { LOCKED_MODELS } from "@fenotipe/scientific-engine";
import { formatLocaleNumber, getClinicalParamLabel } from "@fenotipe/data-schema";
import { FactorLoadingHeatmap } from "@fenotipe/visualization";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge, ZoomableVisual } from "@fenotipe/ui";
import { useWorkstation } from "./WorkstationContext";

function parseNullableNum(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/* ============================================================================
 * MODULE 04 — LVEF CALIBRATION (COMPONENT I)
 * ============================================================================ */
export function Module04LvefCalibration() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const s1 = ws.assessment.study1;
  const s1Eval = AGGREGATE_EVIDENCE.study1.metrics.eval_all_1624;
  const obsBp = ws.observedBiplaneComparatorPct;
  const residualCal =
    s1.calibratedLvefPct !== null && obsBp !== null && Number.isFinite(obsBp)
      ? s1.calibratedLvefPct - obsBp
      : null;
  const residualRaw =
    s1.teichholzInputPct !== null && obsBp !== null && Number.isFinite(obsBp)
      ? s1.teichholzInputPct - obsBp
      : null;

  return (
    <article>
      <SectionHeader
        code={t("MODULE 04 · COMPONENT I — MEASUREMENT CALIBRATION", "MODUL 04 · KOMPONEN I — KALIBRASI PENGUKURAN")}
        title={t("Left Ventricular Ejection Fraction Calibration", "Kalibrasi Pengukuran Fraksi Ejeksi Ventrikel Kiri")}
        subtitle={t(
          "Calibrates basal Teichholz LVEF toward the Biplane Simpson reference comparator using 14 left ventricular geometric and 17-segment regional wall-motion parameters, accompanied by a companion LVEF < 40% probability model.",
          "Mengkalibrasi LVEF Teichholz basal menuju pembanding referensi Biplane Simpson menggunakan 14 parameter geometri ventrikel kiri dan gerak dinding regional 17 segmen, disertai model probabilitas pendamping LVEF < 40%.",
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Recorded Teichholz LVEF", "LVEF Teichholz Tercatat")}
          value={s1.teichholzInputPct !== null ? `${formatLocaleNumber(s1.teichholzInputPct, locale, 1)}%` : "—"}
          sublabel={s1.lvefBandRaw ? `${t("Category", "Kategori")}: ${s1.lvefBandRaw}` : t("Required (5% to 95%)", "Wajib (5% hingga 95%)")}
          accent="slate"
        />
        <MetricTile
          label={t("Calibrated LVEF Estimate", "Estimasi LVEF Terkalibrasi")}
          value={s1.eligible && s1.calibratedLvefPct !== null ? `${formatLocaleNumber(s1.calibratedLvefPct, locale, 2)}%` : t("Not Eligible", "Tidak Layak")}
          sublabel={t("Statistical adjustment, not direct Biplane measurement", "Penyesuaian statistik, bukan pengukuran Biplane langsung")}
          accent={s1.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Calibration Adjustment", "Penyesuaian Kalibrasi")}
          value={
            s1.deltaFromTeichholzPct !== null
              ? `${formatLocaleNumber(Math.abs(s1.deltaFromTeichholzPct), locale, 2)} pp`
              : "—"
          }
          sublabel={
            s1.deltaFromTeichholzPct !== null
              ? `${t("Signed", "Bertanda")}: ${formatLocaleNumber(s1.deltaFromTeichholzPct, locale, 2, true)} pp · ${s1.reclassified ? t("Category changed", "Kategori berubah") : t("Category unchanged", "Kategori tetap")}`
              : ""
          }
          accent="navy"
        />
        <MetricTile
          label={t("Probability Biplane < 40%", "Probabilitas Biplane < 40%")}
          value={s1.probLvefLt40 !== null ? `${formatLocaleNumber(s1.probLvefLt40 * 100, locale, 2)}%` : "—"}
          sublabel={
            s1.predLvefLt40AtDevThreshold !== null
              ? `${t("Threshold", "Ambang")} ${formatLocaleNumber(s1.thresholdUsed, locale, 4)} → ${s1.predLvefLt40AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")}`
              : ""
          }
          accent="navy"
        />
      </div>

      {/* Eligibility, Imputation & Optional Non-Leaking Biplane Comparator */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Eligibility, Completeness, and Imputation Summary", "Ringkasan Kelayakan, Kelengkapan, dan Imputasi")}</h2>
          <div style={{ marginBottom: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={s1.eligible ? "verified" : "caution"} text={s1.eligible ? t("ELIGIBLE", "LAYAK") : t("NOT ELIGIBLE", "TIDAK LAYAK")} />
            <StatusBadge status="info" text={`${t("Observed", "Teramati")}: ${s1.observedFeatureCount}/${s1.totalFeatureCount}`} />
            <StatusBadge
              status={s1.heavyImputationWarning ? "caution" : "info"}
              text={`${t("Imputation share", "Proporsi imputasi")}: ${formatLocaleNumber(s1.imputedFraction * 100, locale, 1)}%`}
            />
          </div>
          {!s1.eligible && (
            <ResearchUseCallout
              variant="amber"
              title={t("Model Eligibility Requirement Not Met", "Syarat Kelayakan Model Belum Terpenuhi")}
              text={s1.ineligibilityReasons.join(" · ")}
            />
          )}
          {s1.eligible && (
            <p className="fn-small-muted">
              {s1.imputedFeatures.length > 0
                ? `${t("Development-cohort median imputed for:", "Median kohort pengembangan diimputasi untuk:")} ${s1.imputedFeatures
                    .map((f) => getClinicalParamLabel(f, locale, { short: true }))
                    .join(", ")}.`
                : t("All 14 clinical parameters were directly observed (0% median imputation).", "Seluruh 14 parameter klinis teramati langsung (0% imputasi median).")}
            </p>
          )}
          {s1.applicabilityWarnings.length > 0 && (
            <ResearchUseCallout
              variant="amber"
              title={t("Applicability Notices", "Catatan Aplikabilitas")}
              text={s1.applicabilityWarnings.join(" · ")}
            />
          )}

          {/* Optional Observed Biplane Comparator (strictly non-leaking) */}
          <div className="fn-ws-comparator-box" style={{ marginTop: 14 }}>
            <label htmlFor="ws-m04-biplane" style={{ fontSize: 12.5, fontWeight: 700, color: "#0F2537" }}>
              {t("Optional Observed Biplane LVEF Comparator (%) for Research Comparison Only", "Pembanding LVEF Biplane Terukur Opsional (%) Khusus Perbandingan Penelitian")}
            </label>
            <input
              id="ws-m04-biplane"
              type="number"
              step="0.1"
              placeholder={t("Leave blank if unavailable (never enters calculation)", "Kosongkan bila tidak tersedia (tidak masuk perhitungan)")}
              value={obsBp ?? ""}
              onChange={(e) => ws.setObservedBiplaneComparatorPct(parseNullableNum(e.target.value))}
              style={{ marginTop: 5, width: "100%", padding: "7px 9px", fontFamily: "var(--font-mono)", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 4 }}
            />
            {residualCal !== null && residualRaw !== null && (
              <div className="fn-small-muted" style={{ marginTop: 6 }}>
                <strong>{t("Comparison Residual (Zero Target Leakage):", "Residual Pembandingan (Nol Kebocoran Target):")}</strong>{" "}
                {t("Raw Teichholz − Biplane =", "Teichholz Awal − Biplane =")}{" "}
                <code>{formatLocaleNumber(residualRaw, locale, 2, true)} pp</code> ·{" "}
                {t("Calibrated − Biplane =", "Terkalibrasi − Biplane =")}{" "}
                <code>{formatLocaleNumber(residualCal, locale, 2, true)} pp</code>.
              </div>
            )}
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("Temporal Evaluation Reference and Interpretation Limits", "Referensi Evaluasi Temporal dan Batas Interpretasi")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Metric (Temporal Evaluation n = 1,624)", "Metrik (Evaluasi Temporal n = 1.624)")}</th>
                  <th>{t("Raw Teichholz", "Teichholz Awal")}</th>
                  <th>{t("Calibrated Ridge (α = 1.0)", "Ridge Terkalibrasi (α = 1,0)")}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>{t("Mean Absolute Error (MAE)", "Galat Absolut Rerata (MAE)")}</td><td>{formatLocaleNumber(s1Eval.raw.mae, locale, 2)} pp</td><td><strong>{formatLocaleNumber(s1Eval.f3_ridge.mae, locale, 2)} pp</strong> ({formatLocaleNumber(-0.78, locale, 2)} pp)</td></tr>
                <tr><td>{t("Root Mean Square Error (RMSE)", "Akar Galat Kuadrat Rerata (RMSE)")}</td><td>{formatLocaleNumber(s1Eval.raw.rmse, locale, 2)} pp</td><td><strong>{formatLocaleNumber(s1Eval.f3_ridge.rmse, locale, 2)} pp</strong></td></tr>
                <tr><td>{t("Systematic Bias (Mean Difference)", "Bias Sistematis (Selisih Rerata)")}</td><td>{formatLocaleNumber(s1Eval.raw.bias, locale, 2, true)} pp</td><td><strong>{formatLocaleNumber(s1Eval.f3_ridge.bias, locale, 2, true)} pp</strong></td></tr>
                <tr><td>{t("95% Limits of Agreement Width", "Lebar Batas Kesepakatan 95%")}</td><td>{formatLocaleNumber(s1Eval.raw.loa_width, locale, 2)} pp</td><td><strong>{formatLocaleNumber(s1Eval.f3_ridge.loa_width, locale, 2)} pp</strong></td></tr>
                <tr><td>{t("Coefficient of Determination (R²)", "Koefisien Determinasi (R²)")}</td><td>{formatLocaleNumber(s1Eval.raw.r2, locale, 4)}</td><td><strong>{formatLocaleNumber(s1Eval.f3_ridge.r2, locale, 4)}</strong></td></tr>
                <tr><td>{t("Three-Category Discordance", "Diskordansi Tiga Kategori")}</td><td>{formatLocaleNumber(18.17, locale, 2)}%</td><td><strong>{formatLocaleNumber(15.21, locale, 2)}%</strong></td></tr>
                <tr><td>{t("Companion LVEF < 40% Discrimination", "Diskriminasi Pendamping LVEF < 40%")}</td><td>—</td><td><strong>AUROC {formatLocaleNumber(0.9803, locale, 4)} · AUPRC {formatLocaleNumber(0.9778, locale, 4)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 12 }}>
            <ResearchUseCallout
              variant="amber"
              title={t("How to Interpret Calibrated LVEF and Its Limits", "Cara Menafsirkan LVEF Terkalibrasi dan Batasannya")}
              text={t(
                "Calibrated LVEF represents a statistical adjustment toward Biplane Simpson rather than true biological LVEF. Population Bland–Altman limits (15.59 pp) remain clinically wide and are not individual prediction intervals; calibration never replaces direct Biplane imaging.",
                "Nilai LVEF terkalibrasi merupakan penyesuaian statistik terhadap Biplane Simpson, bukan LVEF biologis sejati. Batas kesepakatan Bland–Altman tingkat populasi (15,59 pp) tetap lebar secara klinis dan bukan interval prediksi individual; kalibrasi tidak menggantikan pencitraan Biplane langsung.",
              )}
            />
          </div>
        </section>
      </div>

      {/* Exact Standardized Linear Decomposition */}
      {s1.eligible && (
        <section className="fn-panel" style={{ marginTop: 16 }}>
          <h2>{t("Standardized Additive Regression Contributions (βᵢ · zᵢ)", "Rincian Kontribusi Aditif Regresi Terstandar (βᵢ · zᵢ)")}</h2>
          <p className="fn-small-muted">
            {t(
              `Model intercept β₀ = ${formatLocaleNumber(LOCKED_MODELS.study1Ridge.intercept, locale, 4)}%. Each row displays the exact standardized score and additive linear contribution to calibrated LVEF. These are mathematical regression terms, not causal physiological effects.`,
              `Intersep model β₀ = ${formatLocaleNumber(LOCKED_MODELS.study1Ridge.intercept, locale, 4)}%. Setiap baris memperlihatkan skor baku dan kontribusi aditif linear terhadap LVEF terkalibrasi. Nilai ini merupakan suku matematis regresi, bukan efek kausal fisiologis.`,
            )}
          </p>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Clinical Parameter", "Parameter Klinis")}</th>
                  <th className="fn-num">{t("Effective Value", "Nilai Efektif")}</th>
                  <th>{t("Data Source", "Sumber Data")}</th>
                  <th className="fn-num">{t("Standardized z", "Skor z Baku")}</th>
                  <th className="fn-num">{t("Additive Term (pp)", "Suku Aditif (pp)")}</th>
                </tr>
              </thead>
              <tbody>
                {s1.featureContributions.map((fc) => {
                  const isImp = s1.imputedFeatures.includes(fc.feature);
                  return (
                    <tr key={fc.feature}>
                      <td><strong>{getClinicalParamLabel(fc.feature, locale, { short: true, includeUnit: true })}</strong></td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.value, locale, 3)}</code></td>
                      <td>{isImp ? <StatusBadge status="caution" text={t("Median Imputed", "Imputasi Median")} /> : t("Observed", "Teramati")}</td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.standardized, locale, 3, true)}</code></td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.contribution, locale, 3, true)} pp</code></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </article>
  );
}

/* ============================================================================
 * MODULE 05 — MR CHARACTERIZATION (COMPONENT II)
 * ============================================================================ */
export function Module05MrCharacterization() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const s2 = ws.assessment.study2;
  const s2Rows = AGGREGATE_EVIDENCE.study2.ablation_fixed_thr;
  const b0 = s2Rows.find((r) => r.block === "B0_Global" && r.model === "Logit_L2");
  const b5 = s2Rows.find((r) => r.block === "B5_Full_NoReg17" && r.model === "Logit_L2");

  const sortedContrib = s2.eligible
    ? [...s2.featureContributions].sort((a, b) => Math.abs(b.logOddsContribution) - Math.abs(a.logOddsContribution))
    : [];

  return (
    <article>
      <SectionHeader
        code={t("MODULE 05 · COMPONENT II — MULTIDOMAIN MR CHARACTERIZATION", "MODUL 05 · KOMPONEN II — KARAKTERISASI MR MULTIDOMAIN")}
        title={t("Cross-Sectional Multidomain Mitral Regurgitation Characterization", "Karakterisasi Multidomain Lintas-Seksional Regurgitasi Mitral")}
        subtitle={t(
          "Estimates the contemporaneous probability of documented mitral regurgitation ≥ grade 3 using 19 non-MR echocardiographic parameters spanning ventricular mechanics, chamber remodeling, diastolic filling, and right-heart indices.",
          "Mengestimasi probabilitas kontemporer regurgitasi mitral terdokumentasi ≥ derajat 3 dari 19 parameter ekokardiografi bebas variabel MR yang mencakup mekanika ventrikel, remodeling ruang, pengisian diastolik, dan indikator jantung kanan.",
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Cross-Sectional P(MR ≥ Grade 3)", "Probabilitas Lintas-Seksional MR ≥ 3")}
          value={s2.eligible && s2.probMrGe3 !== null ? `${formatLocaleNumber(s2.probMrGe3 * 100, locale, 2)}%` : t("Not Eligible", "Tidak Layak")}
          sublabel={s2.probMrGe3 !== null ? `p = ${formatLocaleNumber(s2.probMrGe3, locale, 4)}` : t("Outside analytic domain", "Di luar domain analitik")}
          accent={s2.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Operating Threshold (0.0458)", "Titik Operasi (0,0458)")}
          value={
            s2.predMrGe3AtDevThreshold === null
              ? "—"
              : s2.predMrGe3AtDevThreshold
                ? t("Above Threshold", "Di Atas Ambang")
                : t("Below Threshold", "Di Bawah Ambang")
          }
          sublabel={t("Fixed development Youden threshold", "Ambang Youden tetap dari kohort pengembangan")}
          accent="navy"
        />
        <MetricTile
          label={t("Documented MR Grade (Reference Only)", "Derajat MR Tercatat (Referensi Saja)")}
          value={ws.input.mr_severity_ord !== null && ws.input.mr_severity_ord !== undefined ? `${t("Grade", "Derajat")} ${ws.input.mr_severity_ord}` : t("Undocumented", "Tidak Tercatat")}
          sublabel={t("Strictly excluded from model predictors", "Dikeluarkan ketat dari prediktor model")}
          accent="slate"
        />
        <MetricTile
          label={t("Observed Clinical Predictors", "Prediktor Klinis Teramati")}
          value={`${s2.observedFeatureCount} / ${s2.totalFeatureCount}`}
          sublabel={`${t("Imputed", "Diimputasi")}: ${formatLocaleNumber(s2.imputedFraction * 100, locale, 1)}% · ${t("Domain eligible", "Kriteria domain")}: ${s2.lockedInclusionCriteriaMet ? t("Yes", "Ya") : t("No", "Tidak")}`}
          accent={s2.heavyImputationWarning ? "amber" : "slate"}
        />
      </div>

      {!s2.eligible && (
        <ResearchUseCallout
          variant="amber"
          title={
            s2.lockedInclusionCriteriaMet
              ? t("Applicability Guard Active (Analytic Domain Criteria Met)", "Pengaman Aplikabilitas Aktif (Kriteria Domain Terpenuhi)")
              : t("Excluded From Component II Analytic Domain", "Dikecualikan dari Domain Analitik Komponen II")
          }
          text={s2.ineligibilityReasons.join(" · ")}
        />
      )}

      {s2.applicabilityWarnings.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <ResearchUseCallout
            variant="amber"
            title={t("Component II Applicability Notices", "Catatan Aplikabilitas Komponen II")}
            text={s2.applicabilityWarnings.join(" · ")}
          />
        </div>
      )}

      {/* Domain Summary + Global Comparator Disclosure */}
      <div className="fn-two-col" style={{ marginTop: 16 }}>
        <section className="fn-panel">
          <h2>{t("Multidomain Clinical Input Summary", "Ringkasan Masukan Klinis Multidomain")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr><th>{t("Clinical Domain", "Domain Klinis")}</th><th>{t("Observed Measurements", "Nilai Pengukuran Teramati")}</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{t("Global & Regional Ventricular", "Ventrikel Global & Regional")}</strong></td>
                  <td>
                    {t("Primary LVEF", "LVEF Primer")}: <code>{ws.input.lvef_primary_pct !== null && ws.input.lvef_primary_pct !== undefined ? `${formatLocaleNumber(ws.input.lvef_primary_pct, locale, 1)}%` : "—"}</code> · WMSI: <code>{ws.assessment.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(ws.assessment.wallMotion.wmsi_17seg, locale, 3) : "—"}</code> · {t("Posteromedial Proxy", "Proksi Posteromedial")}: <code>{ws.assessment.wallMotion.wmsi_pm_posteromedial !== null ? formatLocaleNumber(ws.assessment.wallMotion.wmsi_pm_posteromedial, locale, 3) : "—"}</code>
                  </td>
                </tr>
                <tr>
                  <td><strong>{t("Chamber Remodeling", "Remodeling Ruang Jantung")}</strong></td>
                  <td>
                    LVIDd: <code>{ws.input.lvidd_mm ?? "—"} mm</code> · LVIDs: <code>{ws.input.lvids_mm ?? "—"} mm</code> · LVMI: <code>{ws.input.lvmi_g_m2 ?? "—"} g/m²</code> · LA: <code>{ws.input.la_dim_mm ?? "—"} mm</code> · LA/Ao: <code>{ws.input.la_ao_ratio ?? "—"}</code>
                  </td>
                </tr>
                <tr>
                  <td><strong>{t("Diastolic Filling, Rhythm & Right Heart", "Pengisian Diastolik, Irama & Jantung Kanan")}</strong></td>
                  <td>
                    E/A: <code>{ws.input.e_a_ratio ?? "—"}</code> · E/e′: <code>{ws.input.e_e_prime_ratio ?? "—"}</code> · DT: <code>{ws.input.dt_ms ?? "—"} {t("ms", "mdtk")}</code> · AF: <code>{ws.input.dx_arrhythmia_af === 1 ? t("Yes", "Ada") : ws.input.dx_arrhythmia_af === 0 ? t("No", "Tidak") : "—"}</code> · TR: <code>{ws.input.tr_severity_ord ?? "—"}</code> · TAPSE: <code>{ws.input.tapse_cm ?? "—"} cm</code>
                  </td>
                </tr>
                <tr>
                  <td><strong>{t("Exclusion / Domain Status", "Status Eksklusi / Domain")}</strong></td>
                  <td>
                    {t("Rheumatic / Primary Valve", "Rematik / Katup Primer")}:{" "}
                    <code>
                      {ws.input.has_rhd_or_primary_valve_dx === true
                        ? t("Documented present (excluded)", "Terdokumentasi ada (dikecualikan)")
                        : ws.input.has_rhd_or_primary_valve_dx === false
                          ? t("Documented absent", "Terdokumentasi tidak ada")
                          : t("Unconfirmed", "Belum terkonfirmasi")}
                    </code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("Global Indices vs Multidomain Benchmark", "Perbandingan Indeks Global dan Model Multidomain")}</h2>
          <ResearchUseCallout
            variant="navy"
            title={t("Aggregate Comparator Availability Disclosure", "Pengungkapan Ketersediaan Pembanding Agregat")}
            text={t(
              "Only the full multidomain L2 logistic model was retained as a frozen full-precision estimator; no separate individual-level four-index global estimator artifact was stored. Therefore, individual global-only probabilities are never approximated from rounded tables. The verified aggregate temporal comparison (n = 2,900; 199 events) is shown below.",
              "Hanya model logistik L2 multidomain penuh yang disimpan sebagai estimator presisi penuh terkunci; tidak tersimpan artefak estimator terpisah untuk model empat indeks global tingkat individu. Oleh karena itu, probabilitas indeks global individu tidak pernah direkonstruksi dari tabel terbulatkan. Perbandingan agregat temporal terverifikasi (n = 2.900; 199 kejadian) ditampilkan di bawah.",
            )}
          />
          <div className="fn-table-wrap" style={{ marginTop: 10 }}>
            <table className="fn-table">
              <thead>
                <tr><th>{t("Predictor Architecture", "Arsitektur Prediktor")}</th><th className="fn-num">AUROC</th><th className="fn-num">AUPRC</th><th className="fn-num">Brier</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t("Four Conventional Global Indices", "Empat Indeks Global Konvensional")}</td>
                  <td className="fn-num"><code>{formatLocaleNumber(Number(b0?.auroc ?? 0.7539), locale, 4)}</code></td>
                  <td className="fn-num"><code>{formatLocaleNumber(Number(b0?.auprc ?? 0.1989), locale, 4)}</code></td>
                  <td className="fn-num"><code>{formatLocaleNumber(Number(b0?.brier ?? 0.0597), locale, 4)}</code></td>
                </tr>
                <tr>
                  <td><strong>{t("Multidomain 19-Parameter L2 Logistic (Active)", "Logistik L2 Multidomain 19 Parameter (Aktif)")}</strong></td>
                  <td className="fn-num"><strong><code>{formatLocaleNumber(Number(b5?.auroc ?? 0.8863), locale, 4)}</code></strong></td>
                  <td className="fn-num"><strong><code>{formatLocaleNumber(Number(b5?.auprc ?? 0.379), locale, 4)}</code></strong></td>
                  <td className="fn-num"><strong><code>{formatLocaleNumber(Number(b5?.brier ?? 0.0518), locale, 4)}</code></strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="fn-small-muted" style={{ marginTop: 8 }}>
            {t(
              "Regional Multiplicity Transparency: Mid-Inferior Segment 10 remained associated after Benjamini–Hochberg FDR control (adjusted OR 1.462, q = 0.0166), whereas the composite posteromedial wall proxy was nominal (raw p = 0.0126) and borderline after FDR (OR 1.450, q = 0.0504). Tree ensembles (Random Forest AUROC 0.8891, p = 0.600; Histogram Gradient Boosting AUROC 0.8812, p = 0.358) showed no statistically discernible gain over regularized logistic regression.",
              "Transparansi Uji Jamak Regional: Segmen 10 Mid-Inferior tetap berasosiasi pascakendali FDR Benjamini–Hochberg (OR 1,462; q = 0,0166), sedangkan proksi komposit dinding posteromedial bersifat nominal (p = 0,0126) dan berada di ambang batas pasca-FDR (OR 1,450; q = 0,0504). Model ansambel pohon (Random Forest AUROC 0,8891, p = 0,600; Histogram Gradient Boosting AUROC 0,8812, p = 0,358) tidak menunjukkan keunggulan yang dapat dibedakan secara statistik terhadap regresi logistik teregularisasi.",
            )}
          </p>
        </section>
      </div>

      {/* Exact Standardized Log-Odds Additive Contributions */}
      {s2.eligible && (
        <section className="fn-panel" style={{ marginTop: 16 }}>
          <h2>{t("Standardized Additive Log-Odds Contributions (βᵢ · zᵢ)", "Rincian Kontribusi Aditif Log-Odds Terstandar (βᵢ · zᵢ)")}</h2>
          <ResearchUseCallout
            variant="amber"
            title={t("Model Contributions Are Mathematical Log-Odds Terms, Not Causal Effects", "Kontribusi Model adalah Suku Log-Odds Matematis, Bukan Efek Kausal")}
            text={t(
              `Intercept β₀ = ${formatLocaleNumber(LOCKED_MODELS.study2LogitMr.intercept, locale, 4)}. Values below represent exact additive terms in the standardized logistic equation and must not be interpreted as causal pathways, SHAP attributions, future MR risk, confirmed functional MR etiology, or quantitative PISA severity.`,
              `Intersep β₀ = ${formatLocaleNumber(LOCKED_MODELS.study2LogitMr.intercept, locale, 4)}. Nilai di bawah merupakan suku aditif eksak dalam persamaan logistik terstandar dan tidak boleh ditafsirkan sebagai jalur kausal, atribusi SHAP, risiko MR masa depan, etiologi MR fungsional terkonfirmasi, ataupun keparahan PISA kuantitatif.`,
            )}
          />
          <div className="fn-table-wrap" style={{ marginTop: 10 }}>
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Clinical Parameter (Ordered by Magnitude)", "Parameter Klinis (Urut Besaran)")}</th>
                  <th className="fn-num">{t("Effective Value", "Nilai Efektif")}</th>
                  <th>{t("Data Source", "Sumber Data")}</th>
                  <th className="fn-num">{t("Standardized z", "Skor z Baku")}</th>
                  <th className="fn-num">{t("Log-Odds Term", "Suku Log-Odds")}</th>
                </tr>
              </thead>
              <tbody>
                {sortedContrib.map((fc) => {
                  const isImp = s2.imputedFeatures.includes(fc.feature);
                  return (
                    <tr key={fc.feature}>
                      <td><strong>{getClinicalParamLabel(fc.feature, locale, { short: true, includeUnit: true })}</strong></td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.value, locale, 3)}</code></td>
                      <td>{isImp ? <StatusBadge status="caution" text={t("Median Imputed", "Imputasi Median")} /> : t("Observed", "Teramati")}</td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.standardized, locale, 3, true)}</code></td>
                      <td className="fn-num"><code>{formatLocaleNumber(fc.logOddsContribution, locale, 4, true)}</code></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </article>
  );
}

/* ============================================================================
 * MODULE 06 — CONTINUOUS MULTIDIMENSIONAL PHENOMAPPING (COMPONENT III)
 * ============================================================================ */
export function Module06Phenomapping() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const s3 = ws.assessment.study3;
  const efa = LOCKED_MODELS.study3OrientedEfa;

  const factorsMeta = [
    {
      key: "F1" as const,
      nameEn: "Factor 1: Systolic Dysfunction & Regional Mechanics",
      nameId: "Faktor 1: Disfungsi Sistolik & Mekanika Regional",
      descEn: "Higher positive coordinates reflect lower primary LVEF, elevated WMSI, greater spatial wall-motion dispersion, and posteromedial-supporting wall abnormality.",
      descId: "Koordinat positif lebih tinggi mencerminkan LVEF primer lebih rendah, WMSI meningkat, dispersi spasial gerak dinding tinggi, serta abnormalitas dinding penyangga posteromedial.",
      contributors: ["lvef_primary_pct", "wmsi_17seg", "wmsi_spatial_dispersion_sd", "wmsi_pm_posteromedial"],
      signs: ["−", "+", "+", "+"],
    },
    {
      key: "F2" as const,
      nameEn: "Factor 2: LV Cavity Dilation & Hypertrophy",
      nameId: "Faktor 2: Dilatasi Rongga & Hipertrofi LV",
      descEn: "Higher positive coordinates reflect larger left ventricular end-diastolic diameter (LVIDd) and higher indexed LV mass (LVMI).",
      descId: "Koordinat positif lebih tinggi mencerminkan diameter akhir diastol LV (LVIDd) lebih besar dan indeks massa LV (LVMI) lebih tinggi.",
      contributors: ["lvidd_mm_clean", "lvmi_g_m2_clean"],
      signs: ["+", "+"],
    },
    {
      key: "F3" as const,
      nameEn: "Factor 3: Concentric LV Remodeling",
      nameId: "Faktor 3: Remodeling Konsentris LV",
      descEn: "Higher positive coordinates reflect elevated relative wall thickness (RWT) relative to left ventricular internal cavity size.",
      descId: "Koordinat positif lebih tinggi mencerminkan peningkatan ketebalan dinding relatif (RWT) dibanding ukuran rongga ventrikel kiri.",
      contributors: ["rwt_clean", "lvidd_mm_clean"],
      signs: ["+", "−"],
    },
    {
      key: "F4" as const,
      nameEn: "Factor 4: Valvular Regurgitation & Filling Burden",
      nameId: "Faktor 4: Regurgitasi Katup & Beban Pengisian",
      descEn: "Higher positive coordinates reflect left atrial enlargement, elevated mitral E/e′ and E/A ratios, shorter deceleration time, and documented MR/TR burden.",
      descId: "Koordinat positif lebih tinggi mencerminkan pembesaran atrium kiri, peningkatan rasio E/e′ dan E/A mitral, waktu deselerasi memendek, serta derajat MR/TR terdokumentasi.",
      contributors: ["la_dim_mm_clean", "mr_severity_ord", "tr_severity_ord", "e_e_prime_ratio", "e_a_ratio", "dt_ms"],
      signs: ["+", "+", "+", "+", "+", "−"],
    },
  ];

  const heatmapRows = efa.features.map((feat, i) => ({
    label: getClinicalParamLabel(feat, locale, { short: true }),
    f1: efa.loadings_oriented[i][0],
    f2: efa.loadings_oriented[i][1],
    f3: efa.loadings_oriented[i][2],
    f4: efa.loadings_oriented[i][3],
    h2: efa.communalities[i],
  }));

  return (
    <article>
      <SectionHeader
        code={t("MODULE 06 · COMPONENT III — CONTINUOUS PHENOMAPPING", "MODUL 06 · KOMPONEN III — FENOMAPPING KONTINU")}
        title={t("Continuous Four-Dimension Echocardiographic Phenomapping", "Fenomapping Ekokardiografi Kontinu Empat Dimensi")}
        subtitle={t(
          "Computes four continuous signed latent factor coordinates using oriented Varimax exploratory factor analysis across all 14 complete-case clinical parameters without silent imputation or discrete cluster assignment.",
          "Menghitung empat koordinat faktor laten kontinu bertanda menggunakan analisis faktor eksploratori Varimax terorientasi pada seluruh 14 parameter klinis kasus lengkap tanpa imputasi senyap maupun pelabelan klaster diskrit.",
        )}
      />

      <div style={{ marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <StatusBadge
          status={s3.eligible ? "verified" : "caution"}
          text={
            s3.eligible
              ? t("COMPLETE CASE (14/14 PARAMETERS)", "KASUS LENGKAP (14/14 PARAMETER)")
              : t(`INCOMPLETE (${14 - s3.missingRequiredFeatures.length}/14 PRESENT)`, `BELUM LENGKAP (${14 - s3.missingRequiredFeatures.length}/14 TERISI)`)
          }
        />
        <StatusBadge status="info" text={t("Posterior Mean Transformation", "Transformasi Rata-Rata Posterior")} />
        <StatusBadge status="info" text={t("Continuous Coordinates Only (No Clusters)", "Hanya Koordinat Kontinu (Tanpa Klaster)")} />
      </div>

      {!s3.eligible ? (
        <ResearchUseCallout
          variant="amber"
          title={t("Strict Complete-Case Requirement Active (Zero Silent Imputation)", "Syarat Kasus Lengkap Ketat Aktif (Nol Imputasi Senyap)")}
          text={`${t("Missing required parameters:", "Parameter wajib yang belum terisi:")} ${s3.missingRequiredFeatures
            .map((f) => getClinicalParamLabel(f, locale, { short: true }))
            .join(", ")}.`}
        />
      ) : (
        s3.scores && (
          <>
            <div className="fn-metrics-grid">
              {factorsMeta.map((fm) => {
                const v = s3.scores![fm.key];
                return (
                  <MetricTile
                    key={fm.key}
                    label={isId ? fm.nameId : fm.nameEn}
                    value={formatLocaleNumber(v, locale, 4, true)}
                    sublabel={t("Continuous signed posterior z-coordinate", "Koordinat z posterior bertanda kontinu")}
                    accent={v >= 0 ? "teal" : "navy"}
                  />
                );
              })}
            </div>

            {/* Zero-Centered Continuous Signed Factor Visualization */}
            <section className="fn-panel">
              <h2>{t("Zero-Centered Continuous Factor Coordinate Profile", "Profil Koordinat Faktor Kontinu Berpusat Nol")}</h2>
              <p className="fn-small-muted">
                {t(
                  "Centered at 0.0 (development cohort reference mean). Factor coordinates represent continuous structural and physiological positioning, not discrete patient phenotypes or diagnostic cutoffs.",
                  "Berpusat pada 0,0 (rerata referensi kohort pengembangan). Koordinat faktor merepresentasikan posisi struktural dan fisiologis kontinu, bukan fenotipe pasien diskrit ataupun ambang diagnosis.",
                )}
              </p>
              <ZoomableVisual
                figureId="M06"
                title={t("Zero-Centered Continuous Factor Coordinate Profile", "Profil Koordinat Faktor Kontinu Berpusat Nol")}
                locale={locale}
                clickCanvasToOpen={true}
              >
                <svg
                  viewBox="0 0 760 190"
                  style={{ width: "100%", height: "auto", display: "block" }}
                  role="img"
                  aria-label={t("Zero-centered four-factor continuous profile", "Profil kontinu empat faktor berpusat nol")}
                >
                  <line x1="480" y1="14" x2="480" y2="162" stroke="#0F2537" strokeWidth="1.5" />
                  <line x1="280" y1="162" x2="680" y2="162" stroke="#CBD5E1" strokeWidth="1" />
                  {[-3, -2, -1, 0, 1, 2, 3].map((tk) => {
                    const tx = 480 + (tk / 3) * 200;
                    return (
                      <g key={tk}>
                        <line x1={tx} y1="158" x2={tx} y2="166" stroke="#64748B" />
                        <text x={tx} y="180" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="monospace">
                          {tk > 0 ? `+${tk}` : String(tk)}
                        </text>
                      </g>
                    );
                  })}
                  {factorsMeta.map((fm, idx) => {
                    const val = s3.scores![fm.key];
                    const clamped = Math.max(-3, Math.min(3, val));
                    const barW = (Math.abs(clamped) / 3) * 200;
                    const bx = clamped >= 0 ? 480 : 480 - barW;
                    const by = 24 + idx * 34;
                    return (
                      <g key={fm.key}>
                        <text x="8" y={by + 14} fontSize="11.2" fontWeight="600" fill="#0F2537">
                          {isId ? fm.nameId : fm.nameEn}
                        </text>
                        <rect x={bx} y={by} width={Math.max(2, barW)} height="20" rx="3" fill={clamped >= 0 ? "#0E6B74" : "#234B6E"} />
                        <text x="690" y={by + 14} fontSize="11" fontWeight="700" fontFamily="monospace" fill="#0F2537">
                          {formatLocaleNumber(val, locale, 3, true)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </ZoomableVisual>

              <div className="fn-table-wrap" style={{ marginTop: 12 }}>
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th>{t("Latent Dimension", "Dimensi Laten")}</th>
                      <th className="fn-num">{t("Signed Score", "Skor Bertanda")}</th>
                      <th>{t("Primary Loading Clinical Parameters", "Parameter Klinis Bermuatan Utama")}</th>
                      <th>{t("Physiological Interpretation", "Interpretasi Fisiologis")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {factorsMeta.map((fm) => (
                      <tr key={fm.key}>
                        <td><strong>{isId ? fm.nameId : fm.nameEn}</strong></td>
                        <td className="fn-num"><code>{formatLocaleNumber(s3.scores![fm.key], locale, 4, true)}</code></td>
                        <td style={{ fontSize: 12.2 }}>
                          {fm.contributors
                            .map((c, idx) => `${getClinicalParamLabel(c, locale, { short: true })} (${fm.signs[idx]})`)
                            .join(", ")}
                        </td>
                        <td style={{ fontSize: 12.5 }}>{isId ? fm.descId : fm.descEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )
      )}

      {/* Factor Loading Matrix & Stability Evidence */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <h2>{t("Oriented Varimax Four-Factor Loading Matrix and Stability Evidence", "Matriks Muatan Faktor Varimax Empat Dimensi dan Bukti Stabilitas")}</h2>
        <p className="fn-small-muted">
          {t(
            "Horn Parallel Analysis retained four dimensions (eigenvalues 5.429, 1.389, 1.267, 1.162 exceeding the 95th percentile random threshold 1.059; fifth eigenvalue 0.904 < 1.045). Factor loadings reproduced with high congruence across bootstrap resamples (min φ = 0.9771), internal splits (min φ = 0.9837), and the 2025–2026 temporal cohort (min φ = 0.9872), whereas discrete clustering remained weak (Gaussian-null Hopkins 0.6013; silhouette 0.3717). Notice that deceleration time (h² = 0.099) and TAPSE (h² = 0.156) retain substantial unique clinical variance outside these four shared axes.",
            "Analisis Paralel Horn mempertahankan empat dimensi (nilai eigen 5,429; 1,389; 1,267; 1,162 melampaui ambang persentil ke-95 acak 1,059; nilai eigen kelima 0,904 < 1,045). Muatan faktor terulang dengan kongruensi sangat tinggi pada bootstrap (φ minimum 0,9771), pemisahan internal (φ minimum 0,9837), dan kohort temporal 2025–2026 (φ minimum 0,9872), sedangkan klasterisasi diskrit tetap lemah (Hopkins 0,6013; siluet 0,3717). Waktu deselerasi E (h² = 0,099) dan TAPSE (h² = 0,156) mempertahankan varians klinis unik yang besar di luar keempat sumbu bersama ini.",
          )}
        </p>
        <FactorLoadingHeatmap rows={heatmapRows} locale={locale} />
      </section>
    </article>
  );
}
