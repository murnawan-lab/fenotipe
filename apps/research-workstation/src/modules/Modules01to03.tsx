import React from "react";
import { AlertTriangle, CheckCircle2, FileText, RotateCcw, Trash2 } from "lucide-react";
import {
  SEGMENT_DEFINITIONS_17,
  SegmentKey,
  WallMotionScore,
} from "@fenotipe/data-schema";
import { useI18n } from "@fenotipe/internationalization";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { BullsEye17Chart } from "@fenotipe/visualization";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import { RELEASE_VERSION, WORKSTATION_MODULES } from "../contracts/workstation-contracts";
import { SYNTHETIC_CASES, useWorkstation } from "./WorkstationContext";

function parseNullableNum(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/* ============================================================================
 * MODULE 01 — RESEARCH DASHBOARD
 * ============================================================================ */
export function Module01Dashboard() {
  const { locale, t } = useI18n();
  const ws = useWorkstation();
  const { assessment, input, mode } = ws;
  const s1 = assessment.study1;
  const s2 = assessment.study2;
  const s3 = assessment.study3;
  const wm = assessment.wallMotion;

  const scalarKeys: Array<keyof typeof input> = [
    "age_years", "sex_M", "lvef_teich_pct", "lvef_primary_pct",
    "lvidd_mm", "lvids_mm", "ivsd_mm", "lvpwd_mm", "lvmi_g_m2", "rwt",
    "la_dim_mm", "la_ao_ratio", "e_a_ratio", "e_e_prime_ratio", "dt_ms",
    "tapse_cm", "rv_dim_mm", "mr_severity_ord", "tr_severity_ord", "dx_arrhythmia_af",
  ];
  const observedScalars = scalarKeys.filter((k) => input[k] !== null && input[k] !== undefined).length;
  const allWarnings = [
    ...assessment.outOfDistributionWarnings,
    ...s1.applicabilityWarnings,
    ...s2.applicabilityWarnings,
    ...s3.applicabilityWarnings,
  ];
  const visibleModules = WORKSTATION_MODULES.filter((m) =>
    mode === "public_synthetic" ? m.availableInPublicSynthetic : m.availableInLocalRestricted,
  );

  return (
    <article>
      <SectionHeader
        code={t("MODULE 01 · RESEARCH DASHBOARD", "MODUL 01 · DASBOR RISET")}
        title={t("FENOTIPE Research Workstation Dashboard", "Dasbor Workstation Riset FENOTIPE")}
        subtitle={t(
          "Operational status overview of the active synthetic case or local pseudonymous examination, model-specific eligibility, parallel component summaries, and applicability safeguards.",
          "Ringkasan status operasional kasus sintetis aktif atau pemeriksaan pseudonim lokal, kelayakan spesifik-model, ringkasan komponen paralel, serta pengaman aplikabilitas.",
        )}
      />

      {/* Operating Mode & Active Case Strip */}
      <div className="fn-panel fn-ws-status-bar">
        <div className="fn-ws-status-grid">
          <div>
            <div className="fn-ws-k">{t("Operating Mode", "Mode Operasi")}</div>
            <div style={{ marginTop: 4 }}>
              <StatusBadge
                status={mode === "public_synthetic" ? "info" : "verified"}
                text={
                  mode === "public_synthetic"
                    ? t("PUBLIC SYNTHETIC RESEARCH MODE", "MODE RISET SINTETIS PUBLIK")
                    : t("LOCAL / RESTRICTED RESEARCH MODE (OFFLINE)", "MODE RISET LOKAL / TERBATAS (LURING)")
                }
              />
            </div>
          </div>
          <div>
            <div className="fn-ws-k">{t("Active Case / Pseudonymous ID", "Kasus Aktif / ID Pseudonim")}</div>
            <div className="fn-ws-v">
              <code>{ws.examOrCaseId}</code>{" "}
              {ws.isModified && <StatusBadge status="caution" text={t("Edited", "Diubah")} />}
            </div>
          </div>
          <div>
            <div className="fn-ws-k">{t("Computation Status", "Status Komputasi")}</div>
            <div className="fn-ws-v">
              <CheckCircle2 size={15} style={{ verticalAlign: "-2px", color: "#0E6B74", marginRight: 5 }} aria-hidden="true" />
              {t("Deterministic Engine Ready", "Mesin Deterministik Siap")}
            </div>
          </div>
          <div>
            <div className="fn-ws-k">{t("Scientific Baseline & Release", "Baseline Ilmiah & Rilis")}</div>
            <div className="fn-ws-v">
              <code>{RESEARCH_IDENTITY.baselineVersion}</code> · <code>{RELEASE_VERSION}</code>
            </div>
          </div>
        </div>

        <div className="fn-ws-action-row">
          <button type="button" className="fn-btn-outline" onClick={ws.resetActiveCase}>
            <RotateCcw size={14} aria-hidden="true" /> {t("Reset Active Case", "Atur Ulang Kasus Aktif")}
          </button>
          <button type="button" className="fn-btn-outline" onClick={ws.clearExaminationState}>
            <Trash2 size={14} aria-hidden="true" /> {t("Clear Examination State", "Kosongkan Data Pemeriksaan")}
          </button>
          <button type="button" className="fn-btn-primary" onClick={() => ws.setActiveModule("m09_report_generator")}>
            <FileText size={14} aria-hidden="true" /> {t("Open Report Generator (PDF/CSV/JSON)", "Buka Generator Laporan (PDF/CSV/JSON)")}
          </button>
        </div>
      </div>

      {/* Approved Synthetic Case Selector */}
      <section className="fn-panel" aria-labelledby="ws-synth-heading">
        <h2 id="ws-synth-heading">
          {t("Select an Approved Synthetic Research Case (100% Fictional)", "Pilih Kasus Riset Sintetis Resmi (100% Fiktif)")}
        </h2>
        <p className="fn-small-muted">
          {t(
            "All six cases below are strictly fictional demonstrations. Note that SYN-02 and SYN-03 share identical global WMSI (1.7647) with contrasting regional wall-motion distribution and MR-related profiles.",
            "Keenam kasus di bawah sepenuhnya merupakan demonstrasi fiktif. Perhatikan bahwa SYN-02 dan SYN-03 memiliki WMSI global identik (1,7647) dengan distribusi gerak dinding regional dan profil terkait MR yang kontras.",
          )}
        </p>
        <div className="fn-case-grid">
          {SYNTHETIC_CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`fn-case-btn ${ws.activeCaseId === c.id ? "active" : ""}`}
              onClick={() => ws.selectSyntheticCase(c.id)}
            >
              <div className="fn-case-id">{c.id} · {t("SYNTHETIC", "SINTETIS")}</div>
              <div className="fn-case-title">{locale === "id" ? c.labelId : c.labelEn}</div>
              <div className="fn-case-cat">{locale === "id" ? c.categoryId : c.categoryEn}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Input Completeness & Model-Specific Eligibility */}
      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Input Completeness", "Kelengkapan Input")}
          value={`${observedScalars}/20 · ${wm.visualized_count}/17`}
          sublabel={t("Scalar measures · Visualized segments", "Pengukuran skalar · Segmen tervisualisasi")}
          accent="slate"
        />
        <MetricTile
          label={t("Component 1 · LVEF Calibration", "Komponen 1 · Kalibrasi LVEF")}
          value={s1.eligible && s1.calibratedLvefPct !== null ? `${s1.calibratedLvefPct.toFixed(1)}%` : t("Ineligible", "Tidak Layak")}
          sublabel={
            s1.eligible && s1.deltaFromTeichholzPct !== null
              ? `${t("Raw", "Awal")} ${s1.teichholzInputPct?.toFixed(1)}% (${s1.deltaFromTeichholzPct >= 0 ? "+" : ""}${s1.deltaFromTeichholzPct.toFixed(2)} pp) · ${s1.observedFeatureCount}/14 ${t("obs", "obs")}`
              : s1.ineligibilityReasons[0] ?? ""
          }
          accent={s1.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Component 2 · MR ≥ 3 (B5)", "Komponen 2 · MR ≥ 3 (B5)")}
          value={s2.eligible && s2.probMrGe3 !== null ? `${(s2.probMrGe3 * 100).toFixed(1)}%` : t("Ineligible", "Tidak Layak")}
          sublabel={
            s2.eligible
              ? `${t("Thr 0.0458:", "Ambang 0,0458:")} ${s2.predMrGe3AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")} · ${s2.observedFeatureCount}/19 ${t("obs", "obs")}`
              : s2.ineligibilityReasons[0] ?? ""
          }
          accent={s2.eligible ? "navy" : "amber"}
        />
        <MetricTile
          label={t("Component 3 · 4-Factor EFA", "Komponen 3 · EFA 4-Faktor")}
          value={s3.eligible && s3.scores ? `F1 ${s3.scores.F1 >= 0 ? "+" : ""}${s3.scores.F1.toFixed(2)}` : t("Ineligible", "Tidak Layak")}
          sublabel={
            s3.eligible && s3.scores
              ? `F2 ${s3.scores.F2 >= 0 ? "+" : ""}${s3.scores.F2.toFixed(2)} · F3 ${s3.scores.F3 >= 0 ? "+" : ""}${s3.scores.F3.toFixed(2)} · F4 ${s3.scores.F4 >= 0 ? "+" : ""}${s3.scores.F4.toFixed(2)}`
              : t(`Missing ${s3.missingRequiredFeatures.length}/14 required indicators`, `Kurang ${s3.missingRequiredFeatures.length}/14 indikator wajib`)
          }
          accent={s3.eligible ? "teal" : "amber"}
        />
      </div>

      {/* Applicability Warnings */}
      {allWarnings.length > 0 && (
        <ResearchUseCallout
          variant="amber"
          title={t(`Active Applicability & Data Quality Notices (${allWarnings.length})`, `Pemberitahuan Aplikabilitas & Kualitas Data Aktif (${allWarnings.length})`)}
          text={allWarnings.join(" • ")}
        />
      )}

      {/* Parallel Component Disclaimer & Operational Module Navigation */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <h2>{t("Operational Workstation Modules", "Modul Operasional Workstation")}</h2>
        <p className="fn-small-muted">
          {t(
            "Components 1, 2, and 3 operate strictly in parallel without cross-feeding calibrated LVEF or producing a composite clinical risk score.",
            "Komponen 1, 2, dan 3 beroperasi secara paralel tanpa mengumpankan LVEF terkalibrasi antar-komponen maupun menghasilkan skor risiko klinis komposit.",
          )}
        </p>
        <div className="fn-ws-mod-grid">
          {visibleModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              className="fn-ws-mod-card"
              onClick={() => ws.setActiveModule(mod.id)}
            >
              <div className="fn-ws-mod-top">
                <span className="fn-nav-code">{mod.code}</span>
                <StatusBadge status="verified" text={t("Operational", "Operasional")} />
              </div>
              <div className="fn-ws-mod-title">{locale === "id" ? mod.nameId : mod.nameEn}</div>
              <div className="fn-ws-mod-desc">{locale === "id" ? mod.descriptionId : mod.descriptionEn}</div>
            </button>
          ))}
        </div>

        {mode === "public_synthetic" && (
          <div style={{ marginTop: 14 }}>
            <ResearchUseCallout
              variant="navy"
              title={t("Compile-Time Security Separation: Local-Only Modules Excluded", "Pemisahan Keamanan Waktu-Kompilasi: Modul Khusus Lokal Dikecualikan")}
              text={t(
                "Module 08 (Local Batch CSV & Longitudinal Comparison) and Module 10 (Restricted Blinded Clinical Adjudication) are physically excluded from this public synthetic web build. They are provided exclusively inside the separate offline FENOTIPE_LOCAL_WORKSTATION package.",
                "Modul 08 (Batch CSV Lokal & Perbandingan Longitudinal) serta Modul 10 (Ajudikasi Klinis Tersamar Terbatas) dikecualikan secara fisik dari build web sintetis publik ini dan hanya tersedia pada paket luring terpisah FENOTIPE_LOCAL_WORKSTATION.",
              )}
            />
          </div>
        )}
      </section>
    </article>
  );
}

