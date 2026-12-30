import React from "react";
import { CheckCircle2, FileText, RotateCcw, Trash2 } from "lucide-react";
import {
  SEGMENT_DEFINITIONS_17,
  SegmentKey,
  WallMotionScore,
  formatCompletenessBandLabel,
  formatLocaleNumber,
  formatProvenanceLabel,
  formatValidationFlag,
  getClinicalParamLabel,
  getClinicalParamMeta,
} from "@fenotipe/data-schema";
import { useI18n } from "@fenotipe/internationalization";
import { BullsEye17Chart } from "@fenotipe/visualization";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge, ZoomableVisual } from "@fenotipe/ui";
import { WORKSTATION_MODULES } from "../contracts/workstation-contracts";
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
  const isId = locale === "id";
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
        code={t("MODULE 01 · RESEARCH DASHBOARD", "MODUL 01 · DASBOR PENELITIAN")}
        title={t("FENOTIPE Research Workstation Dashboard", "Dasbor FENOTIPE Research Workstation")}
        subtitle={t(
          "Operational summary of the active demonstration case or local examination, parameter completeness, component-specific eligibility, and analytical safeguards.",
          "Ringkasan operasional kasus demonstrasi aktif atau pemeriksaan lokal, kelengkapan parameter, kelayakan tiap komponen, serta pengaman analitik.",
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
                    ? t("PUBLIC SYNTHETIC RESEARCH MODE", "MODE DEMONSTRASI SINTETIS PUBLIK")
                    : t("LOCAL / RESTRICTED RESEARCH MODE (OFFLINE)", "MODE PENELITIAN LOKAL / TERBATAS (LURING)")
                }
              />
            </div>
          </div>
          <div>
            <div className="fn-ws-k">
              {mode === "public_synthetic"
                ? t("Synthetic Demonstration Case ID", "Kode Kasus Demonstrasi Sintetis")
                : t("Pseudonymous Examination ID", "Kode Pemeriksaan Pseudonim")}
            </div>
            <div className="fn-ws-v">
              <code>{ws.examOrCaseId}</code>{" "}
              {ws.isModified && <StatusBadge status="caution" text={t("Modified", "Diubah")} />}
            </div>
          </div>
          <div>
            <div className="fn-ws-k">{t("Computation Status", "Status Komputasi")}</div>
            <div className="fn-ws-v">
              <CheckCircle2 size={15} style={{ verticalAlign: "-2px", color: "#0E6B74", marginRight: 5 }} aria-hidden="true" />
              {t("Local Deterministic Calculation Ready", "Perhitungan Deterministik Lokal Siap")}
            </div>
          </div>
          <div>
            <div className="fn-ws-k">{t("Scientific Scope", "Cakupan Ilmiah")}</div>
            <div className="fn-ws-v">
              {t("Three Independent Parallel Components", "Tiga Komponen Paralel Independen")}
            </div>
          </div>
        </div>

        <div className="fn-ws-action-row">
          <button type="button" className="fn-btn-outline" onClick={ws.resetActiveCase}>
            <RotateCcw size={14} aria-hidden="true" /> {t("Reset Active Case", "Atur Ulang Kasus Aktif")}
          </button>
          <button type="button" className="fn-btn-outline" onClick={ws.clearExaminationState}>
            <Trash2 size={14} aria-hidden="true" /> {t("Clear Examination Form", "Kosongkan Formulir Pemeriksaan")}
          </button>
          <button type="button" className="fn-btn-primary" onClick={() => ws.setActiveModule("m09_report_generator")}>
            <FileText size={14} aria-hidden="true" /> {t("Open Report Generator (PDF/CSV/JSON)", "Buka Generator Laporan (PDF/CSV/JSON)")}
          </button>
        </div>
      </div>

      {/* Approved Synthetic Case Selector */}
      <section className="fn-panel" aria-labelledby="ws-synth-heading">
        <h2 id="ws-synth-heading">
          {t("Select a Synthetic Demonstration Case (100% Fictional)", "Pilih Kasus Demonstrasi Sintetis (100% Fiktif)")}
        </h2>
        <p className="fn-small-muted">
          {t(
            "All six profiles below are fictional demonstrations constructed solely for academic illustration. Cases SYN-02 and SYN-03 share an identical global Wall Motion Score Index (1.765) while illustrating contrasting regional wall-motion patterns and mitral regurgitation profiles.",
            "Keenam profil di bawah sepenuhnya merupakan demonstrasi fiktif untuk ilustrasi akademik. Kasus SYN-02 dan SYN-03 memiliki Indeks Skor Gerak Dinding global yang identik (1,765) namun memperlihatkan distribusi gerak dinding regional dan profil regurgitasi mitral yang kontras.",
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
              <div className="fn-case-title">{isId ? c.labelId : c.labelEn}</div>
              <div className="fn-case-cat">{isId ? c.categoryId : c.categoryEn}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Input Completeness & Model-Specific Eligibility */}
      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Parameter Completeness", "Kelengkapan Parameter")}
          value={`${observedScalars}/20 · ${wm.visualized_count}/17`}
          sublabel={t("Clinical measures · Visualized segments", "Pengukuran klinis · Segmen tervisualisasi")}
          accent="slate"
        />
        <MetricTile
          label={t("Component I · LVEF Calibration", "Komponen I · Kalibrasi LVEF")}
          value={s1.eligible && s1.calibratedLvefPct !== null ? `${formatLocaleNumber(s1.calibratedLvefPct, locale, 1)}%` : t("Not Eligible", "Tidak Layak")}
          sublabel={
            s1.eligible && s1.deltaFromTeichholzPct !== null
              ? `${t("Teichholz", "Teichholz")} ${formatLocaleNumber(s1.teichholzInputPct ?? NaN, locale, 1)}% (${formatLocaleNumber(s1.deltaFromTeichholzPct, locale, 2, true)} pp) · ${s1.observedFeatureCount}/14 ${t("observed", "teramati")}`
              : t("Requires valid Teichholz LVEF (5–95%) and adult age", "Memerlukan LVEF Teichholz valid (5–95%) dan usia dewasa")
          }
          accent={s1.eligible ? "teal" : "amber"}
        />
        <MetricTile
          label={t("Component II · MR ≥ Grade 3", "Komponen II · MR ≥ Derajat 3")}
          value={s2.eligible && s2.probMrGe3 !== null ? `${formatLocaleNumber(s2.probMrGe3 * 100, locale, 1)}%` : t("Not Eligible", "Tidak Layak")}
          sublabel={
            s2.eligible
              ? `${t("Operating point 0.0458:", "Titik operasi 0,0458:")} ${s2.predMrGe3AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")} · ${s2.observedFeatureCount}/19 ${t("observed", "teramati")}`
              : t("Outside non-rheumatic/primary-valve scope", "Di luar cakupan non-rematik/katup primer")
          }
          accent={s2.eligible ? "navy" : "amber"}
        />
        <MetricTile
          label={t("Component III · 4-Factor Profile", "Komponen III · Profil 4 Faktor")}
          value={s3.eligible && s3.scores ? `F1 ${formatLocaleNumber(s3.scores.F1, locale, 2, true)}` : t("Incomplete", "Belum Lengkap")}
          sublabel={
            s3.eligible && s3.scores
              ? `F2 ${formatLocaleNumber(s3.scores.F2, locale, 2, true)} · F3 ${formatLocaleNumber(s3.scores.F3, locale, 2, true)} · F4 ${formatLocaleNumber(s3.scores.F4, locale, 2, true)}`
              : t(`Missing ${s3.missingRequiredFeatures.length} of 14 required parameters`, `Kurang ${s3.missingRequiredFeatures.length} dari 14 parameter wajib`)
          }
          accent={s3.eligible ? "teal" : "amber"}
        />
      </div>

      {/* Applicability Warnings */}
      {allWarnings.length > 0 && (
        <ResearchUseCallout
          variant="amber"
          title={t(`Active Applicability & Data Quality Notices (${allWarnings.length})`, `Catatan Aplikabilitas dan Kualitas Data Aktif (${allWarnings.length})`)}
          text={allWarnings.join(" · ")}
        />
      )}

      {/* Parallel Component Disclaimer & Operational Module Navigation */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <h2>{t("Operational Workstation Modules", "Modul Operasional Workstation")}</h2>
        <p className="fn-small-muted">
          {t(
            "Components I, II, and III execute strictly in parallel. Component I calibrated LVEF is never automatically passed into Component II or Component III, and no composite clinical risk score is generated.",
            "Komponen I, II, dan III dijalankan secara paralel. Nilai LVEF terkalibrasi dari Komponen I tidak pernah diteruskan secara otomatis ke Komponen II atau Komponen III, serta tidak dibentuk skor risiko klinis komposit.",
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
                <StatusBadge status="verified" text={t("Active", "Aktif")} />
              </div>
              <div className="fn-ws-mod-title">{isId ? mod.nameId : mod.nameEn}</div>
              <div className="fn-ws-mod-desc">{isId ? mod.descriptionId : mod.descriptionEn}</div>
            </button>
          ))}
        </div>

        {mode === "public_synthetic" && (
          <div style={{ marginTop: 14 }}>
            <ResearchUseCallout
              variant="navy"
              title={t("Public vs Offline Institutional Edition Boundary", "Batas Edisi Publik dan Edisi Institusional Luring")}
              text={t(
                "Module 08 (Batch CSV & Longitudinal Cohort Analysis) and Module 10 (Blinded Clinical Adjudication for the 229-case validation protocol) are intentionally excluded from the public web portal and provided exclusively in the offline institutional package.",
                "Modul 08 (Analisis Batch CSV dan Kohort Longitudinal) serta Modul 10 (Adjudikasi Klinis Tersamar untuk protokol validasi 229 kasus) secara sengaja dipisahkan dari portal web publik dan hanya tersedia pada paket institusional luring.",
              )}
            />
          </div>
        )}
      </section>
    </article>
  );
}

