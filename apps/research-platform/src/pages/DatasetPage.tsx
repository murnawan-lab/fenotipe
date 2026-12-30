import React, { useState } from "react";
import { Expand } from "lucide-react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import {
  formatAggregateCell,
  formatCohortCharacteristic,
  formatLocaleInt,
  formatLocaleNumber,
  getClinicalParamLabel,
} from "@fenotipe/data-schema";
import {
  ExpandableTableModal,
  FigureFrame,
  MetricTile,
  PageToc,
  ResearchUseCallout,
  SectionHeader,
} from "@fenotipe/ui";
import {
  AnnualVolumeChart,
  CohortOverlapDiagram,
  ComponentAnalyticPopulationsDiagram,
  PopulationSelectionFlowDiagram,
  ValveDocumentationChart,
} from "@fenotipe/visualization";

const COHORT_GROUP_BREAKS: Record<string, { en: string; id: string }> = {
  "Examinations, n": { en: "Cohort Size & Demographics", id: "Ukuran Kohort & Demografi" },
  "LVEF primary, %, med [IQR]": { en: "Left Ventricular Systolic Function & Regional Mechanics", id: "Fungsi Sistolik & Mekanika Regional Ventrikel Kiri" },
  "LVIDd, mm, med [IQR]": { en: "Left Ventricular Geometry & Remodeling", id: "Geometri & Remodeling Ventrikel Kiri" },
  "LA dim, mm, med [IQR]": { en: "Left Atrium, Right Ventricle & Diastolic Filling", id: "Atrium Kiri, Ventrikel Kanan & Pengisian Diastolik" },
  "MR>=3 (mod-sev/sev), n (% known)": { en: "Documented Valvular Regurgitation", id: "Regurgitasi Katup Terdokumentasi" },
  "CAD/ACS dx, n (%)": { en: "Documented Clinical Diagnoses", id: "Diagnosis Klinis Terdokumentasi" },
};