/* ============================================================================
 * MODULE 02 — ECHOCARDIOGRAPHIC DATA INPUT (10 LOCKED DOMAINS, ZERO PII)
 * ============================================================================ */
export function Module02DataInput() {
  const { t } = useI18n();
  const ws = useWorkstation();
  const { input, assessment, updateInput } = ws;
  const noticeMap = new Map(assessment.validationNotices.map((n) => [n.field, n.flag]));

  const derivedRwtPreview =
    input.lvpwd_mm && input.lvidd_mm && input.lvidd_mm > 0
      ? ((2 * input.lvpwd_mm) / input.lvidd_mm).toFixed(3)
      : "—";

  const numField = (
    id: string,
    label: string,
    unit: string,
    defText: string,
    val: number | null | undefined,
    onChange: (v: number | null) => void,
    step = "any",
  ) => {
    const flag = noticeMap.get(id);
    return (
      <div className="fn-field" key={id}>
        <label htmlFor={`ws-${id}`}>
          {label} <span className="fn-unit-tag">({unit})</span>
        </label>
        <input
          id={`ws-${id}`}
          type="number"
          step={step}
          placeholder={t("Missing / N/A", "Kosong / N/A")}
          value={val ?? ""}
          onChange={(e) => onChange(parseNullableNum(e.target.value))}
        />
        <div className="fn-field-hint">
          {defText}
          {flag && <span className="fn-flag-pill"> · {flag}</span>}
        </div>
      </div>
    );
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 02 · ECHOCARDIOGRAPHIC DATA INPUT", "MODUL 02 · INPUT DATA EKOKARDIOGRAFI")}
        title={t("Structured 10-Domain Echocardiographic Input", "Input Ekokardiografi 10 Domain Terstruktur")}
        subtitle={t(
          "Uses the exact locked FENOTIPE-LOCKED-v3.0-2026-12-26 schema, supported units, physiological plausibility guards, and explicit missing/unknown states. Never coerces missing values to normal.",
          "Menggunakan skema terkunci FENOTIPE-LOCKED-v3.0-2026-12-26, satuan resmi, penjaga plausibilitas fisiologis, serta status hilang/tidak diketahui eksplisit. Tidak pernah mengubah nilai hilang menjadi normal.",
        )}
      />

      <ResearchUseCallout
        variant="navy"
        title={t("Zero Direct Identifiers Policy", "Kebijakan Nol Pengenal Langsung")}
        text={t(
          "Do NOT enter patient names, hospital medical record numbers (NO_RM), Indonesian NIK, exact dates of birth, addresses, or identifiable free-text narratives. Only pseudonymous or synthetic case identifiers are accepted.",
          "DILARANG memasukkan nama pasien, nomor rekam medis rumah sakit, NIK, tanggal lahir eksak, alamat, atau narasi bebas beridentitas. Hanya kode pseudonim atau kasus sintetis yang diterima.",
        )}
      />

      {/* Model-Specific Completeness Bar */}
      <div className="fn-panel" style={{ marginTop: 14 }}>
        <div className="fn-ws-completeness-row">
          <div>
            <label htmlFor="ws-exam-id" style={{ fontSize: 12, fontWeight: 700, color: "#0F2537" }}>
              {t("Pseudonymous / Synthetic Case Identifier", "Pengenal Kasus Pseudonim / Sintetis")}
            </label>
            <input
              id="ws-exam-id"
              type="text"
              maxLength={40}
              value={ws.examOrCaseId}
              onChange={(e) => ws.setExamOrCaseId(e.target.value)}
              style={{ marginTop: 4, width: "100%", padding: "6px 9px", fontFamily: "var(--font-mono)", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 4 }}
            />
          </div>
          <div className="fn-comp-pills">
            <StatusBadge status={assessment.study1.eligible ? "verified" : "caution"} text={`C1: ${assessment.study1.observedFeatureCount}/14 (${assessment.study1.eligible ? "Eligible" : "Blocked"})`} />
            <StatusBadge status={assessment.study2.eligible ? "verified" : "caution"} text={`C2: ${assessment.study2.observedFeatureCount}/19 (${assessment.study2.eligible ? "Eligible" : "Blocked"})`} />
            <StatusBadge status={assessment.study3.eligible ? "verified" : "caution"} text={`C3: ${14 - assessment.study3.missingRequiredFeatures.length}/14 (${assessment.study3.eligible ? "Complete" : "Incomplete"})`} />
            <StatusBadge status="info" text={`Provenance: ${assessment.wallMotion.provenance}`} />
          </div>
        </div>
      </div>

      {/* 10 Structured Clinical Groups */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h3>1. {t("Demographic Characteristics", "Karakteristik Demografis")}</h3>
          <div className="fn-form-grid">
            {numField("age_years", t("Age", "Usia"), "years", t("Adult locked domain: 18–110 yr", "Domain dewasa terkunci: 18–110 thn"), input.age_years, (v) => updateInput({ age_years: v }), "1")}
            <div className="fn-field">
              <label htmlFor="ws-sex">{t("Biological Sex", "Jenis Kelamin")} <span className="fn-unit-tag">(0/1)</span></label>
              <select
                id="ws-sex"
                value={input.sex_M === null || input.sex_M === undefined ? "" : String(input.sex_M)}
                onChange={(e) => updateInput({ sex_M: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) })}
              >
                <option value="">{t("Missing / Unknown", "Hilang / Tidak Diketahui")}</option>
                <option value="0">{t("Female (0)", "Perempuan (0)")}</option>
                <option value="1">{t("Male (1)", "Laki-laki (1)")}</option>
              </select>
              <div className="fn-field-hint">{t("Explicit missing preserved (not coerced)", "Status hilang dipertahankan eksplisit")}</div>
            </div>
          </div>

          <h3>2. {t("Left Ventricular Dimensions & Mass", "Dimensi & Massa Ventrikel Kiri")}</h3>
          <div className="fn-form-grid">
            {numField("lvidd_mm", "LVIDd", "mm", t("LV internal end-diastolic diameter (cm auto-converted)", "Diameter diastolik akhir LV (cm dikonversi otomatis)"), input.lvidd_mm, (v) => updateInput({ lvidd_mm: v }), "0.1")}
            {numField("lvids_mm", "LVIDs", "mm", t("LV internal end-systolic diameter (guarded < LVIDd)", "Diameter sistolik akhir LV (dijaga < LVIDd)"), input.lvids_mm, (v) => updateInput({ lvids_mm: v }), "0.1")}
            {numField("lvmi_g_m2", "LVMI", "g/m²", t("ASE LV mass indexed to Mosteller BSA", "Massa LV ASE terindeks BSA Mosteller"), input.lvmi_g_m2, (v) => updateInput({ lvmi_g_m2: v }), "0.1")}
            {numField("rwt", "RWT", "ratio", `${t("Relative wall thickness · Formula preview 2×LVPWd/LVIDd =", "Ketebalan dinding relatif · Pratinjau 2×LVPWd/LVIDd =")} ${derivedRwtPreview}`, input.rwt, (v) => updateInput({ rwt: v }), "0.01")}
          </div>

          <h3>3. {t("Wall Thickness", "Ketebalan Dinding")}</h3>
          <div className="fn-form-grid">
            {numField("ivsd_mm", "IVSd", "mm", t("Interventricular septal thickness in diastole", "Ketebalan septum interventrikular diastolik"), input.ivsd_mm, (v) => updateInput({ ivsd_mm: v }), "0.1")}
            {numField("lvpwd_mm", "LVPWd", "mm", t("LV posterior wall thickness in diastole", "Ketebalan dinding posterior LV diastolik"), input.lvpwd_mm, (v) => updateInput({ lvpwd_mm: v }), "0.1")}
          </div>

          <h3>4. {t("Ventricular Systolic Function", "Fungsi Sistolik Ventrikel")}</h3>
          <div className="fn-form-grid">
            {numField("lvef_teich_pct", t("Teichholz LVEF (C1 Input)", "LVEF Teichholz (Input C1)"), "%", t("Required for Component 1 calibration (5–95%)", "Wajib untuk kalibrasi Komponen 1 (5–95%)"), input.lvef_teich_pct, (v) => updateInput({ lvef_teich_pct: v }), "0.1")}
            {numField("lvef_primary_pct", t("Recorded Primary LVEF (C2/C3 Input)", "LVEF Primer Tercatat (Input C2/C3)"), "%", t("Independent from C1 calibrated output", "Independen dari hasil kalibrasi C1"), input.lvef_primary_pct, (v) => updateInput({ lvef_primary_pct: v }), "0.1")}
            {numField("obs_biplane_cmp", t("Observed Biplane LVEF (Optional Comparator)", "LVEF Biplane Terukur (Pembanding Opsional)"), "%", t("Comparator ONLY — strictly excluded from model inference", "Khusus PEMBANDING — tidak masuk inferensi model"), ws.observedBiplaneComparatorPct, (v) => ws.setObservedBiplaneComparatorPct(v), "0.1")}
          </div>

          <h3>5. {t("Left Atrial Characteristics", "Karakteristik Atrium Kiri")}</h3>
          <div className="fn-form-grid">
            {numField("la_dim_mm", t("LA Diameter", "Diameter LA"), "mm", t("Left atrial anteroposterior linear dimension", "Dimensi linear anteroposterior atrium kiri"), input.la_dim_mm, (v) => updateInput({ la_dim_mm: v }), "0.1")}
            {numField("la_ao_ratio", "LA/Ao Ratio", "ratio", t("Left atrium to aortic root linear ratio", "Rasio linear atrium kiri terhadap akar aorta"), input.la_ao_ratio, (v) => updateInput({ la_ao_ratio: v }), "0.01")}
          </div>
        </section>

        <section className="fn-panel">
          <h3>6. {t("Diastolic Filling Variables", "Variabel Pengisian Diastolik")}</h3>
          <div className="fn-form-grid">
            {numField("e_a_ratio", "E/A Ratio", "ratio", t("Mitral inflow early-to-late velocity ratio", "Rasio kecepatan aliran masuk mitral E/A"), input.e_a_ratio, (v) => updateInput({ e_a_ratio: v }), "0.01")}
            {numField("e_e_prime_ratio", "E/e' Ratio", "ratio", t("Mitral E to tissue Doppler e' ratio", "Rasio E mitral terhadap e' Doppler jaringan"), input.e_e_prime_ratio, (v) => updateInput({ e_e_prime_ratio: v }), "0.1")}
            {numField("dt_ms", t("Deceleration Time", "Waktu Deselerasi (DT)"), "ms", t("Mitral E-wave deceleration time (40–600 ms)", "Waktu deselerasi gelombang E mitral (40–600 ms)"), input.dt_ms, (v) => updateInput({ dt_ms: v }), "1")}
          </div>

          <h3>7. {t("Right Ventricular Function & Size", "Fungsi & Ukuran Ventrikel Kanan")}</h3>
          <div className="fn-form-grid">
            {numField("tapse_cm", "TAPSE", "cm", t("Tricuspid annular plane systolic excursion (mm auto-converted)", "Ekskursi sistolik anulus trikuspid (mm dikonversi otomatis)"), input.tapse_cm, (v) => updateInput({ tapse_cm: v }), "0.1")}
            {numField("rv_dim_mm", t("RV Dimension", "Dimensi RV"), "mm", t("Right ventricular basal/linear dimension", "Dimensi linear ventrikel kanan"), input.rv_dim_mm, (v) => updateInput({ rv_dim_mm: v }), "0.1")}
          </div>

          <h3>8. {t("Valve Regurgitation Documentation", "Dokumentasi Regurgitasi Katup")}</h3>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="ws-mr-ord">{t("Documented MR Grade", "Derajat MR Terdokumentasi")} <span className="fn-unit-tag">(0–4)</span></label>
              <select
                id="ws-mr-ord"
                value={input.mr_severity_ord === null || input.mr_severity_ord === undefined ? "" : String(input.mr_severity_ord)}
                onChange={(e) => updateInput({ mr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4) })}
              >
                <option value="">{t("Missing / Undocumented (NEVER coerced to 0)", "Hilang / Tidak Terdokumentasi (TIDAK dijadikan 0)")}</option>
                <option value="0">0 — {t("Explicit Absent", "Absen Eksplisit")}</option>
                <option value="1">1 — {t("Trivial / Trace", "Trivial / Minimal")}</option>
                <option value="2">2 — {t("Mild", "Ringan")}</option>
                <option value="3">3 — {t("Moderate", "Sedang")}</option>
                <option value="4">4 — {t("Severe", "Berat")}</option>
              </select>
              <div className="fn-field-hint">{t("Strictly excluded from C2 predictors; required for C3 complete-case", "Dikecualikan dari prediktor C2; wajib untuk kasus lengkap C3")}</div>
            </div>
            <div className="fn-field">
              <label htmlFor="ws-tr-ord">{t("Documented TR Grade", "Derajat TR Terdokumentasi")} <span className="fn-unit-tag">(0–4)</span></label>
              <select
                id="ws-tr-ord"
                value={input.tr_severity_ord === null || input.tr_severity_ord === undefined ? "" : String(input.tr_severity_ord)}
                onChange={(e) => updateInput({ tr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4) })}
              >
                <option value="">{t("Missing / Undocumented (NEVER coerced to 0)", "Hilang / Tidak Terdokumentasi (TIDAK dijadikan 0)")}</option>
                <option value="0">0 — {t("Explicit Absent", "Absen Eksplisit")}</option>
                <option value="1">1 — {t("Trivial / Trace", "Trivial / Minimal")}</option>
                <option value="2">2 — {t("Mild", "Ringan")}</option>
                <option value="3">3 — {t("Moderate", "Sedang")}</option>
                <option value="4">4 — {t("Severe", "Berat")}</option>
              </select>
              <div className="fn-field-hint">{t("Used in C2 (with median imputation if missing) and C3 (complete-case)", "Digunakan di C2 (imputasi median jika kosong) dan C3 (kasus lengkap)")}</div>
            </div>
          </div>

          <h3>9. {t("Regional Wall Motion Summary", "Ringkasan Gerak Dinding Regional")}</h3>
          <div className="fn-ws-inline-summary">
            <span>
              <strong>{assessment.wallMotion.visualized_count}/17</strong> {t("segments", "segmen")} · WMSI:{" "}
              <code>{assessment.wallMotion.wmsi_17seg?.toFixed(4) ?? "N/A (<12)"}</code> · SD_WMSI:{" "}
              <code>{assessment.wallMotion.wmsi_spatial_dispersion_sd?.toFixed(4) ?? "N/A"}</code>
            </span>
            <button type="button" className="fn-btn-outline" onClick={() => ws.setActiveModule("m03_wall_motion")}>
              {t("Edit 17 Segments in Module 03 →", "Edit 17 Segmen di Modul 03 →")}
            </button>
          </div>

          <h3>10. {t("Relevant Diagnostic Information", "Informasi Diagnostik Relevan")}</h3>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="ws-af">{t("Atrial Fibrillation", "Fibrilasi Atrium")} <span className="fn-unit-tag">(0/1)</span></label>
              <select
                id="ws-af"
                value={input.dx_arrhythmia_af === null || input.dx_arrhythmia_af === undefined ? "" : String(input.dx_arrhythmia_af)}
                onChange={(e) => updateInput({ dx_arrhythmia_af: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) })}
              >
                <option value="">{t("Missing / Unknown", "Hilang / Tidak Diketahui")}</option>
                <option value="0">{t("Absent (0)", "Tidak Ada (0)")}</option>
                <option value="1">{t("Documented Present (1)", "Terdokumentasi Ada (1)")}</option>
              </select>
              <div className="fn-field-hint">{t("Documented AF rhythm indicator in C2", "Indikator ritme AF terdokumentasi pada C2")}</div>
            </div>
            <div className="fn-field">
              <label htmlFor="ws-rhd">{t("RHD / Primary Valve Pathology", "PJR / Kelainan Katup Primer")}</label>
              <select
                id="ws-rhd"
                value={
                  input.has_rhd_or_primary_valve_dx === true
                    ? "yes"
                    : input.has_rhd_or_primary_valve_dx === false
                      ? "no"
                      : "unknown"
                }
                onChange={(e) =>
                  updateInput({
                    has_rhd_or_primary_valve_dx:
                      e.target.value === "yes" ? true : e.target.value === "no" ? false : null,
                  })
                }
              >
                <option value="no">{t("No documented RHD / primary valve dx", "Tidak ada PJR / kelainan katup primer")}</option>
                <option value="unknown">{t("Unknown / Unconfirmed (triggers C2 warning)", "Tidak Diketahui / Belum Dikonfirmasi (memicu peringatan C2)")}</option>
                <option value="yes">{t("Documented RHD / primary valve (excludes C2)", "Ada PJR / katup primer (eksklusi C2)")}</option>
              </select>
              <div className="fn-field-hint">{t("Determines Component 2 analytical domain eligibility (ENG-01)", "Menentukan kelayakan domain analitik Komponen 2 (ENG-01)")}</div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}

