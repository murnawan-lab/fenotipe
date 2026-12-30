import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { LOCKED_MODELS } from "@fenotipe/scientific-engine";
import { FactorLoadingHeatmap } from "@fenotipe/visualization";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import { useWorkstation } from "./WorkstationContext";

function parseNullableNum(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/* ============================================================================
 * MODULE 04 — LVEF CALIBRATION (COMPONENT 1)
 * ============================================================================ */
export function Module04LvefCalibration() {
  const { t } = useI18n();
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
        code={t("MODULE 04 · COMPONENT 1 — MEASUREMENT CALIBRATION", "MODUL 04 · KOMPONEN 1 — KALIBRASI PENGUKURAN")}
        title={t("LVEF Measurement Calibration (Ridge α = 1.0 & LVEF < 40% Logit)", "Kalibrasi Pengukuran LVEF (Ridge α = 1,0 & Logit LVEF < 40%)")}
        subtitle={t(
          "Calibrates Teichholz LVEF toward the Biplane Simpson reference comparator using 14 locked geometry and regional wall-motion predictors without undocumented clipping or individual prediction intervals.",
          "Mengkalibrasi LVEF Teichholz menuju pembanding referensi Biplane Simpson menggunakan 14 prediktor geometri dan gerak dinding regional terkunci tanpa pemotongan tersembunyi atau interval prediksi individual.",
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Original Teichholz LVEF", "LVEF Teichholz Awal")}
          value={s1.teichholzInputPct !== null ? `${s1.teichholzInputPct.toFixed(1)}%` : "N/A"}
          sublabel={s1.lvefBandRaw ? `${t("Band", "Pita")}: ${s1.lvefBandRaw}` : t("Required (5–95%)", "Wajib (5–95%)")}
          accent="slate"
        />
        <MetricTile
          label={t("Calibrated LVEF Estimate", "Estimasi LVEF Terkalibrasi")}
          value={s1.eligible && s1.calibratedLvefPct !== null ? `${s1.calibratedLvefPct.toFixed(2)}%` : t("Ineligible", "Tidak Layak")}
          sublabel={t("Statistical estimate — NOT true measured LVEF", "Estimasi statistik — BUKAN LVEF terukur sejati")}
          accent={s1.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Absolute / Signed Difference", "Selisih Absolut / Bertanda")}
          value={
            s1.deltaFromTeichholzPct !== null
              ? `${Math.abs(s1.deltaFromTeichholzPct).toFixed(2)} pp`
              : "N/A"
          }
          sublabel={
            s1.deltaFromTeichholzPct !== null
              ? `${t("Signed", "Bertanda")}: ${s1.deltaFromTeichholzPct >= 0 ? "+" : ""}${s1.deltaFromTeichholzPct.toFixed(2)} pp · ${s1.reclassified ? t("Band reclassified", "Pita berubah") : t("Band unchanged", "Pita tetap")}`
              : ""
          }
          accent="navy"
        />
        <MetricTile
          label={t("P(Biplane Comparator < 40%)", "P(Pembanding Biplane < 40%)")}
          value={s1.probLvefLt40 !== null ? `${(s1.probLvefLt40 * 100).toFixed(2)}%` : "N/A"}
          sublabel={
            s1.predLvefLt40AtDevThreshold !== null
              ? `${t("Locked thr", "Ambang terkunci")} ${s1.thresholdUsed} → ${s1.predLvefLt40AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")}`
              : ""
          }
          accent="navy"
        />
      </div>

      {/* Eligibility, Imputation & Optional Non-Leaking Biplane Comparator */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Eligibility, Completeness & Imputation Audit", "Audit Kelayakan, Kelengkapan & Imputasi")}</h2>
          <div style={{ marginBottom: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={s1.eligible ? "verified" : "caution"} text={s1.eligible ? t("ELIGIBLE", "LAYAK") : t("INELIGIBLE", "TIDAK LAYAK")} />
            <StatusBadge status="info" text={`${t("Observed", "Teramati")}: ${s1.observedFeatureCount}/${s1.totalFeatureCount}`} />
            <StatusBadge
              status={s1.heavyImputationWarning ? "caution" : "info"}
              text={`${t("Imputation fraction", "Fraksi imputasi")}: ${(s1.imputedFraction * 100).toFixed(1)}%`}
            />
          </div>
          {!s1.eligible && (
            <ResearchUseCallout
              variant="amber"
              title={t("Model-Specific Ineligibility", "Ketidaklayakan Spesifik-Model")}
              text={s1.ineligibilityReasons.join(" • ")}
            />
          )}
          {s1.eligible && (
            <p className="fn-small-muted">
              {s1.imputedFeatures.length > 0
                ? `${t("Locked development-set medians imputed for:", "Median set pengembangan terkunci diimputasi untuk:")} ${s1.imputedFeatures.join(", ")}.`
                : t("All 14 predictors were directly observed (0% median imputation).", "Seluruh 14 prediktor teramati langsung (0% imputasi median).")}
            </p>
          )}
          {s1.applicabilityWarnings.length > 0 && (
            <ResearchUseCallout
              variant="amber"
              title={t("Applicability Warnings", "Peringatan Aplikabilitas")}
              text={s1.applicabilityWarnings.join(" • ")}
            />
          )}

          {/* Optional Observed Biplane Comparator (strictly non-leaking) */}
          <div className="fn-ws-comparator-box" style={{ marginTop: 14 }}>
            <label htmlFor="ws-m04-biplane" style={{ fontSize: 12.5, fontWeight: 700, color: "#0F2537" }}>
              {t("Optional Observed Biplane LVEF Comparator (%) — Research Comparison Only", "Pembanding LVEF Biplane Terukur Opsional (%) — Khusus Perbandingan Riset")}
            </label>
            <input
              id="ws-m04-biplane"
              type="number"
              step="0.1"
              placeholder={t("Leave blank if unavailable (never enters model)", "Kosongkan jika tidak tersedia (tidak masuk model)")}
              value={obsBp ?? ""}
              onChange={(e) => ws.setObservedBiplaneComparatorPct(parseNullableNum(e.target.value))}
              style={{ marginTop: 5, width: "100%", padding: "7px 9px", fontFamily: "var(--font-mono)", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 4 }}
            />
            {residualCal !== null && residualRaw !== null && (
              <div className="fn-small-muted" style={{ marginTop: 6 }}>
                <strong>{t("Comparator Audit (Zero Target Leakage):", "Audit Pembanding (Nol Kebocoran Target):")}</strong>{" "}
                {t("Raw Teichholz − Biplane =", "Teichholz Awal − Biplane =")}{" "}
                <code>{residualRaw >= 0 ? "+" : ""}{residualRaw.toFixed(2)} pp</code> ·{" "}
                {t("Calibrated − Biplane =", "Terkalibrasi − Biplane =")}{" "}
                <code>{residualCal >= 0 ? "+" : ""}{residualCal.toFixed(2)} pp</code>.
              </div>
            )}
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("Locked Temporal Validation Evidence & Boundaries", "Bukti Validasi Temporal Terkunci & Batasan")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Metric (Temporal Eval n = 1,624)", "Metrik (Eval Temporal n = 1.624)")}</th>
                  <th>{t("Raw Teichholz", "Teichholz Awal")}</th>
                  <th>{t("Locked Ridge (α = 1.0)", "Ridge Terkunci (α = 1,0)")}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>MAE</td><td>{s1Eval.raw.mae.toFixed(2)} pp</td><td><strong>{s1Eval.f3_ridge.mae.toFixed(2)} pp</strong> (−0.78 pp)</td></tr>
                <tr><td>RMSE</td><td>{s1Eval.raw.rmse.toFixed(2)} pp</td><td><strong>{s1Eval.f3_ridge.rmse.toFixed(2)} pp</strong></td></tr>
                <tr><td>Bias (Mean Diff)</td><td>+{s1Eval.raw.bias.toFixed(2)} pp</td><td><strong>{s1Eval.f3_ridge.bias.toFixed(2)} pp</strong></td></tr>
                <tr><td>95% LoA Width</td><td>{s1Eval.raw.loa_width.toFixed(2)} pp</td><td><strong>{s1Eval.f3_ridge.loa_width.toFixed(2)} pp</strong></td></tr>
                <tr><td>R²</td><td>{s1Eval.raw.r2.toFixed(4)}</td><td><strong>{s1Eval.f3_ridge.r2.toFixed(4)}</strong></td></tr>
                <tr><td>3-Band Discordance</td><td>18.17%</td><td><strong>15.21%</strong></td></tr>
                <tr><td>Companion LVEF &lt; 40%</td><td>—</td><td><strong>AUROC 0.9803 · AUPRC 0.9778</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 12 }}>
            <ResearchUseCallout
              variant="amber"
              title={t("Mandatory Interpretation Safeguards", "Pengaman Interpretasi Wajib")}
              text={t(
                "Calibrated LVEF is a statistical adjustment toward the Biplane comparator, NOT the true biological LVEF. Population-level Bland–Altman limits (15.59 pp) are NOT individual prediction intervals, no undocumented output clipping is applied, and calibration does not replace direct Biplane assessment.",
                "LVEF terkalibrasi adalah penyesuaian statistik terhadap pembanding Biplane, BUKAN LVEF biologis sejati. Batas Bland–Altman tingkat populasi (15,59 pp) BUKAN interval prediksi individual, tidak ada pemotongan keluaran tersembunyi, dan kalibrasi tidak menggantikan pengukuran Biplane langsung.",
              )}
            />
          </div>
        </section>
      </div>

      {/* Exact Standardized Linear Decomposition */}
      {s1.eligible && (
        <section className="fn-panel" style={{ marginTop: 16 }}>
          <h2>{t("Exact Ridge Regression Standardized Terms (βᵢ · zᵢ)", "Suku Linier Terstandar Regresi Ridge Eksak (βᵢ · zᵢ)")}</h2>
          <p className="fn-small-muted">
            {t(
              `Intercept β₀ = ${LOCKED_MODELS.study1Ridge.intercept.toFixed(4)}%. Each row displays exact locked z-score and additive linear contribution (not causal effects).`,
              `Intersep β₀ = ${LOCKED_MODELS.study1Ridge.intercept.toFixed(4)}%. Setiap baris menampilkan z-score terkunci dan kontribusi linier aditif eksak (bukan efek kausal).`,
            )}
          </p>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Feature", "Fitur")}</th>
                  <th>{t("Effective Value", "Nilai Efektif")}</th>
                  <th>{t("Source", "Sumber")}</th>
                  <th>z-score</th>
                  <th>{t("Additive Term (pp)", "Suku Aditif (pp)")}</th>
                </tr>
              </thead>
              <tbody>
                {s1.featureContributions.map((fc) => {
                  const isImp = s1.imputedFeatures.includes(fc.feature);
                  return (
                    <tr key={fc.feature}>
                      <td><code>{fc.feature}</code></td>
                      <td><code>{fc.value.toFixed(3)}</code></td>
                      <td>{isImp ? <StatusBadge status="caution" text={t("Median Imputed", "Imputasi Median")} /> : t("Observed", "Teramati")}</td>
                      <td><code>{fc.standardized >= 0 ? "+" : ""}{fc.standardized.toFixed(3)}</code></td>
                      <td><code>{fc.contribution >= 0 ? "+" : ""}{fc.contribution.toFixed(3)} pp</code></td>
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
 * MODULE 05 — MR CHARACTERIZATION (COMPONENT 2 — LOCKED B5)
 * ============================================================================ */
export function Module05MrCharacterization() {
  const { t } = useI18n();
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
        code={t("MODULE 05 · COMPONENT 2 — MULTIDOMAIN MR CHARACTERIZATION", "MODUL 05 · KOMPONEN 2 — KARAKTERISASI MR MULTIDOMAIN")}
        title={t("Cross-Sectional Multidomain MR ≥ 3 Characterization (Locked B5 L2 Logit)", "Karakterisasi MR ≥ 3 Multidomain Potong-Lintang (Logit L2 B5 Terkunci)")}
        subtitle={t(
          "Evaluates the probability of contemporaneously documented MR grade >= 3 from 19 non-MR-defining echocardiographic variables across global/regional ventricular, chamber remodeling, filling, and right-sided domains.",
          "Mengevaluasi probabilitas MR derajat >= 3 yang terdokumentasi secara kontemporer dari 19 variabel ekokardiografi non-pendefinisi MR pada domain ventrikel global/regional, remodeling ruang, pengisian, dan sisi kanan.",
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Contemporaneous P(MR ≥ 3)", "P(MR ≥ 3) Kontemporer")}
          value={s2.eligible && s2.probMrGe3 !== null ? `${(s2.probMrGe3 * 100).toFixed(2)}%` : t("Ineligible", "Tidak Layak")}
          sublabel={s2.probMrGe3 !== null ? `p = ${s2.probMrGe3.toFixed(4)}` : s2.ineligibilityReasons[0] ?? ""}
          accent={s2.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Locked Threshold (0.0458)", "Ambang Terkunci (0,0458)")}
          value={
            s2.predMrGe3AtDevThreshold === null
              ? "N/A"
              : s2.predMrGe3AtDevThreshold
                ? t("Above Threshold", "Di Atas Ambang")
                : t("Below Threshold", "Di Bawah Ambang")
          }
          sublabel={t("Fixed development Youden threshold", "Ambang Youden pengembangan tetap")}
          accent="navy"
        />
        <MetricTile
          label={t("Documented MR Grade (Ref Only)", "Derajat MR Tercatat (Ref Saja)")}
          value={ws.input.mr_severity_ord !== null && ws.input.mr_severity_ord !== undefined ? `Grade ${ws.input.mr_severity_ord}` : t("Undocumented", "Tidak Tercatat")}
          sublabel={t("Strictly excluded from B5 predictors", "Dikecualikan ketat dari prediktor B5")}
          accent="slate"
        />
        <MetricTile
          label={t("Observed / Imputed (19 Feats)", "Teramati / Imputasi (19 Fitur)")}
          value={`${s2.observedFeatureCount} / ${s2.totalFeatureCount}`}
          sublabel={`${t("Imputed", "Diimputasi")}: ${(s2.imputedFraction * 100).toFixed(1)}% · ${t("Locked criteria met:", "Kriteria terkunci:")} ${s2.lockedInclusionCriteriaMet ? "Yes" : "No"}`}
          accent={s2.heavyImputationWarning ? "amber" : "slate"}
        />
      </div>

      {!s2.eligible && (
        <ResearchUseCallout
          variant="amber"
          title={
            s2.lockedInclusionCriteriaMet
              ? t("Software Safeguard Pause (Locked Research Inclusion Criteria Met)", "Jeda Pengaman Perangkat Lunak (Kriteria Inklusi Riset Terpenuhi)")
              : t("Locked Domain Exclusion / Ineligibility", "Eksklusi / Ketidaklayakan Domain Terkunci")
          }
          text={s2.ineligibilityReasons.join(" • ")}
        />
      )}

      {s2.applicabilityWarnings.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <ResearchUseCallout
            variant="amber"
            title={t("Component 2 Applicability Notices", "Pemberitahuan Aplikabilitas Komponen 2")}
            text={s2.applicabilityWarnings.join(" • ")}
          />
        </div>
      )}

      {/* Domain Summary + B0 Global Comparison Disclosure */}
      <div className="fn-two-col" style={{ marginTop: 16 }}>
        <section className="fn-panel">
          <h2>{t("Multidomain Input Profile Summary", "Ringkasan Profil Input Multidomain")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr><th>{t("Clinical Domain", "Domain Klinis")}</th><th>{t("Observed Input Values", "Nilai Input Teramati")}</th></tr>
              </thead>
              <tbody>
                <tr><td>{t("Global & Regional Ventricular", "Ventrikel Global & Regional")}</td><td>Primary LVEF: <code>{ws.input.lvef_primary_pct ?? "—"}%</code> · WMSI: <code>{ws.assessment.wallMotion.wmsi_17seg?.toFixed(3) ?? "—"}</code> · PM Proxy: <code>{ws.assessment.wallMotion.wmsi_pm_posteromedial?.toFixed(3) ?? "—"}</code></td></tr>
                <tr><td>{t("Chamber Remodeling", "Remodeling Ruang")}</td><td>LVIDd: <code>{ws.input.lvidd_mm ?? "—"} mm</code> · LVIDs: <code>{ws.input.lvids_mm ?? "—"} mm</code> · LVMI: <code>{ws.input.lvmi_g_m2 ?? "—"}</code> · LA: <code>{ws.input.la_dim_mm ?? "—"} mm</code> · LA/Ao: <code>{ws.input.la_ao_ratio ?? "—"}</code></td></tr>
                <tr><td>{t("Filling, Rhythm & Right Heart", "Pengisian, Ritme & Jantung Kanan")}</td><td>E/A: <code>{ws.input.e_a_ratio ?? "—"}</code> · E/e': <code>{ws.input.e_e_prime_ratio ?? "—"}</code> · DT: <code>{ws.input.dt_ms ?? "—"} ms</code> · AF: <code>{ws.input.dx_arrhythmia_af ?? "—"}</code> · TR: <code>{ws.input.tr_severity_ord ?? "—"}</code> · TAPSE: <code>{ws.input.tapse_cm ?? "—"} cm</code></td></tr>
                <tr><td>{t("Exclusion / Domain Status", "Status Eksklusi / Domain")}</td><td>RHD / Primary Valve: <code>{ws.input.has_rhd_or_primary_valve_dx === true ? "Documented Present (Excluded)" : ws.input.has_rhd_or_primary_valve_dx === false ? "Documented Absent" : "Unknown / Unconfirmed"}</code></td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("B0 Global vs B5 Multidomain Evidence & Availability Disclosure", "Bukti B0 Global vs B5 Multidomain & Pengungkapan Ketersediaan")}</h2>
          <ResearchUseCallout
            variant="navy"
            title={t("Individual-Level B0 Inference Unavailable (Verified Artifact Audit)", "Inferensi B0 Tingkat Individual Tidak Tersedia (Audit Artefak Terverifikasi)")}
            text={t(
              "No full-precision locked B0_Global scikit-learn estimator artifact was serialized in FENOTIPE-LOCKED-v3.0-2026-12-26. In accordance with scientific integrity rules, B0 probabilities are NOT reconstructed from rounded tables or fabricated. The verified aggregate temporal comparison (n = 2,900; 199 events) is shown below.",
              "Tidak ada artefak estimator scikit-learn B0_Global presisi penuh terkunci pada FENOTIPE-LOCKED-v3.0-2026-12-26. Sesuai aturan integritas ilmiah, probabilitas B0 TIDAK direkonstruksi dari koefisien dibulatkan maupun direkayasa. Perbandingan agregat temporal terverifikasi (n = 2.900; 199 kejadian) ditampilkan di bawah.",
            )}
          />
          <div className="fn-table-wrap" style={{ marginTop: 10 }}>
            <table className="fn-table">
              <thead>
                <tr><th>{t("Model Block", "Blok Model")}</th><th>AUROC</th><th>AUPRC</th><th>Brier</th></tr>
              </thead>
              <tbody>
                <tr><td>B0 (4 Conventional Global Predictors)</td><td><code>{Number(b0?.auroc ?? 0.7539).toFixed(4)}</code></td><td><code>{Number(b0?.auprc ?? 0.1989).toFixed(4)}</code></td><td><code>{Number(b0?.brier ?? 0.0597).toFixed(4)}</code></td></tr>
                <tr><td><strong>B5 Multidomain L2 (19 Feats, Active)</strong></td><td><strong><code>{Number(b5?.auroc ?? 0.8863).toFixed(4)}</code></strong></td><td><strong><code>{Number(b5?.auprc ?? 0.379).toFixed(4)}</code></strong></td><td><strong><code>{Number(b5?.brier ?? 0.0518).toFixed(4)}</code></strong></td></tr>
              </tbody>
            </table>
          </div>
          <p className="fn-small-muted" style={{ marginTop: 8 }}>
            {t(
              "Nominal vs BH-FDR Regional Findings: Mid-inferior segment 10 survived BH-FDR correction (adjusted OR 1.462, q = 0.0166), whereas the composite posteromedial-supporting wall proxy was nominal (raw p = 0.0126) and borderline after BH-FDR (OR 1.450, q = 0.0504). Nonlinear tree models (RF AUROC 0.8891, p = 0.600; HGB AUROC 0.8812, p = 0.358) showed no statistically discernible gain (nonsignificance != equivalence).",
              "Temuan Regional Nominal vs BH-FDR: Segmen mid-inferior 10 lolos koreksi BH-FDR (OR 1,462, q = 0,0166), sedangkan proksi dinding penyangga posteromedial bersifat nominal (p mentah = 0,0126) dan di ambang batas pasca-BH-FDR (OR 1,450, q = 0,0504). Model pohon non-linear (RF 0,8891, p = 0,600; HGB 0,8812, p = 0,358) tidak menunjukkan peningkatan signifikan (non-signifikansi bukan bukti ekuivalensi).",
            )}
          </p>
        </section>
      </div>

      {/* Exact Standardized Log-Odds Additive Contributions */}
      {s2.eligible && (
        <section className="fn-panel" style={{ marginTop: 16 }}>
          <h2>{t("Exact Standardized Log-Odds Additive Feature Terms (βᵢ · zᵢ)", "Suku Fitur Aditif Log-Odds Terstandar Eksak (βᵢ · zᵢ)")}</h2>
          <ResearchUseCallout
            variant="amber"
            title={t("Strictly Mathematical Log-Odds Terms — NOT Causal Effects or SHAP Values", "Murni Suku Log-Odds Matematis — BUKAN Efek Kausal atau Nilai SHAP")}
            text={t(
              `Intercept β₀ = ${LOCKED_MODELS.study2LogitMr.intercept.toFixed(4)}. Values below represent exact linear terms in the standardized logistic equation and MUST NOT be interpreted as causal mechanisms, SHAP attributions, future MR risk, confirmed functional MR, or quantitative PISA severity.`,
              `Intersep β₀ = ${LOCKED_MODELS.study2LogitMr.intercept.toFixed(4)}. Nilai di bawah merupakan suku linier eksak pada persamaan logistik terstandar dan TIDAK BOLEH ditafsirkan sebagai mekanisme kausal, atribusi SHAP, risiko MR masa depan, MR fungsional terkonfirmasi, atau keparahan PISA kuantitatif.`,
            )}
          />
          <div className="fn-table-wrap" style={{ marginTop: 10 }}>
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Feature (Sorted by |Term|)", "Fitur (Urut |Suku|)")}</th>
                  <th>{t("Effective Value", "Nilai Efektif")}</th>
                  <th>{t("Source", "Sumber")}</th>
                  <th>z-score</th>
                  <th>{t("Standardized Log-Odds Term", "Suku Log-Odds Terstandar")}</th>
                </tr>
              </thead>
              <tbody>
                {sortedContrib.map((fc) => {
                  const isImp = s2.imputedFeatures.includes(fc.feature);
                  return (
                    <tr key={fc.feature}>
                      <td><code>{fc.feature}</code></td>
                      <td><code>{fc.value.toFixed(3)}</code></td>
                      <td>{isImp ? <StatusBadge status="caution" text={t("Median Imputed", "Imputasi Median")} /> : t("Observed", "Teramati")}</td>
                      <td><code>{fc.standardized >= 0 ? "+" : ""}{fc.standardized.toFixed(3)}</code></td>
                      <td><code>{fc.logOddsContribution >= 0 ? "+" : ""}{fc.logOddsContribution.toFixed(4)}</code></td>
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
 * MODULE 06 — CONTINUOUS MULTIDIMENSIONAL PHENOMAPPING (COMPONENT 3 — VARS14)
 * ============================================================================ */
export function Module06Phenomapping() {
  const { locale, t } = useI18n();
  const ws = useWorkstation();
  const s3 = ws.assessment.study3;
  const efa = LOCKED_MODELS.study3OrientedEfa;

  const factorsMeta = [
    {
      key: "F1" as const,
      nameEn: "F1: Systolic Dysfunction and Regional Wall Motion",
      nameId: "F1: Disfungsi Sistolik dan Gerak Dinding Regional",
      descEn: "Higher positive signed coordinates indicate lower primary LVEF, elevated WMSI, higher spatial wall-motion dispersion, and posteromedial wall abnormality.",
      descId: "Koordinat bertanda positif lebih tinggi menunjukkan LVEF primer lebih rendah, WMSI meningkat, dispersi spasial gerak dinding tinggi, dan abnormalitas dinding posteromedial.",
      contributors: "lvef_primary_pct (−), wmsi_17seg (+), wmsi_spatial_dispersion_sd (+), wmsi_pm_posteromedial (+)",
    },
    {
      key: "F2" as const,
      nameEn: "F2: Left Ventricular Dilation and Hypertrophy",
      nameId: "F2: Dilatasi dan Hipertrofi Ventrikel Kiri",
      descEn: "Higher positive signed coordinates indicate larger LV internal end-diastolic diameter (LVIDd) and higher indexed LV mass (LVMI).",
      descId: "Koordinat bertanda positif lebih tinggi menunjukkan diameter diastolik akhir LV (LVIDd) lebih besar dan massa LV terindeks (LVMI) lebih tinggi.",
      contributors: "lvidd_mm_clean (+), lvmi_g_m2_clean (+)",
    },
    {
      key: "F3" as const,
      nameEn: "F3: Concentric Left Ventricular Remodeling",
      nameId: "F3: Remodeling Ventrikel Kiri Konsentrik",
      descEn: "Higher positive signed coordinates indicate elevated relative wall thickness (RWT) relative to chamber cavity dimension.",
      descId: "Koordinat bertanda positif lebih tinggi menunjukkan peningkatan ketebalan dinding relatif (RWT) terhadap ukuran rongga ventrikel.",
      contributors: "rwt_clean (+), lvidd_mm_clean (−)",
    },
    {
      key: "F4" as const,
      nameEn: "F4: Valvular Regurgitation and Ventricular Filling Characteristics",
      nameId: "F4: Regurgitasi Katup dan Karakteristik Pengisian Ventrikel",
      descEn: "Higher positive signed coordinates indicate left atrial dilation, elevated E/e' and E/A filling ratios, shorter deceleration time, and documented MR/TR severity.",
      descId: "Koordinat bertanda positif lebih tinggi menunjukkan dilatasi atrium kiri, rasio pengisian E/e' dan E/A tinggi, DT memendek, serta derajat MR/TR terdokumentasi.",
      contributors: "la_dim_mm_clean (+), mr_severity_ord (+), tr_severity_ord (+), e_e_prime_ratio (+), e_a_ratio (+), dt_ms (−)",
    },
  ];

  const heatmapRows = efa.features.map((feat, i) => ({
    label: feat,
    f1: efa.loadings_oriented[i][0],
    f2: efa.loadings_oriented[i][1],
    f3: efa.loadings_oriented[i][2],
    f4: efa.loadings_oriented[i][3],
    h2: efa.communalities[i],
  }));

  return (
    <article>
      <SectionHeader
        code={t("MODULE 06 · COMPONENT 3 — CONTINUOUS PHENOMAPPING", "MODUL 06 · KOMPONEN 3 — FENOMAPPING KONTINU")}
        title={t("Continuous Multidimensional Phenomapping (Locked VARS14 Oriented EFA-4)", "Fenomapping Multidimensional Kontinu (EFA-4 Terorientasi VARS14 Terkunci)")}
        subtitle={t(
          "Computes four continuous signed posterior factor coordinates using the exact locked posterior transformation Z = (Xs − μ_FA) W_oriented across complete 14-indicator cases (zero silent imputation, zero discrete clustering).",
          "Menghitung empat koordinat faktor posterior bertanda kontinu menggunakan transformasi posterior terkunci eksak Z = (Xs − μ_FA) W_oriented pada kasus lengkap 14 indikator (nol imputasi senyap, nol klasterisasi diskrit).",
        )}
      />

      <div style={{ marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <StatusBadge
          status={s3.eligible ? "verified" : "caution"}
          text={s3.eligible ? t("COMPLETE CASE (14/14 INDICATORS)", "KASUS LENGKAP (14/14 INDIKATOR)") : t(`INELIGIBLE (${14 - s3.missingRequiredFeatures.length}/14 PRESENT)`, `TIDAK LAYAK (${14 - s3.missingRequiredFeatures.length}/14 TERSEDIA)`)}
        />
        <StatusBadge status="info" text={t("Exact Posterior Transformation (Not Loading Sum)", "Transformasi Posterior Eksak (Bukan Jumlah Muatan)")} />
        <StatusBadge status="info" text={t("Continuous Signed Coordinates Only (No Clusters / %)", "Hanya Koordinat Bertanda Kontinu (Tanpa Klaster / %)")} />
      </div>

      {!s3.eligible ? (
        <ResearchUseCallout
          variant="amber"
          title={t("Strict Complete-Case Requirement Enforced (Zero Silent Imputation)", "Persyaratan Kasus Lengkap Ketat Ditegakkan (Nol Imputasi Senyap)")}
          text={s3.ineligibilityReasons.join(" • ")}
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
                    label={locale === "id" ? fm.nameId : fm.nameEn}
                    value={`${v >= 0 ? "+" : ""}${v.toFixed(4)}`}
                    sublabel={t("Continuous signed posterior z-score", "Skor-z posterior bertanda kontinu")}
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
                  "Centered at 0.0 (development cohort mean). Positive and negative coordinates denote continuous structural/functional positioning without arbitrary low/moderate/high severity cutoffs or discrete phenotypes.",
                  "Berpusat di 0,0 (rerata kohort pengembangan). Koordinat positif dan negatif menunjukkan posisi struktural/fungsional kontinu tanpa batas kategori rendah/sedang/tinggi maupun fenotipe diskrit.",
                )}
              </p>
              <svg viewBox="0 0 760 190" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Zero-centered four-factor continuous profile">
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
                      <text x="8" y={by + 14} fontSize="11.5" fontWeight="600" fill="#0F2537">
                        {locale === "id" ? fm.nameId : fm.nameEn}
                      </text>
                      <rect x={bx} y={by} width={Math.max(2, barW)} height="20" rx="3" fill={clamped >= 0 ? "#0E6B74" : "#234B6E"} />
                      <text x="690" y={by + 14} fontSize="11" fontWeight="700" fontFamily="monospace" fill="#0F2537">
                        {val >= 0 ? "+" : ""}{val.toFixed(3)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="fn-table-wrap" style={{ marginTop: 12 }}>
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th>{t("Factor Dimension", "Dimensi Faktor")}</th>
                      <th>{t("Signed Score", "Skor Bertanda")}</th>
                      <th>{t("Contributing Observed Variables", "Variabel Teramati Berkontribusi")}</th>
                      <th>{t("Factor-Specific Interpretation", "Interpretasi Spesifik Faktor")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {factorsMeta.map((fm) => (
                      <tr key={fm.key}>
                        <td><strong>{locale === "id" ? fm.nameId : fm.nameEn}</strong></td>
                        <td><code>{s3.scores![fm.key] >= 0 ? "+" : ""}{s3.scores![fm.key].toFixed(4)}</code></td>
                        <td><code>{fm.contributors}</code></td>
                        <td>{locale === "id" ? fm.descId : fm.descEn}</td>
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
        <h2>{t("Locked VARS14 Oriented Varimax-4 Factor Loading Matrix & Stability Evidence", "Matriks Muatan Faktor Varimax-4 Terorientasi VARS14 Terkunci & Bukti Stabilitas")}</h2>
        <p className="fn-small-muted">
          {t(
            "Orientation perm = [1, 0, 2, 3], sign = [+1, +1, +1, +1]. Horn parallel retention: λ₁..₄ = 5.429, 1.389, 1.267, 1.162 (> p95 1.059); λ₅ = 0.904 (< 1.045). Stability: bootstrap min φ = 0.9771 (mean 0.9981), internal split min φ = 0.9837, temporal min φ = 0.9872. Discrete clustering unsupported (Gaussian-null Hopkins 0.6013, silhouette 0.3717, ARI 0.5893).",
            "Orientasi perm = [1, 0, 2, 3], sign = [+1, +1, +1, +1]. Retensi paralel Horn: λ₁..₄ = 5,429; 1,389; 1,267; 1,162 (> p95 1,059); λ₅ = 0,904 (< 1,045). Stabilitas: bootstrap min φ = 0,9771 (rerata 0,9981), belah internal min φ = 0,9837, temporal min φ = 0,9872. Klaster diskrit tidak terdukung (Hopkins 0,6013, silhouette 0,3717, ARI 0,5893).",
          )}
        </p>
        <FactorLoadingHeatmap rows={heatmapRows} />
      </section>
    </article>
  );
}
