import React, { useMemo, useState } from "react";
import { Download, FileJson, FileSpreadsheet, FileText } from "lucide-react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { LOCKED_MODELS, MODEL_MANIFEST, runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import { BullsEye17Chart } from "@fenotipe/visualization";
import { KaTeXBlock, MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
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
  const ws = useWorkstation();
  const { assessment, input } = ws;
  const compareCase = SYNTHETIC_CASES.find((c) => c.id === ws.compareCaseId) ?? SYNTHETIC_CASES[2];
  const compareAssessment = useMemo(() => runIntegratedResearchAssessment(compareCase.input), [compareCase]);

  return (
    <article>
      <SectionHeader
        code={t("MODULE 07 · INTEGRATED RESEARCH PROFILE", "MODUL 07 · PROFIL RISET TERPADU")}
        title={t("Integrated Examination-Level Multidimensional Profile", "Profil Multidimensional Terpadu Tingkat Pemeriksaan")}
        subtitle={t(
          "Presents all three parallel analytical components side by side while strictly preserving their separate scientific meanings. No overall disease severity score or composite clinical classification is constructed.",
          "Menampilkan ketiga komponen analitik paralel secara berdampingan sambil menjaga ketat makna ilmiah masing-masing. Tidak disusun skor keparahan penyakit keseluruhan maupun klasifikasi klinis komposit.",
        )}
      />

      {/* Side-by-Side Parallel 3-Component Summary */}
      <div className="fn-ws-three-col">
        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT 1 · MEASUREMENT", "KOMPONEN 1 · PENGUKURAN")}</div>
          <h3>{t("LVEF Calibration", "Kalibrasi LVEF")}</h3>
          <p className="fn-ws-big-val">
            {assessment.study1.eligible && assessment.study1.calibratedLvefPct !== null
              ? `${assessment.study1.calibratedLvefPct.toFixed(2)}%`
              : t("Ineligible", "Tidak Layak")}
          </p>
          <p className="fn-small-muted">
            {assessment.study1.eligible
              ? `Teichholz ${assessment.study1.teichholzInputPct?.toFixed(1)}% (${assessment.study1.deltaFromTeichholzPct! >= 0 ? "+" : ""}${assessment.study1.deltaFromTeichholzPct?.toFixed(2)} pp) · P(<40%) = ${(assessment.study1.probLvefLt40! * 100).toFixed(1)}% · ${assessment.study1.observedFeatureCount}/14 obs`
              : assessment.study1.ineligibilityReasons.join("; ")}
          </p>
          <p className="fn-ws-limit-note">
            {t("Limitation: Statistical comparator adjustment only; LoA 15.59 pp.", "Batasan: Penyesuaian pembanding statistik saja; LoA 15,59 pp.")}
          </p>
        </section>

        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT 2 · CHARACTERIZATION", "KOMPONEN 2 · KARAKTERISASI")}</div>
          <h3>{t("Multidomain MR ≥ 3", "MR ≥ 3 Multidomain")}</h3>
          <p className="fn-ws-big-val">
            {assessment.study2.eligible && assessment.study2.probMrGe3 !== null
              ? `${(assessment.study2.probMrGe3 * 100).toFixed(2)}%`
              : t("Ineligible", "Tidak Layak")}
          </p>
          <p className="fn-small-muted">
            {assessment.study2.eligible
              ? `${t("Thr 0.0458:", "Ambang 0,0458:")} ${assessment.study2.predMrGe3AtDevThreshold ? t("Above", "Di atas") : t("Below", "Di bawah")} · ${t("Ref MR grade:", "Ref derajat MR:")} ${input.mr_severity_ord ?? "N/A"} · ${assessment.study2.observedFeatureCount}/19 obs`
              : assessment.study2.ineligibilityReasons.join("; ")}
          </p>
          <p className="fn-ws-limit-note">
            {t("Limitation: Cross-sectional non-RHD/primary-valve characterization only.", "Batasan: Karakterisasi potong-lintang non-PJR/katup primer saja.")}
          </p>
        </section>

        <section className="fn-panel fn-ws-comp-card">
          <div className="fn-sec-code">{t("COMPONENT 3 · REPRESENTATION", "KOMPONEN 3 · REPRESENTASI")}</div>
          <h3>{t("4-Factor Continuous Profile", "Profil Kontinu 4-Faktor")}</h3>
          {assessment.study3.eligible && assessment.study3.scores ? (
            <ul className="fn-ws-factor-mini">
              <li><span>F1 (Systolic/RWMA)</span><code>{assessment.study3.scores.F1 >= 0 ? "+" : ""}{assessment.study3.scores.F1.toFixed(3)}</code></li>
              <li><span>F2 (LV Dilation/Mass)</span><code>{assessment.study3.scores.F2 >= 0 ? "+" : ""}{assessment.study3.scores.F2.toFixed(3)}</code></li>
              <li><span>F3 (Concentric)</span><code>{assessment.study3.scores.F3 >= 0 ? "+" : ""}{assessment.study3.scores.F3.toFixed(3)}</code></li>
              <li><span>F4 (Valvular/Filling)</span><code>{assessment.study3.scores.F4 >= 0 ? "+" : ""}{assessment.study3.scores.F4.toFixed(3)}</code></li>
            </ul>
          ) : (
            <p className="fn-small-muted">{assessment.study3.ineligibilityReasons.join("; ")}</p>
          )}
          <p className="fn-ws-limit-note">
            {t("Limitation: Strict complete-case (14/14); continuous coordinates only.", "Batasan: Kasus lengkap ketat (14/14); hanya koordinat kontinu.")}
          </p>
        </section>
      </div>

      {/* Conventional Echo + Regional Wall Motion + Provenance */}
      <div className="fn-two-col" style={{ marginTop: 16 }}>
        <section className="fn-panel">
          <h2>{t("Regional Wall Motion Context", "Konteks Gerak Dinding Regional")}</h2>
          <BullsEye17Chart mode="editor" scores={input.segments_17} onScoreChange={ws.updateSegment} locale={locale} />
        </section>

        <section className="fn-panel">
          <h2>{t("Conventional Measurements, Provenance & Limitations", "Pengukuran Konvensional, Provenans & Batasan")}</h2>
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead><tr><th>{t("Item", "Item")}</th><th>{t("Value", "Nilai")}</th></tr></thead>
              <tbody>
                <tr><td>Case / Pseudonymous ID</td><td><code>{ws.examOrCaseId}</code></td></tr>
                <tr><td>Age / Sex</td><td>{input.age_years ?? "Missing"} yr / {input.sex_M === 1 ? "M" : input.sex_M === 0 ? "F" : "Missing"}</td></tr>
                <tr><td>LVEF Teichholz / Primary</td><td>{input.lvef_teich_pct ?? "—"}% / {input.lvef_primary_pct ?? "—"}%</td></tr>
                <tr><td>LVIDd / LVMI / RWT</td><td>{input.lvidd_mm ?? "—"} mm / {input.lvmi_g_m2 ?? "—"} g/m² / {input.rwt ?? "—"}</td></tr>
                <tr><td>LA / E/e' / TAPSE</td><td>{input.la_dim_mm ?? "—"} mm / {input.e_e_prime_ratio ?? "—"} / {input.tapse_cm ?? "—"} cm</td></tr>
                <tr><td>WMSI / SD_WMSI / M</td><td><code>{assessment.wallMotion.wmsi_17seg?.toFixed(4) ?? "N/A"}</code> / <code>{assessment.wallMotion.wmsi_spatial_dispersion_sd?.toFixed(4) ?? "N/A"}</code> / <code>{assessment.wallMotion.visualized_count}/17</code></td></tr>
                <tr><td>Wall-Motion Provenance</td><td><code>{assessment.wallMotion.provenance}</code></td></tr>
                <tr><td>Cross-Model Independence</td><td>{t("Verified: C1 output never fed into C2 or C3", "Terverifikasi: hasil C1 tidak pernah masuk ke C2 atau C3")}</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Synthetic Side-by-Side Case Comparison (Default Equal-WMSI SYN-02 vs SYN-03) */}
      <section className="fn-panel" style={{ marginTop: 18 }}>
        <div className="fn-engine-head">
          <div>
            <div className="fn-sec-code">{t("SYNTHETIC SIDE-BY-SIDE COMPARISON", "PERBANDINGAN SINTETIS BERDAMPINGAN")}</div>
            <h2 style={{ marginTop: 2 }}>{t("Live Model Computation Comparison (Including Equal-WMSI Contrast)", "Perbandingan Komputasi Model Langsung (Termasuk Kontras WMSI Identik)")}</h2>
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
                <option key={c.id} value={c.id}>{c.id} — {locale === "id" ? c.categoryId : c.categoryEn}</option>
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
            "Both profiles below are computed live via @fenotipe/scientific-engine. Comparing SYN-02 and SYN-03 illustrates how two cases with identical global WMSI (1.7647) yield markedly distinct MR characterization probabilities and multidimensional factor profiles. Synthetic comparisons are strictly methodological illustrations and do NOT support empirical clinical conclusions.",
            "Kedua profil di bawah dihitung langsung melalui @fenotipe/scientific-engine. Perbandingan SYN-02 dan SYN-03 memperlihatkan bagaimana dua kasus dengan WMSI global identik (1,7647) menghasilkan probabilitas karakterisasi MR dan profil faktor multidimensional yang sangat berbeda. Perbandingan sintetis murni ilustrasi metodologis dan BUKAN dasar kesimpulan klinis empiris.",
          )}
        </p>

        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Computed Dimension", "Dimensi Terhitung")}</th>
                <th>{t("Active Profile", "Profil Aktif")} (<code>{ws.examOrCaseId}</code>)</th>
                <th>{t("Synthetic Comparator", "Pembanding Sintetis")} (<code>{compareCase.id}</code>)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Global WMSI (17-seg)</td><td><code>{assessment.wallMotion.wmsi_17seg?.toFixed(4) ?? "N/A"}</code></td><td><code>{compareAssessment.wallMotion.wmsi_17seg?.toFixed(4) ?? "N/A"}</code></td></tr>
              <tr><td>Posteromedial Wall Proxy</td><td><code>{assessment.wallMotion.wmsi_pm_posteromedial?.toFixed(3) ?? "N/A"}</code></td><td><code>{compareAssessment.wallMotion.wmsi_pm_posteromedial?.toFixed(3) ?? "N/A"}</code></td></tr>
              <tr><td>Basal PLAX Pair / Apical–Basal</td><td><code>{assessment.wallMotion.rwma_basal_plax_pair?.toFixed(2) ?? "—"} / {assessment.wallMotion.rwma_apical_minus_basal?.toFixed(2) ?? "—"}</code></td><td><code>{compareAssessment.wallMotion.rwma_basal_plax_pair?.toFixed(2) ?? "—"} / {compareAssessment.wallMotion.rwma_apical_minus_basal?.toFixed(2) ?? "—"}</code></td></tr>
              <tr><td>C1: Teichholz → Calibrated LVEF</td><td><code>{assessment.study1.teichholzInputPct?.toFixed(1) ?? "—"}% → {assessment.study1.calibratedLvefPct?.toFixed(2) ?? "N/A"}%</code></td><td><code>{compareAssessment.study1.teichholzInputPct?.toFixed(1) ?? "—"}% → {compareAssessment.study1.calibratedLvefPct?.toFixed(2) ?? "N/A"}%</code></td></tr>
              <tr><td>C2: Contemporaneous P(MR ≥ 3)</td><td><code>{assessment.study2.probMrGe3 !== null ? `${(assessment.study2.probMrGe3 * 100).toFixed(2)}%` : "Ineligible"}</code></td><td><code>{compareAssessment.study2.probMrGe3 !== null ? `${(compareAssessment.study2.probMrGe3 * 100).toFixed(2)}%` : "Ineligible"}</code></td></tr>
              <tr><td>C3: F1 / F2 / F3 / F4</td><td><code>{assessment.study3.scores ? `${assessment.study3.scores.F1.toFixed(2)} / ${assessment.study3.scores.F2.toFixed(2)} / ${assessment.study3.scores.F3.toFixed(2)} / ${assessment.study3.scores.F4.toFixed(2)}` : "Ineligible"}</code></td><td><code>{compareAssessment.study3.scores ? `${compareAssessment.study3.scores.F1.toFixed(2)} / ${compareAssessment.study3.scores.F2.toFixed(2)} / ${compareAssessment.study3.scores.F3.toFixed(2)} / ${compareAssessment.study3.scores.F4.toFixed(2)}` : "Ineligible"}</code></td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}

