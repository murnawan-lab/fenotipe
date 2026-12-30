import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { LOCKED_MODELS, runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import {
  EchocardiographicInput,
  Locale,
  SegmentKey,
  ValveOrdinalGrade,
  WallMotionScore,
  formatLocaleNumber,
  formatProvenanceLabel,
  formatValidationFlag,
  getClinicalParamLabel,
  getClinicalParamMeta,
} from "@fenotipe/data-schema";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge, ZoomableVisual } from "@fenotipe/ui";
import { BullsEye17Chart, ContinuousPhenotypeProfileChart } from "@fenotipe/visualization";

function localizeEngineMessage(msg: string, locale: Locale): string {
  if (locale === "en") return msg;
  if (msg.includes("Teichholz LVEF is missing")) {
    return "Nilai LVEF Teichholz belum tersedia atau berada di luar rentang fisiologis (5% hingga 95%), sehingga kalibrasi Komponen I tidak dapat dijalankan.";
  }
  if (msg.includes("Heavy imputation")) {
    return "Sebagian besar prediktor pendukung belum tersedia sehingga diimputasi menggunakan median kohort pengembangan; keluaran kalibrasi harus ditafsirkan secara sangat berhati-hati.";
  }
  if (msg.includes("Direct WMSI override")) {
    return "Nilai WMSI dimasukkan secara langsung tanpa peta 17 segmen; verifikasi kelengkapan minimal 12 segmen sangat dianjurkan.";
  }
  if (msg.includes("RHD or primary structural valve")) {
    return "Kasus memiliki dokumentasi penyakit jantung rematik atau kelainan katup primer, sehingga berada di luar populasi analitik Komponen II.";
  }
  if (msg.includes("RHD / primary structural valve exclusion status is unknown")) {
    return "Status eksklusi penyakit jantung rematik atau kelainan katup primer belum dikonfirmasi; interpretasi probabilitas Komponen II perlu memperhatikan batas cakupan populasi.";
  }
  if (msg.includes("Missing required indicator")) {
    return "Komponen III menerapkan syarat kasus lengkap ketat pada seluruh 14 parameter indikator. Lengkapi parameter yang masih kosong agar keempat skor faktor kontinu dapat dihitung.";
  }
  if (msg.includes("Extreme") || msg.includes("outside development")) {
    return "Terdapat parameter di luar sebaran lazim kohort pengembangan; penafsiran keluaran model perlu dilakukan secara hati-hati.";
  }
  return msg;
}

