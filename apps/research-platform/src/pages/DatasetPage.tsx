import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { FigureFrame, MetricTile, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import { AnnualVolumeChart, CohortOverlapDiagram, ValveDocumentationChart } from "@fenotipe/visualization";

export function DatasetPage() {
  const { t } = useI18n();
  const ds = AGGREGATE_EVIDENCE.dataset;
  const tiersEx = ds.linkage_tiers_examinations;
  const tiersEnt = ds.linkage_tiers_entities;
  const wmsiBands = ds.wmsi_completeness_bands;

  return (
    <article>
      <SectionHeader
        code={t("SECTION C · RESEARCH DATASET", "BAGIAN C · BASIS DATA PENELITIAN")}
        title={t("Source Archive, Patient-Entity Architecture, Missingness, and Cohort Selection", "Arsip Sumber, Arsitektur Entitas Pasien, Data Hilang, dan Seleksi Kohort")}
        subtitle={t(
          "Verified aggregate metadata from FENOTIPE-LOCKED-v3.0-2026-12-26 (zero individual patient records exposed).",
          "Metadata agregat terverifikasi dari FENOTIPE-LOCKED-v3.0-2026-12-26 (nol data tingkat pasien yang diekspos)."
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile label={t("Total Examinations", "Total Pemeriksaan")} value={ds.total_examinations.toLocaleString()} sublabel={t("13,732 valid dates · 13 invalid dates", "13.732 tanggal valid · 13 tanggal tak valid")} />
        <MetricTile label={t("Total Patient Entities", "Total Entitas Pasien")} value={ds.total_patient_entities.toLocaleString()} sublabel={t("10,852 Tier-1 verified · 289 Tier-2 · 455 Tier-3", "10.852 Tier-1 terverifikasi · 289 Tier-2 · 455 Tier-3")} accent="teal" />
        <MetricTile label={t("Source Schema", "Skema Basis Data Asli")} value={`${ds.source_tables} tables`} sublabel={t(`${ds.source_columns} source columns (RSUDZA hospital archive)`, `${ds.source_columns} kolom asli (arsip RSUDZA)`)} accent="slate" />
        <MetricTile label={t("Multi-Exam Entities", "Entitas Pemeriksaan Serial")} value={(ds.multi_exam_entities ?? 0).toLocaleString()} sublabel={t("868 harmonized adult longitudinal LVEF pairs", "868 pasangan LVEF longitudinal dewasa terharmonisasi")} accent="navy" />
      </div>

      <ResearchUseCallout
        variant="amber"
        title={t("Critical Distinction: 11,596 Patient Entities vs Confirmed Linked Patients", "Pembedaan Penting: 11.596 Entitas Pasien vs Pasien Tertaut Terkonfirmasi")}
        text={t(
          "The 11,596 total patient entities MUST NOT be described as 11,596 confirmed unique linked patients. Only 10,852 entities (12,408 examinations, 90.3%) achieved Tier-1 strict medical-record verification (TIER1_STRICT_VERIFIED). Another 289 entities (738 examinations) were Tier-2 single-field typo matches, and 455 entities (599 examinations) were Tier-3 conflicted or unlinked single-record entities excluded from all patient-level analytical cohorts.",
          "Sebanyak 11.596 entitas pasien total TIDAK BOLEH disebut sebagai 11.596 pasien unik tertaut terkonfirmasi. Hanya 10.852 entitas (12.408 pemeriksaan, 90,3%) yang memenuhi verifikasi ketat Tier-1 berbasis nomor rekam medis. Sebanyak 289 entitas (738 pemeriksaan) merupakan Tier-2 dan 455 entitas (599 pemeriksaan) merupakan Tier-3 tak tertaut atau berkonflik yang dieksklusi dari seluruh kohort analitik berbasis pasien."
        )}
      />

      <section className="fn-panel">
        <h2>{t("1. Patient-Entity Linkage Tiers & Temporal Partitioning", "1. Tingkat Keandalan Penautan Entitas & Pemisahan Temporal")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Linkage Tier", "Tingkat Penautan")}</th>
                <th className="fn-num">{t("Examinations (N = 13,745)", "Pemeriksaan (N = 13.745)")}</th>
                <th className="fn-num">{t("Patient Entities (N = 11,596)", "Entitas Pasien (N = 11.596)")}</th>
                <th>{t("Analytical Disposition", "Status Analitik")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Tier 1 — Strict Verified Medical-Record Linkage</strong></td>
                <td className="fn-num">{tiersEx.TIER1_STRICT_VERIFIED.toLocaleString()} (90.3%)</td>
                <td className="fn-num">{tiersEnt.TIER1_STRICT_VERIFIED.toLocaleString()} (93.6%)</td>
                <td>{t("Eligible base pool for adult non-duplicate cohorts (C1, C2, C3)", "Basis sah untuk kohort dewasa non-duplikat (K1, K2, K3)")}</td>
              </tr>
              <tr>
                <td><strong>Tier 2 — Single-Field Typo Heuristic</strong></td>
                <td className="fn-num">{tiersEx.TIER2_SINGLE_FIELD_TYPO.toLocaleString()} (5.4%)</td>
                <td className="fn-num">{tiersEnt.TIER2_SINGLE_FIELD_TYPO.toLocaleString()} (2.5%)</td>
                <td>{t("Excluded from primary patient-level modeling to avoid false identity merging", "Dieksklusi dari pemodelan primer guna mencegah penggabungan identitas semu")}</td>
              </tr>
              <tr>
                <td><strong>Tier 3 — Conflicted or Unlinked Entities</strong></td>
                <td className="fn-num">{tiersEx.TIER3_EXCLUDED_CONFLICT_OR_UNLINKED.toLocaleString()} (4.4%)</td>
                <td className="fn-num">{tiersEnt.TIER3_EXCLUDED_CONFLICT_OR_UNLINKED.toLocaleString()} (3.9%)</td>
                <td>{t("Strictly excluded from patient-level partitioning and longitudinal analyses", "Dieksklusi ketat dari pemisahan pasien dan analisis longitudinal")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <FigureFrame
        figureId="FIG-C1"
        title={t("Annual Echocardiographic Examination Volume (2019–2026)", "Distribusi Volume Pemeriksaan Ekokardiografi Tahunan (2019–2026)")}
        population="N = 13,732 valid dates (13 invalid dates excluded)"
        source="FENOTIPE-LOCKED-v3.0-2026-12-26 · master_l2_examinations_v3_locked"
        explanation={t(
          "Dark navy bars represent the development window (August 2019–December 2024); teal bars represent the frozen temporal evaluation window (January 2025–September 2026).",
          "Batang biru tua menunjukkan jendela pengembangan (Agustus 2019–Desember 2024); batang hijau-kebiruan menunjukkan jendela evaluasi temporal beku (Januari 2025–September 2026)."
        )}
        interpretation={t(
          "Volume expanded steadily after 2020–2021 clinical service disruptions, peaking in 2024–2025. Strict patient-level partitioning ensures zero patient entity overlap between development and evaluation windows within each analytical component.",
          "Volume meningkat pesat pasca-2020–2021 hingga mencapai puncaknya pada 2024–2025. Pemisahan temporal berbasis entitas pasien menjamin nol tumpang tindih pasien antara jendela pengembangan dan evaluasi pada setiap komponen."
        )}
        limitations={t(
          "Partial calendar coverage in 2019 (starting 16 Aug) and 2026 (ending 9 Sep). Single-center temporal holdout reflects institutional shift over time, not external multicenter generalizability.",
          "Cakupan tahun parsial pada 2019 (mulai 16 Agt) dan 2026 (hingga 9 Sep). Evaluasi temporal satu pusat mencerminkan pergeseran waktu internal, bukan generalisasi eksternal multisenter."
        )}
      >
        <AnnualVolumeChart data={ds.annual_volume} />
      </FigureFrame>

      <FigureFrame
        figureId="FIG-C2"
        title={t("Strict Valve Documentation Status Across Six Valvular Abnormalities", "Status Dokumentasi Ketat Enam Jenis Kelainan Katup")}
        population="Master archive N = 13,745 examinations"
        source="FENOTIPE-LOCKED-v3.0-2026-12-26 · Valve-specific negation-aware v3 parser"
        explanation={t(
          "Each horizontal bar sums to 100%. Gray indicates explicit documented absence; teal indicates documented positive severity grade; amber indicates 'unspecified' entries retained as missing (never coerced to zero); red combines blank fields, ungraded positive mentions, and conflicting records.",
          "Setiap batang horizontal berjumlah 100%. Abu-abu menandai absen eksplisit; hijau-kebiruan menandai derajat positif terdokumentasi; kuning-kecokelatan menandai entri tidak spesifik yang dipertahankan hilang (tidak pernah diubah menjadi nol); merah menggabungkan bidang kosong, positif tak berderajat, dan konflik."
        )}
        interpretation={t(
          "MR (13,385/13,745 = 97.4% known; 360 unknown), TR (13,619 = 99.1% known; 126 unknown), and PR (13,520 = 98.4% known; 225 unknown) exhibit high explicit documentation. In sharp contrast, MS (4,551 = 33.1% unknown), AR (8,445 = 61.4% unknown), and AS (10,275 = 74.8% unknown) are heavily dominated by non-blank unspecified fields—which MUST NEVER be interpreted as confirmed absence, justifying strict refusal of zero-imputation and restricting the primary 14-parameter phenomapping model to MR and TR.",
          "MR (13.385/13.745 = 97,4% teridentifikasi; 360 tidak diketahui), TR (13.619 = 99,1%; 126 tidak diketahui), dan PR (13.520 = 98,4%; 225 tidak diketahui) terdokumentasi jelas. Sebaliknya, MS (4.551 = 33,1% tidak diketahui), AR (8.445 = 61,4%), dan AS (10.275 = 74,8%) didominasi bidang tidak spesifik yang TIDAK BOLEH diartikan sebagai absen terkonfirmasi—menjadi dasar ilmiah penolakan imputasi nol dan pembatasan model utama 14 parameter pada MR dan TR."
        )}
      >
        <ValveDocumentationChart data={ds.valve_documentation} />
      </FigureFrame>

      <div className="fn-two-col">
        <FigureFrame
          figureId="FIG-C3"
          title={t("Analytical Cohort Overlap Across Components 1, 2, and 3", "Tumpang Tindih Kohort Analitik Lintas Komponen 1, 2, dan 3")}
          population={`Union = ${ds.cohort_overlap.union_total.toLocaleString()} examinations (${ds.cohort_overlap_patient_level.union_patients.toLocaleString()} Tier-1 patients)`}
          source="FENOTIPE-LOCKED-v3.0-2026-12-26 · Exact cohort reconciliation"
          explanation={t(
            "Venn cardinality diagram showing exact examination counts across Component 1 (n = 3,793), Component 2 (n = 8,732), and Component 3 (n = 7,061). Center intersection: 2,620 examinations (2,694 patients) appear in all three analytical cohorts.",
            "Diagram tumpang tindih memperlihatkan jumlah pemeriksaan tepat pada Komponen 1 (n = 3.793), Komponen 2 (n = 8.732), dan Komponen 3 (n = 7.061). Irisan pusat: 2.620 pemeriksaan (2.694 pasien) hadir pada ketiga komponen."
          )}
          interpretation={t(
            "Substantial shared patient membership confirms that Components 1–3 represent three complementary analytical perspectives on one shared hospital cohort, NOT three independent validation populations.",
            "Tumpang tindih pasien yang besar menegaskan bahwa Komponen 1–3 merupakan tiga sudut pandang analitik saling melengkapi pada satu kohort rumah sakit yang sama, BUKAN tiga kohort validasi independen."
          )}
        >
          <CohortOverlapDiagram overlap={ds.cohort_overlap} />
        </FigureFrame>

        <section className="fn-panel">
          <h2>{t("2. 17-Segment Completeness & Core Missingness", "2. Kelengkapan 17 Segmen & Data Hilang Inti")}</h2>
          <p>
            {t(
              "Under strict locked v3 rules, WMSI and spatial wall-motion dispersion are computed ONLY when at least 12 of 17 myocardial segments are validly scored (1–5 scale). Examinations with 1–11 segments are retained as missing rather than producing artificially normal WMSI = 1.0.",
              "Sesuai aturan terkunci v3, WMSI dan dispersi spasial gerak dinding hanya dihitung apabila sekurang-kurangnya 12 dari 17 segmen miokardium terskor valid (skala 1–5). Pemeriksaan dengan 1–11 segmen dipertahankan sebagai data hilang."
            )}
          </p>
          <div className="fn-table-scroll">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("17-Segment Completeness Band", "Kategori Kelengkapan 17 Segmen")}</th>
                  <th className="fn-num">n</th>
                  <th className="fn-num">%</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["17 segments complete (valid WMSI)", wmsiBands["17_complete"]],
                  ["12–16 segments partial (valid WMSI)", wmsiBands["12_to_16_partial"]],
                  ["1–11 segments insufficient (WMSI set missing)", wmsiBands["1_to_11_insufficient"]],
                  ["0 segments recorded (missing)", wmsiBands["0_none"]],
                ].map(([lbl, cnt]) => (
                  <tr key={String(lbl)}>
                    <td>{lbl}</td>
                    <td className="fn-num">{Number(cnt).toLocaleString()}</td>
                    <td className="fn-num">{((Number(cnt) * 100) / ds.total_examinations).toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>{t("Data Quality Limitations Explicitly Disclosed", "Keterbatasan Mutu Data yang Diungkapkan")}</h3>
          <ul>
            <li>{t("Raw anthropometry (height/weight/BSA) is absent from the source hospital archive; recorded workstation LVMI is used with physiological QC bounds, NOT claimed as independently recalculated from BSA.", "Data antropometri mentah (tinggi/berat/BSA) tidak tersedia pada arsip rumah sakit; LVMI terekam stasiun kerja digunakan dengan kendali batas fisiologis, tidak diklaim dihitung ulang independen dari BSA.")}</li>
            <li>{t("Raw PISA hydrodynamics (radius, aliasing velocity, VTI) are absent; recorded EROA (n = 1,739) and regurgitant volume (n = 1,497) are restricted to discordance sensitivity analyses.", "Data hidrodinamika PISA mentah tidak tersedia; EROA terekam (n = 1.739) dan volume regurgitasi (n = 1.497) dibatasi pada analisis sensitivitas ketidakselarasan.")}</li>
            <li>{t("Biplane Simpson availability (3,978 paired exams out of 10,404 Tier-1 adult Teichholz exams = 38.2%; 3,793 within patient-disjoint dev/eval partitions) is clinically selective (more frequent in systolic dysfunction / CAD), addressed via diagnostic IPW sensitivity.", "Ketersediaan Biplane Simpson (3.978 pemeriksaan berpasangan dari 10.404 pemeriksaan Teichholz dewasa Tier-1 = 38,2%; 3.793 dalam partisi dev/eval terpisah pasien) bersifat selektif klinis sehingga dievaluasi melalui uji sensitivitas IPW diagnostik.")}</li>
          </ul>
        </section>
      </div>
    </article>
  );
}