/* ============================================================================
 * MODULE 03 — REGIONAL WALL MOTION ANALYSIS (AHA 17-SEGMENT BULL'S-EYE)
 * ============================================================================ */
export function Module03WallMotion() {
  const { locale, t } = useI18n();
  const ws = useWorkstation();
  const wm = ws.assessment.wallMotion;

  const setPreset = (preset: "normal" | "lad" | "pm" | "clear") => {
    if (preset === "clear") {
      ws.setAllSegments({});
      return;
    }
    if (preset === "normal") {
      const all1: Partial<Record<SegmentKey, WallMotionScore>> = {};
      SEGMENT_DEFINITIONS_17.forEach((s) => { all1[s.key] = 1; });
      ws.setAllSegments(all1);
      return;
    }
    if (preset === "lad") {
      ws.setAllSegments(SYNTHETIC_CASES[1].input.segments_17);
      return;
    }
    ws.setAllSegments(SYNTHETIC_CASES[2].input.segments_17);
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 03 · REGIONAL WALL MOTION ANALYSIS", "MODUL 03 · ANALISIS GERAK DINDING REGIONAL")}
        title={t("Anatomical AHA 17-Segment Bull's-Eye & Regional Mechanics", "Bull's-Eye 17 Segmen AHA Anatomis & Mekanika Regional")}
        subtitle={t(
          "Interactive 17-segment myocardial scoring enforcing the locked M >= 12 completeness rule, population-SD spatial dispersion (1/M), anatomical wall-segment proxies, and direct WMSI override safeguards.",
          "Skoring miokardial 17 segmen interaktif yang menegakkan batas kelengkapan M >= 12, dispersi spasial SD populasi (1/M), proksi segmen dinding anatomis, serta pengaman override WMSI langsung.",
        )}
      />

      <div className="fn-two-col">
        <section className="fn-panel">
          <div className="fn-engine-head">
            <h2>{t("Interactive 17-Segment Bull's-Eye", "Bull's-Eye 17 Segmen Interaktif")}</h2>
            <StatusBadge
              status={wm.wmsi_ge12_valid ? "verified" : "caution"}
              text={`${wm.visualized_count}/17 (${wm.wmsi_ge12_valid ? t("M ≥ 12 Valid", "M ≥ 12 Valid") : t("< 12 Insufficient", "< 12 Kurang")})`}
            />
          </div>

          <div className="fn-ws-action-row" style={{ marginBottom: 12 }}>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("normal")}>{t("All Normal (1)", "Semua Normal (1)")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("lad")}>{t("Synthetic LAD Pattern", "Pola LAD Sintetis")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("pm")}>{t("Synthetic Inferior-Posterior", "Pola Inferior-Posterior")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("clear")}>{t("Clear All (X)", "Kosongkan Semua (X)")}</button>
          </div>

          <BullsEye17Chart
            mode="editor"
            scores={ws.input.segments_17}
            onScoreChange={ws.updateSegment}
            locale={locale}
          />
        </section>

        <section className="fn-panel">
          <h2>{t("Derived Wall Motion Indices & Provenance", "Indeks Gerak Dinding Turunan & Provenans")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Regional Metric", "Metrik Regional")}</th>
                  <th>{t("Value", "Nilai")}</th>
                  <th>{t("Locked Convention", "Konvensi Terkunci")}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Visualized Segments (M)</td><td><code>{wm.visualized_count} / 17</code></td><td>{wm.completeness_band}</td></tr>
                <tr><td>Input Provenance</td><td><code>{wm.provenance}</code></td><td>{wm.wmsi_ge12_valid ? "Verified 17-seg (M ≥ 12)" : "Guard active"}</td></tr>
                <tr><td>Global WMSI</td><td><code>{wm.wmsi_17seg?.toFixed(4) ?? "N/A"}</code></td><td>Mean of M ≥ 12 valid segments</td></tr>
                <tr><td>WMSI (ASE 1–4 Capped)</td><td><code>{wm.wmsi_17seg_ase1to4_capped?.toFixed(4) ?? "N/A"}</code></td><td>Score 5 capped at 4 (sensitivity)</td></tr>
                <tr><td>Spatial Dispersion (SD_WMSI)</td><td><code>{wm.wmsi_spatial_dispersion_sd?.toFixed(4) ?? "N/A"}</code></td><td>Population SD denominator M (ddof = 0)</td></tr>
                <tr><td>Basal / Mid / Apical WMSI</td><td><code>{wm.wmsi_basal?.toFixed(3) ?? "—"} / {wm.wmsi_mid?.toFixed(3) ?? "—"} / {wm.wmsi_apical?.toFixed(3) ?? "—"}</code></td><td>Min 4 valid segments per level</td></tr>
                <tr><td>Basal PLAX Pair (Segs 2, 5)</td><td><code>{wm.rwma_basal_plax_pair?.toFixed(3) ?? "N/A"}</code></td><td>Teichholz sampling-plane pair</td></tr>
                <tr><td>Apical − Basal Gradient</td><td><code>{wm.rwma_apical_minus_basal?.toFixed(3) ?? "N/A"}</code></td><td>Positive = apical-predominant RWMA</td></tr>
                <tr><td>Posteromedial-Supporting Proxy</td><td><code>{wm.wmsi_pm_posteromedial?.toFixed(3) ?? "N/A"}</code></td><td>Segs 4, 5, 10, 11 (min 3 valid)</td></tr>
                <tr><td>Anterolateral-Supporting Proxy</td><td><code>{wm.wmsi_pm_anterolateral?.toFixed(3) ?? "N/A"}</code></td><td>Segs 1, 6, 7, 12 (min 3 valid)</td></tr>
                <tr><td>LAD / LCx / RCA Territory Means</td><td><code>{wm.wmsi_lad?.toFixed(2) ?? "—"} / {wm.wmsi_lcx?.toFixed(2) ?? "—"} / {wm.wmsi_rca?.toFixed(2) ?? "—"}</code></td><td>AHA territory groupings</td></tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 12 }}>
            <ResearchUseCallout
              variant="amber"
              title={t("Anatomical Proxy Limitation", "Batasan Proksi Anatomis")}
              text={t(
                "Posteromedial-supporting wall scores (segments 4, 5, 10, 11) are regional myocardial wall-segment proxies and MUST NOT be interpreted as direct anatomical or functional measurements of the papillary muscles.",
                "Skor dinding penyangga posteromedial (segmen 4, 5, 10, 11) merupakan proksi segmen dinding miokardium regional dan TIDAK BOLEH diinterpretasikan sebagai pengukuran langsung anatomi maupun fungsi otot papilaris.",
              )}
            />
          </div>

          {/* Preserved ENG-03 Direct WMSI Override Safeguard Controls */}
          <details className="fn-ws-details" style={{ marginTop: 12 }}>
            <summary>{t("Advanced: Direct WMSI Override Safeguard (Only When All 17 Segments Are Cleared)", "Lanjutan: Pengaman Override WMSI Langsung (Hanya Jika Seluruh 17 Segmen Kosong)")}</summary>
            <p className="fn-small-muted" style={{ marginTop: 8 }}>
              {t(
                "Per ENG-03: 17-segment scores always take strict precedence over direct overrides. Supplying a direct override without underlying segments is flagged as UNVERIFIED_DIRECT_OVERRIDE and validated against [1, 5] / SD [0, 2] bounds and internal consistency.",
                "Sesuai ENG-03: skor 17 segmen selalu menjadi prioritas utama atas override langsung. Pemberian override langsung tanpa segmen dasar ditandai UNVERIFIED_DIRECT_OVERRIDE serta divalidasi terhadap batas [1, 5] / SD [0, 2] dan konsistensi internal.",
              )}
            </p>
            <div className="fn-form-grid">
              <div className="fn-field">
                <label htmlFor="ws-dw-17">direct_wmsi.wmsi_17seg (1–5)</label>
                <input
                  id="ws-dw-17"
                  type="number"
                  step="0.01"
                  value={ws.input.direct_wmsi?.wmsi_17seg ?? ""}
                  onChange={(e) => ws.updateDirectWmsi({ wmsi_17seg: parseNullableNum(e.target.value) })}
                />
              </div>
              <div className="fn-field">
                <label htmlFor="ws-dw-sd">direct_wmsi.sd (0–2)</label>
                <input
                  id="ws-dw-sd"
                  type="number"
                  step="0.01"
                  value={ws.input.direct_wmsi?.wmsi_spatial_dispersion_sd ?? ""}
                  onChange={(e) => ws.updateDirectWmsi({ wmsi_spatial_dispersion_sd: parseNullableNum(e.target.value) })}
                />
              </div>
            </div>
            {ws.input.direct_wmsi && (
              <button type="button" className="fn-btn-outline" style={{ marginTop: 8 }} onClick={() => ws.updateDirectWmsi(null)}>
                {t("Clear Direct Override", "Hapus Override Langsung")}
              </button>
            )}
          </details>
        </section>
      </div>

      {/* Explicit 17-Segment Structured Table */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <h2>{t("Complete 17-Segment Score Table (Explicit Unassessed States)", "Tabel Lengkap Skor 17 Segmen (Status Tidak Dinilai Eksplisit)")}</h2>
        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{t("Segment Name", "Nama Segmen")}</th>
                <th>{t("Level", "Level")}</th>
                <th>{t("Territory", "Teritori")}</th>
                <th>{t("Wall Motion Score", "Skor Gerak Dinding")}</th>
              </tr>
            </thead>
            <tbody>
              {SEGMENT_DEFINITIONS_17.map((seg) => {
                const cur = ws.input.segments_17?.[seg.key] ?? null;
                return (
                  <tr key={seg.key}>
                    <td><code>{seg.id}</code></td>
                    <td>
                      <strong>{locale === "id" ? seg.nameId : seg.nameEn}</strong>
                      {seg.isPosteromedialProxy && <span className="fn-flag-pill"> · PM Proxy</span>}
                    </td>
                    <td>{seg.ring}</td>
                    <td>{seg.territory}</td>
                    <td>
                      <select
                        aria-label={`Segment ${seg.id} ${seg.nameEn}`}
                        value={cur === null ? "" : String(cur)}
                        onChange={(e) =>
                          ws.updateSegment(
                            seg.key,
                            e.target.value === "" ? null : (Number(e.target.value) as WallMotionScore),
                          )
                        }
                      >
                        <option value="">X — {t("Not Visualized / Unassessed", "Tidak Tervisualisasi / Belum Dinilai")}</option>
                        <option value="1">1 — {t("Normal", "Normal")}</option>
                        <option value="2">2 — {t("Hypokinetic", "Hipokinetik")}</option>
                        <option value="3">3 — {t("Akinetic", "Akinetik")}</option>
                        <option value="4">4 — {t("Dyskinetic", "Diskinetik")}</option>
                        <option value="5">5 — {t("Aneurysmal", "Aneurismal")}</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
