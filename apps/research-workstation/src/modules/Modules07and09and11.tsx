import React, { useMemo, useState } from "react";
import { Download, FileJson, FileSpreadsheet, FileText } from "lucide-react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { LOCKED_MODELS, MODEL_MANIFEST, runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import { formatLocaleInt, formatLocaleNumber, formatProvenanceLabel } from "@fenotipe/data-schema";
import { BullsEye17Chart } from "@fenotipe/visualization";
import { KaTeXBlock, MetricTile, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import { RELEASE_VERSION } from "../contracts/workstation-contracts";
import {
  generateResearchReportCsv,
  generateResearchReportJson,
  generateResearchReportPdf,
} from "../reports/report-engine";
import { SYNTHETIC_CASES, useWorkstation } from "./WorkstationContext";

function triggerLocalBlobDownload(data: Uint8Array | string, mime: string, filename: string) {
  const bytes: BlobPart = typeof data === "string" ? data : new Uint8Array(data);
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ============================================================================
 * MODULE 07 — INTEGRATED RESEARCH PROFILE & SIDE-BY-SIDE SYNTHETIC COMPARISON
 * ============================================================================ */
export function Module07IntegratedProfile() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const { assessment, input, mode } = ws;
  const compareCase = SYNTHETIC_CASES.find((c) => c.id === ws.compareCaseId) ?? SYNTHETIC_CASES[2];
  const compareAssessment = useMemo(() => runIntegratedResearchAssessment(compareCase.input), [compareCase]);

  return (
    <article>
      <SectionHeader
        code={t("MODULE 07 · INTEGRATED RESEARCH PROFILE", "MODUL 07 · PROFIL PENELITIAN TERPADU")}
        title={t("Integrated Examination-Level Multidimensional Profile", "Profil Multidimensional Terpadu Tingkat Pemeriksaan")}
        subtitle={t(
          "Displays all three parallel analytical components side by side while strictly preserving their independent scientific meanings. No composite clinical risk score or diagnostic category is created.",
          "Menampilkan ketiga komponen analitik paralel secara berdampingan sambil menjaga makna ilmiah independen masing-masing. Tidak dibentuk skor risiko klinis komposit ataupun kategori diagnosis baru.",
        )}
      />

      {/* Side-by-Side Parallel 3-Component Summary */}
      <div className="fn-ws-three-col">
        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT I · MEASUREMENT", "KOMPONEN I · PENGUKURAN")}</div>
          <h3>{t("LVEF Calibration", "Kalibrasi LVEF")}</h3>
          <p className="fn-ws-big-val">
            {assessment.study1.eligible && assessment.study1.calibratedLvefPct !== null
              ? `${formatLocaleNumber(assessment.study1.calibratedLvefPct, locale, 2)}%`
              : t("Not Eligible", "Tidak Layak")}
          </p>
          <p className="fn-small-muted">
            {assessment.study1.eligible
              ? `Teichholz ${formatLocaleNumber(assessment.study1.teichholzInputPct ?? NaN, locale, 1)}% (${formatLocaleNumber(assessment.study1.deltaFromTeichholzPct ?? 0, locale, 2, true)} pp) · P(<40%) = ${formatLocaleNumber((assessment.study1.probLvefLt40 ?? 0) * 100, locale, 1)}% · ${assessment.study1.observedFeatureCount}/14 ${t("observed", "teramati")}`
              : t("Requires valid Teichholz LVEF (5–95%) and adult age.", "Memerlukan LVEF Teichholz valid (5–95%) dan usia dewasa.")}
          </p>
          <p className="fn-ws-limit-note">
            {t("Boundary: Statistical comparator adjustment only; temporal LoA width 15.59 pp.", "Batasan: Penyesuaian pembanding statistik saja; lebar LoA temporal 15,59 pp.")}
          </p>
        </section>

        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT II · CHARACTERIZATION", "KOMPONEN II · KARAKTERISASI")}</div>
          <h3>{t("Multidomain MR ≥ Grade 3", "MR Multidomain ≥ Derajat 3")}</h3>
          <p className="fn-ws-big-val">
            {assessment.study2.eligible && assessment.study2.probMrGe3 !== null
              ? `${formatLocaleNumber(assessment.study2.probMrGe3 * 100, locale, 2)}%`
              : t("Not Eligible", "Tidak Layak")}
          </p>
          <p className="fn-small-muted">
            {assessment.study2.eligible
              ? `${t("Threshold 0.0458:", "Ambang 0,0458:")} ${assessment.study2.predMrGe3AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")} · ${t("Reference MR grade:", "Ref derajat MR:")} ${input.mr_severity_ord ?? t("Undocumented", "Tidak tercatat")} · ${assessment.study2.observedFeatureCount}/19 ${t("observed", "teramati")}`
              : t("Outside non-rheumatic/primary-valve analytic population.", "Di luar populasi analitik non-rematik/katup primer.")}
          </p>
          <p className="fn-ws-limit-note">
            {t("Boundary: Cross-sectional characterization only; not future MR prediction.", "Batasan: Karakterisasi lintas-seksional saja; bukan prediksi MR masa depan.")}
          </p>
        </section>

        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT III · REPRESENTATION", "KOMPONEN III · REPRESENTASI")}</div>
          <h3>{t("Four-Factor Continuous Profile", "Profil Kontinu Empat Faktor")}</h3>
          {assessment.study3.eligible && assessment.study3.scores ? (
            <ul className="fn-ws-factor-mini">
              <li><span>{t("F1 (Systolic & RWMA)", "F1 (Sistolik & RWMA)")}</span><code>{formatLocaleNumber(assessment.study3.scores.F1, locale, 3, true)}</code></li>
              <li><span>{t("F2 (LV Dilation & Mass)", "F2 (Dilatasi & Massa LV)")}</span><code>{formatLocaleNumber(assessment.study3.scores.F2, locale, 3, true)}</code></li>
              <li><span>{t("F3 (Concentric Geometry)", "F3 (Geometri Konsentris)")}</span><code>{formatLocaleNumber(assessment.study3.scores.F3, locale, 3, true)}</code></li>
              <li><span>{t("F4 (Valvular & Filling)", "F4 (Katup & Pengisian)")}</span><code>{formatLocaleNumber(assessment.study3.scores.F4, locale, 3, true)}</code></li>
            </ul>
          ) : (
            <p className="fn-small-muted">
              {t(`Requires all 14 complete indicators (${assessment.study3.missingRequiredFeatures.length} missing).`, `Memerlukan kelengkapan seluruh 14 indikator (${assessment.study3.missingRequiredFeatures.length} belum terisi).`)}
            </p>
          )}
          <p className="fn-ws-limit-note">
            {t("Boundary: Strict complete-case (14/14); continuous coordinates only.", "Batasan: Kasus lengkap ketat (14/14); hanya koordinat kontinu.")}
          </p>
        </section>
      </div>

      {/* Conventional Echo + Regional Wall Motion + Provenance */}
      <div className="fn-two-col" style={{ marginTop: 16 }}>
        <section className="fn-panel">
          <h2>{t("Regional Wall-Motion Context", "Konteks Gerak Dinding Regional")}</h2>
          <BullsEye17Chart mode="editor" scores={input.segments_17} onScoreChange={ws.updateSegment} locale={locale} />
        </section>

        <section className="fn-panel">
          <h2>{t("Conventional Measurements, Provenance, and Independence", "Pengukuran Konvensional, Provenans, dan Independensi")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead><tr><th>{t("Clinical Item", "Parameter Klinis")}</th><th>{t("Recorded Value", "Nilai Tercatat")}</th></tr></thead>
              <tbody>
                <tr>
                  <td>{mode === "public_synthetic" ? t("Synthetic Case ID", "Kode Kasus Sintetis") : t("Pseudonymous ID", "Kode Pseudonim")}</td>
                  <td><code>{ws.examOrCaseId}</code></td>
                </tr>
                <tr>
                  <td>{t("Age / Biological Sex", "Usia / Jenis Kelamin")}</td>
                  <td>{input.age_years ?? t("Missing", "Kosong")} {t("years", "tahun")} / {input.sex_M === 1 ? t("Male", "Laki-laki") : input.sex_M === 0 ? t("Female", "Perempuan") : t("Unknown", "Tidak diketahui")}</td>
                </tr>
                <tr>
                  <td>{t("Teichholz / Primary LVEF", "LVEF Teichholz / Primer")}</td>
                  <td>{input.lvef_teich_pct !== null && input.lvef_teich_pct !== undefined ? `${formatLocaleNumber(input.lvef_teich_pct, locale, 1)}%` : "—"} / {input.lvef_primary_pct !== null && input.lvef_primary_pct !== undefined ? `${formatLocaleNumber(input.lvef_primary_pct, locale, 1)}%` : "—"}</td>
                </tr>
                <tr>
                  <td>{t("LVIDd / LVMI / RWT", "LVIDd / LVMI / RWT")}</td>
                  <td>{input.lvidd_mm ?? "—"} mm / {input.lvmi_g_m2 ?? "—"} g/m² / {input.rwt ?? "—"}</td>
                </tr>
                <tr>
                  <td>{t("LA Diameter / E/e′ / TAPSE", "Diameter LA / E/e′ / TAPSE")}</td>
                  <td>{input.la_dim_mm ?? "—"} mm / {input.e_e_prime_ratio ?? "—"} / {input.tapse_cm ?? "—"} cm</td>
                </tr>
                <tr>
                  <td>{t("WMSI / Spatial Dispersion / Segments", "WMSI / Dispersi Spasial / Segmen")}</td>
                  <td>
                    <code>{assessment.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_17seg, locale, 4) : "—"}</code> /{" "}
                    <code>{assessment.wallMotion.wmsi_spatial_dispersion_sd !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_spatial_dispersion_sd, locale, 4) : "—"}</code> /{" "}
                    <code>{assessment.wallMotion.visualized_count}/17</code>
                  </td>
                </tr>
                <tr>
                  <td>{t("Wall-Motion Source", "Sumber Indeks Gerak Dinding")}</td>
                  <td>{formatProvenanceLabel(assessment.wallMotion.provenance, locale)}</td>
                </tr>
                <tr>
                  <td>{t("Cross-Component Independence", "Independensi Antarkomponen")}</td>
                  <td>{t("Verified: Component I calibrated output never enters Component II or III", "Terverifikasi: hasil kalibrasi Komponen I tidak pernah masuk ke Komponen II atau III")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Synthetic Side-by-Side Case Comparison */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <div className="fn-engine-head">
          <div>
            <div className="fn-sec-code">{t("SYNTHETIC SIDE-BY-SIDE COMPARISON", "PERBANDINGAN SINTETIS BERDAMPINGAN")}</div>
            <h2 style={{ marginTop: 2 }}>{t("Live Multidimensional Profile Comparison (Including Equal-WMSI Contrast)", "Perbandingan Profil Multidimensional Langsung (Termasuk Kontras WMSI Identik)")}</h2>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label htmlFor="ws-cmp-select" style={{ fontSize: 12.5, fontWeight: 600 }}>{t("Compare active profile against:", "Bandingkan profil aktif dengan:")}</label>
            <select
              id="ws-cmp-select"
              value={ws.compareCaseId}
              onChange={(e) => ws.setCompareCaseId(e.target.value)}
              style={{ padding: "6px 9px", fontSize: 13, borderRadius: 4, border: "1px solid #cbd5e1" }}
            >
              {SYNTHETIC_CASES.map((c) => (
                <option key={c.id} value={c.id}>{c.id}: {isId ? c.categoryId : c.categoryEn}</option>
              ))}
            </select>
            <button
              type="button"
              className="fn-btn-outline"
              onClick={() => { ws.selectSyntheticCase("SYN-02"); ws.setCompareCaseId("SYN-03"); }}
            >
              {t("Load Equal-WMSI Pair (SYN-02 vs SYN-03)", "Muat Pasangan WMSI Identik (SYN-02 vs SYN-03)")}
            </button>
          </div>
        </div>

        <p className="fn-small-muted">
          {t(
            "Both profiles below are computed live using the verified dissertation equations. Comparing SYN-02 and SYN-03 illustrates how two fictional cases with identical global WMSI (1.765) yield substantially different mitral regurgitation probabilities and continuous four-factor profiles. Synthetic comparisons serve strictly as educational illustrations.",
            "Kedua profil di bawah dihitung secara langsung menggunakan persamaan terverifikasi disertasi. Perbandingan SYN-02 dan SYN-03 memperlihatkan bagaimana dua kasus fiktif dengan WMSI global identik (1,765) menghasilkan probabilitas karakterisasi regurgitasi mitral dan profil empat faktor kontinu yang sangat berbeda. Perbandingan sintetis berfungsi semata sebagai ilustrasi edukatif.",
          )}
        </p>

        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Analytical Dimension", "Dimensi Analitik")}</th>
                <th>{t("Active Profile", "Profil Aktif")} (<code>{ws.examOrCaseId}</code>)</th>
                <th>{t("Synthetic Comparator", "Pembanding Sintetis")} (<code>{compareCase.id}</code>)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{t("Global WMSI (17 Segments)", "WMSI Global (17 Segmen)")}</td>
                <td><code>{assessment.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_17seg, locale, 4) : "—"}</code></td>
                <td><code>{compareAssessment.wallMotion.wmsi_17seg !== null ? formatLocaleNumber(compareAssessment.wallMotion.wmsi_17seg, locale, 4) : "—"}</code></td>
              </tr>
              <tr>
                <td>{t("Posteromedial-Supporting Wall Proxy", "Proksi Dinding Penyangga Posteromedial")}</td>
                <td><code>{assessment.wallMotion.wmsi_pm_posteromedial !== null ? formatLocaleNumber(assessment.wallMotion.wmsi_pm_posteromedial, locale, 3) : "—"}</code></td>
                <td><code>{compareAssessment.wallMotion.wmsi_pm_posteromedial !== null ? formatLocaleNumber(compareAssessment.wallMotion.wmsi_pm_posteromedial, locale, 3) : "—"}</code></td>
              </tr>
              <tr>
                <td>{t("Basal Parasternal Pair / Apical−Basal Gradient", "Pasangan Basal Parasternal / Gradien Apikal−Basal")}</td>
                <td><code>{assessment.wallMotion.rwma_basal_plax_pair !== null ? formatLocaleNumber(assessment.wallMotion.rwma_basal_plax_pair, locale, 2) : "—"} / {assessment.wallMotion.rwma_apical_minus_basal !== null ? formatLocaleNumber(assessment.wallMotion.rwma_apical_minus_basal, locale, 2, true) : "—"}</code></td>
                <td><code>{compareAssessment.wallMotion.rwma_basal_plax_pair !== null ? formatLocaleNumber(compareAssessment.wallMotion.rwma_basal_plax_pair, locale, 2) : "—"} / {compareAssessment.wallMotion.rwma_apical_minus_basal !== null ? formatLocaleNumber(compareAssessment.wallMotion.rwma_apical_minus_basal, locale, 2, true) : "—"}</code></td>
              </tr>
              <tr>
                <td>{t("Component I: Teichholz → Calibrated LVEF", "Komponen I: Teichholz → LVEF Terkalibrasi")}</td>
                <td><code>{assessment.study1.teichholzInputPct !== null ? `${formatLocaleNumber(assessment.study1.teichholzInputPct, locale, 1)}%` : "—"} → {assessment.study1.calibratedLvefPct !== null ? `${formatLocaleNumber(assessment.study1.calibratedLvefPct, locale, 2)}%` : t("Not eligible", "Tidak layak")}</code></td>
                <td><code>{compareAssessment.study1.teichholzInputPct !== null ? `${formatLocaleNumber(compareAssessment.study1.teichholzInputPct, locale, 1)}%` : "—"} → {compareAssessment.study1.calibratedLvefPct !== null ? `${formatLocaleNumber(compareAssessment.study1.calibratedLvefPct, locale, 2)}%` : t("Not eligible", "Tidak layak")}</code></td>
              </tr>
              <tr>
                <td>{t("Component II: Cross-Sectional P(MR ≥ 3)", "Komponen II: Probabilitas Lintas-Seksional MR ≥ 3")}</td>
                <td><code>{assessment.study2.probMrGe3 !== null ? `${formatLocaleNumber(assessment.study2.probMrGe3 * 100, locale, 2)}%` : t("Not eligible", "Tidak layak")}</code></td>
                <td><code>{compareAssessment.study2.probMrGe3 !== null ? `${formatLocaleNumber(compareAssessment.study2.probMrGe3 * 100, locale, 2)}%` : t("Not eligible", "Tidak layak")}</code></td>
              </tr>
              <tr>
                <td>{t("Component III: F1 / F2 / F3 / F4", "Komponen III: F1 / F2 / F3 / F4")}</td>
                <td><code>{assessment.study3.scores ? `${formatLocaleNumber(assessment.study3.scores.F1, locale, 2, true)} / ${formatLocaleNumber(assessment.study3.scores.F2, locale, 2, true)} / ${formatLocaleNumber(assessment.study3.scores.F3, locale, 2, true)} / ${formatLocaleNumber(assessment.study3.scores.F4, locale, 2, true)}` : t("Incomplete", "Belum lengkap")}</code></td>
                <td><code>{compareAssessment.study3.scores ? `${formatLocaleNumber(compareAssessment.study3.scores.F1, locale, 2, true)} / ${formatLocaleNumber(compareAssessment.study3.scores.F2, locale, 2, true)} / ${formatLocaleNumber(compareAssessment.study3.scores.F3, locale, 2, true)} / ${formatLocaleNumber(compareAssessment.study3.scores.F4, locale, 2, true)}` : t("Incomplete", "Belum lengkap")}</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}

/* ============================================================================
 * MODULE 09 — RESEARCH REPORT GENERATOR (100% LOCAL BILINGUAL PDF / CSV / JSON)
 * ============================================================================ */
export function Module09ReportGenerator() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ws = useWorkstation();
  const [lastExport, setLastExport] = useState<string | null>(null);

  const safeSlug = ws.examOrCaseId.replace(/[^A-Za-z0-9_-]/g, "_") || "SYN_CASE";

  const makeCtx = () => ({
    examOrCaseId: ws.examOrCaseId,
    caseLabel: ws.caseLabel,
    operatingMode: ws.mode,
    locale,
    generatedUtc: new Date().toISOString(),
    observedBiplaneComparatorPct: ws.observedBiplaneComparatorPct,
    input: ws.input,
    assessment: ws.assessment,
  });

  const handleDownloadPdf = () => {
    const bytes = generateResearchReportPdf(makeCtx());
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${locale.toUpperCase()}_${RELEASE_VERSION}.pdf`;
    triggerLocalBlobDownload(bytes, "application/pdf", fn);
    setLastExport(`${fn} (${formatLocaleNumber(bytes.length / 1024, locale, 1)} KB, ${t("local bilingual A4 vector PDF", "PDF vektor A4 dwibahasa lokal")})`);
  };

  const handleDownloadCsv = () => {
    const csv = generateResearchReportCsv(makeCtx());
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${RELEASE_VERSION}.csv`;
    triggerLocalBlobDownload(csv, "text/csv;charset=utf-8", fn);
    setLastExport(`${fn} (${csv.length} ${t("bytes, formula-safe CSV", "bita, CSV aman formula")})`);
  };

  const handleDownloadJson = () => {
    const json = generateResearchReportJson(makeCtx());
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${RELEASE_VERSION}.json`;
    triggerLocalBlobDownload(json, "application/json;charset=utf-8", fn);
    setLastExport(`${fn} (${json.length} ${t("bytes, full-precision JSON bundle", "bita, bundel JSON presisi penuh")})`);
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 09 · RESEARCH REPORT GENERATOR", "MODUL 09 · GENERATOR LAPORAN PENELITIAN")}
        title={t("Local Offline Research Report Export (A4 PDF, CSV, JSON)", "Ekspor Laporan Penelitian Luring Lokal (PDF A4, CSV, JSON)")}
        subtitle={t(
          "Generates downloadable bilingual A4 vector PDF, formula-safe CSV, and full-precision JSON research summaries locally inside the browser without external document servers.",
          "Menghasilkan ringkasan penelitian PDF vektor A4 dwibahasa (mengikuti bahasa aktif EN/ID), CSV aman formula, dan JSON presisi penuh secara lokal di peramban tanpa server dokumen eksternal.",
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t("Not a Clinical Echocardiography Report", "Bukan Laporan Ekokardiografi Klinis")}
        text={t(
          "Every generated file is explicitly labeled as a Research and Educational Summary Report, excludes all direct patient identifiers, embeds cryptographic model provenance hashes, and reproduces exact computed outputs.",
          "Setiap berkas yang dihasilkan diberi penanda tegas sebagai Laporan Ringkasan Penelitian dan Pendidikan, mengecualikan seluruh pengenal langsung pasien, menyertakan hash provenans model kriptografis, serta mereproduksi hasil perhitungan eksak.",
        )}
      />

      <div className="fn-ws-three-col" style={{ marginTop: 18 }}>
        <div className="fn-panel">
          <div className="fn-app-icon fn-app-icon-teal" style={{ marginBottom: 10 }} aria-hidden="true"><FileText size={20} /></div>
          <h3>{t("A4 Research Summary (PDF)", "Ringkasan Penelitian A4 (PDF)")}</h3>
          <p className="fn-small-muted">
            {t(
              "Multi-page A4 vector PDF rendered in the active interface language (English or Indonesian) containing dissertation identity, clinical parameters, 17-segment bull's-eye, all three component summaries, four-factor chart, and provenance hashes.",
              "PDF vektor A4 multi-halaman dalam bahasa antarmuka aktif (Inggris atau Indonesia) yang memuat identitas disertasi, parameter klinis, bull's-eye 17 segmen, ringkasan ketiga komponen, grafik empat faktor, dan hash provenans.",
            )}
          </p>
          <button type="button" className="fn-btn-primary fn-btn-cta" onClick={handleDownloadPdf}>
            <Download size={15} aria-hidden="true" /> {t("Download A4 PDF Report", "Unduh Laporan PDF A4")}
          </button>
        </div>

        <div className="fn-panel">
          <div className="fn-app-icon fn-app-icon-teal" style={{ marginBottom: 10 }} aria-hidden="true"><FileSpreadsheet size={20} /></div>
          <h3>{t("Structured Table (CSV)", "Tabel Terstruktur (CSV)")}</h3>
          <p className="fn-small-muted">
            {t(
              "Formula-injection-sanitized tabular summary reproducing calibrated LVEF, mitral regurgitation probability, continuous factor scores, imputation proportions, and applicability notices.",
              "Ringkasan tabular tersanitasi formula yang mereproduksi LVEF terkalibrasi, probabilitas regurgitasi mitral, skor faktor kontinu, proporsi imputasi, serta catatan aplikabilitas.",
            )}
          </p>
          <button type="button" className="fn-btn-outline fn-btn-cta" onClick={handleDownloadCsv}>
            <Download size={15} aria-hidden="true" /> {t("Download CSV Report", "Unduh Laporan CSV")}
          </button>
        </div>

        <div className="fn-panel">
          <div className="fn-app-icon fn-app-icon-teal" style={{ marginBottom: 10 }} aria-hidden="true"><FileJson size={20} /></div>
          <h3>{t("Full Provenance Bundle (JSON)", "Bundel Provenans Penuh (JSON)")}</h3>
          <p className="fn-small-muted">
            {t(
              "Complete machine-readable double-precision inputs, component results, validation notices, and SHA-256 provenance digests for reproducible research archiving.",
              "Berkas terbaca mesin presisi ganda yang memuat masukan, keluaran tiap komponen, catatan validasi, dan ringkasan SHA-256 untuk pengarsipan penelitian reprodusibel.",
            )}
          </p>
          <button type="button" className="fn-btn-outline fn-btn-cta" onClick={handleDownloadJson}>
            <Download size={15} aria-hidden="true" /> {t("Download JSON Bundle", "Unduh Bundel JSON")}
          </button>
        </div>
      </div>

      {lastExport && (
        <div className="fn-panel" style={{ marginTop: 14, borderLeft: "4px solid #0E6B74" }} role="status">
          <strong>{t("Local Export Generated:", "Ekspor Lokal Dihasilkan:")}</strong> <code>{lastExport}</code>
        </div>
      )}

      {/* Report Content Preview */}
      <section className="fn-panel" style={{ marginTop: 16 }}>
        <h2>{t("Report Payload Verification Summary", "Ringkasan Verifikasi Muatan Laporan")}</h2>
        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead><tr><th>{t("Report Section", "Bagian Laporan")}</th><th>{t("Exact Computed Value Included", "Nilai Terhitung Eksak yang Dimuat")}</th></tr></thead>
            <tbody>
              <tr>
                <td>{t("Academic Identity", "Identitas Akademik")}</td>
                <td>{isId ? RESEARCH_IDENTITY.titleId : RESEARCH_IDENTITY.titleEn} · {RESEARCH_IDENTITY.promovendus}</td>
              </tr>
              <tr>
                <td>{t("Report Language & Case ID", "Bahasa Laporan & Kode Kasus")}</td>
                <td>{isId ? "Bahasa Indonesia" : "English"} · <code>{ws.examOrCaseId}</code></td>
              </tr>
              <tr>
                <td>{t("Component I (LVEF Calibration)", "Komponen I (Kalibrasi LVEF)")}</td>
                <td>
                  {ws.assessment.study1.eligible
                    ? `${t("Calibrated LVEF", "LVEF Terkalibrasi")} ${formatLocaleNumber(ws.assessment.study1.calibratedLvefPct ?? NaN, locale, 2)}% (Δ ${formatLocaleNumber(ws.assessment.study1.deltaFromTeichholzPct ?? 0, locale, 2, true)} pp); P(<40%) = ${formatLocaleNumber(ws.assessment.study1.probLvefLt40 ?? NaN, locale, 4)}`
                    : t("Not eligible", "Tidak layak")}
                </td>
              </tr>
              <tr>
                <td>{t("Component II (MR ≥ Grade 3)", "Komponen II (MR ≥ Derajat 3)")}</td>
                <td>
                  {ws.assessment.study2.eligible
                    ? `P(MR ≥ 3) = ${formatLocaleNumber(ws.assessment.study2.probMrGe3 ?? NaN, locale, 4)} (${t("threshold 0.0458", "ambang 0,0458")})`
                    : t("Not eligible", "Tidak layak")}
                </td>
              </tr>
              <tr>
                <td>{t("Component III (4-Factor Profile)", "Komponen III (Profil 4 Faktor)")}</td>
                <td>
                  {ws.assessment.study3.scores
                    ? `F1 ${formatLocaleNumber(ws.assessment.study3.scores.F1, locale, 4, true)}, F2 ${formatLocaleNumber(ws.assessment.study3.scores.F2, locale, 4, true)}, F3 ${formatLocaleNumber(ws.assessment.study3.scores.F3, locale, 4, true)}, F4 ${formatLocaleNumber(ws.assessment.study3.scores.F4, locale, 4, true)}`
                    : t(`Incomplete (missing ${ws.assessment.study3.missingRequiredFeatures.length})`, `Belum lengkap (kurang ${ws.assessment.study3.missingRequiredFeatures.length})`)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}

/* ============================================================================
 * MODULE 11 — MODEL INFORMATION & REPRODUCIBILITY
 * ============================================================================ */
export function Module11ModelInfo() {
  const { locale, t } = useI18n();
  const b0Auroc = Number(AGGREGATE_EVIDENCE.study2.ablation_fixed_thr[0]?.auroc ?? 0.7539);
  return (
    <article>
      <SectionHeader
        code={t("MODULE 11 · MODEL INFORMATION & REPRODUCIBILITY", "MODUL 11 · INFORMASI MODEL & REPRODUKSIBILITAS")}
        title={t("Mathematical Specifications, Analytic Cohorts, and Reproducibility", "Spesifikasi Matematis, Kohort Analitik, dan Reproduksibilitas")}
        subtitle={t(
          "Bilingual scientific documentation of the locked analytical equations shared identically by the Research Platform and Research Workstation.",
          "Dokumentasi ilmiah dwibahasa mengenai persamaan analitik terkunci yang digunakan secara identik oleh Research Platform dan Research Workstation.",
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t("Temporal Evaluation Is Not Multicenter External Validation", "Evaluasi Temporal Bukan Validasi Eksternal Multisenter")}
        text={t(
          "All reported empirical metrics derive from single-center patient-disjoint temporal evaluation at RSUDZA Banda Aceh (2019–2026). Prospective multicenter external validation and blinded cardiologist adjudication (n = 229 stratified verification sample, including 20 PISA-discordant cases) remain pending.",
          "Seluruh metrik empiris berasal dari evaluasi temporal terpisah tingkat pasien pada satu pusat rujukan di RSUDZA Banda Aceh (2019–2026). Validasi eksternal multisenter prospektif dan adjudikasi tersamar dokter spesialis jantung (sampel verifikasi terstratifikasi n = 229, termasuk 20 kasus diskordan PISA) masih menunggu pelaksanaan.",
        )}
      />

      <div className="fn-metrics-grid" style={{ marginTop: 16 }}>
        <MetricTile
          label={t("Total Hospital Archive", "Total Arsip Rumah Sakit")}
          value={formatLocaleInt(13745, locale)}
          sublabel={t("11,596 patient entities (2019–2026)", "11.596 entitas pasien (2019–2026)")}
          accent="navy"
        />
        <MetricTile
          label={t("Component I Cohort", "Kohort Komponen I")}
          value={formatLocaleInt(3793, locale)}
          sublabel={t("2,169 development · 1,624 temporal eval", "2.169 pengembangan · 1.624 eval temporal")}
          accent="teal"
        />
        <MetricTile
          label={t("Component II Cohort", "Kohort Komponen II")}
          value={formatLocaleInt(8732, locale)}
          sublabel={t("5,832 development · 2,900 temporal eval", "5.832 pengembangan · 2.900 eval temporal")}
          accent="teal"
        />
        <MetricTile
          label={t("Component III Cohort", "Kohort Komponen III")}
          value={formatLocaleInt(7061, locale)}
          sublabel={t("4,533 development · 2,528 temporal eval", "4.533 pengembangan · 2.528 eval temporal")}
          accent="teal"
        />
      </div>

      <section className="fn-panel">
        <h2>{t("Core Mathematical Formulations", "Formulasi Matematis Inti")}</h2>
        <KaTeXBlock
          equationNumber="(3.5a–b)"
          tex={String.raw`\text{WMSI}=\frac{1}{M}\sum_{j=1}^{M} s_j\;(M\ge 12),\qquad \sigma_{\text{seg}}=\sqrt{\frac{1}{M}\sum_{j=1}^{M}(s_j-\text{WMSI})^2}`}
        />
        <KaTeXBlock
          equationNumber="(C1)"
          tex={String.raw`\widehat{\text{LVEF}}_{\text{cal}}=\beta_0+\sum_{i=1}^{14}\beta_i z_i\;(\alpha=1.0),\qquad P(\text{LVEF}_{\text{Biplane}}<40\%)=\sigma\!\left(\gamma_0+\sum_{i=1}^{14}\gamma_i z_i\right)\;(C=3.0,\;\tau=0.5162)`}
        />
        <KaTeXBlock
          equationNumber="(C2)"
          tex={String.raw`P(\text{MR}\ge 3 \mid \mathbf{x}_{19})=\sigma\!\left(\theta_0+\sum_{i=1}^{19}\theta_i z_i\right)\;(C=0.03,\;\tau=0.0458,\;\text{0 MR-defining features})`}
        />
        <KaTeXBlock
          equationNumber="(C3)"
          tex={String.raw`\hat{\mathbf{f}}=(\mathbf{x}_s-\bar{\mathbf{x}}_s)\,\mathbf{W}_{\text{oriented}}\in\mathbb{R}^4,\qquad \mathbf{P}=[1,0,2,3],\;\mathbf{S}=\mathrm{diag}(+1,+1,+1,+1)`}
        />
      </section>

      <section className="fn-panel">
        <details className="fn-details-academic" open>
          <summary>
            {t(
              "Technical Provenance, Model Manifest, and Numerical Parity Record",
              "Catatan Provenans Teknis, Manifes Model, dan Paritas Numerik",
            )}
          </summary>
          <div className="fn-table-wrap" style={{ marginTop: 12 }}>
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Model Artifact", "Artefak Model")}</th>
                  <th>{t("Predictors & Hyperparameters", "Prediktor & Hiperparameter")}</th>
                  <th>{t("Eligibility & Missing-Data Rule", "Kelayakan & Aturan Data Hilang")}</th>
                  <th>JSON SHA-256</th>
                </tr>
              </thead>
              <tbody>
                {MODEL_MANIFEST.models.map((m) => (
                  <tr key={m.id}>
                    <td><strong><code>{m.id}</code></strong></td>
                    <td><code>{m.n_features}</code> · <code>{JSON.stringify(m.verified_hyperparameters)}</code></td>
                    <td style={{ fontSize: 12.2 }}>{m.eligibility}</td>
                    <td><code>{m.sha256.slice(0, 20)}…</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fn-small-muted" style={{ marginTop: 10 }}>
            {t(
              `Baseline ${RESEARCH_IDENTITY.baselineVersion} · Release ${RELEASE_VERSION}. Cross-language numerical parity versus authoritative scikit-learn models: max |Δ| = 2.13 × 10⁻¹⁴ across 30 fixtures (tolerance 10⁻⁸). Component I intercept β₀ = ${formatLocaleNumber(LOCKED_MODELS.study1Ridge.intercept, locale, 4)}; Component II intercept θ₀ = ${formatLocaleNumber(LOCKED_MODELS.study2LogitMr.intercept, locale, 4)}; Component III complete-case strictly enforced. Aggregate temporal benchmark for four global indices vs multidomain logistic model: AUROC ${formatLocaleNumber(b0Auroc, locale, 4)} vs 0.8863.`,
              `Baseline ${RESEARCH_IDENTITY.baselineVersion} · Rilis ${RELEASE_VERSION}. Paritas numerik lintas bahasa terhadap model referensi scikit-learn: maks |Δ| = 2,13 × 10⁻¹⁴ pada 30 kasus uji (toleransi 10⁻⁸). Intersep Komponen I β₀ = ${formatLocaleNumber(LOCKED_MODELS.study1Ridge.intercept, locale, 4)}; intersep Komponen II θ₀ = ${formatLocaleNumber(LOCKED_MODELS.study2LogitMr.intercept, locale, 4)}; syarat kasus lengkap Komponen III ditegakkan ketat. Pembanding agregat temporal empat indeks global vs model logistik multidomain: AUROC ${formatLocaleNumber(b0Auroc, locale, 4)} dibanding 0,8863.`,
            )}
          </p>
        </details>
      </section>
    </article>
  );
}