/* ============================================================================
 * MODULE 09 — RESEARCH REPORT GENERATOR (100% LOCAL PDF / CSV / JSON)
 * ============================================================================ */
export function Module09ReportGenerator() {
  const { locale, t } = useI18n();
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
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${RELEASE_VERSION}.pdf`;
    triggerLocalBlobDownload(bytes, "application/pdf", fn);
    setLastExport(`${fn} (${(bytes.length / 1024).toFixed(1)} KB, local vector A4 PDF)`);
  };

  const handleDownloadCsv = () => {
    const csv = generateResearchReportCsv(makeCtx());
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${RELEASE_VERSION}.csv`;
    triggerLocalBlobDownload(csv, "text/csv;charset=utf-8", fn);
    setLastExport(`${fn} (${csv.length} bytes, formula-injection-safe CSV)`);
  };

  const handleDownloadJson = () => {
    const json = generateResearchReportJson(makeCtx());
    const fn = `FENOTIPE_Research_Report_${safeSlug}_${RELEASE_VERSION}.json`;
    triggerLocalBlobDownload(json, "application/json;charset=utf-8", fn);
    setLastExport(`${fn} (${json.length} bytes, full-precision provenance JSON)`);
  };

  return (
    <article>
      <SectionHeader
        code={t("MODULE 09 · RESEARCH REPORT GENERATOR", "MODUL 09 · GENERATOR LAPORAN RISET")}
        title={t("Local Offline Research Report Export (A4 PDF, CSV, JSON)", "Ekspor Laporan Riset Luring Lokal (PDF A4, CSV, JSON)")}
        subtitle={t(
          "Generates downloadable A4 vector PDF, formula-safe CSV, and provenance-stamped JSON research summaries entirely inside your local browser with zero external document-generation APIs.",
          "Menghasilkan ringkasan riset PDF vektor A4, CSV aman formula, dan JSON berstempel provenans sepenuhnya di peramban lokal Anda tanpa API pembuatan dokumen eksternal.",
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t("Not a Clinical Echocardiography Report", "Bukan Laporan Ekokardiografi Klinis")}
        text={t(
          "Every generated report is explicitly stamped as a Research & Educational Summary Report, excludes all direct patient identifiers, embeds SHA-256 model provenance hashes, and reproduces exact computed outputs from @fenotipe/scientific-engine.",
          "Setiap laporan yang dihasilkan diberi label tegas sebagai Laporan Ringkasan Riset & Pendidikan, mengecualikan seluruh pengenal langsung pasien, menyertakan hash provenans SHA-256 model, dan mereproduksi keluaran terhitung eksak dari @fenotipe/scientific-engine.",
        )}
      />

      <div className="fn-ws-three-col" style={{ marginTop: 18 }}>
        <div className="fn-panel">
          <div className="fn-app-icon fn-app-icon-teal" style={{ marginBottom: 10 }} aria-hidden="true"><FileText size={20} /></div>
          <h3>{t("A4 Research Report (PDF)", "Laporan Riset A4 (PDF)")}</h3>
          <p className="fn-small-muted">
            {t(
              "Multi-page A4 vector PDF with FENOTIPE academic identity, input summary, vector 17-segment bull's-eye, all 3 component tables, zero-centered 4-factor chart, provenance hashes, page numbers, and research-use disclaimer.",
              "PDF vektor A4 multi-halaman memuat identitas akademik FENOTIPE, ringkasan input, bull's-eye 17 segmen vektor, tabel ketiga komponen, grafik 4-faktor berpusat nol, hash provenans, nomor halaman, dan penyangkalan riset.",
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
              "OWASP formula-injection-sanitized single-row tabular summary reproducing exact calibrated LVEF, MR probability, EFA factor scores, imputation fractions, and warnings.",
              "Ringkasan tabular tersanitasi injeksi formula OWASP yang mereproduksi LVEF terkalibrasi, probabilitas MR, skor faktor EFA, fraksi imputasi, dan peringatan secara eksak.",
            )}
          </p>
          <button type="button" className="fn-btn-outline fn-btn-cta" onClick={handleDownloadCsv}>
            <Download size={15} aria-hidden="true" /> {t("Download CSV Report", "Unduh Laporan CSV")}
          </button>
        </div>

        <div className="fn-panel">
          <div className="fn-app-icon fn-app-icon-teal" style={{ marginBottom: 10 }} aria-hidden="true"><FileJson size={20} /></div>
          <h3>{t("Full Provenance Bundle (JSON)", "Paket Provenans Penuh (JSON)")}</h3>
          <p className="fn-small-muted">
            {t(
              "Complete machine-readable IEEE-754 double-precision input, full component outputs, validation notices, and SHA-256 hashes of all four locked release-approved models.",
              "Input presisi ganda IEEE-754 terbaca mesin lengkap, seluruh keluaran komponen, catatan validasi, dan hash SHA-256 keempat model terkunci.",
            )}
          </p>
          <button type="button" className="fn-btn-outline fn-btn-cta" onClick={handleDownloadJson}>
            <Download size={15} aria-hidden="true" /> {t("Download JSON Bundle", "Unduh Paket JSON")}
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
            <thead><tr><th>{t("Report Section", "Bagian Laporan")}</th><th>{t("Exact Computed Value Included", "Nilai Terhitung Eksak Termuat")}</th></tr></thead>
            <tbody>
              <tr><td>Academic Identity</td><td>{RESEARCH_IDENTITY.titleEn} · {RESEARCH_IDENTITY.promovendus}</td></tr>
              <tr><td>Mode &amp; Pseudonymous ID</td><td><code>{ws.mode}</code> · <code>{ws.examOrCaseId}</code></td></tr>
              <tr><td>Component 1</td><td>{ws.assessment.study1.eligible ? `Calibrated LVEF ${ws.assessment.study1.calibratedLvefPct?.toFixed(2)}% (Δ ${ws.assessment.study1.deltaFromTeichholzPct?.toFixed(2)} pp); P(<40%) = ${ws.assessment.study1.probLvefLt40?.toFixed(4)}` : "Ineligible"}</td></tr>
              <tr><td>Component 2</td><td>{ws.assessment.study2.eligible ? `P(MR ≥ 3) = ${ws.assessment.study2.probMrGe3?.toFixed(4)} (thr 0.0458)` : "Ineligible"}</td></tr>
              <tr><td>Component 3</td><td>{ws.assessment.study3.scores ? `F1 ${ws.assessment.study3.scores.F1.toFixed(4)}, F2 ${ws.assessment.study3.scores.F2.toFixed(4)}, F3 ${ws.assessment.study3.scores.F3.toFixed(4)}, F4 ${ws.assessment.study3.scores.F4.toFixed(4)}` : `Ineligible (missing ${ws.assessment.study3.missingRequiredFeatures.length})`}</td></tr>
              <tr><td>Baseline &amp; Release</td><td><code>{ws.assessment.baselineVersion}</code> · <code>{RELEASE_VERSION}</code></td></tr>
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
  const { t } = useI18n();
  return (
    <article>
      <SectionHeader
        code={t("MODULE 11 · MODEL INFORMATION & REPRODUCIBILITY", "MODUL 11 · INFORMASI MODEL & REPRODUKSIBILITAS")}
        title={t("Locked Model Specifications, Equations, Temporal Evaluation & Governance", "Spesifikasi Model Terkunci, Persamaan, Evaluasi Temporal & Tata Kelola")}
        subtitle={t(
          "Authoritative bilingual documentation of all locked V3 models powering the Research Platform and Research Workstation.",
          "Dokumentasi dwibahasa otoritatif seluruh model V3 terkunci yang menggerakkan Platform Riset dan Workstation Riset.",
        )}
      />

      <ResearchUseCallout
        variant="amber"
        title={t("Temporal Evaluation Is NOT External Multicenter Validation", "Evaluasi Temporal BUKAN Validasi Eksternal Multisenter")}
        text={t(
          "All reported performance metrics derive from single-center patient-disjoint temporal evaluation at RSUDZA Banda Aceh (2019–2026). Prospective multicenter external validation and blinded human cardiologist adjudication (n = 229 stratified verification sample, including 20 PISA-discordant cases) remain pending.",
          "Seluruh metrik kinerja berasal dari evaluasi temporal terpisah-pasien satu pusat di RSUDZA Banda Aceh (2019–2026). Validasi eksternal multisenter prospektif dan ajudikasi kardiolog manusia tersamar (sampel verifikasi berstrata n = 229, termasuk 20 kasus diskordan PISA) masih menunggu pelaksanaan.",
        )}
      />

      <div className="fn-metrics-grid" style={{ marginTop: 16 }}>
        <MetricTile label="Release Version" value={RELEASE_VERSION} sublabel={`Baseline: ${RESEARCH_IDENTITY.baselineVersion}`} accent="navy" />
        <MetricTile label="Study 1 Cohort" value="3,793" sublabel="2,169 dev / 1,624 temporal eval" accent="teal" />
        <MetricTile label="Study 2 Cohort" value="8,732" sublabel="5,832 dev / 2,900 temporal eval (199 MR≥3)" accent="teal" />
        <MetricTile label="Study 3 Cohort" value="7,061" sublabel="4,533 dev / 2,528 temporal eval (14/14)" accent="teal" />
      </div>

      <section className="fn-panel">
        <h2>{t("Core Locked Mathematical Formulations", "Formulasi Matematis Inti Terkunci")}</h2>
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
        <h2>{t("Release-Approved Full-Precision Model Manifest & SHA-256 Provenance", "Manifes Model Presisi Penuh Disetujui Rilis & Provenans SHA-256")}</h2>
        <div className="fn-table-wrap">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Model ID", "ID Model")}</th>
                <th>{t("Features & Hyperparameters", "Fitur & Hiperparameter")}</th>
                <th>{t("Eligibility & Missingness", "Kelayakan & Data Hilang")}</th>
                <th>JSON SHA-256</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_MANIFEST.models.map((m) => (
                <tr key={m.id}>
                  <td><strong><code>{m.id}</code></strong></td>
                  <td><code>{m.n_features} feats</code> · <code>{JSON.stringify(m.verified_hyperparameters)}</code></td>
                  <td>{m.eligibility}</td>
                  <td><code>{m.sha256.slice(0, 20)}…</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fn-small-muted" style={{ marginTop: 10 }}>
          {t(
            `Authoritative cross-language parity vs locked Python .joblib models: max |Δ| = 2.13 × 10⁻¹⁴ across 30 fixtures (tolerance 1e-8). Study 1 intercept β₀ = ${LOCKED_MODELS.study1Ridge.intercept.toFixed(4)}; Study 2 intercept θ₀ = ${LOCKED_MODELS.study2LogitMr.intercept.toFixed(4)}; Study 3 complete-case strictly enforced. Unavailable artifact disclosure: no locked full-precision B0_Global estimator exists; aggregate B0 vs B5 comparison (${AGGREGATE_EVIDENCE.study2.ablation_fixed_thr[0]?.auroc ?? "0.7539"} vs 0.8863) is reported instead.`,
            `Paritas lintas-bahasa otoritatif terhadap model Python .joblib terkunci: maks |Δ| = 2,13 × 10⁻¹⁴ pada 30 kasus uji (toleransi 1e-8). Intersep Studi 1 β₀ = ${LOCKED_MODELS.study1Ridge.intercept.toFixed(4)}; intersep Studi 2 θ₀ = ${LOCKED_MODELS.study2LogitMr.intercept.toFixed(4)}; kasus lengkap Studi 3 ditegakkan ketat. Pengungkapan artefak tidak tersedia: tidak ada estimator B0_Global presisi penuh terkunci; perbandingan agregat B0 vs B5 (0,7539 vs 0,8863) ditampilkan sebagai gantinya.`,
          )}
        </p>
      </section>
    </article>
  );
}