export function DatasetPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const [cohortExpanded, setCohortExpanded] = useState(false);
  const ds = AGGREGATE_EVIDENCE.dataset;
  const cc = AGGREGATE_EVIDENCE.cohortCharacteristics;
  const tiersEx = ds.linkage_tiers_examinations;
  const tiersEnt = ds.linkage_tiers_entities;
  const wmsiBands = ds.wmsi_completeness_bands;

  const tocItems = [
    { id: "ds-design", label: t("1. Design & Linkage", "1. Desain & Penautan") },
    { id: "ds-flow", label: t("2. Selection & Overlap", "2. Seleksi & Tumpang Tindih") },
    { id: "ds-baseline", label: t("3. Cohort Characteristics", "3. Karakteristik Kohort") },
    { id: "ds-missing", label: t("4. Missingness & Valves", "4. Ketidaklengkapan & Katup") },
    { id: "ds-limits", label: t("5. Representativeness", "5. Representativitas") },
  ];

  return (
    <article>
      <SectionHeader
        code={t("SECTION C · RESEARCH DATASET AND POPULATION", "BAGIAN C · DATA PENELITIAN DAN KARAKTERISTIK POPULASI")}
        title={t("Source Archive, Patient-Entity Architecture, Selection Criteria, Cohort Characteristics, and Missingness", "Arsip Sumber, Arsitektur Entitas Pasien, Kriteria Seleksi, Karakteristik Kohort, dan Ketidaklengkapan Data")}
        subtitle={t(
          "Verified aggregate data summaries from the final dissertation dataset. Zero individual patient records, clinical narratives, or identifiable data are published on this portal.",
          "Ringkasan agregat terverifikasi dari dataset final penelitian disertasi. Tidak ada data individu pasien, narasi klinis aktual, maupun informasi yang dapat mengidentifikasi pasien pada portal ini.",
        )}
      />

      <PageToc items={tocItems} label={t("In this section", "Daftar isi bagian ini")} />

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Total Examinations", "Total Pemeriksaan")}
          value={formatLocaleInt(ds.total_examinations, locale)}
          sublabel={t("13,732 valid dates · 13 invalid dates excluded", "13.732 tanggal valid · 13 tanggal tak valid dieksklusi")}
        />
        <MetricTile
          label={t("Total Patient Entities", "Total Entitas Pasien")}
          value={formatLocaleInt(ds.total_patient_entities, locale)}
          sublabel={t("10,852 Tier-1 verified · 289 Tier-2 · 455 Tier-3", "10.852 Tier-1 terverifikasi · 289 Tier-2 · 455 Tier-3")}
          accent="teal"
        />
        <MetricTile
          label={t("Source Hospital Archive", "Arsip Basis Data Sumber")}
          value={t(`${ds.source_tables} tables`, `${ds.source_tables} tabel`)}
          sublabel={t(`${ds.source_columns} clinical & administrative fields (2019–2026)`, `${ds.source_columns} bidang klinis & administratif (2019–2026)`)}
          accent="slate"
        />
        <MetricTile
          label={t("Multi-Examination Entities", "Entitas Pemeriksaan Serial")}
          value={formatLocaleInt(ds.multi_exam_entities ?? 0, locale)}
          sublabel={t("868 harmonized adult longitudinal LVEF pairs", "868 pasangan LVEF longitudinal dewasa terharmonisasi")}
          accent="navy"
        />
      </div>

      <ResearchUseCallout
        variant="amber"
        title={t("Distinction Between Examination Count and Confirmed Unique Patients", "Pembedaan Jumlah Pemeriksaan, Entitas Pasien, dan Pasien Unik Terkonfirmasi")}
        text={t(
          "The 13,745 examinations correspond to 11,596 patient entities, which must not be equated with 11,596 confirmed unique linked patients. Only 10,852 entities (12,408 examinations; 90.3%) achieved strict medical-record verification (Tier 1). Another 289 entities (738 examinations; 5.4%) represented single-field typographical matches (Tier 2), and 455 entities (599 examinations; 4.4%) were unlinked or conflicting records (Tier 3) excluded from all patient-level analytical cohorts.",
          "Sebanyak 13.745 pemeriksaan merepresentasikan 11.596 entitas pasien dan tidak boleh disamakan dengan 11.596 pasien unik tertaut terkonfirmasi. Hanya 10.852 entitas (12.408 pemeriksaan; 90,3%) yang memenuhi verifikasi ketat berbasis nomor rekam medis (Tier 1). Sebanyak 289 entitas (738 pemeriksaan; 5,4%) merupakan kecocokan salah ketik satu bidang (Tier 2), dan 455 entitas (599 pemeriksaan; 4,4%) merupakan catatan tanpa tautan atau berkonflik (Tier 3) yang dieksklusi dari seluruh kohort analitik berbasis pasien.",
        )}
      />

      {/* 1. Study Design, Data Source, Linkage Tiers & Temporal Split */}
      <section id="ds-design" className="fn-panel">
        <h2>{t("1. Study Design, Data Source, Patient-Entity Linkage, and Temporal Partitioning", "1. Desain Penelitian, Sumber Data, Penautan Entitas Pasien, dan Pemisahan Temporal")}</h2>
        <p>
          {t(
            "This study employs a retrospective observational cross-sectional and longitudinal-pair design using the routine hospital transthoracic echocardiography database of RSUD dr. Zainoel Abidin, Banda Aceh, Indonesia, spanning 16 August 2019 through 9 September 2026. To guard against patient-level data leakage across repeated visits, all development and evaluation partitions were enforced at the verified patient-entity level: examinations from August 2019 through December 2024 constituted the development window, whereas examinations from January 2025 through September 2026 from non-overlapping patient entities formed the frozen temporal evaluation cohort.",
            "Penelitian ini menggunakan rancangan observasional retrospektif potong-lintang disertai analisis pasangan longitudinal menggunakan basis data ekokardiografi transtorakal rutin RSUD dr. Zainoel Abidin, Banda Aceh, periode 16 Agustus 2019 hingga 9 September 2026. Untuk mencegah kebocoran data akibat kunjungan berulang pada pasien yang sama, pembagian data pengembangan dan evaluasi dilakukan secara ketat pada tingkat entitas pasien terverifikasi: pemeriksaan periode Agustus 2019 hingga Desember 2024 menjadi himpunan pengembangan, sedangkan pemeriksaan periode Januari 2025 hingga September 2026 dari entitas pasien yang tidak tumpang tindih menjadi himpunan evaluasi temporal.",
          )}
        </p>

        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Patient-Entity Linkage Tier", "Tingkat Keandalan Penautan Entitas")}</th>
                <th className="fn-num">{t("Examinations (N = 13,745)", "Pemeriksaan (N = 13.745)")}</th>
                <th className="fn-num">{t("Patient Entities (N = 11,596)", "Entitas Pasien (N = 11.596)")}</th>
                <th>{t("Analytical Disposition", "Status dalam Analisis")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{t("Tier 1 — Strict Verified Medical-Record Linkage", "Tier 1 — Penautan Rekam Medis Terverifikasi Ketat")}</strong></td>
                <td className="fn-num">{formatLocaleInt(tiersEx.TIER1_STRICT_VERIFIED, locale)} ({formatLocaleNumber(90.3, locale, 1)}%)</td>
                <td className="fn-num">{formatLocaleInt(tiersEnt.TIER1_STRICT_VERIFIED, locale)} ({formatLocaleNumber(93.6, locale, 1)}%)</td>
                <td>{t("Eligible base pool for adult non-duplicate analytical cohorts (Components I–III)", "Populasi dasar sah bagi seluruh kohort dewasa nonduplikat (Komponen I–III)")}</td>
              </tr>
              <tr>
                <td><strong>{t("Tier 2 — Single-Field Typographical Match", "Tier 2 — Kecocokan Salah Ketik Satu Bidang")}</strong></td>
                <td className="fn-num">{formatLocaleInt(tiersEx.TIER2_SINGLE_FIELD_TYPO, locale)} ({formatLocaleNumber(5.4, locale, 1)}%)</td>
                <td className="fn-num">{formatLocaleInt(tiersEnt.TIER2_SINGLE_FIELD_TYPO, locale)} ({formatLocaleNumber(2.5, locale, 1)}%)</td>
                <td>{t("Excluded from primary modeling to avoid false patient-identity merging", "Dieksklusi dari pemodelan utama untuk mencegah penggabungan identitas semu")}</td>
              </tr>
              <tr>
                <td><strong>{t("Tier 3 — Conflicted or Unlinked Records", "Tier 3 — Catatan Berkonflik atau Tidak Tertaut")}</strong></td>
                <td className="fn-num">{formatLocaleInt(tiersEx.TIER3_EXCLUDED_CONFLICT_OR_UNLINKED, locale)} ({formatLocaleNumber(4.4, locale, 1)}%)</td>
                <td className="fn-num">{formatLocaleInt(tiersEnt.TIER3_EXCLUDED_CONFLICT_OR_UNLINKED, locale)} ({formatLocaleNumber(3.9, locale, 1)}%)</td>
                <td>{t("Strictly excluded from patient-level partitioning and longitudinal analyses", "Dieksklusi ketat dari pembagian berbasis pasien dan analisis longitudinal")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <FigureFrame
        figureId="FIG-C1"
        title={t("Annual Echocardiographic Examination Volume Across Development and Evaluation Windows (2019–2026)", "Distribusi Volume Pemeriksaan Ekokardiografi Tahunan pada Jendela Pengembangan dan Evaluasi (2019–2026)")}
        population={t("N = 13,732 valid examination dates (13 invalid dates excluded)", "N = 13.732 tanggal pemeriksaan valid (13 tanggal tidak valid dieksklusi)")}
        source={t("Final Dissertation Dataset Summary (RSUDZA Archive)", "Ringkasan Basis Data Final Disertasi (Arsip RSUDZA)")}
        locale={locale}
        preExplanation={t(
          "Understanding temporal service volume provides context for the 2019–2024 development versus 2025–2026 temporal evaluation split.",
          "Sebaran volume pemeriksaan tahunan memberikan konteks terhadap pembagian jendela pengembangan 2019–2024 dan evaluasi temporal 2025–2026.",
        )}
        explanation={t(
          "Navy bars indicate examinations within the 2019–2024 development period; teal bars indicate examinations within the 2025–2026 temporal evaluation period.",
          "Batang biru tua menunjukkan jumlah pemeriksaan pada periode pengembangan 2019–2024; batang hijau kebiruan menunjukkan periode evaluasi temporal 2025–2026.",
        )}
        interpretation={t(
          "Examination volume recovered after 2021 service disruptions and expanded substantially in 2024–2026, providing adequate sample sizes for temporal evaluation while enforcing zero patient overlap across periods.",
          "Volume pemeriksaan meningkat kembali setelah penurunan layanan pada tahun 2021 dan bertumbuh kuat pada 2024–2026 sehingga memadai untuk evaluasi temporal dengan jaminan nol tumpang tindih pasien antarperiode.",
        )}
        limitations={t(
          "Partial calendar coverage in 2019 (beginning 16 August) and 2026 (through 9 September). Temporal holdout reflects single-center longitudinal shift, not external multicenter validation.",
          "Cakupan tahun bersifat parsial pada 2019 (mulai 16 Agustus) dan 2026 (hingga 9 September). Evaluasi temporal mencerminkan pergeseran waktu satu pusat, bukan validasi eksternal multisenter.",
        )}
      >
        <AnnualVolumeChart data={ds.annual_volume} locale={locale} />
      </FigureFrame>

      {/* 2. Selection Criteria, Component Analytic Populations & Overlap (Diagrams 4, 5, 6) */}
      <section id="ds-flow" className="fn-panel">
        <h2>{t("2. Selection Criteria, Exclusion Rationale, Analytic Populations, and Cross-Component Overlap", "2. Kriteria Seleksi, Alasan Eksklusi, Populasi Analitik, dan Tumpang Tindih Antarkomponen")}</h2>
        <p>
          {t(
            "Each analytical component applies domain-specific inclusion and exclusion criteria tailored to its clinical estimand while preserving verified adult Tier-1 patient-level partitioning:",
            "Masing-masing komponen analisis menerapkan kriteria inklusi dan eksklusi spesifik sesuai target ilmiahnya dengan tetap menjaga pemisahan pasien dewasa Tier-1:",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Component I (LVEF Calibration):", "Komponen I (Kalibrasi LVEF):")}</strong>{" "}
            {t(
              "Adult Tier-1 examinations with simultaneously recorded Teichholz and Biplane Simpson LVEF (3,978 paired examinations; 185 repeat examinations in 2025–2026 belonging to development patients were excluded to maintain strict patient disjointness, yielding 2,169 development and 1,624 evaluation examinations).",
              "Pemeriksaan dewasa Tier-1 yang memiliki pengukuran LVEF Teichholz dan Biplane Simpson secara bersamaan (3.978 pemeriksaan berpasangan; 185 pemeriksaan ulang periode 2025–2026 milik pasien pengembangan dieksklusi demi mencegah kebocoran pasien sehingga tersisa 2.169 pengembangan dan 1.624 evaluasi).",
            )}
          </li>
          <li>
            <strong>{t("Component II (Mitral Regurgitation Characterization):", "Komponen II (Karakterisasi Regurgitasi Mitral):")}</strong>{" "}
            {t(
              "One index adult Tier-1 examination per patient after excluding documented rheumatic heart disease and primary valvular diagnoses (8,844 examinations), further excluding 112 records with unspecified, ungraded, blank, or conflicting MR documentation (final cohort N = 8,732: 5,832 development / 2,900 evaluation).",
              "Satu pemeriksaan indeks dewasa Tier-1 per pasien setelah eksklusi diagnosis penyakit jantung rematik dan kelainan katup primer terdokumentasi (8.844 pemeriksaan), lalu mengeksklusi 112 catatan dengan dokumentasi MR tidak spesifik, tidak berderajat, kosong, atau berkonflik (kohort final N = 8.732: 5.832 pengembangan / 2.900 evaluasi).",
            )}
          </li>
          <li>
            <strong>{t("Component III (Continuous Phenomapping):", "Komponen III (Fenomapping Kontinu):")}</strong>{" "}
            {t(
              "One index adult Tier-1 examination per patient with complete, physiologically valid observations across all 14 core echocardiographic indicators (zero silent imputation; N = 7,061: 4,533 development / 2,528 evaluation).",
              "Satu pemeriksaan indeks dewasa Tier-1 per pasien yang memiliki nilai lengkap dan valid secara fisiologis pada seluruh 14 parameter ekokardiografi inti tanpa imputasi tersembunyi (N = 7.061: 4.533 pengembangan / 2.528 evaluasi).",
            )}
          </li>
        </ul>

        <FigureFrame
          figureId="DIAGRAM 4"
          title={t("Population Selection and Exclusion Flowchart", "Diagram Alur Seleksi dan Eksklusi Populasi Penelitian")}
          population={t("From 13,745 hospital examinations to three component cohorts", "Dari 13.745 pemeriksaan rumah sakit menuju tiga kohort analitik")}
          source={t("Final Dissertation Cohort Reconciliation (Chapter III–IV)", "Rekonsiliasi Kohort Final Disertasi (BAB III–IV)")}
          locale={locale}
          explanation={t(
            "Top-to-bottom sequence tracing exclusions for non-Tier-1 linkage, pediatric/invalid-date/duplicate records, and component-specific eligibility rules.",
            "Alur dari atas ke bawah menelusuri eksklusi penautan non-Tier-1, usia anak/tanggal tak valid/duplikat, hingga kriteria eligibilitas tiap komponen.",
          )}
          interpretation={t(
            "All exclusions follow pre-specified data-integrity and clinical-domain rules without outcome-driven trimming.",
            "Seluruh eksklusi mengikuti aturan integritas data dan domain klinis yang ditetapkan sebelumnya tanpa pemangkasan berdasarkan luaran.",
          )}
        >
          <PopulationSelectionFlowDiagram locale={locale} />
        </FigureFrame>

        <div className="fn-two-col">
          <FigureFrame
            figureId="DIAGRAM 5"
            title={t("Analytic Population Sizes Across Development and Temporal Evaluation Windows", "Diagram Populasi Analitik Masing-Masing Komponen pada Jendela Pengembangan dan Evaluasi")}
            population={t("Components I, II, III and IPW Adult Teichholz Reference Pool", "Komponen I, II, III dan Populasi Referensi Teichholz Dewasa")}
            source={t("Final Dissertation Dataset Summary", "Ringkasan Basis Data Final Disertasi")}
            locale={locale}
            explanation={t(
              "Stacked bars show development (navy) and temporal evaluation (colored) examination counts for each component alongside the 10,404 adult Tier-1 Teichholz pool used for IPW sensitivity.",
              "Batang bertumpuk menampilkan jumlah pemeriksaan pengembangan (biru tua) dan evaluasi temporal (berwarna) pada tiap komponen bersama populasi 10.404 pemeriksaan Teichholz dewasa untuk uji sensitivitas IPW.",
            )}
            interpretation={t(
              "Biplane availability (3,978 of 10,404 adult Teichholz exams; 38.2%) is selective toward patients with lower systolic function or coronary disease, motivating explicit selection-bias sensitivity testing in Component I.",
              "Ketersediaan pengukuran Biplane (3.978 dari 10.404 pemeriksaan Teichholz dewasa; 38,2%) bersifat selektif pada pasien dengan fungsi sistolik lebih rendah atau penyakit jantung koroner sehingga melatarbelakangi uji sensitivitas bias seleksi pada Komponen I.",
            )}
          >
            <ComponentAnalyticPopulationsDiagram locale={locale} />
          </FigureFrame>

          <FigureFrame
            figureId="DIAGRAM 6"
            title={t("Cross-Component Examination Overlap Across Components I, II, and III", "Diagram Tumpang Tindih Pemeriksaan Lintas Komponen I, II, dan III")}
            population={t(
              `Union = ${formatLocaleInt(ds.cohort_overlap.union_total, locale)} examinations (${formatLocaleInt(ds.cohort_overlap_patient_level.union_patients, locale)} Tier-1 patients)`,
              `Gabungan = ${formatLocaleInt(ds.cohort_overlap.union_total, locale)} pemeriksaan (${formatLocaleInt(ds.cohort_overlap_patient_level.union_patients, locale)} pasien Tier-1)`,
            )}
            source={t("Final Dissertation Cohort Overlap Audit", "Audit Tumpang Tindih Kohort Final Disertasi")}
            locale={locale}
            explanation={t(
              "Displays exact examination-level cardinalities across Component I (n = 3,793), Component II (n = 8,732), and Component III (n = 7,061). Exactly 2,620 individual examinations appear simultaneously in all three cohorts; across repeated visits, 2,694 unique Tier-1 patients contributed at least one eligible examination to each of the three components.",
              "Menampilkan jumlah tepat pada tingkat pemeriksaan lintas Komponen I (n = 3.793), Komponen II (n = 8.732), dan Komponen III (n = 7.061). Sebanyak 2.620 pemeriksaan tunggal memenuhi syarat ketiga komponen secara bersamaan; pada tingkat pasien lintas kunjungan serial, 2.694 pasien Tier-1 menyumbangkan minimal satu pemeriksaan sah pada masing-masing komponen.",
            )}
            interpretation={t(
              "Substantial shared membership confirms that Components I–III provide three complementary analytical lenses on one shared hospital cohort rather than three independent external validation populations.",
              "Tingginya tumpang tindih keanggotaan menegaskan bahwa Komponen I–III merupakan tiga sudut pandang analitik yang saling melengkapi pada satu kohort rumah sakit yang sama, bukan tiga populasi validasi eksternal independen.",
            )}
          >
            <CohortOverlapDiagram overlap={ds.cohort_overlap} locale={locale} />
          </FigureFrame>
        </div>
      </section>

      {/* 3. Complete Baseline Cohort Characteristics Table */}
      <section id="ds-baseline" className="fn-panel">
        <h2>{t("3. Demographic, Clinical, and Echocardiographic Characteristics by Analytical Cohort", "3. Karakteristik Demografis, Klinis, dan Ekokardiografi Berdasarkan Kohort Analitik")}</h2>
        <p>
          {t(
            "Table below summarizes baseline demographics, chamber geometry, systolic and diastolic function, valvular findings, and documented diagnoses across development (2019–2024) and temporal evaluation (2025–2026) sets for all three components. Notice the systematically lower median LVEF (40–41%) and higher coronary artery disease prevalence (61.8–69.0%) in Component I compared with Components II and III (median primary LVEF 58–62%), reflecting clinical indication for Biplane Simpson measurement.",
            "Tabel berikut merangkum karakteristik demografis, geometri ruang jantung, fungsi sistolik dan diastolik, temuan katup, serta diagnosis terdokumentasi pada himpunan pengembangan (2019–2024) dan evaluasi temporal (2025–2026) ketiga komponen. Median LVEF yang lebih rendah (40–41%) dan prevalensi penyakit jantung koroner yang lebih tinggi (61,8–69,0%) pada Komponen I dibandingkan Komponen II dan III (median LVEF primer 58–62%) mencerminkan indikasi klinis pemeriksaan Biplane Simpson.",
          )}
        </p>

        {(() => {
          const cohortFootnote = t(
            "Abbreviations and units: med [IQR] = median and interquartile range; LVEF = left ventricular ejection fraction (%); WMSI = 17-segment Wall Motion Score Index (computed when ≥12 segments are validly scored); LVIDd / LVIDs = left ventricular internal end-diastolic / end-systolic diameter (mm); LVMI = hospital-recorded left ventricular mass index (g/m²); RWT = relative wall thickness (ratio); LA = left atrial anteroposterior dimension (mm); TAPSE = tricuspid annular plane systolic excursion (cm); E/e′ and E/A = mitral Doppler diastolic ratios; DT = mitral E-wave deceleration time (ms); MR / TR = documented mitral / tricuspid regurgitation grade; CAD/ACS = coronary artery disease / acute coronary syndrome; HF = heart failure; HHD/HTN = hypertensive heart disease / hypertension; AF = atrial fibrillation. Percentages for sex and valve status use known-status denominators.",
            "Singkatan dan satuan: median [IQR] = nilai tengah dan rentang antarkuartil; LVEF = fraksi ejeksi ventrikel kiri (%); WMSI = Indeks Skor Gerak Dinding 17 segmen (dihitung apabila ≥12 segmen terskor valid); LVIDd / LVIDs = diameter internal ventrikel kiri akhir diastol / akhir sistol (mm); LVMI = indeks massa ventrikel kiri tercatat rumah sakit (g/m²); RWT = ketebalan dinding relatif (rasio); LA = dimensi anteroposterior atrium kiri (mm); TAPSE = ekskursi sistolik bidang anulus trikuspid (cm); rasio E/e′ dan E/A = rasio Doppler diastolik mitral; DT = waktu deselerasi gelombang E mitral (mdtk); MR / TR = derajat regurgitasi mitral / trikuspid terdokumentasi; PJK/SKA = penyakit jantung koroner / sindrom koroner akut; HF = gagal jantung; HHD/HTN = penyakit jantung hipertensi / hipertensi; AF = fibrilasi atrium. Persentase jenis kelamin dan katup menggunakan penyebut catatan berstatus diketahui.",
          );

          const renderCohortTable = (sticky: boolean) => (
            <div className={`fn-table-scroll ${sticky ? "fn-table-scroll-sticky" : ""}`}>
              <table className="fn-table fn-table-wide">
                <thead>
                  <tr>
                    <th>{t("Clinical Characteristic", "Karakteristik Klinis")}</th>
                    <th className="fn-num">
                      {t("Comp. I Dev", "Komp. I Peng.")}
                      <span className="fn-th-sub">2019–2024</span>
                    </th>
                    <th className="fn-num">
                      {t("Comp. I Eval", "Komp. I Eval.")}
                      <span className="fn-th-sub">2025–2026</span>
                    </th>
                    <th className="fn-num">
                      {t("Comp. II Dev", "Komp. II Peng.")}
                      <span className="fn-th-sub">2019–2024</span>
                    </th>
                    <th className="fn-num">
                      {t("Comp. II Eval", "Komp. II Eval.")}
                      <span className="fn-th-sub">2025–2026</span>
                    </th>
                    <th className="fn-num">
                      {t("Comp. III Dev", "Komp. III Peng.")}
                      <span className="fn-th-sub">2019–2024</span>
                    </th>
                    <th className="fn-num">
                      {t("Comp. III Eval", "Komp. III Eval.")}
                      <span className="fn-th-sub">2025–2026</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cc.map((row) => {
                    const grp = COHORT_GROUP_BREAKS[row.characteristic];
                    return (
                      <React.Fragment key={row.characteristic}>
                        {grp && (
                          <tr className="fn-table-group-row">
                            <td colSpan={7}>
                              <span className="fn-table-group-label">{isId ? grp.id : grp.en}</span>
                            </td>
                          </tr>
                        )}
                        <tr>
                          <td><strong>{formatCohortCharacteristic(row.characteristic, locale)}</strong></td>
                          <td className="fn-num">{formatAggregateCell(row.S1_DEV, locale)}</td>
                          <td className="fn-num">{formatAggregateCell(row.S1_EVAL_1624, locale)}</td>
                          <td className="fn-num">{formatAggregateCell(row.S2_DEV, locale)}</td>
                          <td className="fn-num">{formatAggregateCell(row.S2_EVAL, locale)}</td>
                          <td className="fn-num">{formatAggregateCell(row.S3_V14_DEV, locale)}</td>
                          <td className="fn-num">{formatAggregateCell(row.S3_V14_EVAL, locale)}</td>
                        </tr>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );

          return (
            <>
              <div className="fn-table-toolbar">
                <span className="fn-table-scroll-hint">
                  {t(
                    "First column stays fixed while scrolling horizontally; all 24 baseline variables preserved.",
                    "Kolom pertama tetap tersemat saat digulir mendatar; seluruh 24 variabel dasar dipertahankan.",
                  )}
                </span>
                <button
                  type="button"
                  className="fn-viewer-btn"
                  onClick={() => setCohortExpanded(true)}
                  aria-label={t("Expand cohort characteristics table", "Perluas tabel karakteristik kohort")}
                >
                  <Expand size={13} aria-hidden="true" />
                  <span>{t("Expand Table", "Perluas Tabel")}</span>
                </button>
              </div>
              {renderCohortTable(true)}
              <p className="fn-table-footnote">{cohortFootnote}</p>
              <ExpandableTableModal
                open={cohortExpanded}
                onClose={() => setCohortExpanded(false)}
                title={t(
                  "Demographic, Clinical, and Echocardiographic Characteristics by Analytical Cohort",
                  "Karakteristik Demografis, Klinis, dan Ekokardiografi Berdasarkan Kohort Analitik",
                )}
                footnote={cohortFootnote}
                locale={locale}
              >
                {renderCohortTable(false)}
              </ExpandableTableModal>
            </>
          );
        })()}
      </section>

      {/* 4. Data Completeness, Missingness & Strict Valve Documentation */}
      <section id="ds-missing" className="fn-panel">
        <h2>{t("4. Data Completeness, Missingness Patterns, and Strict Valve Documentation", "4. Kelengkapan Data, Pola Ketidaklengkapan, dan Dokumentasi Katup Ketat")}</h2>
        <p>
          {t(
            "Routine clinical echocardiography archives exhibit informative missingness driven by clinical indication and reporting templates. Rather than silently filling missing fields with normal values, this study preserves explicit missingness semantics across regional wall-motion scoring, quantitative measurements, and all six valvular abnormalities.",
            "Arsip ekokardiografi klinis rutin memiliki pola ketidaklengkapan yang dipengaruhi oleh indikasi klinis dan templat pelaporan. Alih-alih mengisi bidang kosong secara diam-diam dengan nilai normal, penelitian ini menegakkan semantik ketidaklengkapan secara eksplisit pada skor gerak dinding regional, pengukuran kuantitatif, dan keenam jenis kelainan katup.",
          )}
        </p>

        <FigureFrame
          figureId="FIG-C2"
          title={t("Strict Documentation Status Across Six Valvular Abnormalities", "Status Dokumentasi Ketat pada Enam Jenis Kelainan Katup")}
          population={t("Complete hospital archive (N = 13,745 examinations)", "Seluruh arsip rumah sakit (N = 13.745 pemeriksaan)")}
          source={t("Final Dissertation Valve Documentation Audit (Chapter IV)", "Audit Dokumentasi Katup Final Disertasi (BAB IV)")}
          locale={locale}
          explanation={t(
            "Each horizontal bar sums to 100% of 13,745 examinations. Gray denotes explicitly documented absence; teal denotes documented positive severity grade; amber denotes non-blank unspecified entries retained as missing (never coerced to absent); red combines blank fields, ungraded positive findings, and conflicting entries.",
            "Setiap batang horizontal berjumlah 100% dari 13.745 pemeriksaan. Abu-abu menunjukkan absen terdokumentasi secara eksplisit; hijau kebiruan menunjukkan derajat positif tercatat; kuning kecokelatan menunjukkan entri tidak spesifik yang dipertahankan sebagai tidak diketahui (tidak pernah diubah menjadi absen); merah menggabungkan bidang kosong, temuan positif tak berderajat, dan entri berkonflik.",
          )}
          interpretation={t(
            "MR (97.4% known), TR (99.1% known), and PR (98.4% known) have high explicit documentation, whereas MS (33.1% unknown), AR (61.4% unknown), and AS (74.8% unknown) are heavily dominated by non-blank unspecified fields. Refusing to treat unspecified fields as confirmed absence justifies limiting the primary 14-parameter phenomapping model to MR and TR while evaluating AR and MS in a dedicated 16-parameter sensitivity cohort (n = 976).",
            "MR (97,4% diketahui), TR (99,1% diketahui), dan PR (98,4% diketahui) terdokumentasi secara jelas, sedangkan MS (33,1% tidak diketahui), AR (61,4% tidak diketahui), dan AS (74,8% tidak diketahui) didominasi entri tidak spesifik. Penolakan mengasumsikan entri tidak spesifik sebagai absen terkonfirmasi mendasari pembatasan model utama 14 parameter pada MR dan TR, sementara AR dan MS diuji pada analisis sensitivitas 16 parameter (n = 976).",
          )}
        >
          <ValveDocumentationChart data={ds.valve_documentation} locale={locale} />
        </FigureFrame>

        <div className="fn-two-col">
          <div>
            <h3>{t("Core Parameter Completeness Across 13,745 Examinations", "Kelengkapan Parameter Inti pada 13.745 Pemeriksaan")}</h3>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>{t("Echocardiographic Parameter", "Parameter Ekokardiografi")}</th>
                    <th className="fn-num">{t("Available (n)", "Tersedia (n)")}</th>
                    <th className="fn-num">{t("Missing (n)", "Hilang (n)")}</th>
                    <th className="fn-num">{t("Completeness", "Kelengkapan")}</th>
                  </tr>
                </thead>
                <tbody>
                  {ds.variable_completeness.map((v) => (
                    <tr key={v.variable}>
                      <td>{getClinicalParamLabel(v.variable, locale, { short: true, includeUnit: true })}</td>
                      <td className="fn-num">{formatLocaleInt(v.available_n, locale)}</td>
                      <td className="fn-num">{formatLocaleInt(v.missing_n, locale)}</td>
                      <td className="fn-num">{formatLocaleNumber(v.available_pct, locale, 1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3>{t("17-Segment Regional Wall-Motion Completeness", "Kelengkapan Skor Gerak Dinding 17 Segmen")}</h3>
            <p style={{ fontSize: 13.5 }}>
              {t(
                "Wall Motion Score Index (WMSI) and spatial dispersion are computed strictly when at least 12 of 17 segments carry valid scores (1–5 scale). Examinations with 1–11 segments are retained as missing so incomplete studies never produce artificially normal scores.",
                "Indeks Skor Gerak Dinding (WMSI) dan dispersi spasial hanya dihitung apabila sekurang-kurangnya 12 dari 17 segmen memiliki skor valid (skala 1–5). Pemeriksaan dengan 1–11 segmen dipertahankan hilang agar tidak menghasilkan nilai normal semu.",
              )}
            </p>
            <div className="fn-table-scroll">
              <table className="fn-table">
                <thead>
                  <tr>
                    <th>{t("17-Segment Completeness Category", "Kategori Kelengkapan 17 Segmen")}</th>
                    <th className="fn-num">n</th>
                    <th className="fn-num">%</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [t("All 17 segments complete (valid WMSI)", "Seluruh 17 segmen lengkap (WMSI valid)"), wmsiBands["17_complete"]],
                    [t("12–16 segments partial (valid WMSI)", "12–16 segmen parsial (WMSI valid)"), wmsiBands["12_to_16_partial"]],
                    [t("1–11 segments insufficient (WMSI retained missing)", "1–11 segmen tidak memadai (WMSI hilang)"), wmsiBands["1_to_11_insufficient"]],
                    [t("0 segments recorded (missing)", "0 segmen tercatat (hilang)"), wmsiBands["0_none"]],
                  ].map(([lbl, cnt]) => (
                    <tr key={String(lbl)}>
                      <td>{lbl}</td>
                      <td className="fn-num">{formatLocaleInt(Number(cnt), locale)}</td>
                      <td className="fn-num">{formatLocaleNumber((Number(cnt) * 100) / ds.total_examinations, locale, 2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Representativeness & Source Data Limitations */}
      <section id="ds-limits" className="fn-panel">
        <h2>{t("5. Representativeness and Source-Data Limitations", "5. Keterbatasan Representativitas dan Data Sumber")}</h2>
        <ul>
          <li>
            <strong>{t("Single-Center Tertiary Referral Setting:", "Layanan Rujukan Tersier Satu Pusat:")}</strong>{" "}
            {t(
              "All examinations originate from one provincial referral hospital in Aceh, Indonesia. Case mix, operator conventions, and ultrasound equipment profiles may differ in external institutions. The 2025–2026 temporal cohort constitutes internal temporal evaluation rather than independent external validation.",
              "Seluruh pemeriksaan berasal dari satu rumah sakit rujukan provinsi di Aceh, Indonesia. Spektrum kasus, kebiasaan operator, dan perangkat ekokardiografi dapat berbeda pada institusi lain. Kohort 2025–2026 merupakan evaluasi temporal internal, bukan validasi eksternal independen.",
            )}
          </li>
          <li>
            <strong>{t("Absence of Raw Anthropometry and PISA Hydrodynamics:", "Ketiadaan Antropometri Mentah dan Hidrodinamika PISA:")}</strong>{" "}
            {t(
              "Patient height, weight, body surface area, and raw PISA flow-convergence measurements (radius, aliasing velocity, velocity-time integral) are absent from the source database. Workstation-recorded LVMI values are used after physiological quality checks, and recorded EROA (n = 1,739) and regurgitant volume (n = 1,497) are restricted to quantitative discordance sensitivity analyses.",
              "Data tinggi badan, berat badan, luas permukaan tubuh, serta parameter hidrodinamika PISA mentah (radius, kecepatan aliasing, integral kecepatan-waktu) tidak tersedia dalam arsip sumber. Nilai LVMI tercatat dari mesin ekokardiografi digunakan setelah kendali rentang fisiologis, sedangkan EROA (n = 1.739) dan volume regurgitasi (n = 1.497) dibatasi pada analisis sensitivitas ketidakselarasan.",
            )}
          </li>
          <li>
            <strong>{t("Clinical Selection in Biplane Acquisition:", "Seleksi Klinis pada Akuisisi Biplane:")}</strong>{" "}
            {t(
              "Biplane Simpson LVEF was acquired in 38.2% of adult Teichholz examinations, preferentially among patients with reduced systolic function or ischemic heart disease. Potential selection bias is explicitly examined through diagnostic inverse probability weighting sensitivity analysis.",
              "Pengukuran LVEF Biplane Simpson tersedia pada 38,2% pemeriksaan Teichholz dewasa, terutama pada pasien dengan penurunan fungsi sistolik atau penyakit jantung koroner. Potensi bias seleksi dievaluasi secara eksplisit melalui analisis sensitivitas pembobotan probabilitas terbalik.",
            )}
          </li>
        </ul>
      </section>
    </article>
  );
}
