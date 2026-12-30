import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { RESEARCH_IDENTITY, VALIDATION_STATUS_SUMMARY } from "@fenotipe/research-evidence";
import { MODEL_MANIFEST } from "@fenotipe/scientific-engine";
import { formatLocaleInt } from "@fenotipe/data-schema";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import parityReport from "../../../../tests/parity/parity_verification_report.json";

export function ValidationPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const vs = VALIDATION_STATUS_SUMMARY;

  return (
    <article>
      <SectionHeader
        code={t("SECTION H · VALIDATION & LIMITATIONS", "BAGIAN H · VALIDASI & KETERBATASAN")}
        title={t(
          "Validation Status, Methodological Limitations, and Scientific Reproducibility",
          "Status Validasi, Keterbatasan Metodologis, dan Reproduksibilitas Ilmiah",
        )}
        subtitle={t(
          "Transparent distinction between completed computational verification within the single-center archive and clinical validation stages that remain pending.",
          "Pemisahan yang transparan antara verifikasi komputasional yang telah diselesaikan pada arsip satu pusat dan tahapan validasi klinis yang masih tertunda.",
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Computational Verification", "Verifikasi Komputasional")}
          value={t("Completed", "Selesai")}
          sublabel={t(
            "115 structured audit items reviewed; zero material computational errors within verified scope",
            "115 butir audit terstruktur ditinjau; tanpa kesalahan komputasional material pada cakupan terverifikasi",
          )}
          accent="navy"
        />
        <MetricTile
          label={t("Mathematical Implementation Parity", "Paritas Implementasi Matematis")}
          value={isId ? "≤ 2,13 × 10⁻¹⁴" : "≤ 2.13 × 10⁻¹⁴"}
          sublabel={t(
            "Exact floating-point agreement across 30 synthetic and boundary test cases",
            "Kesepakatan numerik presisi penuh pada 30 kasus uji sintetis dan batas",
          )}
          accent="teal"
        />
        <MetricTile
          label={t("Blinded Cardiologist Adjudication", "Adjudikasi Dokter Spesialis Jantung")}
          value={t("Pending", "Tertunda")}
          sublabel={t(
            "Stratified 229-examination review frame prepared (100 random + 129 ambiguity-enriched)",
            "Kerangka telaah 229 pemeriksaan terstratifikasi siap (100 acak + 129 kasus ambigu)",
          )}
          accent="amber"
        />
        <MetricTile
          label={t("Multicenter External Validation", "Validasi Eksternal Multisenter")}
          value={t("Not Conducted", "Belum Dilakukan")}
          sublabel={t(
            "2025–2026 cohort serves as single-center temporal evaluation only",
            "Kohort 2025–2026 berfungsi sebagai evaluasi temporal satu pusat saja",
          )}
          accent="amber"
        />
      </div>

      {/* 1. Complete Bilingual Validation Status Matrix */}
      <section className="fn-panel">
        <h2>{t("1. Validation Status Across Research Dimensions", "1. Status Validasi Lintas Dimensi Penelitian")}</h2>
        <p style={{ fontSize: 13.5 }}>
          {t(
            "Every claim in this doctoral research is bounded by the exact validation level achieved below. Computational accuracy confirms mathematical fidelity inside this hospital archive but never substitutes for independent clinical or multicenter validation.",
            "Setiap klaim dalam penelitian doktoral ini dibatasi secara tegas oleh tingkat validasi aktual di bawah ini. Ketepatan komputasional memastikan kesesuaian matematis di dalam arsip rumah sakit ini, tetapi tidak pernah menggantikan validasi klinis maupun eksternal multisenter.",
          )}
        </p>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>{t("Validation Dimension", "Dimensi Validasi")}</th>
                <th style={{ minWidth: 165 }}>{t("Current Status", "Status Aktual")}</th>
                <th>{t("Verified Scope and Explicit Boundary", "Cakupan Terverifikasi dan Batas Eksplisit")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{t("Source Data Integrity and Lineage", "Integritas dan Silsilah Data Sumber")}</strong></td>
                <td><StatusBadge status="verified" text={t("COMPLETED", "SELESAI")} /></td>
                <td>
                  {t(
                    "Original hospital echocardiographic archive preserved unchanged; all 19 tables and 367 columns reconciled into 13,745 examinations across 11,596 unique patient entities with patient-level separation between periods.",
                    "Arsip ekokardiografi rumah sakit asli dipertahankan tanpa perubahan; seluruh 19 tabel dan 367 kolom direkonsiliasi menjadi 13.745 pemeriksaan pada 11.596 entitas pasien unik dengan pemisahan tingkat pasien antarperiode.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Internal Cross-Validation and Temporal Evaluation", "Validasi Silang Internal dan Evaluasi Temporal")}</strong></td>
                <td><StatusBadge status="verified" text={t("COMPLETED", "SELESAI")} /></td>
                <td>
                  {t(
                    "Patient-level five-fold cross-validation during 2019–2024 development followed by frozen temporal evaluation on 2025–2026 examinations across Component I (n = 1,624), Component II (n = 2,900), and Component III (n = 2,528). Represents single-center temporal generalization, not external multicenter validation.",
                    "Validasi silang lima lipatan tingkat pasien pada tahap pengembangan 2019–2024 dilanjutkan evaluasi temporal beku pada pemeriksaan 2025–2026 untuk Komponen I (n = 1.624), Komponen II (n = 2.900), dan Komponen III (n = 2.528). Tahap ini merupakan generalisasi temporal satu pusat, bukan validasi eksternal multisenter.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Computational Reproduction and Independent Review", "Reproduksi Komputasional dan Penelaahan Independen")}</strong></td>
                <td><StatusBadge status="verified" text={t("CONDITIONALLY ACCEPTED", "DITERIMA BERSYARAT")} /></td>
                <td>
                  {t(
                    "Independent scientific and computational review confirmed no material computational error within the verified scope after resolving numerical precision, statistical reporting, and documentation refinements. Internal reproduction is explicitly distinguished from independent reviewer execution.",
                    "Penelaahan ilmiah dan komputasional independen mengonfirmasi tidak adanya kesalahan komputasional material dalam cakupan terverifikasi setelah penyelesaian koreksi presisi numerik, pelaporan statistik, dan dokumentasi. Reproduksi internal dibedakan secara tegas dari eksekusi penelaah independen.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Web Implementation vs Reference Model Parity", "Paritas Implementasi Web terhadap Model Referensi")}</strong></td>
                <td><StatusBadge status="verified" text={t("VERIFIED", "TERVERIFIKASI")} /></td>
                <td>
                  {t(
                    "Browser-executed calculations matched the reference analytical models within 2.13 × 10⁻¹⁴ maximum absolute difference across 30 synthetic and boundary test fixtures, with 100% classification agreement.",
                    "Perhitungan yang dijalankan di peramban sesuai dengan model analitik referensi dengan selisih absolut maksimum 2,13 × 10⁻¹⁴ pada 30 kasus uji sintetis dan batas, disertai kesepakatan klasifikasi 100%.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Source-Data Recalculation Boundaries", "Batas Rekalkulasi Data Sumber")}</strong></td>
                <td><StatusBadge status="caution" text={t("NOT RECALCULABLE (2 ITEMS)", "TIDAK DAPAT DIREKALKULASI (2 BUTIR)")} /></td>
                <td>
                  {t(
                    "Raw patient anthropometry required to recalculate body surface area (for recorded LV mass index) and raw PISA hemodynamic components (radius, aliasing velocity, velocity-time integral) were absent from source hospital tables and therefore could not be independently recomputed.",
                    "Antropometri pasien mentah untuk menghitung ulang luas permukaan tubuh (bagi indeks massa LV tercatat) serta komponen hemodinamika PISA mentah (radius, kecepatan aliasing, integral kecepatan-waktu) tidak tersedia pada tabel rumah sakit sumber sehingga tidak dapat dihitung ulang secara independen.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Blinded Cardiologist Clinical Adjudication", "Adjudikasi Klinis Tersamar Dokter Spesialis Jantung")}</strong></td>
                <td><StatusBadge status="pending" text={t("PENDING HUMAN REVIEW", "MENUNGGU TELAAH KLINISI")} /></td>
                <td>
                  {t(
                    "A stratified blinded review frame of 229 examinations (100 random stratified + 129 ambiguity-enriched across eight clinical strata) has been prepared to validate clinical text extraction for mitral regurgitation severity and organic morphology. No adjudication outcomes have been completed or simulated.",
                    "Kerangka telaah tersamar terstratifikasi sebanyak 229 pemeriksaan (100 acak terstratifikasi + 129 kasus ambigu pada delapan strata klinis) telah disiapkan untuk memvalidasi ekstraksi teks klinis derajat regurgitasi mitral dan morfologi organik. Belum ada hasil adjudikasi yang selesai ataupun disimulasikan.",
                  )}
                </td>
              </tr>
              <tr>
                <td><strong>{t("Multicenter Independent External Validation", "Validasi Eksternal Multisenter Independen")}</strong></td>
                <td><StatusBadge status="pending" text={t("NOT YET CONDUCTED", "BELUM DILAKSANAKAN")} /></td>
                <td>
                  {t(
                    "External testing across independent hospitals, different echocardiography machine vendors, diverse referral populations, and prospective clinical outcomes is required before any claim of clinical utility or generalizability.",
                    "Pengujian eksternal pada rumah sakit lain, perangkat ekokardiografi dari produsen berbeda, populasi rujukan beragam, serta luaran klinis prospektif merupakan syarat mutlak sebelum klaim kegunaan klinis atau generalisasi.",
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Key Methodological Limitations & Ethics */}
      <section className="fn-panel">
        <h2>{t("2. Methodological Limitations and Ethical Governance", "2. Keterbatasan Metodologis dan Tata Kelola Etik")}</h2>
        <div className="fn-two-col">
          <div>
            <h3>{t("Clinical and Methodological Boundaries", "Batas Klinis dan Metodologis")}</h3>
            <ul>
              <li>
                {t(
                  "Single-center retrospective archive from a tertiary referral hospital in Banda Aceh; referral patterns, disease spectrum, and operator conventions may differ from primary-care or international centers.",
                  "Arsip retrospektif satu pusat dari rumah sakit rujukan tersier di Banda Aceh; pola rujukan, spektrum penyakit, dan kebiasaan operator dapat berbeda dari layanan primer maupun pusat internasional.",
                )}
              </li>
              <li>
                {t(
                  "Routine clinical echocardiography lacks standardized core-laboratory re-measurement of original ultrasound loops, 3D volumes, global longitudinal strain, and cardiac magnetic resonance imaging.",
                  "Ekokardiografi klinis rutin tidak dilengkapi pengukuran ulang laboratorium inti atas rekaman ultrasonografi mentah, volume tiga dimensi, regangan longitudinal global, maupun pencitraan resonansi magnetik jantung.",
                )}
              </li>
              <li>
                {t(
                  "Component II is strictly cross-sectional and does not predict future progression of mitral regurgitation; Component III captures structural-functional continua without external mortality or hospitalization endpoints.",
                  "Komponen II bersifat ketat lintas-seksional sehingga tidak memprediksi progresi regurgitasi mitral di masa depan; Komponen III memetakan kontinum struktural-fungsional tanpa luaran mortalitas atau rawat inap eksternal.",
                )}
              </li>
            </ul>
          </div>
          <div>
            <h3>{t("Ethics and Patient Data Protection", "Etika Penelitian dan Perlindungan Data Pasien")}</h3>
            <ul>
              <li>
                {isId ? RESEARCH_IDENTITY.ethicsDeclarationId : RESEARCH_IDENTITY.ethicsDeclaration}.
              </li>
              <li>
                {t(
                  "This public academic portal contains strictly aggregate summary statistics, verified model equations, and completely fictional synthetic demonstration profiles. Zero patient-level records, clinical narratives, or personal identifiers are stored or transmitted.",
                  "Portal akademik publik ini semata-mata memuat statistik ringkasan agregat, persamaan model terverifikasi, serta profil demonstrasi sintetis yang sepenuhnya fiktif. Nol data tingkat pasien, narasi klinis, maupun identitas pribadi disimpan atau dikirimkan.",
                )}
              </li>
              <li>
                {t(
                  "Authorized local research workflows (batch dataset verification and blinded cardiologist adjudication) are architected separately from the public website and operate strictly offline within controlled institutional environments.",
                  "Alur kerja riset lokal terotorisasi (verifikasi dataset batch dan adjudikasi tersamar dokter spesialis jantung) dipisahkan secara arsitektural dari situs web publik serta dijalankan secara luring di lingkungan institusional terkendali.",
                )}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <ResearchUseCallout
        variant="amber"
        title={t(
          "No Claim of Clinical Readiness or Completed External Validation",
          "Tidak Ada Klaim Kesiapan Klinis ataupun Validasi Eksternal Selesai",
        )}
        text={t(
          "Computational parity and temporal reproducibility verify mathematical accuracy within this single-center archive. They do not constitute blinded clinical validation, multicenter external validation, or regulatory approval for patient care.",
          "Paritas komputasional dan reproduksibilitas temporal memastikan ketepatan matematis di dalam arsip satu pusat ini, bukan merupakan validasi klinis tersamar, validasi eksternal multisenter, ataupun izin penerapan pada pelayanan pasien.",
        )}
      />

      {/* 3. Dedicated Technical Provenance & Reproducibility Information (Isolated from Main Academic Prose) */}
      <section className="fn-panel">
        <details className="fn-details-academic">
          <summary>
            {t(
              "Technical Provenance and Computational Reproducibility Information (For Reviewers and Methodologists)",
              "Informasi Provenans Teknis dan Reproduksibilitas Komputasional (Untuk Penelaah dan Metodolog)",
            )}
          </summary>
          <div style={{ marginTop: 14 }}>
            <p style={{ fontSize: 13 }}>
              {t(
                "This collapsible technical record consolidates locked research baseline identifiers, computational verification counts, numerical parity diagnostics, and cryptographic artifact digests for independent auditability without cluttering clinical prose.",
                "Catatan teknis lipat ini menghimpun pengenal baseline penelitian terkunci, rincian verifikasi komputasional, diagnostik paritas numerik, serta ringkasan kriptografis artefak model demi auditabilitas independen tanpa mengganggu alur baca klinis.",
              )}
            </p>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>{t("Provenance Field", "Bidang Provenans")}</th>
                    <th>{t("Verified Record", "Catatan Terverifikasi")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t("Locked Research Baseline", "Baseline Penelitian Terkunci")}</strong></td>
                    <td><code>{RESEARCH_IDENTITY.baselineVersion}</code></td>
                  </tr>
                  <tr>
                    <td><strong>{t("Computational Audit Decision", "Keputusan Audit Komputasional")}</strong></td>
                    <td>{vs.icrDecision} ({vs.auditDate})</td>
                  </tr>
                  <tr>
                    <td><strong>{t("Verification Item Breakdown", "Rincian Butir Verifikasi")}</strong></td>
                    <td>
                      {formatLocaleInt(vs.totalVerificationItems, locale)} {t("total items", "butir total")}: {vs.strictPass} {t("strict pass", "lulus ketat")}, {vs.passWithExplainedNumericalDifference} {t("explained minor numerical difference", "perbedaan numerik minor terjelaskan")}, {vs.strictToleranceAndEditorialFlagsResolved} {t("resolved flags", "catatan terselesaikan")}, {vs.notVerifiedSourceBoundary} {t("source recalculation boundaries", "batas rekalkulasi sumber")}, {vs.pendingHumanClinicalAdjudication} {t("pending human adjudication", "menunggu adjudikasi klinisi")}.
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t("Numerical Implementation Parity", "Paritas Implementasi Numerik")}</strong></td>
                    <td>
                      {t("Overall max absolute difference", "Selisih absolut maksimum keseluruhan")}: <code>{parityReport.overall_max_abs_diff.toExponential(2)}</code> ({parityReport.fixtures_evaluated} {t("fixtures", "kasus uji")}; C1 Ridge: <code>{parityReport.max_abs_diff.study1_ridge_lvef.toExponential(2)}</code>, C1 Logit: <code>{parityReport.max_abs_diff.study1_logit_lt40_prob.toExponential(2)}</code>, C2 Logit: <code>{parityReport.max_abs_diff.study2_logit_mr_prob.toExponential(2)}</code>, C3 EFA: <code>{parityReport.max_abs_diff.study3_efa_scores.toExponential(2)}</code>).
                    </td>
                  </tr>
                  {MODEL_MANIFEST.models.map((m) => (
                    <tr key={m.id}>
                      <td><code>{m.id}</code> (C{m.component})</td>
                      <td style={{ fontSize: 12 }}>
                        {m.n_features} {t("features", "fitur")} · {t("hyperparameters", "hiperparameter")}: <code>{JSON.stringify(m.verified_hyperparameters)}</code> · SHA-256: <code>{m.source_joblib_sha256.slice(0, 16)}…</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>
      </section>
    </article>
  );
}