export function InteractiveLabPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const cases = AGGREGATE_EVIDENCE.syntheticCases;
  const [selectedId, setSelectedId] = useState<string>(cases[1].id);
  const [input, setInput] = useState<EchocardiographicInput>(
    structuredClone(cases[1].input as EchocardiographicInput),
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
  const factorNames = (isId
    ? LOCKED_MODELS.study3OrientedEfa.factor_names.id
    : LOCKED_MODELS.study3OrientedEfa.factor_names.en) as [string, string, string, string];

  const paramLabel = (code: string) =>
    getClinicalParamLabel(code, locale, { short: true, includeUnit: true });
  const paramHint = (code: string) => {
    const m = getClinicalParamMeta(code);
    return m ? (isId ? m.definitionId : m.definitionEn) : undefined;
  };

  const formatLvefBand = (band: string | null) => {
    if (!band) return "—";
    if (band === "<40%") return isId ? "< 40% (Sangat Menurun)" : "< 40% (Reduced)";
    if (band === "40-49%") return isId ? "40% hingga <50% (Menurun Sedang)" : "40% to <50% (Mildly Reduced)";
    if (band === ">=50%") return isId ? "≥ 50% (Terjaga)" : "≥ 50% (Preserved)";
    return band;
  };

  return (
    <article>
      <SectionHeader
        code={t("SECTION F · INTERACTIVE DEMONSTRATION", "BAGIAN F · DEMONSTRASI INTERAKTIF")}
        title={t(
          "Interactive Educational Demonstration of the Three Analytical Components",
          "Demonstrasi Edukatif Interaktif Ketiga Komponen Analisis",
        )}
        subtitle={t(
          "Deterministic browser-side demonstration using the exact mathematical parameters established in the dissertation. All calculations run locally on synthetic inputs without transmitting data externally.",
          "Demonstrasi deterministik di sisi peramban menggunakan parameter matematis eksak hasil disertasi. Seluruh perhitungan berlangsung secara lokal pada masukan sintetis tanpa mengirim data keluar peramban.",
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t(
          "Synthetic Educational Demonstration Only: Do Not Enter Real Patient Data",
          "Khusus Demonstrasi Edukatif Sintetis: Dilarang Memasukkan Data Pasien Nyata",
        )}
        text={t(
          "This interactive module is intended exclusively for academic demonstration and methodological exploration. It is not validated for clinical diagnosis, treatment selection, or replacement of standard echocardiographic assessment. Component I calibrated LVEF is never automatically passed into Component II or Component III; each component evaluates its own independent inputs.",
          "Modul interaktif ini ditujukan semata untuk demonstrasi akademik dan eksplorasi metodologis, bukan untuk diagnosis klinis, penentuan terapi, ataupun pengganti penilaian ekokardiografi standar. Nilai LVEF terkalibrasi Komponen I tidak pernah diteruskan secara otomatis ke Komponen II atau Komponen III karena setiap komponen mengevaluasi masukannya secara independen.",
        )}
      />

      {/* Step 1: Select Explicitly Synthetic Case */}
      <section className="fn-panel">
        <h2>{t("1. Select a Synthetic Demonstration Case", "1. Pilih Kasus Demonstrasi Sintetis")}</h2>
        <p style={{ fontSize: 13.5 }}>
          {t(
            "Each demonstration profile below is an entirely fictional synthetic echocardiographic record created to illustrate distinct physiological patterns across the three analytical components.",
            "Setiap profil demonstrasi di bawah ini merupakan catatan ekokardiografi sintetis yang sepenuhnya fiktif untuk memperagakan pola fisiologis berbeda pada ketiga komponen analisis.",
          )}
        </p>
        <div className="fn-case-grid">
          {cases.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`fn-case-btn ${selectedId === c.id ? "active" : ""}`}
              onClick={() => selectSyntheticCase(c.id)}
            >
              <div className="fn-case-id">
                {c.id} · {t("SYNTHETIC", "SINTETIS")}
              </div>
              <div className="fn-case-title">{isId ? c.labelId : c.labelEn}</div>
              <div className="fn-case-cat">{isId ? c.categoryId : c.categoryEn}</div>
            </button>
          ))}
        </div>
        <p style={{ fontSize: 13.2, marginBottom: 0 }}>
          <strong>{t("Active Synthetic Case Summary:", "Ringkasan Kasus Sintetis Aktif:")}</strong>{" "}
          {(() => {
            const c = cases.find((x) => x.id === selectedId);
            return c ? (isId ? c.summaryId : c.summaryEn) : "";
          })()}
        </p>
      </section>

      {/* Step 2 & 3: Structured Echocardiographic Inputs + Interactive 17-Segment Bull's-Eye */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("2. Structured Echocardiographic Parameters", "2. Parameter Ekokardiografi Terstruktur")}</h2>
          <p style={{ fontSize: 12.8, color: "var(--slate-600)" }}>
            {t(
              "Hover over any parameter label to inspect its clinical definition. Leave any parameter blank to observe how each component handles missing measurements.",
              "Arahkan kursor pada label parameter untuk membaca definisi klinisnya. Pengosongan kolom akan memperlihatkan cara masing-masing komponen menangani pengukuran yang tidak tersedia.",
            )}
          </p>
          <div className="fn-form-grid">
            <div className="fn-field">
              <label htmlFor="in-age" title={paramHint("age_years")}>{paramLabel("age_years")}</label>
              <input id="in-age" type="number" step="1" value={input.age_years ?? ""} onChange={(e) => updateNum("age_years", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-sex" title={paramHint("sex_M")}>{paramLabel("sex_M")}</label>
              <select
                id="in-sex"
                value={input.sex_M === null ? "" : String(input.sex_M)}
                onChange={(e) => setInput((p) => ({ ...p, sex_M: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) }))}
              >
                <option value="">{t("Not specified", "Tidak diketahui")}</option>
                <option value="1">{t("Male", "Laki-laki")}</option>
                <option value="0">{t("Female", "Perempuan")}</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-teich" title={paramHint("lvef_teich_pct_clean")}>{paramLabel("lvef_teich_pct_clean")}</label>
              <input id="in-teich" type="number" step="0.5" value={input.lvef_teich_pct ?? ""} onChange={(e) => updateNum("lvef_teich_pct", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvefp" title={paramHint("lvef_primary_pct")}>{paramLabel("lvef_primary_pct")}</label>
              <input id="in-lvefp" type="number" step="0.5" value={input.lvef_primary_pct ?? ""} onChange={(e) => updateNum("lvef_primary_pct", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvidd" title={paramHint("lvidd_mm_clean")}>{paramLabel("lvidd_mm_clean")}</label>
              <input id="in-lvidd" type="number" step="0.5" value={input.lvidd_mm ?? ""} onChange={(e) => updateNum("lvidd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvids" title={paramHint("lvids_mm_clean")}>{paramLabel("lvids_mm_clean")}</label>
              <input id="in-lvids" type="number" step="0.5" value={input.lvids_mm ?? ""} onChange={(e) => updateNum("lvids_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-ivsd" title={paramHint("ivsd_mm_clean")}>{paramLabel("ivsd_mm_clean")}</label>
              <input id="in-ivsd" type="number" step="0.5" value={input.ivsd_mm ?? ""} onChange={(e) => updateNum("ivsd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvpwd" title={paramHint("lvpwd_mm_clean")}>{paramLabel("lvpwd_mm_clean")}</label>
              <input id="in-lvpwd" type="number" step="0.5" value={input.lvpwd_mm ?? ""} onChange={(e) => updateNum("lvpwd_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-lvmi" title={paramHint("lvmi_g_m2_clean")}>{paramLabel("lvmi_g_m2_clean")}</label>
              <input id="in-lvmi" type="number" step="1" value={input.lvmi_g_m2 ?? ""} onChange={(e) => updateNum("lvmi_g_m2", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-rwt" title={paramHint("rwt_clean")}>{paramLabel("rwt_clean")}</label>
              <input id="in-rwt" type="number" step="0.01" value={input.rwt ?? ""} onChange={(e) => updateNum("rwt", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-la" title={paramHint("la_dim_mm_clean")}>{paramLabel("la_dim_mm_clean")}</label>
              <input id="in-la" type="number" step="0.5" value={input.la_dim_mm ?? ""} onChange={(e) => updateNum("la_dim_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-laao" title={paramHint("la_ao_ratio")}>{paramLabel("la_ao_ratio")}</label>
              <input id="in-laao" type="number" step="0.01" value={input.la_ao_ratio ?? ""} onChange={(e) => updateNum("la_ao_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-ea" title={paramHint("e_a_ratio")}>{paramLabel("e_a_ratio")}</label>
              <input id="in-ea" type="number" step="0.05" value={input.e_a_ratio ?? ""} onChange={(e) => updateNum("e_a_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-eep" title={paramHint("e_e_prime_ratio")}>{paramLabel("e_e_prime_ratio")}</label>
              <input id="in-eep" type="number" step="0.5" value={input.e_e_prime_ratio ?? ""} onChange={(e) => updateNum("e_e_prime_ratio", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-dt" title={paramHint("dt_ms")}>{paramLabel("dt_ms")}</label>
              <input id="in-dt" type="number" step="5" value={input.dt_ms ?? ""} onChange={(e) => updateNum("dt_ms", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-tapse" title={paramHint("tapse_cm_clean")}>{paramLabel("tapse_cm_clean")}</label>
              <input id="in-tapse" type="number" step="0.1" value={input.tapse_cm ?? ""} onChange={(e) => updateNum("tapse_cm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-rv" title={paramHint("rv_dim_mm_clean")}>{paramLabel("rv_dim_mm_clean")}</label>
              <input id="in-rv" type="number" step="1" value={input.rv_dim_mm ?? ""} onChange={(e) => updateNum("rv_dim_mm", e.target.value)} />
            </div>
            <div className="fn-field">
              <label htmlFor="in-af" title={paramHint("dx_arrhythmia_af")}>{paramLabel("dx_arrhythmia_af")}</label>
              <select
                id="in-af"
                value={input.dx_arrhythmia_af === null || input.dx_arrhythmia_af === undefined ? "" : String(input.dx_arrhythmia_af)}
                onChange={(e) => setInput((p) => ({ ...p, dx_arrhythmia_af: e.target.value === "" ? null : (Number(e.target.value) as 0 | 1) }))}
              >
                <option value="">{t("Not specified", "Tidak diketahui")}</option>
                <option value="0">{t("Absent", "Tidak ada")}</option>
                <option value="1">{t("Documented present", "Terdokumentasi ada")}</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-mr" title={paramHint("mr_severity_ord")}>
                {t("Documented MR Grade (Component III only)", "Derajat Regurgitasi Mitral (Khusus Komponen III)")}
              </label>
              <select
                id="in-mr"
                value={input.mr_severity_ord === null || input.mr_severity_ord === undefined ? "" : String(input.mr_severity_ord)}
                onChange={(e) => setInput((p) => ({ ...p, mr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as ValveOrdinalGrade) }))}
              >
                <option value="">{t("Undocumented / Unknown", "Tidak terdokumentasi")}</option>
                <option value="0">{t("0: Explicitly absent", "0: Absen eksplisit")}</option>
                <option value="1">{t("1: Trace / Trivial", "1: Minimal / Trivial")}</option>
                <option value="2">{t("2: Mild", "2: Ringan")}</option>
                <option value="3">{t("3: Moderate", "3: Sedang")}</option>
                <option value="4">{t("4: Severe", "4: Berat")}</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-tr" title={paramHint("tr_severity_ord")}>
                {t("Documented TR Grade (Components II & III)", "Derajat Regurgitasi Trikuspid (Komponen II & III)")}
              </label>
              <select
                id="in-tr"
                value={input.tr_severity_ord === null || input.tr_severity_ord === undefined ? "" : String(input.tr_severity_ord)}
                onChange={(e) => setInput((p) => ({ ...p, tr_severity_ord: e.target.value === "" ? null : (Number(e.target.value) as ValveOrdinalGrade) }))}
              >
                <option value="">{t("Undocumented / Unknown", "Tidak terdokumentasi")}</option>
                <option value="0">{t("0: Explicitly absent", "0: Absen eksplisit")}</option>
                <option value="1">{t("1: Trace / Trivial", "1: Minimal / Trivial")}</option>
                <option value="2">{t("2: Mild", "2: Ringan")}</option>
                <option value="3">{t("3: Moderate", "3: Sedang")}</option>
                <option value="4">{t("4: Severe", "4: Berat")}</option>
              </select>
            </div>
            <div className="fn-field">
              <label htmlFor="in-rhd">
                {t("Rheumatic / Primary Valve Exclusion Status", "Status Eksklusi Penyakit Katup Rematik / Primer")}
              </label>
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
                <option value="no">{t("No rheumatic or primary valve diagnosis", "Tanpa diagnosis rematik atau katup primer")}</option>
                <option value="unknown">{t("Unconfirmed status (displays applicability notice)", "Status belum terkonfirmasi (menampilkan catatan cakupan)")}</option>
                <option value="yes">{t("Documented rheumatic / primary valve disease (outside Component II)", "Terdokumentasi rematik / katup primer (di luar Komponen II)")}</option>
              </select>
            </div>
          </div>
        </section>

        <section className="fn-panel">
          <h2>{t("3. Interactive 17-Segment Regional Wall-Motion Editor", "3. Editor Interaktif Gerak Dinding Regional 17 Segmen")}</h2>
          <p style={{ fontSize: 12.8, color: "var(--slate-600)" }}>
            {t(
              "Click any myocardial segment to cycle its wall-motion score (1 = normal through 5 = aneurysmal, or unvisualized). Derived regional indices recalculate instantaneously.",
              "Klik segmen miokardium mana pun untuk mengubah skor gerak dindingnya (1 = normal hingga 5 = aneurismal, atau tidak tervisualisasi). Indeks regional turunan dihitung ulang secara langsung.",
            )}
          </p>
          <ZoomableVisual
            title={t("Interactive 17-Segment Regional Wall-Motion Bull's-Eye", "Bull's-Eye Gerak Dinding Regional 17 Segmen Interaktif")}
            locale={locale}
            clickCanvasToOpen={false}
          >
            <BullsEye17Chart mode="editor" scores={input.segments_17} onScoreChange={updateSegment} locale={locale} />
          </ZoomableVisual>
          <div className="fn-metrics-grid" style={{ marginTop: 14, marginBottom: 0 }}>
            <MetricTile
              label={t("Visualized Segments", "Segmen Tervisualisasi")}
              value={`${result.wallMotion.visualized_count} / 17`}
              sublabel={formatProvenanceLabel(result.wallMotion.provenance, locale)}
              accent={result.wallMotion.wmsi_ge12_valid ? "teal" : "amber"}
            />
            <MetricTile
              label={t("Wall Motion Score Index", "Indeks Skor Gerak Dinding")}
              value={result.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(result.wallMotion.wmsi_17seg, locale, 3) : t("Missing", "Tidak tersedia")}
              sublabel={`${t("Posteromedial wall proxy", "Proksi dinding posteromedial")}: ${
                result.wallMotion.wmsi_pm_posteromedial !== null
                  ? formatLocaleNumber(result.wallMotion.wmsi_pm_posteromedial, locale, 3)
                  : t("Missing", "Tidak tersedia")
              }`}
              accent="navy"
            />
            <MetricTile
              label={t("Spatial Dispersion of WMSI", "Dispersi Spasial WMSI")}
              value={
                result.wallMotion.wmsi_spatial_dispersion_sd !== null
                  ? formatLocaleNumber(result.wallMotion.wmsi_spatial_dispersion_sd, locale, 3)
                  : t("Missing", "Tidak tersedia")
              }
              sublabel={`${t("Basal parasternal pair", "Pasangan basal parasternal")}: ${
                result.wallMotion.rwma_basal_plax_pair !== null
                  ? formatLocaleNumber(result.wallMotion.rwma_basal_plax_pair, locale, 2)
                  : t("Missing", "Tidak tersedia")
              }`}
              accent="slate"
            />
          </div>
        </section>
      </div>

      {(result.validationNotices.length > 0 || result.outOfDistributionWarnings.length > 0) && (
        <ResearchUseCallout
          variant="amber"
          title={t("Measurement Validation and Distribution Notices", "Catatan Validasi Pengukuran dan Sebaran Nilai")}
          text={[
            ...result.validationNotices.map(
              (n) =>
                `${getClinicalParamLabel(n.field, locale, { short: true })}: ${formatValidationFlag(n.flag, locale)} (${n.rawValue ?? "—"} → ${n.cleanedValue ?? "—"})`,
            ),
            ...result.outOfDistributionWarnings.map((w) => localizeEngineMessage(w, locale)),
          ].join(" · ")}
        />
      )}

      {/* Step 4: Live Outputs Across All Three Independent Components */}
      <section className="fn-panel">
        <h2>{t("4. Live Analytical Outputs Across the Three Independent Components", "4. Keluaran Analitik Langsung pada Ketiga Komponen Independen")}</h2>
        <p style={{ fontSize: 13.3 }}>
          {t(
            "Each component below executes independently from the recorded inputs above. Outputs represent research-model estimates (calibrated LVEF, cross-sectional probability, and continuous latent factor coordinates) rather than clinical diagnoses.",
            "Setiap komponen di bawah berjalan secara independen dari masukan tercatat di atas. Keluaran merepresentasikan estimasi model penelitian (LVEF terkalibrasi, probabilitas lintas-seksional, serta koordinat faktor laten kontinu) dan bukan diagnosis klinis.",
          )}
        </p>

        {/* Component 1 Output */}
        <div style={{ paddingBottom: 18, marginBottom: 18, borderBottom: "1px solid var(--slate-200)" }}>
          <h3>
            {t("Component I: Left Ventricular Ejection Fraction Calibration", "Komponen I: Kalibrasi Fraksi Ejeksi Ventrikel Kiri")}{" "}
            <StatusBadge
              status={result.study1.eligible ? (result.study1.heavyImputationWarning ? "caution" : "verified") : "caution"}
              text={
                result.study1.eligible
                  ? result.study1.heavyImputationWarning
                    ? t("ELIGIBLE · HEAVY IMPUTATION", "LAYAK · IMPUTASI TINGGI")
                    : t("ELIGIBLE", "LAYAK")
                  : t("NOT ELIGIBLE", "TIDAK LAYAK")
              }
            />
          </h3>
          {result.study1.eligible ? (
            <>
              <div className="fn-metrics-grid">
                <MetricTile
                  label={t("Recorded Teichholz LVEF", "LVEF Teichholz Tercatat")}
                  value={`${formatLocaleNumber(result.study1.teichholzInputPct ?? NaN, locale, 1)}%`}
                  sublabel={formatLvefBand(result.study1.lvefBandRaw)}
                  accent="slate"
                />
                <MetricTile
                  label={t("Calibrated LVEF Estimate", "Estimasi LVEF Terkalibrasi")}
                  value={`${formatLocaleNumber(result.study1.calibratedLvefPct ?? NaN, locale, 2)}%`}
                  sublabel={`${t("Adjustment from Teichholz", "Penyesuaian dari Teichholz")}: ${formatLocaleNumber(
                    result.study1.deltaFromTeichholzPct ?? 0,
                    locale,
                    2,
                    true,
                  )} pp`}
                  accent="teal"
                />
                <MetricTile
                  label={t("Calibrated LVEF Category", "Kategori LVEF Terkalibrasi")}
                  value={formatLvefBand(result.study1.lvefBandCalibrated)}
                  sublabel={
                    result.study1.reclassified
                      ? t("Reclassified relative to raw Teichholz", "Tereklasifikasi dibanding Teichholz awal")
                      : t("Unchanged relative to raw Teichholz", "Tetap sama dengan Teichholz awal")
                  }
                  accent="navy"
                />
                <MetricTile
                  label={t("Companion Probability: Biplane LVEF < 40%", "Probabilitas Pendamping: LVEF Biplane < 40%")}
                  value={`${formatLocaleNumber((result.study1.probLvefLt40 ?? 0) * 100, locale, 1)}%`}
                  sublabel={
                    result.study1.predLvefLt40AtDevThreshold
                      ? t("Above development threshold (0.516)", "Di atas ambang pengembangan (0,516)")
                      : t("Below development threshold (0.516)", "Di bawah ambang pengembangan (0,516)")
                  }
                  accent="navy"
                />
              </div>
              {result.study1.imputedFeatures.length > 0 && (
                <p style={{ fontSize: 12.6, color: "var(--amber-700)" }}>
                  <strong>
                    {t(
                      `Transparent median imputation (${result.study1.imputedFeatures.length} of ${result.study1.totalFeatureCount} parameters):`,
                      `Imputasi median transparan (${result.study1.imputedFeatures.length} dari ${result.study1.totalFeatureCount} parameter):`,
                    )}
                  </strong>{" "}
                  {result.study1.imputedFeatures.map((f) => getClinicalParamLabel(f, locale, { short: true })).join(", ")}.
                </p>
              )}
              {result.study1.applicabilityWarnings.length > 0 && (
                <div className="fn-callout fn-callout-amber" style={{ marginTop: 8 }}>
                  <div>{result.study1.applicabilityWarnings.map((w) => localizeEngineMessage(w, locale)).join(" ")}</div>
                </div>
              )}
              <p style={{ fontSize: 12.6, marginBottom: 0 }}>
                <strong>{t("Clinical interpretation note:", "Catatan interpretasi klinis:")}</strong>{" "}
                {t(
                  "Calibration reduces systematic Teichholz overestimation in regional wall-motion asymmetry, yet residual limits of agreement remain clinically wide (15.59 percentage points) and do not substitute for direct Biplane Simpson measurement.",
                  "Kalibrasi mengurangi bias taksiran lebih Teichholz pada asimetri gerak dinding regional, tetapi batas kesepakatan residual masih cukup lebar (15,59 poin persentase) dan tidak menggantikan pengukuran Biplane Simpson langsung.",
                )}
              </p>
            </>
          ) : (
            <p style={{ color: "var(--amber-700)" }}>
              {result.study1.ineligibilityReasons.map((r) => localizeEngineMessage(r, locale)).join(" ")}
            </p>
          )}
        </div>

        {/* Component 2 Output */}
        <div style={{ paddingBottom: 18, marginBottom: 18, borderBottom: "1px solid var(--slate-200)" }}>
          <h3>
            {t("Component II: Multidomain Mitral Regurgitation Characterization", "Komponen II: Karakterisasi Multidomain Regurgitasi Mitral")}{" "}
            <StatusBadge
              status={result.study2.eligible ? (result.study2.applicabilityWarnings.length > 0 ? "caution" : "verified") : "caution"}
              text={result.study2.eligible ? t("ELIGIBLE", "LAYAK") : t("NOT ELIGIBLE", "TIDAK LAYAK")}
            />
          </h3>
          {result.study2.eligible ? (
            <>
              <div className="fn-metrics-grid">
                <MetricTile
                  label={t("Cross-Sectional Probability of MR ≥ Grade 3", "Probabilitas Lintas-Seksional MR ≥ Derajat 3")}
                  value={`${formatLocaleNumber((result.study2.probMrGe3 ?? 0) * 100, locale, 2)}%`}
                  sublabel={t(
                    "Uses recorded primary LVEF (independent of Component I calibration)",
                    "Menggunakan LVEF primer tercatat (independen dari kalibrasi Komponen I)",
                  )}
                  accent="teal"
                />
                <MetricTile
                  label={t("Operating-Point Classification", "Klasifikasi pada Titik Operasi")}
                  value={
                    result.study2.predMrGe3AtDevThreshold
                      ? t("Above threshold (0.0458)", "Di atas ambang (0,0458)")
                      : t("Below threshold (0.0458)", "Di bawah ambang (0,0458)")
                  }
                  sublabel={t(
                    "Development-derived threshold; evaluation prevalence 6.86%",
                    "Ambang dari kohort pengembangan; prevalensi evaluasi 6,86%",
                  )}
                  accent="navy"
                />
                <MetricTile
                  label={t("Observed Clinical Predictors", "Prediktor Klinis Teramati")}
                  value={`${result.study2.observedFeatureCount} / ${result.study2.totalFeatureCount}`}
                  sublabel={
                    result.study2.imputedFeatures.length > 0
                      ? `${t("Imputed", "Diimputasi")}: ${result.study2.imputedFeatures
                          .map((f) => getClinicalParamLabel(f, locale, { short: true }))
                          .join(", ")}`
                      : t("All 19 non-MR predictors observed", "Seluruh 19 prediktor non-MR teramati")
                  }
                  accent="slate"
                />
              </div>
              {result.study2.applicabilityWarnings.length > 0 && (
                <div className="fn-callout fn-callout-amber" style={{ marginBottom: 8 }}>
                  <div>{result.study2.applicabilityWarnings.map((w) => localizeEngineMessage(w, locale)).join(" ")}</div>
                </div>
              )}
              <p style={{ fontSize: 12.6, marginBottom: 0 }}>
                <strong>{t("Interpretation boundary:", "Batas interpretasi:")}</strong>{" "}
                {t(
                  "This output reflects cross-sectional multidomain probability of concurrent documented moderate-to-severe or severe mitral regurgitation without using mitral valve grading inputs. It is not a longitudinal prediction of future regurgitation, does not establish functional etiology, and does not replace direct Doppler assessment.",
                  "Keluaran ini mencerminkan probabilitas multidomain lintas-seksional atas regurgitasi mitral sedang-berat atau berat yang terdokumentasi bersamaan tanpa menggunakan masukan derajat katup mitral. Nilai ini bukan prediksi kejadian masa depan, tidak memastikan etiologi fungsional, dan tidak menggantikan penilaian Doppler langsung.",
                )}
              </p>
            </>
          ) : (
            <p style={{ color: "var(--amber-700)" }}>
              {result.study2.ineligibilityReasons.map((r) => localizeEngineMessage(r, locale)).join(" ")}
            </p>
          )}
        </div>

        {/* Component 3 Output */}
        <div>
          <h3>
            {t("Component III: Continuous Four-Dimension Phenotypic Profile", "Komponen III: Profil Fenotipik Kontinu Empat Dimensi")}{" "}
            <StatusBadge
              status={result.study3.eligible ? "verified" : "caution"}
              text={
                result.study3.eligible
                  ? t("ELIGIBLE (14/14 COMPLETE)", "LAYAK (14/14 LENGKAP)")
                  : t("INCOMPLETE PARAMETERS", "PARAMETER BELUM LENGKAP")
              }
            />
          </h3>
          {result.study3.eligible && result.study3.scores ? (
            <>
              <ZoomableVisual
                title={t("Continuous Four-Dimension Phenotypic Profile", "Profil Fenotipik Kontinu Empat Dimensi")}
                locale={locale}
                clickCanvasToOpen={true}
              >
                <ContinuousPhenotypeProfileChart scores={result.study3.scores} labels={factorNames} locale={locale} />
              </ZoomableVisual>
              <p style={{ fontSize: 12.6, marginTop: 10, marginBottom: 0 }}>
                {t(
                  "Each coordinate represents a continuous latent dimension anchored to the development cohort mean (0.0 standard deviations), where higher positive scores indicate greater deviation along that anatomical-physiological axis. No discrete cluster labels or diagnostic cutoffs are imposed.",
                  "Setiap koordinat menunjukkan posisi pada dimensi laten kontinu terhadap rerata kohort pengembangan (0,0 simpangan baku), dengan skor positif lebih tinggi mencerminkan deviasi yang lebih menonjol pada sumbu anatomis-fisiologis terkait. Tidak diterapkan label klaster diskrit ataupun ambang diagnosis buatan.",
                )}
              </p>
            </>
          ) : (
            <div className="fn-callout fn-callout-amber">
              <div>
                <strong>{t("Complete-Case Requirement Active:", "Syarat Kasus Lengkap Aktif:")}</strong>{" "}
                {result.study3.ineligibilityReasons.map((r) => localizeEngineMessage(r, locale)).join(" ")}{" "}
                {result.study3.missingRequiredFeatures.length > 0 && (
                  <span>
                    ({t("Missing", "Belum terisi")}:{" "}
                    {result.study3.missingRequiredFeatures
                      .map((f) => getClinicalParamLabel(f, locale, { short: true }))
                      .join(", ")}
                    )
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