/* ============================================================================
 * MODULE 02 — ECHOCARDIOGRAPHIC DATA INPUT (10 STRUCTURED DOMAINS, ZERO PII)
 * ============================================================================ */
export function Module02DataInput() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const { input, assessment, updateInput, mode } = ws;
  const noticeMap = new Map(assessment.validationNotices.map((n) => [n.field, n.flag]));

  const derivedRwtPreview =
    input.lvpwd_mm && input.lvidd_mm && input.lvidd_mm > 0
      ? formatLocaleNumber((2 * input.lvpwd_mm) / input.lvidd_mm, locale, 3)
      : "—";

  const numField = (
    id: string,
    codeForDict: string,
    fallbackLabel: string,
    unit: string,
    defText: string,
    val: number | null | undefined,
    onChange: (v: number | null) => void,
    step = "any",
  ) => {
    const flag = noticeMap.get(id);
    const meta = getClinicalParamMeta(codeForDict);
    const label = meta ? (isId ? meta.shortId : meta.shortEn) : fallbackLabel;
    const tooltip = meta ? (isId ? meta.definitionId : meta.definitionEn) : defText;
    return (
      <div className="fn-field" key={id}>
        <label htmlFor={`ws-${id}`} title={tooltip}>
          {label} <span className="fn-unit-tag">({unit})</span>
        </label>
        <input
          id={`ws-${id}`}
          type="number"
          step={step}
          placeholder={t("Not available", "Tidak tersedia")}
          value={val ?? ""}
          onChange={(e) => onChange(parseNullableNum(e.target.value))}
        />
        <div className="fn-field-hint">
          {defText}
          {flag && <span className="fn-flag-pill"> · {formatValidationFlag(flag, locale)}</span>}
        </div>
      </div>
    );
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 02 · ECHOCARDIOGRAPHIC DATA INPUT", "MODUL 02 · MASUKAN DATA EKOKARDIOGRAFI")}
        title={t("Structured 10-Domain Clinical Echocardiographic Input", "Masukan Ekokardiografi Klinis 10 Domain Terstruktur")}
        subtitle={t(
          "Structured clinical input schema with standardized measurement units, physiological range checks, and explicit handling of missing or undocumented findings. Missing observations are never converted into normal values.",
          "Skema masukan klinis terstruktur dengan satuan pengukuran terstandar, pemeriksaan rentang fisiologis, serta penanganan eksplisit bagi nilai hilang atau tidak terdokumentasi. Nilai hilang tidak pernah diubah menjadi nilai normal.",
        )}
      />

      <ResearchUseCallout
        variant="navy"
        title={t("Zero Direct Patient Identifiers Policy", "Kebijakan Tanpa Pengenal Langsung Pasien")}
        text={t(
          "Do not enter patient names, hospital medical record numbers, national identity numbers, exact dates of birth, addresses, or identifiable clinical notes. Only fictional synthetic identifiers or authorized local pseudonymous codes are permitted.",
          "Dilarang memasukkan nama pasien, nomor rekam medis rumah sakit, nomor induk kependudukan, tanggal lahir eksak, alamat, ataupun narasi klinis beridentitas. Hanya kode demonstrasi sintetis atau kode pseudonim lokal terotorisasi yang diperkenankan.",
        )}
      />

      {/* Model-Specific Completeness Bar */}
      <div className="fn-panel" style={{ marginTop: 14 }}>
        <div className="fn-ws-completeness-row">
          <div>
            <label htmlFor="ws-exam-id" style={{ fontSize: 12, fontWeight: 700, color: "#0F2537" }}>
              {mode === "public_synthetic"
                ? t("Synthetic Demonstration Case ID", "Kode Kasus Demonstrasi Sintetis")
                : t("Pseudonymous Examination ID", "Kode Pemeriksaan Pseudonim")}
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
            <StatusBadge
              status={assessment.study1.eligible ? "verified" : "caution"}
              text={`${t("Comp. I", "Komp. I")}: ${assessment.study1.observedFeatureCount}/14 (${assessment.study1.eligible ? t("Eligible", "Layak") : t("Blocked", "Belum Layak")})`}
            />
            <StatusBadge
              status={assessment.study2.eligible ? "verified" : "caution"}
              text={`${t("Comp. II", "Komp. II")}: ${assessment.study2.observedFeatureCount}/19 (${assessment.study2.eligible ? t("Eligible", "Layak") : t("Blocked", "Belum Layak")})`}
            />
            <StatusBadge
              status={assessment.study3.eligible ? "verified" : "caution"}
              text={`${t("Comp. III", "Komp. III")}: ${14 - assessment.study3.missingRequiredFeatures.length}/14 (${assessment.study3.eligible ? t("Complete", "Lengkap") : t("Incomplete", "Belum Lengkap")})`}
            />
            <StatusBadge status="info" text={formatProvenanceLabel(assessment.wallMotion.provenance, locale)} />
          </div>
        </div>
      </div>

      {/* 10 Structured Clinical Groups */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h3>1. {t("Demographic Characteristics", "Karakteristik Demografis")}</h3>
          <div className="fn-form-grid">
            {numField(
              "age_years",
              "age_years",
              t("Age", "Usia"),
              t("years", "tahun"),
              t("Adult analytical range: 18–110 years", "Rentang analitik dewasa: 18–110 tahun"),
              input.age_years,
              (v) => updateInput({ age_years: v }),
              "1",
            )}
            <div className="fn-field">
              <label htmlFor="ws-sex">{t("Biological Sex", "Jenis Kelamin")}</label>
              <select
                id="ws-sex"
                value={input.sex_M === null || input.sex_M === undefined ? "" : String(input.sex_M)}
                onChange={(e) => updateInput({ sex_M: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) })}
              >
                <option value="">{t("Not specified", "Tidak diketahui")}</option>
                <option value="0">{t("Female", "Perempuan")}</option>
                <option value="1">{t("Male", "Laki-laki")}</option>
              </select>
              <div className="fn-field-hint">{t("Missing state is explicitly preserved", "Status hilang dipertahankan secara eksplisit")}</div>
            </div>
          </div>

          <h3>2. {t("Left Ventricular Dimensions & Mass", "Dimensi dan Massa Ventrikel Kiri")}</h3>
          <div className="fn-form-grid">
            {numField("lvidd_mm", "lvidd_mm_clean", "LVIDd", "mm", t("LV internal end-diastolic diameter (cm entries auto-harmonized to mm)", "Diameter internal LV akhir diastol (satuan cm diselaraskan ke mm)"), input.lvidd_mm, (v) => updateInput({ lvidd_mm: v }), "0.1")}
            {numField("lvids_mm", "lvids_mm_clean", "LVIDs", "mm", t("LV internal end-systolic diameter (must remain strictly below LVIDd)", "Diameter internal LV akhir sistol (harus lebih kecil dari LVIDd)"), input.lvids_mm, (v) => updateInput({ lvids_mm: v }), "0.1")}
            {numField("lvmi_g_m2", "lvmi_g_m2_clean", "LVMI", "g/m²", t("Hospital-recorded LV mass index after physiological QC (raw BSA unavailable for recalculation)", "Indeks massa LV tercatat rumah sakit pascakontrol fisiologis (BSA mentah tidak tersedia untuk rekalkulasi)"), input.lvmi_g_m2, (v) => updateInput({ lvmi_g_m2: v }), "0.1")}
            {numField("rwt", "rwt_clean", "RWT", t("ratio", "rasio"), `${t("Relative wall thickness · Derived check 2×LVPWd/LVIDd =", "Ketebalan dinding relatif · Pratinjau 2×LVPWd/LVIDd =")} ${derivedRwtPreview}`, input.rwt, (v) => updateInput({ rwt: v }), "0.01")}
          </div>

          <h3>3. {t("Wall Thickness", "Ketebalan Dinding")}</h3>
          <div className="fn-form-grid">
            {numField("ivsd_mm", "ivsd_mm_clean", "IVSd", "mm", t("Interventricular septal thickness in end-diastole", "Ketebalan septum interventrikular akhir diastol"), input.ivsd_mm, (v) => updateInput({ ivsd_mm: v }), "0.1")}
            {numField("lvpwd_mm", "lvpwd_mm_clean", "LVPWd", "mm", t("Left ventricular posterior wall thickness in end-diastole", "Ketebalan dinding posterior LV akhir diastol"), input.lvpwd_mm, (v) => updateInput({ lvpwd_mm: v }), "0.1")}
          </div>

          <h3>4. {t("Ventricular Systolic Function", "Fungsi Sistolik Ventrikel")}</h3>
          <div className="fn-form-grid">
            {numField("lvef_teich_pct", "lvef_teich_pct_clean", t("LVEF Teichholz", "LVEF Teichholz"), "%", t("Required input for Component I calibration (5% to 95%)", "Masukan wajib untuk kalibrasi Komponen I (5% hingga 95%)"), input.lvef_teich_pct, (v) => updateInput({ lvef_teich_pct: v }), "0.1")}
            {numField("lvef_primary_pct", "lvef_primary_pct", t("Recorded Primary LVEF", "LVEF Primer Tercatat"), "%", t("Used by Components II and III independently of Component I calibration", "Digunakan oleh Komponen II dan III secara independen dari kalibrasi Komponen I"), input.lvef_primary_pct, (v) => updateInput({ lvef_primary_pct: v }), "0.1")}
            {numField("obs_biplane_cmp", "lvef_biplane_pct_clean", t("Observed Biplane LVEF (Optional Comparator)", "LVEF Biplane Terukur (Pembanding Opsional)"), "%", t("Reference comparator only; strictly excluded from all model calculations", "Hanya sebagai pembanding referensi; tidak pernah masuk perhitungan model"), ws.observedBiplaneComparatorPct, (v) => ws.setObservedBiplaneComparatorPct(v), "0.1")}
          </div>

          <h3>5. {t("Left Atrial Characteristics", "Karakteristik Atrium Kiri")}</h3>
          <div className="fn-form-grid">
            {numField("la_dim_mm", "la_dim_mm_clean", t("LA Dimension", "Dimensi Atrium Kiri"), "mm", t("Anteroposterior linear left atrial diameter", "Diameter linear anteroposterior atrium kiri"), input.la_dim_mm, (v) => updateInput({ la_dim_mm: v }), "0.1")}
            {numField("la_ao_ratio", "la_ao_ratio", t("LA/Ao Ratio", "Rasio LA/Ao"), t("ratio", "rasio"), t("Linear ratio of left atrium to aortic root diameter", "Rasio diameter linear atrium kiri terhadap akar aorta"), input.la_ao_ratio, (v) => updateInput({ la_ao_ratio: v }), "0.01")}
          </div>
        </section>

        <section className="fn-panel">
          <h3>6. {t("Diastolic Filling Parameters", "Parameter Pengisian Diastolik")}</h3>
          <div className="fn-form-grid">
            {numField("e_a_ratio", "e_a_ratio", t("Mitral E/A Ratio", "Rasio E/A Mitral"), t("ratio", "rasio"), t("Early-to-late diastolic mitral inflow velocity ratio", "Rasio kecepatan aliran masuk mitral diastolik dini terhadap akhir"), input.e_a_ratio, (v) => updateInput({ e_a_ratio: v }), "0.01")}
            {numField("e_e_prime_ratio", "e_e_prime_ratio", t("Mitral E/e′ Ratio", "Rasio E/e′ Mitral"), t("ratio", "rasio"), t("Early mitral inflow velocity to mitral annular tissue Doppler velocity", "Rasio kecepatan aliran masuk mitral dini terhadap Doppler jaringan anulus"), input.e_e_prime_ratio, (v) => updateInput({ e_e_prime_ratio: v }), "0.1")}
            {numField("dt_ms", "dt_ms", t("Deceleration Time (DT)", "Waktu Deselerasi E (DT)"), t("ms", "mdtk"), t("Mitral E-wave deceleration time (40–600 ms)", "Waktu deselerasi gelombang E mitral (40–600 mdtk)"), input.dt_ms, (v) => updateInput({ dt_ms: v }), "1")}
          </div>

          <h3>7. {t("Right Ventricular Function & Size", "Fungsi dan Dimensi Ventrikel Kanan")}</h3>
          <div className="fn-form-grid">
            {numField("tapse_cm", "tapse_cm_clean", "TAPSE", "cm", t("Tricuspid annular plane systolic excursion (mm entries auto-harmonized to cm)", "Ekskursi sistolik bidang anulus trikuspid (satuan mm diselaraskan ke cm)"), input.tapse_cm, (v) => updateInput({ tapse_cm: v }), "0.1")}
            {numField("rv_dim_mm", "rv_dim_mm_clean", t("RV Basal Dimension", "Dimensi Basal RV"), "mm", t("Right ventricular linear basal dimension", "Dimensi basal linear ventrikel kanan"), input.rv_dim_mm, (v) => updateInput({ rv_dim_mm: v }), "0.1")}
          </div>

          <h3>8. {t("Valvular Regurgitation Documentation", "Dokumentasi Regurgitasi Katup")}</h3>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="ws-mr-ord">{t("Documented MR Severity Grade", "Derajat Regurgitasi Mitral Terdokumentasi")} <span className="fn-unit-tag">(0–4)</span></label>
              <select
                id="ws-mr-ord"
                value={input.mr_severity_ord === null || input.mr_severity_ord === undefined ? "" : String(input.mr_severity_ord)}
                onChange={(e) => updateInput({ mr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4) })}
              >
                <option value="">{t("Undocumented / Unknown (never assigned to 0)", "Tidak terdokumentasi (tidak pernah dijadikan 0)")}</option>
                <option value="0">0: {t("Explicitly absent", "Absen eksplisit")}</option>
                <option value="1">1: {t("Trace / Trivial", "Minimal / Trivial")}</option>
                <option value="2">2: {t("Mild", "Ringan")}</option>
                <option value="3">3: {t("Moderate", "Sedang")}</option>
                <option value="4">4: {t("Severe", "Berat")}</option>
              </select>
              <div className="fn-field-hint">{t("Strictly excluded from Component II predictors; required for Component III complete-case profile", "Dikeluarkan ketat dari prediktor Komponen II; wajib untuk kasus lengkap Komponen III")}</div>
            </div>
            <div className="fn-field">
              <label htmlFor="ws-tr-ord">{t("Documented TR Severity Grade", "Derajat Regurgitasi Trikuspid Terdokumentasi")} <span className="fn-unit-tag">(0–4)</span></label>
              <select
                id="ws-tr-ord"
                value={input.tr_severity_ord === null || input.tr_severity_ord === undefined ? "" : String(input.tr_severity_ord)}
                onChange={(e) => updateInput({ tr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4) })}
              >
                <option value="">{t("Undocumented / Unknown (never assigned to 0)", "Tidak terdokumentasi (tidak pernah dijadikan 0)")}</option>
                <option value="0">0: {t("Explicitly absent", "Absen eksplisit")}</option>
                <option value="1">1: {t("Trace / Trivial", "Minimal / Trivial")}</option>
                <option value="2">2: {t("Mild", "Ringan")}</option>
                <option value="3">3: {t("Moderate", "Sedang")}</option>
                <option value="4">4: {t("Severe", "Berat")}</option>
              </select>
              <div className="fn-field-hint">{t("Used in Component II and Component III complete-case analysis", "Digunakan pada analisis Komponen II dan kasus lengkap Komponen III")}</div>
            </div>
          </div>

          <h3>9. {t("Regional Wall Motion Summary", "Ringkasan Gerak Dinding Regional")}</h3>
          <div className="fn-ws-inline-summary">
            <span>
              <strong>{assessment.wallMotion.visualized_count}/17</strong> {t("segments", "segmen")} · WMSI:{" "}
              <code>{assessment.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_17seg, locale, 4) : t("N/A (<12)", "Tidak tersedia (<12)")}</code> · {t("Spatial SD", "Dispersi Spasial")}:{" "}
              <code>{assessment.wallMotion.wmsi_spatial_dispersion_sd !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_spatial_dispersion_sd, locale, 4) : "—"}</code>
            </span>
            <button type="button" className="fn-btn-outline" onClick={() => ws.setActiveModule("m03_wall_motion")}>
              {t("Edit 17 Segments in Module 03 →", "Sunting 17 Segmen di Modul 03 →")}
            </button>
          </div>

          <h3>10. {t("Clinical Rhythm & Diagnostic Context", "Irama Klinis dan Konteks Diagnostik")}</h3>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="ws-af">{t("Documented Atrial Fibrillation", "Fibrilasi Atrium Terdokumentasi")}</label>
              <select
                id="ws-af"
                value={input.dx_arrhythmia_af === null || input.dx_arrhythmia_af === undefined ? "" : String(input.dx_arrhythmia_af)}
                onChange={(e) => updateInput({ dx_arrhythmia_af: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) })}
              >
                <option value="">{t("Not specified", "Tidak diketahui")}</option>
                <option value="0">{t("Absent", "Tidak ada")}</option>
                <option value="1">{t("Documented present", "Terdokumentasi ada")}</option>
              </select>
              <div className="fn-field-hint">{t("Rhythm covariate in Component II", "Kovariat irama pada Komponen II")}</div>
            </div>
            <div className="fn-field">
              <label htmlFor="ws-rhd">{t("Rheumatic / Primary Valve Pathology", "Penyakit Jantung Rematik / Katup Primer")}</label>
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
                <option value="no">{t("No rheumatic or primary valve diagnosis", "Tanpa diagnosis rematik atau katup primer")}</option>
                <option value="unknown">{t("Unconfirmed status (displays applicability notice)", "Status belum terkonfirmasi (menampilkan catatan cakupan)")}</option>
                <option value="yes">{t("Documented rheumatic / primary valve disease (outside Component II)", "Ada diagnosis rematik / katup primer (di luar Komponen II)")}</option>
              </select>
              <div className="fn-field-hint">{t("Determines eligibility within the Component II analytic population", "Menentukan kelayakan dalam populasi analitik Komponen II")}</div>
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
  const isId = locale === "id";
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

  const ringLabel = (ring: string) => {
    if (!isId) return ring.charAt(0).toUpperCase() + ring.slice(1);
    if (ring === "basal") return "Basal";
    if (ring === "mid") return "Tengah";
    if (ring === "apical") return "Apikal";
    return "Apeks";
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 03 · REGIONAL WALL MOTION ANALYSIS", "MODUL 03 · ANALISIS GERAK DINDING REGIONAL")}
        title={t("Anatomical AHA 17-Segment Bull's-Eye and Regional Mechanics", "Diagram Bull's-Eye 17 Segmen AHA dan Mekanika Regional")}
        subtitle={t(
          "Interactive 17-segment myocardial scoring enforcing the 12-segment minimum completeness rule, population standard deviation spatial dispersion, anatomical wall-segment proxies, and direct-index validation guards.",
          "Penilaian miokardium 17 segmen interaktif yang menegakkan syarat kelengkapan minimal 12 segmen, dispersi spasial simpangan baku populasi, proksi segmen dinding anatomis, serta pengaman validasi indeks langsung.",
        )}
      />

      <div className="fn-two-col">
        <section className="fn-panel">
          <div className="fn-engine-head">
            <h2>{t("Interactive 17-Segment Bull's-Eye", "Bull's-Eye 17 Segmen Interaktif")}</h2>
            <StatusBadge
              status={wm.wmsi_ge12_valid ? "verified" : "caution"}
              text={`${wm.visualized_count}/17 (${wm.wmsi_ge12_valid ? t("≥ 12 Valid", "≥ 12 Valid") : t("< 12 Insufficient", "< 12 Kurang")})`}
            />
          </div>

          <div className="fn-ws-action-row" style={{ marginBottom: 12 }}>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("normal")}>{t("All Normal (1)", "Semua Normal (1)")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("lad")}>{t("Synthetic LAD Pattern", "Pola LAD Sintetis")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("pm")}>{t("Synthetic Inferior-Posterior", "Pola Inferior-Posterior")}</button>
            <button type="button" className="fn-btn-outline" onClick={() => setPreset("clear")}>{t("Clear All", "Kosongkan Semua")}</button>
          </div>

          <ZoomableVisual
            figureId="M03"
            title={t("Interactive AHA 17-Segment Bull's-Eye", "Bull's-Eye 17 Segmen AHA Interaktif")}
            locale={locale}
            clickCanvasToOpen={false}
          >
            <BullsEye17Chart
              mode="editor"
              scores={ws.input.segments_17}
              onScoreChange={ws.updateSegment}
              locale={locale}
            />
          </ZoomableVisual>
        </section>

        <section className="fn-panel">
          <h2>{t("Derived Regional Indices and Provenance", "Indeks Regional Turunan dan Provenans")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Regional Parameter", "Parameter Regional")}</th>
                  <th>{t("Value", "Nilai")}</th>
                  <th>{t("Definition / Rule", "Definisi / Ketentuan")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t("Visualized Segments (M)", "Segmen Tervisualisasi (M)")}</td>
                  <td><code>{wm.visualized_count} / 17</code></td>
                  <td>{formatCompletenessBandLabel(wm.completeness_band, locale)}</td>
                </tr>
                <tr>
                  <td>{t("Source Provenance", "Sumber Perhitungan")}</td>
                  <td colSpan={2}>{formatProvenanceLabel(wm.provenance, locale)}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("wmsi_17seg", locale, { short: true })}</td>
                  <td><code>{wm.wmsi_17seg !== null ? formatLocaleNumber(wm.wmsi_17seg, locale, 4) : "—"}</code></td>
                  <td>{t("Mean across ≥ 12 valid segments", "Rerata pada ≥ 12 segmen valid")}</td>
                </tr>
                <tr>
                  <td>{t("WMSI (1–4 Capped Sensitivity)", "WMSI (Sensitivitas Batas 1–4)")}</td>
                  <td><code>{wm.wmsi_17seg_ase1to4_capped !== null ? formatLocaleNumber(wm.wmsi_17seg_ase1to4_capped, locale, 4) : "—"}</code></td>
                  <td>{t("Aneurysmal score 5 capped at 4", "Skor aneurismal 5 dibatasi pada 4")}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("wmsi_spatial_dispersion_sd", locale, { short: true })}</td>
                  <td><code>{wm.wmsi_spatial_dispersion_sd !== null ? formatLocaleNumber(wm.wmsi_spatial_dispersion_sd, locale, 4) : "—"}</code></td>
                  <td>{t("Population SD across M visualized segments", "Simpangan baku populasi pada M segmen")}</td>
                </tr>
                <tr>
                  <td>{t("Basal / Mid / Apical WMSI", "WMSI Basal / Tengah / Apikal")}</td>
                  <td><code>{wm.wmsi_basal !== null ? formatLocaleNumber(wm.wmsi_basal, locale, 3) : "—"} / {wm.wmsi_mid !== null ? formatLocaleNumber(wm.wmsi_mid, locale, 3) : "—"} / {wm.wmsi_apical !== null ? formatLocaleNumber(wm.wmsi_apical, locale, 3) : "—"}</code></td>
                  <td>{t("Minimum 4 valid segments per level", "Minimal 4 segmen valid per tingkat")}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("rwma_basal_plax_pair", locale, { short: true })}</td>
                  <td><code>{wm.rwma_basal_plax_pair !== null ? formatLocaleNumber(wm.rwma_basal_plax_pair, locale, 3) : "—"}</code></td>
                  <td>{t("Segments 2 & 5 (Teichholz basal plane)", "Segmen 2 & 5 (bidang basal Teichholz)")}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("rwma_apical_minus_basal", locale, { short: true })}</td>
                  <td><code>{wm.rwma_apical_minus_basal !== null ? formatLocaleNumber(wm.rwma_apical_minus_basal, locale, 3, true) : "—"}</code></td>
                  <td>{t("Positive values indicate apical-predominant dysfunction", "Nilai positif menandakan disfungsi dominan apikal")}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("wmsi_pm_posteromedial", locale, { short: true })}</td>
                  <td><code>{wm.wmsi_pm_posteromedial !== null ? formatLocaleNumber(wm.wmsi_pm_posteromedial, locale, 3) : "—"}</code></td>
                  <td>{t("Segments 4, 5, 10, 11 (min 3 valid)", "Segmen 4, 5, 10, 11 (minimal 3 valid)")}</td>
                </tr>
                <tr>
                  <td>{getClinicalParamLabel("wmsi_pm_anterolateral", locale, { short: true })}</td>
                  <td><code>{wm.wmsi_pm_anterolateral !== null ? formatLocaleNumber(wm.wmsi_pm_anterolateral, locale, 3) : "—"}</code></td>
                  <td>{t("Segments 1, 6, 7, 12 (min 3 valid)", "Segmen 1, 6, 7, 12 (minimal 3 valid)")}</td>
                </tr>
                <tr>
                  <td>{t("LAD / LCx / RCA Territory Means", "Rerata Teritori LAD / LCx / RCA")}</td>
                  <td><code>{wm.wmsi_lad !== null ? formatLocaleNumber(wm.wmsi_lad, locale, 2) : "—"} / {wm.wmsi_lcx !== null ? formatLocaleNumber(wm.wmsi_lcx, locale, 2) : "—"} / {wm.wmsi_rca !== null ? formatLocaleNumber(wm.wmsi_rca, locale, 2) : "—"}</code></td>
                  <td>{t("Standard AHA coronary territories", "Teritori koroner standar AHA")}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 12 }}>
            <ResearchUseCallout
              variant="amber"
              title={t("Anatomical Proxy Limitation", "Batasan Proksi Anatomis")}
              text={t(
                "Posteromedial-supporting wall scores (Segments 4, 5, 10, and 11) represent regional myocardial wall-segment proxies and must not be interpreted as direct mechanical or anatomical measurements of the papillary muscles.",
                "Skor dinding penyangga posteromedial (Segmen 4, 5, 10, dan 11) merupakan proksi segmen dinding miokardium regional dan tidak boleh ditafsirkan sebagai pengukuran mekanis ataupun anatomis langsung otot papilaris.",
              )}
            />
          </div>

          {/* Direct WMSI Override Safeguard Controls */}
          <details className="fn-details-academic" style={{ marginTop: 12 }}>
            <summary>
              {t(
                "Advanced Option: Direct WMSI Entry (Active Only When All 17 Segments Are Empty)",
                "Opsi Lanjutan: Pengisian WMSI Langsung (Hanya Aktif Jika Seluruh 17 Segmen Kosong)",
              )}
            </summary>
            <p className="fn-small-muted" style={{ marginTop: 8 }}>
              {t(
                "Individual 17-segment scores always take strict precedence over direct index overrides. Entering direct values without underlying segment scores triggers an explicit verification notice and checks mathematical bounds ([1, 5] for WMSI and [0, 2] for spatial dispersion).",
                "Skor individual 17 segmen selalu diprioritaskan atas pengisian indeks langsung. Memasukkan nilai langsung tanpa skor segmen dasar akan menampilkan catatan verifikasi eksplisit serta memeriksa batas matematis ([1, 5] untuk WMSI dan [0, 2] untuk dispersi spasial).",
              )}
            </p>
            <div className="fn-form-grid">
              <div className="fn-field">
                <label htmlFor="ws-dw-17">{t("Direct Global WMSI (1.0–5.0)", "WMSI Global Langsung (1,0–5,0)")}</label>
                <input
                  id="ws-dw-17"
                  type="number"
                  step="0.01"
                  value={ws.input.direct_wmsi?.wmsi_17seg ?? ""}
                  onChange={(e) => ws.updateDirectWmsi({ wmsi_17seg: parseNullableNum(e.target.value) })}
                />
              </div>
              <div className="fn-field">
                <label htmlFor="ws-dw-sd">{t("Direct Spatial Dispersion (0.0–2.0)", "Dispersi Spasial Langsung (0,0–2,0)")}</label>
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
                {t("Clear Direct Override", "Hapus Nilai Langsung")}
              </button>
            )}
          </details>
        </section>
      </div>

      {/* Explicit 17-Segment Structured Table */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <h2>{t("Complete 17-Segment Score Table", "Tabel Lengkap Skor 17 Segmen Miokardium")}</h2>
        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{t("Myocardial Segment", "Segmen Miokardium")}</th>
                <th>{t("Ventricular Level", "Tingkat Ventrikel")}</th>
                <th>{t("Coronary Territory", "Teritori Koroner")}</th>
                <th>{t("Wall-Motion Score", "Skor Gerak Dinding")}</th>
              </tr>
            </thead>
            <tbody>
              {SEGMENT_DEFINITIONS_17.map((seg) => {
                const cur = ws.input.segments_17?.[seg.key] ?? null;
                return (
                  <tr key={seg.key}>
                    <td><code>{seg.id}</code></td>
                    <td>
                      <strong>{isId ? seg.nameId : seg.nameEn}</strong>
                      {seg.isPosteromedialProxy && (
                        <span className="fn-flag-pill">
                          {" "}· {t("Posteromedial wall proxy", "Proksi dinding posteromedial")}
                        </span>
                      )}
                    </td>
                    <td>{ringLabel(seg.ring)}</td>
                    <td>{seg.territory}</td>
                    <td>
                      <select
                        aria-label={`Segment ${seg.id} ${isId ? seg.nameId : seg.nameEn}`}
                        value={cur === null ? "" : String(cur)}
                        onChange={(e) =>
                          ws.updateSegment(
                            seg.key,
                            e.target.value === "" ? null : (Number(e.target.value) as WallMotionScore),
                          )
                        }
                      >
                        <option value="">X: {t("Not Visualized / Unassessed", "Tidak Tervisualisasi / Belum Dinilai")}</option>
                        <option value="1">1: {t("Normal", "Normal")}</option>
                        <option value="2">2: {t("Hypokinetic", "Hipokinetik")}</option>
                        <option value="3">3: {t("Akinetic", "Akinetik")}</option>
                        <option value="4">4: {t("Dyskinetic", "Diskinetik")}</option>
                        <option value="5">5: {t("Aneurysmal", "Aneurismal")}</option>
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
