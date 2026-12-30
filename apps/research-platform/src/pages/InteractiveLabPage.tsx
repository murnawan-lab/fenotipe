import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { LOCKED_MODELS, runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import { EchocardiographicInput, SegmentKey, ValveOrdinalGrade, WallMotionScore } from "@fenotipe/data-schema";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import { BullsEye17Chart, ContinuousPhenotypeProfileChart } from "@fenotipe/visualization";

export function InteractiveLabPage() {
  const { locale, t } = useI18n();
  const cases = AGGREGATE_EVIDENCE.syntheticCases;
  const [selectedId, setSelectedId] = useState<string>(cases[1].id); // Default: Case 2 (Anterior MI + apical akinesis — most instructive!)
  const [input, setInput] = useState<EchocardiographicInput>(
    structuredClone(cases[1].input as EchocardiographicInput)
  );

  const selectSyntheticCase = (id: string) => {
    const found = cases.find((c) => c.id === id);
    if (!found) return;
    setSelectedId(id);
    setInput(structuredClone(found.input as EchocardiographicInput));
  };

  const updateNum = (field: keyof EchocardiographicInput, raw: string) => {
    const trimmed = raw.trim();
    const val = trimmed === "" ? null : Number(trimmed);
    setInput((prev) => ({
      ...prev,
      [field]: val !== null && Number.isFinite(val) ? val : null,
    }));
  };

  const updateSegment = (key: SegmentKey, score: WallMotionScore) => {
    setInput((prev) => ({
      ...prev,
      segments_17: { ...(prev.segments_17 ?? {}), [key]: score },
    }));
  };

  const result = useMemo(() => runIntegratedResearchAssessment(input), [input]);
  const factorNames = (locale === "id"
    ? LOCKED_MODELS.study3OrientedEfa.factor_names.id
    : LOCKED_MODELS.study3OrientedEfa.factor_names.en) as [string, string, string, string];

  return (
    <article>
      <SectionHeader
        code={t("SECTION F · INTERACTIVE RESEARCH LAB", "BAGIAN F · LABORATORIUM RISET INTERAKTIF")}
        title={t("Live Educational Demonstration of Locked Full-Precision Models", "Demonstrasi Edukatif Langsung Model Terkunci Berpresisi Penuh")}
        subtitle={t(
          "100% browser-local deterministic execution using @fenotipe/scientific-engine (verified ≤ 2.13 × 10⁻¹⁴ numerical parity against locked scikit-learn estimators). Zero data leaves your browser.",
          "Eksekusi deterministik 100% lokal di peramban memakai @fenotipe/scientific-engine (terverifikasi paritas ≤ 2,13 × 10⁻¹⁴ terhadap estimator scikit-learn terkunci). Nol data dikirim keluar peramban."
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t("Synthetic Educational Demonstration Only — Do Not Enter Real Patient Identifiers", "Khusus Demonstrasi Sintetis Edukatif — Jangan Memasukkan Identitas Pasien Nyata")}
        text={t(
          "For research and educational use only. Not intended for clinical diagnosis, treatment decisions, or replacement of standard echocardiographic assessment. Component 1 calibrated LVEF is NEVER automatically fed into Component 2 or Component 3; each component evaluates its own locked inputs independently.",
          "Hanya untuk tujuan penelitian dan pendidikan. Tidak dimaksudkan untuk diagnosis klinis, keputusan terapi, atau pengganti ekokardiografi standar. LVEF terkalibrasi Komponen 1 TIDAK PERNAH dimasukkan otomatis ke Komponen 2 atau 3; tiap komponen berjalan independen."
        )}
      />

      {/* Step 1: Select Explicitly Synthetic Case */}
      <section className="fn-panel">
        <h2>{t("1. Select an Explicitly Synthetic Demonstration Case", "1. Pilih Kasus Demonstrasi Sintetis Eksplisit")}</h2>
        <div className="fn-case-grid">
          {cases.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`fn-case-btn ${selectedId === c.id ? "active" : ""}`}
              onClick={() => selectSyntheticCase(c.id)}
            >
              <div className="fn-case-id">{c.id} · SYNTHETIC</div>
              <div className="fn-case-title">{locale === "id" ? c.labelId : c.labelEn}</div>
              <div className="fn-case-cat">{locale === "id" ? c.categoryId : c.categoryEn}</div>
            </button>
          ))}
        </div>
        <p style={{ fontSize: 13, marginBottom: 0 }}>
          <strong>{t("Active Case Description:", "Deskripsi Kasus Aktif:")}</strong>{" "}
          {(() => {
            const c = cases.find((x) => x.id === selectedId);
            return c ? (locale === "id" ? c.summaryId : c.summaryEn) : "";
          })()}
        </p>
      </section>

      {/* Step 2: Structured Echocardiographic Inputs + Interactive 17-Segment Bull's-Eye */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("2. Structured Echocardiographic Inputs (Validated)", "2. Masukan Ekokardiografi Terstruktur (Tervalidasi)")}</h2>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="in-age">Age (years, ≥18)</label>
              <input id="in-age" type="number" step="1" value={input.age_years ?? ""} onChange={(e) => updateNum("age_years", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-sex">Sex (NaN preserved)</label>
              <select
                id="in-sex"
                value={input.sex_M === null ? "" : String(input.sex_M)}
                onChange={(e) => setInput((p) => ({ ...p, sex_M: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) }))}
              >
                <option value="">Unknown / Missing</option>
                <option value="1">Male (1)</option>
                <option value="0">Female (0)</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-teich">Teichholz LVEF (%)</label>
              <input id="in-teich" type="number" step="0.5" value={input.lvef_teich_pct ?? ""} onChange={(e) => updateNum("lvef_teich_pct", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvefp">Recorded Primary LVEF (%)</label>
              <input id="in-lvefp" type="number" step="0.5" value={input.lvef_primary_pct ?? ""} onChange={(e) => updateNum("lvef_primary_pct", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvidd">LVIDd (mm)</label>
              <input id="in-lvidd" type="number" step="0.5" value={input.lvidd_mm ?? ""} onChange={(e) => updateNum("lvidd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvids">LVIDs (mm)</label>
              <input id="in-lvids" type="number" step="0.5" value={input.lvids_mm ?? ""} onChange={(e) => updateNum("lvids_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-ivsd">IVSd (mm)</label>
              <input id="in-ivsd" type="number" step="0.5" value={input.ivsd_mm ?? ""} onChange={(e) => updateNum("ivsd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvpwd">LVPWd (mm)</label>
              <input id="in-lvpwd" type="number" step="0.5" value={input.lvpwd_mm ?? ""} onChange={(e) => updateNum("lvpwd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvmi">Recorded LVMI (g/m²)</label>
              <input id="in-lvmi" type="number" step="1" value={input.lvmi_g_m2 ?? ""} onChange={(e) => updateNum("lvmi_g_m2", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-rwt">RWT (ratio)</label>
              <input id="in-rwt" type="number" step="0.01" value={input.rwt ?? ""} onChange={(e) => updateNum("rwt", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-la">LA Dimension (mm)</label>
              <input id="in-la" type="number" step="0.5" value={input.la_dim_mm ?? ""} onChange={(e) => updateNum("la_dim_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-laao">LA/Ao Ratio</label>
              <input id="in-laao" type="number" step="0.01" value={input.la_ao_ratio ?? ""} onChange={(e) => updateNum("la_ao_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-ea">Mitral E/A Ratio</label>
              <input id="in-ea" type="number" step="0.05" value={input.e_a_ratio ?? ""} onChange={(e) => updateNum("e_a_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-eep">Mitral E/e&apos; Ratio</label>
              <input id="in-eep" type="number" step="0.5" value={input.e_e_prime_ratio ?? ""} onChange={(e) => updateNum("e_e_prime_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-dt">Deceleration Time (ms)</label>
              <input id="in-dt" type="number" step="5" value={input.dt_ms ?? ""} onChange={(e) => updateNum("dt_ms", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-tapse">TAPSE (cm)</label>
              <input id="in-tapse" type="number" step="0.1" value={input.tapse_cm ?? ""} onChange={(e) => updateNum("tapse_cm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-rv">RV Basal Dim (mm)</label>
              <input id="in-rv" type="number" step="1" value={input.rv_dim_mm ?? ""} onChange={(e) => updateNum("rv_dim_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-af">Atrial Fibrillation</label>
              <select
                id="in-af"
                value={input.dx_arrhythmia_af === null || input.dx_arrhythmia_af === undefined ? "" : String(input.dx_arrhythmia_af)}
                onChange={(e) => setInput((p) => ({ ...p, dx_arrhythmia_af: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) }))}
              >
                <option value="">Unknown</option>
                <option value="0">Absent (0)</option>
                <option value="1">Present (1)</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-mr">Documented MR Grade (C3 only)</label>
              <select
                id="in-mr"
                value={input.mr_severity_ord === null || input.mr_severity_ord === undefined ? "" : String(input.mr_severity_ord)}
                onChange={(e) => setInput((p) => ({ ...p, mr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as ValveOrdinalGrade) }))}
              >
                <option value="">Unknown / Undocumented</option>
                <option value="0">0 — Explicit Absent</option>
                <option value="1">1 — Trace / Trivial</option>
                <option value="2">2 — Mild</option>
                <option value="3">3 — Moderate</option>
                <option value="4">4 — Severe</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-tr">Documented TR Grade (C2 &amp; C3)</label>
              <select
                id="in-tr"
                value={input.tr_severity_ord === null || input.tr_severity_ord === undefined ? "" : String(input.tr_severity_ord)}
                onChange={(e) => setInput((p) => ({ ...p, tr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as ValveOrdinalGrade) }))}
              >
                <option value="">Unknown / Undocumented</option>
                <option value="0">0 — Explicit Absent</option>
                <option value="1">1 — Trace / Trivial</option>
                <option value="2">2 — Mild</option>
                <option value="3">3 — Moderate</option>
                <option value="4">4 — Severe</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-rhd">RHD / Primary Valve Exclusion</label>
              <select
                id="in-rhd"
                value={
                  input.has_rhd_or_primary_valve_dx === true
                    ? "yes"
                    : input.has_rhd_or_primary_valve_dx === false
                      ? "no"
                      : "unknown"
                }
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    has_rhd_or_primary_valve_dx:
                      e.target.value === "yes" ? true : e.target.value === "no" ? false : null,
                  }))
                }
              >
                <option value="no">Confirmed no RHD / primary valve dx</option>
                <option value="unknown">Unknown / Unconfirmed (triggers warning)</option>
                <option value="yes">Documented RHD / primary valve (Excludes C2)</option>
              </select>
            </div>
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("3. Interactive 17-Segment Regional Wall Motion Editor", "3. Editor Interaktif Gerak Dinding 17 Segmen")}</h2>
          <BullsEye17Chart mode="editor" scores={input.segments_17} onScoreChange={updateSegment} locale={locale} />
          <div className="fn-metrics-grid" style={{ marginTop: 14, marginBottom: 0 }}>
            <MetricTile label="Visualized (M)" value={`${result.wallMotion.visualized_count} / 17`} sublabel={result.wallMotion.provenance === "DERIVED_FROM_17_SEGMENTS" ? "Derived from 17 segments (M ≥ 12)" : result.wallMotion.provenance === "UNVERIFIED_DIRECT_OVERRIDE" ? "Unverified direct override (not 17-seg)" : "Insufficient (<12 → WMSI null)"} accent={result.wallMotion.wmsi_ge12_valid ? "teal" : "amber"} />
            <MetricTile label="WMSI (Eq. 3.5a)" value={result.wallMotion.wmsi_17seg?.toFixed(3) ?? "Missing"} sublabel={`PM Proxy: ${result.wallMotion.wmsi_pm_posteromedial?.toFixed(3) ?? "Missing"}`} accent="navy" />
            <MetricTile label="SD_WMSI (Eq. 3.5b)" value={result.wallMotion.wmsi_spatial_dispersion_sd?.toFixed(3) ?? "Missing"} sublabel={`Basal PLAX: ${result.wallMotion.rwma_basal_plax_pair?.toFixed(2) ?? "Missing"}`} accent="slate" />
          </div>
        </section>
      </div>

      {(result.validationNotices.length > 0 || result.outOfDistributionWarnings.length > 0) && (
        <ResearchUseCallout
          variant="amber"
          title={t("Validation, Provenance & Out-of-Distribution Notices", "Pemberitahuan Validasi, Provenansi & Nilai Ekstrem")}
          text={[
            ...result.validationNotices.map((n) => `${n.field}: ${n.flag} (${n.rawValue} → ${n.cleanedValue})`),
            ...result.outOfDistributionWarnings,
          ].join(" | ")}
        />
      )}

      {/* Step 4: Live Outputs Across All Three Independent Locked Components */}
      <section className="fn-panel">
        <h2>{t("4. Live Locked Model Outputs (Independent Execution)", "4. Keluaran Model Terkunci Langsung (Eksekusi Independen)")}</h2>

        {/* Component 1 Output */}
        <div style={{ paddingBottom: 16, marginBottom: 16, borderBottom: "1px solid var(--slate-200)" }}>
          <h3>
            {t("Component 1 — LVEF Calibration (Ridge α = 1.0 & LVEF < 40% Logit C = 3.0)", "Komponen 1 — Kalibrasi LVEF (Ridge α = 1,0 & Logit LVEF < 40% C = 3,0)")}{" "}
            <StatusBadge status={result.study1.eligible ? (result.study1.heavyImputationWarning ? "caution" : "verified") : "caution"} text={result.study1.eligible ? (result.study1.heavyImputationWarning ? "ELIGIBLE · HEAVILY IMPUTED" : "ELIGIBLE") : "INELIGIBLE"} />
          </h3>
          {result.study1.eligible ? (
            <>
              <div className="fn-metrics-grid">
                <MetricTile label="Raw Teichholz Input" value={`${result.study1.teichholzInputPct?.toFixed(1)}%`} sublabel={`Band: ${result.study1.lvefBandRaw}`} accent="slate" />
                <MetricTile label="Ridge Calibrated LVEF" value={`${result.study1.calibratedLvefPct?.toFixed(2)}%`} sublabel={`Δ from Teichholz: ${(result.study1.deltaFromTeichholzPct ?? 0) >= 0 ? "+" : ""}${result.study1.deltaFromTeichholzPct?.toFixed(2)} pp`} accent="teal" />
                <MetricTile label="Calibrated Band" value={result.study1.lvefBandCalibrated ?? "—"} sublabel={result.study1.reclassified ? "Reclassified vs raw Teichholz" : "Same band as raw Teichholz"} accent="navy" />
                <MetricTile label="P(Biplane LVEF < 40%)" value={`${((result.study1.probLvefLt40 ?? 0) * 100).toFixed(1)}%`} sublabel={`At frozen threshold 0.5162: ${result.study1.predLvefLt40AtDevThreshold ? "Flagged <40%" : "≥40%"}`} accent="navy" />
              </div>
              {result.study1.imputedFeatures.length > 0 && (
                <p style={{ fontSize: 12.5, color: "var(--amber-700)" }}>
                  <strong>Transparent locked-median imputation ({result.study1.imputedFeatures.length}/{result.study1.totalFeatureCount} predictors):</strong> {result.study1.imputedFeatures.join(", ")}.
                </p>
              )}
              {result.study1.applicabilityWarnings.length > 0 && (
                <div className="fn-callout fn-callout-amber" style={{ marginTop: 8 }}>
                  <div>{result.study1.applicabilityWarnings.join(" ")}</div>
                </div>
              )}
            </>
          ) : (
            <p style={{ color: "var(--amber-700)" }}>{result.study1.ineligibilityReasons.join(" ")}</p>
          )}
        </div>

        {/* Component 2 Output */}
        <div style={{ paddingBottom: 16, marginBottom: 16, borderBottom: "1px solid var(--slate-200)" }}>
          <h3>
            {t("Component 2 — Cross-Sectional MR ≥ 3 Characterization (Multidomain L2 C = 0.03; Zero MR-Defining Inputs)", "Komponen 2 — Karakterisasi MR ≥ 3 Lintas-Seksional (L2 Multidomain C = 0,03; Nol Input MR)")}{" "}
            <StatusBadge status={result.study2.eligible ? (result.study2.applicabilityWarnings.length > 0 ? "caution" : "verified") : "caution"} text={result.study2.eligible ? "ELIGIBLE" : "INELIGIBLE"} />
          </h3>
          {result.study2.eligible ? (
            <>
              <div className="fn-metrics-grid">
                <MetricTile label="Cross-Sectional P(MR ≥ 3)" value={`${((result.study2.probMrGe3 ?? 0) * 100).toFixed(2)}%`} sublabel="Based on recorded lvef_primary_pct (NOT C1 calibrated LVEF)" accent="teal" />
                <MetricTile label="Dev-OOF Youden Decision" value={result.study2.predMrGe3AtDevThreshold ? "Above 0.0458" : "Below 0.0458"} sublabel="Frozen Youden operating point (6.86% eval prevalence)" accent="navy" />
                <MetricTile label="Observed / Imputed Inputs" value={`${result.study2.observedFeatureCount} / ${result.study2.totalFeatureCount}`} sublabel={result.study2.imputedFeatures.length ? `Imputed: ${result.study2.imputedFeatures.join(", ")}` : "All 19 predictors observed"} accent="slate" />
              </div>
              {result.study2.applicabilityWarnings.length > 0 && (
                <div className="fn-callout fn-callout-amber" style={{ marginBottom: 8 }}>
                  <div>{result.study2.applicabilityWarnings.join(" ")}</div>
                </div>
              )}
              <p style={{ fontSize: 12.5 }}>
                <strong>{t("Interpretation boundary:", "Batas interpretasi:")}</strong>{" "}
                {t(
                  "Cross-sectional echocardiographic characterization only—NOT future MR prediction, NOT confirmed functional MR etiology, and NOT a substitute for Doppler/valve imaging.",
                  "Karakterisasi ekokardiografi lintas-seksional murni—bukan prediksi MR masa depan dan bukan pengganti penilaian Doppler langsung."
                )}
              </p>
            </>
          ) : (
            <p style={{ color: "var(--amber-700)" }}>{result.study2.ineligibilityReasons.join(" ")}</p>
          )}
        </div>

        {/* Component 3 Output */}
        <div>
          <h3>
            {t("Component 3 — Continuous Four-Factor Phenomapping (Oriented Varimax EFA; Complete Cases Only)", "Komponen 3 — Fenomapping Kontinu Empat Sumbu (EFA Varimax Terorientasi; Kasus Lengkap)")}{" "}
            <StatusBadge status={result.study3.eligible ? "verified" : "caution"} text={result.study3.eligible ? "ELIGIBLE (14/14 COMPLETE)" : "INELIGIBLE (INCOMPLETE)"} />
          </h3>
          {result.study3.eligible && result.study3.scores ? (
            <>
              <ContinuousPhenotypeProfileChart scores={result.study3.scores} labels={factorNames} />
              <p style={{ fontSize: 12.5, marginTop: 8 }}>
                {t(
                  "Scores represent continuous posterior-mean Z-coordinates (Equation 3.18b) anchored to the development cohort mean (0.0). No discrete cluster labels or arbitrary severity cutoffs are imposed.",
                  "Skor mewakili koordinat kontinu rata-rata posterior (Persamaan 3.18b) terhadap rerata kohort pengembangan (0,0). Tidak ada klaster diskrit atau ambang keparahan buatan yang dipaksakan."
                )}
              </p>
            </>
          ) : (
            <div className="fn-callout fn-callout-amber">
              <div>
                <strong>{t("Strict Complete-Case Safeguard Triggered:", "Safeguard Kasus Lengkap Ketat Aktif:")}</strong>{" "}
                {result.study3.ineligibilityReasons.join(" ")}
              </div>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
