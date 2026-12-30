import React, { useMemo, useState } from "react";
import { Download, FileJson, FileSpreadsheet, FileText } from "lucide-react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { LOCKED_MODELS, MODEL_MANIFEST, runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import { formatLocaleInt, formatLocaleNumber, formatProvenanceLabel } from "@fenotipe/data-schema";
import { BullsEye17Chart } from "@fenotipe/visualization";
import { KaTeXBlock, MetricTile, ResearchUseCallout, SectionHeader, ZoomableVisual } from "@fenotipe/ui";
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
          <ZoomableVisual
            figureId="M07"
            title={t("Regional Wall-Motion Context (17-Segment Bull's-Eye)", "Konteks Gerak Dinding Regional (Bull's-Eye 17 Segmen)")}
            locale={locale}
            clickCanvasToOpen={false}
          >
            <BullsEye17Chart mode="editor" scores={input.segments_17} onScoreChange={ws.updateSegment} locale={locale} />
          </ZoomableVisual>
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
  const ridgeInterceptStr = formatLocaleNumber(LOCKED_MODELS.study1Ridge.intercept, locale, 4);
  const c1LogitInterceptStr = formatLocaleNumber(LOCKED_MODELS.study1LogitLt40.intercept, locale, 4);
  const c2LogitInterceptStr = formatLocaleNumber(LOCKED_MODELS.study2LogitMr.intercept, locale, 4);

  interface SymbolEntry {
    sym: string;
    desc: string;
  }
  interface StructuredEquation {
    num: string;
    name: string;
    tex: string;
    symbols: SymbolEntry[];
    mathExplanation: string;
    clinicalInterpretation: string;
    researchRole: string;
    assumptionsLimitations: string;
  }

  const coreFormulations: StructuredEquation[] = [
    {
      num: "(3.5a)",
      name: t(
        "Wall Motion Score Index (WMSI)",
        "Indeks Skor Gerak Dinding Ventrikel Kiri (WMSI)",
      ),
      tex: String.raw`\mathrm{WMSI} = \frac{1}{M}\sum_{j=1}^{M} s_j,\qquad M \ge 12`,
      symbols: [
        {
          sym: "WMSI",
          desc: t(
            "Wall Motion Score Index (dimensionless, range 1.00–5.00), representing the arithmetic mean of visualized myocardial segment scores.",
            "Indeks Skor Gerak Dinding (tanpa satuan, rentang 1,00–5,00), menyatakan rata-rata aritmetika skor segmen miokardium yang tervisualisasi.",
          ),
        },
        {
          sym: "M",
          desc: t(
            "Number of validly visualized left ventricular segments out of the 17 AHA/ASE segments (completeness guard requires M ≥ 12; unvisualized segments are never coerced to normal).",
            "Jumlah segmen ventrikel kiri yang tervisualisasi secara valid dari 17 segmen standar AHA/ASE (syarat kelengkapan mewajibkan M ≥ 12; segmen yang tidak tervisualisasi tidak pernah diisi sebagai normal).",
          ),
        },
        {
          sym: "j",
          desc: t(
            "Index enumerating each validly visualized myocardial segment from 1 to M.",
            "Indeks pencacah setiap segmen miokardium yang tervisualisasi secara valid mulai dari 1 hingga M.",
          ),
        },
        {
          sym: "s_j",
          desc: t(
            "Ordinal wall-motion score of visualized segment j: 1 = normokinetic, 2 = hypokinetic, 3 = akinetic, 4 = dyskinetic, 5 = aneurysmal.",
            "Skor gerak dinding ordinal pada segmen tervisualisasi ke-j: 1 = normokinetik, 2 = hipokinetik, 3 = akinetik, 4 = diskinetik, 5 = aneurismal.",
          ),
        },
      ],
      mathExplanation: t(
        "Computes the unweighted arithmetic average of ordinal contraction scores across all validly visualized segments whenever at least 12 of 17 segments are documented. Restricting the denominator to M preserves internal scale comparability without introducing artificial normality bias.",
        "Menghitung rata-rata aritmetika tanpa pembobotan atas skor kontraktilitas ordinal pada seluruh segmen yang tervisualisasi secara valid apabila sekurang-kurangnya 12 dari 17 segmen terdokumentasi. Penggunaan penyebut M menjaga konsistensi skala tanpa menimbulkan bias kenormalan buatan.",
      ),
      clinicalInterpretation: t(
        "A WMSI of 1.00 indicates uniform normokinesis across all visualized myocardial walls, whereas higher values indicate increasing global burden of regional systolic wall-motion abnormality.",
        "Nilai WMSI sebesar 1,00 menunjukkan normokinesia seragam pada seluruh dinding miokardium yang tervisualisasi, sedangkan nilai yang lebih tinggi mencerminkan peningkatan beban global abnormalitas gerak dinding sistolik regional.",
      ),
      researchRole: t(
        "Serves as the foundational global regional-mechanics summary predictor across Component I (LVEF calibration), Component II (multidomain mitral regurgitation characterization), and Component III (continuous four-factor phenomapping).",
        "Berfungsi sebagai prediktor ringkasan global mekanika regional pada Komponen I (kalibrasi LVEF), Komponen II (karakterisasi multidomain regurgitasi mitral), dan Komponen III (pemetaan fenotipik kontinu empat faktor).",
      ),
      assumptionsLimitations: t(
        "Treats ordinal step intervals (1 to 5) as equal numerical increments and assigns identical weight to every segment irrespective of anatomical location; two hearts with identical WMSI can therefore exhibit markedly different regional topography.",
        "Memperlakukan selisih antar skor ordinal (1 hingga 5) sebagai interval numerik setara dan memberi bobot identik pada seluruh segmen tanpa membedakan lokasi anatomis, sehingga dua pemeriksaan dengan WMSI identik tetap dapat memiliki pola regional yang sangat berbeda.",
      ),
    },
    {
      num: "(3.5b)",
      name: t(
        "Spatial Wall-Motion Dispersion",
        "Dispersi Spasial Gerak Dinding Regional",
      ),
      tex: String.raw`\sigma_{\mathrm{seg}} = \sqrt{\frac{1}{M}\sum_{j=1}^{M}\left(s_j - \mathrm{WMSI}\right)^2},\qquad M \ge 12`,
      symbols: [
        {
          sym: "σ_seg",
          desc: t(
            "Spatial wall-motion dispersion (dimensionless, ≥ 0), defined as the population standard deviation of visualized segment scores within a single examination.",
            "Dispersi spasial gerak dinding (tanpa satuan, ≥ 0), didefinisikan sebagai simpangan baku populasi skor segmen tervisualisasi pada satu pemeriksaan.",
          ),
        },
        {
          sym: "M",
          desc: t(
            "Number of validly visualized left ventricular segments (strict completeness guard M ≥ 12).",
            "Jumlah segmen ventrikel kiri yang tervisualisasi secara valid (syarat kelengkapan ketat M ≥ 12).",
          ),
        },
        {
          sym: "j",
          desc: t(
            "Index enumerating each validly visualized myocardial segment from 1 to M.",
            "Indeks pencacah setiap segmen miokardium yang tervisualisasi secara valid mulai dari 1 hingga M.",
          ),
        },
        {
          sym: "s_j",
          desc: t(
            "Ordinal wall-motion score of segment j (1 = normokinetic through 5 = aneurysmal).",
            "Skor gerak dinding ordinal segmen ke-j (1 = normokinetik hingga 5 = aneurismal).",
          ),
        },
        {
          sym: "WMSI",
          desc: t(
            "Examination-level Wall Motion Score Index computed from Equation (3.5a).",
            "Indeks Skor Gerak Dinding tingkat pemeriksaan yang dihitung melalui Persamaan (3.5a).",
          ),
        },
      ],
      mathExplanation: t(
        "Calculates the root-mean-square deviation of individual segment scores around the examination's own WMSI using denominator M (ddof = 0). Population convention is applied because the formula characterizes observed dispersion across the visualized walls of a specific heart rather than estimating sampling variance from a random sample.",
        "Menghitung akar rata-rata kuadrat simpangan skor tiap segmen terhadap nilai WMSI pemeriksaan yang sama menggunakan penyebut M (ddof = 0). Konvensi simpangan baku populasi digunakan karena rumus ini menggambarkan heterogenitas spasial aktual dinding tervisualisasi pada jantung tertentu, bukan mengestimasi varians penyampelan.",
      ),
      clinicalInterpretation: t(
        "Equals 0.00 when contraction is spatially homogeneous across all visualized walls (either uniformly normal or uniformly diffuse dysfunction) and increases when severe focal akinesis or dyskinesis coexists with normokinetic territories.",
        "Bernilai 0,00 apabila kontraktilitas seragam secara spasial pada seluruh dinding tervisualisasi (baik normokinetik menyeluruh maupun hipokinesia difus seragam) dan meningkat ketika akinesia atau diskinesia fokal berat berdampingan dengan segmen normokinetik.",
      ),
      researchRole: t(
        "Captures focal versus diffuse regional contraction heterogeneity in Component I LVEF calibration, where focal apical or mid-ventricular dysfunction creates systematic discordance with basal linear Teichholz measurements.",
        "Menangkap heterogenitas kontraktilitas fokal dibanding difus dalam kalibrasi LVEF Komponen I, di mana disfungsi fokal apikal atau tengah menimbulkan diskordansi sistematis terhadap pengukuran linier basal Teichholz.",
      ),
      assumptionsLimitations: t(
        "Summarizes dispersion magnitude without encoding which coronary territory is involved; therefore it must be interpreted alongside regional territorial and basal-versus-apical indices rather than in isolation.",
        "Meringkas besarnya penyebaran skor tanpa menunjukkan teritori koroner spesifik yang terlibat, sehingga interpretasinya perlu didampingi indeks teritori regional dan gradien apikal-basal.",
      ),
    },
    {
      num: "(C1a)",
      name: t(
        "Component I: Ridge Regression LVEF Calibration Model",
        "Komponen I: Model Kalibrasi LVEF Regresi Ridge",
      ),
      tex: String.raw`\widehat{\mathrm{LVEF}}_{\mathrm{cal}} = \beta_0 + \sum_{i=1}^{14} \beta_i z_i,\qquad z_i = \frac{x_i - \mu_i}{\sigma_i}\quad (\alpha = 1.0)`,
      symbols: [
        {
          sym: "LVEF̂_cal",
          desc: t(
            "Calibrated left ventricular ejection fraction estimate (%), statistically adjusted toward the Biplane Simpson comparator scale.",
            "Estimasi fraksi ejeksi ventrikel kiri terkalibrasi (%), disesuaikan secara statistik menuju skala pembanding Biplane Simpson.",
          ),
        },
        {
          sym: "β_0",
          desc: t(
            `Locked regression intercept (${ridgeInterceptStr}%), equal to the mean Biplane Simpson LVEF in the 2019–2024 development cohort (n = 2,169).`,
            `Intersep regresi terkunci (${ridgeInterceptStr}%), setara dengan rerata LVEF Biplane Simpson pada kohort pengembangan 2019–2024 (n = 2.169).`,
          ),
        },
        {
          sym: "β_i",
          desc: t(
            "Locked Ridge regression coefficient (percentage points per 1 SD) for standardized predictor i (i = 1, …, 14).",
            "Koefisien regresi Ridge terkunci (poin persentase per 1 simpangan baku) untuk prediktor terstandar ke-i (i = 1, …, 14).",
          ),
        },
        {
          sym: "z_i",
          desc: t(
            "Standardized z-score of predictor i after development-cohort median imputation when an optional covariate is absent.",
            "Skor-z terstandar prediktor ke-i setelah imputasi median kohort pengembangan apabila kovariat opsional tidak tersedia.",
          ),
        },
        {
          sym: "x_i",
          desc: t(
            "Observed (or training-median-imputed) value of clinical, geometric, or regional wall-motion predictor i among the 14 locked Component I predictors.",
            "Nilai teramati (atau terimputasi median data latih) parameter klinis, geometrik, atau gerak dinding regional ke-i dari 14 prediktor terkunci Komponen I.",
          ),
        },
        {
          sym: "μ_i, σ_i",
          desc: t(
            "Frozen development-cohort mean (μ_i) and standard deviation (σ_i) used exclusively to standardize predictor i without temporal leakage.",
            "Rerata (μ_i) dan simpangan baku (σ_i) yang dibekukan dari kohort pengembangan untuk membakukan prediktor ke-i tanpa kebocoran temporal.",
          ),
        },
        {
          sym: "α = 1.0",
          desc: t(
            "L2 quadratic shrinkage hyperparameter selected via patient-grouped 5×3 nested cross-validation on the development cohort.",
            "Hiperparameter penalti penyusutan kuadrat L2 yang dipilih melalui validasi silang tersarang 5×3 berbasis pasien pada kohort pengembangan.",
          ),
        },
      ],
      mathExplanation: t(
        "Combines 14 standardized echocardiographic predictors linearly using L2-penalized least squares coefficients (α = 1.0). Because predictors such as Teichholz LVEF, ventricular diameters, WMSI, basal parasternal scores, and apical-basal gradient are collinear, quadratic shrinkage stabilizes coefficient magnitudes while retaining exact additive interpretability.",
        "Menggabungkan 14 prediktor ekokardiografi terstandar secara linier menggunakan koefisien kuadrat terkecil berpenalti L2 (α = 1,0). Karena prediktor seperti LVEF Teichholz, diameter ventrikel, WMSI, skor bidang basal parasternal, dan gradien apikal-basal saling berkorelasi, penyusutan kuadrat menstabilkan koefisien sekaligus menjaga keterbacaan aditif eksak.",
      ),
      clinicalInterpretation: t(
        "Quantifies how much Teichholz LVEF overestimates or underestimates Biplane Simpson LVEF in the presence of asymmetric wall-motion abnormality or remodeled geometry; negative adjustment (Δ < 0 pp) occurs predominantly when apical or mid-ventricular dysfunction coexists with preserved basal contraction.",
        "Mengukur arah dan besaran penyimpangan LVEF Teichholz terhadap pembanding Biplane Simpson pada kondisi abnormalitas gerak dinding asimetris atau remodeling ventrikel; penyesuaian negatif (Δ < 0 pp) terutama muncul ketika disfungsi apikal atau tengah berdampingan dengan segmen basal yang masih baik.",
      ),
      researchRole: t(
        "Constitutes the primary continuous estimation model of Component I, evaluated on the patient-disjoint temporal cohort (n = 1,624; MAE 3.04 vs 3.57 percentage points for raw Teichholz).",
        "Merupakan model estimasi kontinu utama Komponen I yang dievaluasi pada kohort temporal terpisah-pasien (n = 1.624; MAE 3,04 dibanding 3,57 poin persentase untuk Teichholz mentah).",
      ),
      assumptionsLimitations: t(
        "Biplane Simpson LVEF is a clinical comparator with inherent measurement variability, not an error-free biological ground truth. Temporal Bland–Altman 95% limits of agreement remain wide (width 15.59 percentage points), so calibrated estimates cannot replace direct biplane volumetric acquisition for individual clinical decisions.",
        "LVEF Biplane Simpson merupakan pembanding klinis yang tetap memiliki variabilitas pengukuran, bukan kebenaran biologis bebas galat. Lebar batas kesesuaian Bland–Altman 95% pada evaluasi temporal masih sebesar 15,59 poin persentase, sehingga estimasi terkalibrasi tidak dapat menggantikan pengukuran volumetrik biplane langsung untuk keputusan klinis individual.",
      ),
    },
    {
      num: "(C1b)",
      name: t(
        "Component I: Companion L2 Logistic Regression for Biplane LVEF < 40%",
        "Komponen I: Regresi Logistik L2 Pendamping untuk LVEF Biplane < 40%",
      ),
      tex: String.raw`P\!\left(\mathrm{LVEF}_{\mathrm{Biplane}} < 40\% \mid \mathbf{x}_{14}\right) = \sigma\!\left(\gamma_0 + \sum_{i=1}^{14} \gamma_i z_i\right),\qquad \sigma(u) = \frac{1}{1 + e^{-u}}\quad (C = 3.0,\;\tau = 0.5162)`,
      symbols: [
        {
          sym: "P(LVEF_Biplane < 40% | x_14)",
          desc: t(
            "Estimated conditional probability (range 0–1) that paired Biplane Simpson LVEF falls below the 40% reduced-systolic-function threshold given predictor vector x_14.",
            "Estimasi probabilitas bersyarat (rentang 0–1) bahwa LVEF Biplane Simpson berpasangan berada di bawah ambang penurunan fungsi sistolik 40% berdasarkan vektor prediktor x_14.",
          ),
        },
        {
          sym: "x_14",
          desc: t(
            "Vector of the same 14 locked clinical, geometric, and regional wall-motion predictors used in Equation (C1a).",
            "Vektor berisi 14 prediktor klinis, geometrik, dan gerak dinding regional terkunci yang identik dengan Persamaan (C1a).",
          ),
        },
        {
          sym: "σ(u)",
          desc: t(
            "Logistic sigmoid function mapping any real log-odds value u ∈ (−∞, +∞) smoothly into probability space (0, 1); e is Euler's constant (≈ 2.7183).",
            "Fungsi sigmoid logistik yang memetakan nilai log-odds riil u ∈ (−∞, +∞) secara mulus ke rentang probabilitas (0, 1); e adalah konstanta Euler (≈ 2,7183).",
          ),
        },
        {
          sym: "γ_0",
          desc: t(
            `Locked logistic intercept (${c1LogitInterceptStr} in log-odds units) fitted on the 2019–2024 development cohort.`,
            `Intersep logistik terkunci (${c1LogitInterceptStr} dalam satuan log-odds) yang dilatih pada kohort pengembangan 2019–2024.`,
          ),
        },
        {
          sym: "γ_i, z_i",
          desc: t(
            "Locked L2-regularized log-odds slope coefficient (γ_i) and development-standardized predictor score (z_i) for predictor i = 1, …, 14.",
            "Koefisien kemiringan log-odds berpenalti L2 terkunci (γ_i) dan skor prediktor terstandar kohort pengembangan (z_i) untuk prediktor ke-i = 1, …, 14.",
          ),
        },
        {
          sym: "C = 3.0",
          desc: t(
            "Inverse L2 regularization strength selected via patient-grouped nested cross-validation on the development cohort.",
            "Kekuatan invers regularisasi L2 yang ditetapkan melalui validasi silang tersarang berbasis pasien pada kohort pengembangan.",
          ),
        },
        {
          sym: "τ = 0.5162",
          desc: t(
            "Frozen development out-of-fold Youden operating threshold separating higher-probability versus lower-probability classification.",
            "Ambang operasi Youden out-of-fold yang dibekukan dari kohort pengembangan untuk pemisahan klasifikasi probabilitas tinggi dibanding rendah.",
          ),
        },
      ],
      mathExplanation: t(
        "Transforms a linear combination of the 14 standardized echocardiographic features through the logistic link function to yield a calibrated probability of reduced Biplane LVEF (< 40%) rather than a hard threshold alone.",
        "Mentransformasikan kombinasi linier 14 fitur ekokardiografi terstandar melalui fungsi taut logistik untuk menghasilkan probabilitas terkalibrasi penurunan LVEF Biplane (< 40%), bukan sekadar batas biner kaku.",
      ),
      clinicalInterpretation: t(
        "Directly expresses borderline uncertainty near the 40% systolic threshold, identifying examinations where Teichholz LVEF appears ≥ 40% but regional wall-motion and chamber geometry signal substantial likelihood of Biplane LVEF < 40%.",
        "Menyatakan ketidakpastian pada wilayah perbatasan di sekitar ambang sistolik 40%, sehingga membantu mengidentifikasi pemeriksaan dengan LVEF Teichholz tampak ≥ 40% namun pola gerak dinding dan geometri ruang menunjukkan peluang bermakna LVEF Biplane < 40%.",
      ),
      researchRole: t(
        "Complements continuous Ridge calibration in Component I by evaluating binary reduced-LVEF concordance on the temporal cohort (AUROC 0.9672; Brier score 0.0680).",
        "Melengkapi kalibrasi kontinu Ridge pada Komponen I melalui evaluasi konkordansi klasifikasi LVEF < 40% pada kohort temporal (AUROC 0,9672; skor Brier 0,0680).",
      ),
      assumptionsLimitations: t(
        "Derived from examinations in which clinicians opted to record both Teichholz and Biplane LVEF; selection bias in Biplane availability and single-center calibration drift require external multicenter verification before clinical deployment.",
        "Dikembangkan dari pemeriksaan yang mencantumkan LVEF Teichholz sekaligus Biplane sehingga tetap rentan terhadap bias seleksi ketersediaan Biplane dan pergeseran kalibrasi antar rumah sakit yang memerlukan validasi eksternal multisenter.",
      ),
    },
    {
      num: "(C2)",
      name: t(
        "Component II: Multidomain L2 Logistic Regression for Documented MR ≥ Grade 3",
        "Komponen II: Regresi Logistik L2 Multidomain untuk MR ≥ Derajat 3 Terdokumentasi",
      ),
      tex: String.raw`P\!\left(\mathrm{MR} \ge 3 \mid \mathbf{x}_{19}\right) = \sigma\!\left(\theta_0 + \sum_{i=1}^{19} \theta_i z_i\right),\qquad \sigma(u) = \frac{1}{1 + e^{-u}}\quad (C = 0.03,\;\tau = 0.0458)`,
      symbols: [
        {
          sym: "P(MR ≥ 3 | x_19)",
          desc: t(
            "Estimated cross-sectional probability (range 0–1) of documented moderate-to-severe or severe mitral regurgitation (grade ≥ 3) given multidomain predictor vector x_19.",
            "Estimasi probabilitas potong-lintang (rentang 0–1) keberadaan regurgitasi mitral derajat sedang-berat atau berat terdokumentasi (derajat ≥ 3) berdasarkan vektor prediktor multidomain x_19.",
          ),
        },
        {
          sym: "x_19",
          desc: t(
            "19-parameter multidomain vector spanning global systolic/demographic, left chamber geometry, diastolic filling, and right-sided parameters, containing zero mitral-regurgitation-defining variables (MR grade, EROA, and regurgitant volume strictly excluded).",
            "Vektor multidomain 19 parameter mencakup fungsi sistolik global, demografi, geometri ruang kiri, pengisian diastolik, dan parameter jantung kanan, dengan nol variabel pendefinisi regurgitasi mitral (derajat MR, EROA, dan volume regurgitan dieksklusi ketat).",
          ),
        },
        {
          sym: "σ(u)",
          desc: t(
            "Logistic sigmoid function σ(u) = 1 / (1 + e⁻ᵘ) mapping log-odds u into (0, 1); e is Euler's constant.",
            "Fungsi sigmoid logistik σ(u) = 1 / (1 + e⁻ᵘ) yang memetakan log-odds u ke rentang (0, 1); e adalah konstanta Euler.",
          ),
        },
        {
          sym: "θ_0",
          desc: t(
            `Locked logistic intercept (${c2LogitInterceptStr} in log-odds units) fitted on the 2019–2024 development cohort (n = 5,832).`,
            `Intersep logistik terkunci (${c2LogitInterceptStr} dalam satuan log-odds) yang dilatih pada kohort pengembangan 2019–2024 (n = 5.832).`,
          ),
        },
        {
          sym: "θ_i, z_i",
          desc: t(
            "Locked strongly L2-regularized log-odds coefficient (θ_i) and development-standardized predictor score (z_i) for predictor i = 1, …, 19.",
            "Koefisien log-odds berpenalti L2 kuat terkunci (θ_i) dan skor prediktor terstandar kohort pengembangan (z_i) untuk prediktor ke-i = 1, …, 19.",
          ),
        },
        {
          sym: "C = 0.03",
          desc: t(
            "Strong inverse L2 regularization penalty selected by nested cross-validation to control variance under low target prevalence (4.76% temporal).",
            "Penalti invers regularisasi L2 kuat yang dipilih melalui validasi silang tersarang untuk mengendalikan varians pada prevalensi target rendah (4,76% temporal).",
          ),
        },
        {
          sym: "τ = 0.0458",
          desc: t(
            "Frozen development out-of-fold Youden threshold applied once to the temporal evaluation cohort (n = 2,900).",
            "Ambang Youden out-of-fold yang dibekukan dari kohort pengembangan dan diterapkan satu kali pada kohort evaluasi temporal (n = 2.900).",
          ),
        },
      ],
      mathExplanation: t(
        "Models the log-odds of concurrent documented MR ≥ Grade 3 as a strongly regularized linear function of 19 non-MR echocardiographic features. Stronger L2 shrinkage (C = 0.03) prevents overfitting across correlated atrial, ventricular, diastolic, and right-sided measurements while maintaining transparent log-odds contributions.",
        "Memodelkan log-odds keberadaan MR ≥ Derajat 3 terdokumentasi secara serentak sebagai fungsi linier berpenalti kuat dari 19 parameter ekokardiografi non-MR. Penyusutan L2 yang lebih kuat (C = 0,03) mencegah overfitting pada parameter atrium, ventrikel, diastolik, dan jantung kanan yang saling berkorelasi sambil mempertahankan kontribusi log-odds yang transparan.",
      ),
      clinicalInterpretation: t(
        "Demonstrates that hemodynamic and structural context across multiple cardiac chambers (left atrial dilation, elevated filling pressure, ventricular remodeling, tricuspid regurgitation, and pulmonary pressure) characterizes concurrent severe mitral regurgitation substantially better than global systolic indices alone (AUROC 0.8863 vs 0.7539).",
        "Menunjukkan bahwa konteks struktural dan hemodinamik lintas ruang jantung (dilatasi atrium kiri, peningkatan tekanan pengisian, remodeling ventrikel, regurgitasi trikuspid, dan tekanan pulmonal) mengkarakterisasi MR berat secara serentak jauh lebih baik dibandingkan empat indeks global konvensional saja (AUROC 0,8863 dibanding 0,7539).",
      ),
      researchRole: t(
        "Primary multidomain characterization model for Component II on the known-MR cohort after excluding rheumatic heart disease and primary valvular disease (N = 8,732; 5,832 dev / 2,900 temporal eval).",
        "Merupakan model karakterisasi multidomain utama Komponen II pada kohort status MR diketahui pascaeksklusi penyakit jantung rematik dan kelainan katup primer (N = 8.732; 5.832 dev / 2.900 eval temporal).",
      ),
      assumptionsLimitations: t(
        "Strictly cross-sectional: does not predict future incident mitral regurgitation and cannot infer causal papillary muscle dysfunction. Because clinical diagnosis exclusion cannot guarantee pure secondary etiology without blinded adjudication, the population is framed as documented MR after non-RHD/primary-valve exclusion rather than definitive functional MR.",
        "Bersifat potong-lintang murni sehingga tidak memprediksi kejadian MR masa depan dan tidak membuktikan hubungan kausal disfungsi otot papilaris. Karena eksklusi berbasis diagnosis klinis belum menjamin etiologi fungsional murni tanpa adjudikasi tersamar, populasi diposisikan sebagai MR terdokumentasi pascaeksklusi PJR dan katup primer.",
      ),
    },
    {
      num: "(C3)",
      name: t(
        "Component III: Oriented Four-Factor Posterior Mean Score",
        "Komponen III: Skor Rata-Rata Posterior Empat Faktor Terorientasi",
      ),
      tex: String.raw`\hat{\mathbf{f}} = \left(\mathbf{x}_s - \bar{\mathbf{x}}_s\right)\mathbf{W}_{\mathrm{oriented}} \in \mathbb{R}^4,\qquad \mathbf{W}_{\mathrm{oriented}} = \mathbf{\Psi}^{-1}\mathbf{L}_0\left(\mathbf{I}_4 + \mathbf{L}_0^\top\mathbf{\Psi}^{-1}\mathbf{L}_0\right)^{-1}\mathbf{P}\mathbf{S}`,
      symbols: [
        {
          sym: "f̂",
          desc: t(
            "Four-dimensional continuous latent factor score row vector [F1, F2, F3, F4] ∈ ℝ⁴ (dimensionless z-coordinate scale centered at 0.0).",
            "Vektor baris skor faktor laten kontinu berdimensi empat [F1, F2, F3, F4] ∈ ℝ⁴ (skala koordinat-z tanpa satuan berpusat pada 0,0).",
          ),
        },
        {
          sym: "x_s",
          desc: t(
            "Row vector of 14 standardized echocardiographic indicators (1×14), strictly requiring complete observation of all 14 parameters (zero silent imputation).",
            "Vektor baris berisi 14 indikator ekokardiografi terstandar (1×14) yang mewajibkan kelengkapan penuh seluruh 14 parameter tanpa imputasi senyap.",
          ),
        },
        {
          sym: "x̄_s",
          desc: t(
            "Frozen 1×14 mean vector of standardized indicators from the 2019–2024 complete-case development cohort (n = 4,533).",
            "Vektor rerata 1×14 indikator terstandar yang dibekukan dari kohort kasus lengkap pengembangan 2019–2024 (n = 4.533).",
          ),
        },
        {
          sym: "W_oriented",
          desc: t(
            "Locked 14×4 posterior-mean factor scoring transformation matrix combining maximum-likelihood factor weights with clinical orientation.",
            "Matriks transformasi pembobotan rata-rata posterior berukuran 14×4 terkunci yang menggabungkan bobot faktor likelihood maksimum dengan orientasi klinis.",
          ),
        },
        {
          sym: "Ψ",
          desc: t(
            "Diagonal 14×14 unique-variance (noise variance) matrix estimated by maximum-likelihood exploratory factor analysis.",
            "Matriks diagonal varians unik (varians residual spesifik indikator) berukuran 14×14 hasil estimasi analisis faktor eksploratori likelihood maksimum.",
          ),
        },
        {
          sym: "L_0",
          desc: t(
            "Varimax-rotated 14×4 factor loading matrix capturing shared covariance among the 14 echocardiographic indicators.",
            "Matriks muatan faktor 14×4 hasil rotasi Varimax yang menangkap kovarians bersama di antara 14 indikator ekokardiografi.",
          ),
        },
        {
          sym: "I_4",
          desc: t(
            "4×4 identity matrix ensuring numerical conditioning of the posterior covariance term (I_4 + L_0ᵀ Ψ⁻¹ L_0)⁻¹.",
            "Matriks identitas 4×4 yang menjaga kondisi numerik suku kovarians posterior (I_4 + L_0ᵀ Ψ⁻¹ L_0)⁻¹.",
          ),
        },
        {
          sym: "P, S",
          desc: t(
            "Clinical orientation permutation index P = [1, 0, 2, 3] reordering raw extracted factors into clinical sequence (F1–F4), and diagonal sign matrix S = diag(+1, +1, +1, +1) aligning positive direction with greater clinical burden.",
            "Indeks permutasi orientasi klinis P = [1, 0, 2, 3] yang mengurutkan faktor mentah menjadi urutan klinis (F1–F4), serta matriks tanda diagonal S = diag(+1, +1, +1, +1) yang menyelaraskan arah positif dengan beban klinis lebih tinggi.",
          ),
        },
      ],
      mathExplanation: t(
        "Computes the exact Bartlett/regression posterior mean expectation E[f | x_s] under the Gaussian linear factor model with Varimax orthogonal rotation. Matrix multiplication by P and S preserves orthogonal structure identically while fixing factor numbering and sign conventions deterministically across software environments.",
        "Menghitung ekspektasi rata-rata posterior E[f | x_s] secara eksak pada model faktor linier Gaussian dengan rotasi ortogonal Varimax. Perkalian dengan matriks P dan S mempertahankan struktur ortogonal secara identik sekaligus membekukan urutan serta arah tanda faktor secara deterministik di seluruh lingkungan perangkat lunak.",
      ),
      clinicalInterpretation: t(
        "Projects 14 correlated routine echocardiographic measurements onto four orthogonal continuous clinical axes: F1 (systolic & regional wall-motion dysfunction), F2 (left ventricular dilation & mass), F3 (concentric geometry & wall thickness), and F4 (valvular regurgitation & diastolic filling burden), where 0.0 reflects the development cohort mean.",
        "Memproyeksikan 14 parameter ekokardiografi rutin yang saling berkorelasi ke empat sumbu klinis kontinu ortogonal: F1 (disfungsi sistolik dan gerak dinding regional), F2 (dilatasi dan massa ventrikel kiri), F3 (geometri konsentrik dan ketebalan dinding), serta F4 (beban katup dan pengisian diastolik), dengan nilai 0,0 merepresentasikan rerata kohort pengembangan.",
      ),
      researchRole: t(
        "Provides the continuous multidimensional structural-functional representation of Component III (N = 7,061 complete cases; temporal Tucker congruence φ = 0.994–0.999), replacing forced discrete clustering after weak cluster-separation diagnostics (silhouette 0.145–0.194).",
        "Menyediakan representasi multidimensional kontinu struktur dan fungsi jantung pada Komponen III (N = 7.061 kasus lengkap; kongruensi Tucker temporal φ = 0,994–0,999), menggantikan pemaksaan klaster diskrit setelah diagnostik pemisahan klaster terbukti lemah (silhouette 0,145–0,194).",
      ),
      assumptionsLimitations: t(
        "Assumes linear shared covariance among the 14 indicators and requires complete data (14/14 parameters) without silent imputation, which restricts direct scoring to complete-case examinations (51.4% of the hospital archive). Coordinates do not represent clinical diagnoses or prognostic risk scores without longitudinal outcome linkage.",
        "Mengasumsikan kovarians bersama yang bersifat linier pada 14 indikator dan mewajibkan kelengkapan penuh (14/14 parameter) tanpa imputasi senyap, sehingga skor hanya dapat dihitung pada pemeriksaan kasus lengkap (51,4% arsip rumah sakit). Koordinat bukan merupakan diagnosis klinis maupun skor risiko prognosis tanpa tautan luaran longitudinal.",
      ),
    },
  ];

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

      <section className="fn-panel" id="ws-core-equations">
        <h2>{t("Core Mathematical Formulations", "Formulasi Matematis Inti")}</h2>
        <p className="fn-small-muted" style={{ marginBottom: 16 }}>
          {t(
            "Each mathematical formulation executed by the shared FENOTIPE scientific engine is documented below using a seven-part academic structure: equation name, formal equation, complete symbol definitions, mathematical explanation, clinical or statistical interpretation, role in the dissertation, and methodological assumptions and limitations.",
            "Setiap formulasi matematis yang dijalankan oleh mesin ilmiah bersama FENOTIPE didokumentasikan secara terstruktur dalam tujuh bagian akademik: nama persamaan, persamaan matematis, definisi seluruh simbol, penjelasan matematis, interpretasi klinis atau statistik, peran dalam penelitian, serta asumsi dan keterbatasan metodologis.",
          )}
        </p>

        {coreFormulations.map((eq) => (
          <div key={eq.num} className="fn-eq-card">
            <div className="fn-eq-card-header">
              <span className="fn-eq-card-num">{eq.num}</span>
              <h3>
                <span style={{ fontWeight: 600, color: "var(--slate-600)", marginRight: 6 }}>
                  {t("A. Equation Name:", "A. Nama Persamaan:")}
                </span>
                {eq.name}
              </h3>
            </div>

            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--navy-900)", marginBottom: 4 }}>
                {t("B. Mathematical Equation", "B. Persamaan Matematis")}
              </div>
              <KaTeXBlock equationNumber={eq.num} label={eq.name} tex={eq.tex} />
            </div>

            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 11.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--navy-900)", marginBottom: 6 }}>
                {t("C. Symbol Definitions", "C. Definisi Simbol")}
              </div>
              <div className="fn-table-wrap">
                <table className="fn-table">
                  <thead>
                    <tr>
                      <th style={{ width: "22%", minWidth: 120 }}>{t("Symbol", "Simbol")}</th>
                      <th>{t("Definition, Scale, and Unit", "Definisi, Skala, dan Satuan")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eq.symbols.map((s) => (
                      <tr key={`${eq.num}-${s.sym}`}>
                        <td><code>{s.sym}</code></td>
                        <td>{s.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="fn-eq-subgrid">
              <div className="fn-eq-subblock">
                <h4>{t("D. Mathematical Explanation", "D. Penjelasan Matematis")}</h4>
                <p>{eq.mathExplanation}</p>
              </div>
              <div className="fn-eq-subblock">
                <h4>{t("E. Clinical or Statistical Interpretation", "E. Interpretasi Klinis atau Statistik")}</h4>
                <p>{eq.clinicalInterpretation}</p>
              </div>
              <div className="fn-eq-subblock">
                <h4>{t("F. Role in the Research", "F. Peran dalam Penelitian")}</h4>
                <p>{eq.researchRole}</p>
              </div>
              <div className="fn-eq-subblock">
                <h4>{t("G. Assumptions and Limitations", "G. Asumsi dan Keterbatasan")}</h4>
                <p>{eq.assumptionsLimitations}</p>
              </div>
            </div>
          </div>
        ))}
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
