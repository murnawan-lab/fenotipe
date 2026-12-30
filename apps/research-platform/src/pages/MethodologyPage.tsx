import React, { useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { FigureFrame, KaTeXBlock, PageToc, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import {
  Aha17SegmentStandardDiagram,
  FactorAnalysisMethodDiagram,
  LvefCalibrationMethodDiagram,
  RegionalMechanicsMrConceptDiagram,
} from "@fenotipe/visualization";

export function MethodologyPage() {
  const { locale, t } = useI18n();
  const [audienceMode, setAudienceMode] = useState<"clinician" | "reviewer">("clinician");

  const tocItems = [
    { id: "m-overview", label: t("1. Methodological Design", "1. Rancangan Metodologis") },
    { id: "m-contrasts", label: t("2. Key Conceptual Distinctions", "2. Pembedaan Konsep Kunci") },
    { id: "m-methods", label: t("3. Three Analytical Methods", "3. Tiga Metode Analisis") },
    { id: "m-equations", label: t("4. Mathematical Formulations", "4. Persamaan Matematis") },
  ];

  const contrasts = [
    {
      title: t("Supervised vs Unsupervised Learning", "Pembelajaran Terawasi vs Tidak Terawasi"),
      body: t(
        "Components I and II use supervised learning because an explicit reference target exists (Biplane Simpson LVEF or documented MR ≥ 3). Component III uses unsupervised exploratory factor analysis without any outcome label to uncover latent structural axes across 14 echocardiographic indicators.",
        "Komponen I dan II menerapkan pembelajaran terawasi karena memiliki target referensi eksplisit (LVEF Biplane Simpson atau derajat MR ≥ 3 terdokumentasi). Komponen III menggunakan analisis faktor eksploratori tidak terawasi tanpa label luaran untuk mengidentifikasi dimensi struktural laten dari 14 parameter ekokardiografi.",
      ),
    },
    {
      title: t("Regression vs Classification", "Regresi vs Klasifikasi"),
      body: t(
        "Regression estimates a continuous numerical quantity (calibrated LVEF in percentage points), whereas classification estimates the probability of belonging to a binary clinical category (Biplane LVEF < 40% or documented MR ≥ 3).",
        "Regresi mengestimasi besaran numerik kontinu (LVEF terkalibrasi dalam persen), sedangkan klasifikasi mengestimasi probabilitas keanggotaan kategori klinis biner (LVEF Biplane < 40% atau MR ≥ 3 terdokumentasi).",
      ),
    },
    {
      title: t("Measurement Calibration vs Probability Calibration", "Kalibrasi Pengukuran vs Kalibrasi Probabilitas"),
      body: t(
        "Measurement calibration adjusts a systematic discrepancy between two imaging methods (Teichholz toward Biplane Simpson). Probability calibration evaluates whether a classifier's predicted probability (for example 20%) aligns with the observed event proportion in that risk stratum.",
        "Kalibrasi pengukuran menyesuaikan ketidakselarasan sistematis antara dua metode pengukuran (Teichholz menuju Biplane Simpson). Kalibrasi probabilitas menilai apakah probabilitas keluaran model klasifikasi (misalnya 20%) sesuai dengan proporsi kejadian aktual pada strata tersebut.",
      ),
    },
    {
      title: t("Discrimination vs Calibration", "Diskriminasi vs Kalibrasi Model"),
      body: t(
        "Discrimination (AUROC and AUPRC) measures how well a model separates positive from negative examinations by rank order. Calibration (Brier score, expected calibration error, and calibration slope) measures how accurate the numerical probability magnitudes are.",
        "Diskriminasi (AUROC dan AUPRC) mengukur kemampuan model membedakan pemeriksaan positif dan negatif berdasarkan urutan peringkat. Kalibrasi (skor Brier, galat kalibrasi harapan, dan kemiringan kalibrasi) mengukur ketepatan besaran angka probabilitasnya.",
      ),
    },
    {
      title: t("Association Analysis vs Prediction Modeling", "Analisis Asosiasi vs Pemodelan Prediksi"),
      body: t(
        "Adjusted odds ratios in Component II quantify cross-sectional statistical association between individual regional segments and MR ≥ 3 after adjusting for confounders, whereas the multidomain classifier evaluates combined discrimination. Neither establishes causality or future event prediction.",
        "Rasio peluang tersesuaikan (OR) pada Komponen II mengukur asosiasi statistik lintas-seksional antara segmen regional dan MR ≥ 3 setelah penyesuaian kovariat, sedangkan model multidomain menilai diskriminasi gabungan. Keduanya tidak membuktikan hubungan kausal maupun prediksi kejadian masa depan.",
      ),
    },
    {
      title: t("Factor Analysis vs Clustering", "Analisis Faktor vs Klasterisasi"),
      body: t(
        "Factor analysis models continuous underlying dimensions shared across correlated clinical measurements, preserving smooth physiological gradients. Clustering forces observations into discrete subgroups, which is inappropriate when clustering tendency is weak.",
        "Analisis faktor memodelkan dimensi kontinu yang mendasari korelasi antarparameter klinis sehingga mempertahankan gradasi fisiologis yang halus. Klasterisasi membagi pengamatan ke kelompok diskrit yang kurang tepat ketika kecenderungan pengelompokan lemah.",
      ),
    },
    {
      title: t("Internal Temporal Evaluation vs External Validation", "Validasi Internal Temporal vs Validasi Eksternal"),
      body: t(
        "Evaluating 2019–2024 models on 2025–2026 patients from the same hospital tests temporal stability within one institution. External validation requires independent cohorts from different hospitals, operators, and imaging vendors.",
        "Menguji model 2019–2024 pada pasien baru periode 2025–2026 di rumah sakit yang sama menguji ketahanan temporal satu pusat. Validasi eksternal mensyaratkan kohort independen dari rumah sakit, operator, dan perangkat berbeda.",
      ),
    },
    {
      title: t("Statistical Significance vs Clinical Interpretation", "Signifikansi Statistik vs Interpretasi Klinis"),
      body: t(
        "A statistically significant reduction in mean error (−0.78 percentage points) or an adjusted odds ratio does not automatically mean clinical sufficiency. Residual limits of agreement (15.59 pp) and non-causal cross-sectional boundaries determine actual clinical applicability.",
        "Penurunan galat rerata yang signifikan secara statistik (−0,78 poin persen) atau rasio peluang yang bermakna tidak otomatis berarti memadai untuk keputusan klinis individual. Lebar batas kesepakatan residual (15,59 pp) dan sifat potong-lintang menentukan batas penerapan klinisnya.",
      ),
    },
  ];

  const equations = [
    {
      num: "(3.1)",
      title: t("Teichholz Ellipsoid Volume Approximation", "Aproksimasi Volume Elipsoid Teichholz"),
      tex: String.raw`V = \frac{7.0}{2.4 + D} D^3`,
      symbols: t("V: estimated LV volume (mL); D: linear internal LV diameter (cm).", "V: estimasi volume ventrikel kiri (mL); D: diameter internal linear ventrikel kiri (cm)."),
      clinician: t(
        "Converts a single basal linear LV diameter into volume under the assumption of a symmetric ellipsoid chamber. Accurate when contraction is uniform, but systematically biased when apical or mid-ventricular walls are akinetic.",
        "Mengonversi satu diameter linear basal menjadi volume dengan asumsi rongga elipsoid simetris. Cukup akurat saat kontraksi seragam, tetapi bias sistematis ketika dinding tengah atau apikal mengalami akinesia.",
      ),
      reviewer: t(
        "Used exclusively to audit formula consistency between recorded Teichholz LVEF and linear diameters (189 formula-discordant records flagged; subgroup sensitivity confirms calibration gain persists).",
        "Digunakan khusus untuk mengaudit konsistensi matematis antara nilai LVEF Teichholz tercatat dan diameter linear (189 catatan diskordan >10 pp diidentifikasi dan diuji dalam analisis sensitivitas).",
      ),
    },
    {
      num: "(3.2)",
      title: t("Left Ventricular Ejection Fraction (LVEF)", "Fraksi Ejeksi Ventrikel Kiri (LVEF)"),
      tex: String.raw`\mathrm{LVEF} = \frac{V_{\mathrm{ED}} - V_{\mathrm{ES}}}{V_{\mathrm{ED}}} \times 100\%`,
      symbols: t("V_ED: end-diastolic volume (mL); V_ES: end-systolic volume (mL).", "V_ED: volume akhir diastol (mL); V_ES: volume akhir sistol (mL)."),
      clinician: t(
        "Percentage of end-diastolic blood volume ejected during systole. In Component I, Biplane Simpson LVEF serves as the volumetric clinical comparator rather than an error-free biological gold standard.",
        "Persentase volume darah akhir diastol yang dipompa saat sistol. Pada Komponen I, metode Biplane Simpson berperan sebagai pembanding klinis volumetrik, bukan baku emas biologis tanpa galat.",
      ),
      reviewer: t(
        "Defines the continuous target (Biplane LVEF %) and companion binary endpoint (Biplane LVEF < 40%) in Component I temporal evaluation.",
        "Menjadi target regresi kontinu (LVEF Biplane %) serta target klasifikasi biner pendamping (LVEF Biplane < 40%) pada evaluasi temporal Komponen I.",
      ),
    },
    {
      num: "(3.3)",
      title: t("Devereux Cube LV Mass and Indexed LV Mass (Theoretical Reference)", "Massa Ventrikel Kiri Kubus Devereux dan LVMI (Referensi Teoretis)"),
      tex: String.raw`\mathrm{LVM} = 0.8\left[1.04\left((\mathrm{LVIDd}+\mathrm{IVSd}+\mathrm{LVPWd})^3 - \mathrm{LVIDd}^3\right)\right] + 0.6,\quad \mathrm{LVMI} = \frac{\mathrm{LVM}}{\mathrm{BSA}}`,
      symbols: t("LVIDd, IVSd, LVPWd: end-diastolic LV dimensions (cm); BSA: body surface area (m²).", "LVIDd, IVSd, LVPWd: dimensi ventrikel kiri akhir diastol (cm); BSA: luas permukaan tubuh (m²)."),
      clinician: t(
        "Standard theoretical equation for left ventricular mass indexed to body surface area (g/m²). Because raw height and weight were absent from the hospital archive, workstation-recorded LVMI values were used after physiological range verification.",
        "Persamaan referensi standar massa ventrikel kiri terindeks luas permukaan tubuh (g/m²). Karena tinggi dan berat badan mentah tidak tercatat pada arsip rumah sakit, nilai LVMI dari mesin ekokardiografi digunakan setelah verifikasi rentang fisiologis.",
      ),
      reviewer: t(
        "Explicit transparency boundary: theoretical formula and extraction fidelity were verified, whereas raw anthropometric BSA recalculation could not be independently performed.",
        "Batas transparansi eksplisit: rumus teoretis dan ketepatan ekstraksi terverifikasi, sementara perhitungan ulang BSA dari antropometri mentah tidak dapat dilakukan secara independen.",
      ),
    },
    {
      num: "(3.4)",
      title: t("Relative Wall Thickness (RWT)", "Ketebalan Dinding Relatif (RWT)"),
      tex: String.raw`\mathrm{RWT} = \frac{2 \times \mathrm{LVPWd}}{\mathrm{LVIDd}}`,
      symbols: t("LVPWd: posterior wall thickness in diastole (mm); LVIDd: LV internal end-diastolic diameter (mm).", "LVPWd: ketebalan dinding posterior diastolik (mm); LVIDd: diameter internal ventrikel kiri akhir diastol (mm)."),
      clinician: t(
        "Dimensionless geometric ratio distinguishing concentric wall thickening (high RWT) from eccentric chamber dilation (low RWT); serves as the clinical anchor for Factor 3.",
        "Rasio geometris tanpa satuan yang membedakan penebalan dinding konsentrik (RWT tinggi) dari dilatasi rongga eksentrik (RWT rendah); menjadi jangkar klinis Faktor 3.",
      ),
      reviewer: t(
        "Workstation-recorded RWT retained after physiological bounds filtering (0.10–1.50) without silently overwriting source entries.",
        "Nilai RWT tercatat dipertahankan setelah penyaringan batas fisiologis (0,10–1,50) tanpa menimpa data sumber secara diam-diam.",
      ),
    },
    {
      num: "(3.5a)",
      title: t("Wall Motion Score Index (17-Segment Mean)", "Indeks Skor Gerak Dinding (Rerata 17 Segmen)"),
      tex: String.raw`\mathrm{WMSI} = \frac{1}{M}\sum_{j=1}^{M} s_j,\quad M \ge 12`,
      symbols: t("s_j: wall-motion score of segment j (1 = normal to 5 = aneurysmal); M: count of validly visualized segments (minimum 12).", "s_j: skor gerak dinding segmen ke-j (1 = normal hingga 5 = aneurismal); M: jumlah segmen tervisualisasi valid (minimal 12)."),
      clinician: t(
        "Summarizes global regional wall-motion burden across the 17 myocardial segments. Requiring at least 12 valid segments prevents incomplete scans from appearing falsely normal.",
        "Merangkum beban gangguan gerak dinding regional lintas 17 segmen miokardium. Persyaratan minimal 12 segmen valid mencegah pemeriksaan yang tidak lengkap tampak normal secara keliru.",
      ),
      reviewer: t(
        "Enforced consistently across all analytical cohorts; sensitivity capping aneurysmal score 5 to 4 confirmed stability across the 28 affected examinations.",
        "Ditegakkan seragam pada seluruh kohort analitik; uji sensitivitas pembatasan skor 5 menjadi 4 mengonfirmasi kestabilan hasil pada 28 pemeriksaan terkait.",
      ),
    },
    {
      num: "(3.5b)",
      title: t("Spatial Wall-Motion Dispersion", "Dispersi Spasial Gerak Dinding"),
      tex: String.raw`\sigma_{\mathrm{WMSI}} = \sqrt{\frac{1}{M}\sum_{j=1}^{M} \left(s_j - \mathrm{WMSI}\right)^2},\quad M \ge 12`,
      symbols: t("σ_WMSI: population standard deviation of observed segment scores; M: count of valid segments.", "σ_WMSI: simpangan baku populasi skor segmen teramati; M: jumlah segmen valid."),
      clinician: t(
        "Quantifies regional unevenness of contraction across observed myocardial walls: equals zero when all segments move identically and rises when focal akinesis coexists with normokinetic walls.",
        "Mengukur ketidakseragaman kontraktilitas antarsegmen miokardium teramati: bernilai nol bila seluruh segmen bergerak seragam dan meningkat ketika akinesia fokal berdampingan dengan segmen normokinetik.",
      ),
      reviewer: t(
        "Uses denominator M (population convention) because it describes observed spatial heterogeneity of a given heart's visualized segments rather than inferential sampling variance.",
        "Menggunakan penyebut M (konvensi simpangan baku populasi) karena menggambarkan heterogenitas spasial aktual segmen teramati pada jantung tertentu, bukan varians penyampelan.",
      ),
    },
    {
      num: "(3.8)",
      title: t("Component I — Ridge Regression Calibration Objective", "Komponen I — Fungsi Objektif Kalibrasi Regresi Ridge"),
      tex: String.raw`\hat{\boldsymbol{\beta}}_{\mathrm{Ridge}} = \arg\min_{\boldsymbol{\beta}} \left[ \sum_{i=1}^{n} \left(y_i - \beta_0 - \mathbf{x}_i^\top \boldsymbol{\beta}\right)^2 + \alpha \sum_{j=1}^{p} \beta_j^2 \right]`,
      symbols: t("y_i: Biplane Simpson comparator LVEF (%); x_i: 14 standardized geometry & regional mechanics predictors; α = 1.0: L2 shrinkage penalty.", "y_i: LVEF pembanding Biplane Simpson (%); x_i: 14 prediktor geometri dan mekanika regional terstandar; α = 1,0: penalti penyusutan L2."),
      clinician: t(
        "Adjusts Teichholz LVEF using ventricular dimensions and regional wall-motion indices while gently shrinking correlated coefficients (α = 1.0) so estimates remain stable and transparent.",
        "Menyesuaikan nilai LVEF Teichholz menggunakan dimensi ventrikel dan indeks gerak dinding regional dengan penalti penyusutan kuadrat (α = 1,0) agar koefisien tetap stabil di tengah korelasi antarvariabel.",
      ),
      reviewer: t(
        "Penalty α = 1.0 was selected via patient-grouped 5×3 nested cross-validation on the development cohort (n = 2,169). All median imputers and standard scalers were fitted strictly inside training folds.",
        "Penalti α = 1,0 dipilih melalui validasi silang tersarang 5×3 berbasis pasien pada kohort pengembangan (n = 2.169) dengan imputasi median dan pembakuan skor-z yang dihitung khusus pada lipatan latih.",
      ),
    },
    {
      num: "(3.9)",
      title: t("Components I & II — L2-Regularized Logistic Regression", "Komponen I & II — Regresi Logistik Regularisasi L2"),
      tex: String.raw`\hat{\boldsymbol{\beta}}_{L2} = \arg\min_{\boldsymbol{\beta}} \left[ -C \sum_{i=1}^{n} \left(y_i \ln p_i + (1-y_i)\ln(1-p_i)\right) + \frac{1}{2}\sum_{j=1}^{p}\beta_j^2 \right],\quad p_i = \frac{1}{1 + e^{-(\beta_0 + \mathbf{x}_i^\top \boldsymbol{\beta})}}`,
      symbols: t("p_i: estimated event probability; C: inverse L2 regularization strength (3.0 in Component I; 0.03 in Component II); β: standardized log-odds coefficients.", "p_i: estimasi probabilitas kejadian; C: kekuatan invers regularisasi L2 (3,0 pada Komponen I; 0,03 pada Komponen II); β: koefisien log-odds terstandar."),
      clinician: t(
        "Generates calibrated probabilities for Biplane LVEF < 40% (Component I; threshold 0.5162) and cross-sectional documented MR ≥ 3 (Component II; threshold 0.0458) using zero mitral-regurgitation-defining variables.",
        "Menghasilkan probabilitas terkalibrasi untuk LVEF Biplane < 40% (Komponen I; ambang 0,5162) dan MR ≥ 3 terdokumentasi lintas-seksional (Komponen II; ambang 0,0458) tanpa memasukkan variabel pendefinisi MR.",
      ),
      reviewer: t(
        "Operating thresholds were frozen from development out-of-fold Youden optimization before temporal evaluation. Multiplicity in separate regional regressions was controlled with Benjamini–Hochberg FDR.",
        "Ambang klasifikasi dibekukan dari optimasi Youden out-of-fold pengembangan sebelum evaluasi temporal. Multiplisitas pada regresi regional terpisah dikendalikan dengan Benjamini–Hochberg FDR.",
      ),
    },
    {
      num: "(3.18)",
      title: t("Component III — Oriented Four-Factor Posterior Mean Score", "Komponen III — Skor Rata-Rata Posterior Empat Faktor Terorientasi"),
      tex: String.raw`\mathbf{Z} = \left(\mathbf{X}_s - \mathbf{1}\bar{\mathbf{x}}_s^\top\right)\mathbf{\Psi}^{-1}\mathbf{L}_0\left(\mathbf{I}_k + \mathbf{L}_0^\top\mathbf{\Psi}^{-1}\mathbf{L}_0\right)^{-1}\mathbf{P}\mathbf{S}`,
      symbols: t("X_s: standardized 14-parameter vector; L_0: Varimax loading matrix (14×4); Ψ: diagonal unique-variance matrix; P, S: clinical orientation permutation and sign matrices.", "X_s: vektor 14 parameter terstandar; L_0: matriks muatan Varimax (14×4); Ψ: matriks varians unik diagonal; P, S: matriks permutasi dan tanda orientasi klinis."),
      clinician: t(
        "Maps 14 complete echocardiographic measurements onto four continuous clinical coordinates (F1–F4), oriented so higher positive values consistently correspond to greater systolic, dilation, concentric, or valvular/filling burden.",
        "Memetakan 14 parameter ekokardiografi lengkap ke empat koordinat klinis kontinu (F1–F4) yang diorientasikan sehingga nilai lebih positif secara konsisten mencerminkan beban sistolik, dilatasi, remodeling konsentrik, atau beban katup dan pengisian yang lebih besar.",
      ),
      reviewer: t(
        "Implements the exact maximum-likelihood FactorAnalysis posterior mean transformation strictly on complete cases (zero silent imputation), avoiding heuristic sum-score approximations.",
        "Mengimplementasikan transformasi rata-rata posterior analisis faktor secara eksak khusus pada kasus lengkap tanpa imputasi senyap, menghindari pendekatan penjumlahan muatan kasar.",
      ),
    },
    {
      num: "(3.19)",
      title: t("Tucker Congruence Coefficient (Factor Reproducibility)", "Koefisien Kongruensi Tucker (Reproduksibilitas Faktor)"),
      tex: String.raw`\phi(\mathbf{l}_a, \mathbf{l}_b) = \frac{\sum_{j=1}^{p} l_{ja} l_{jb}}{\sqrt{\left(\sum_{j=1}^{p} l_{ja}^2\right)\left(\sum_{j=1}^{p} l_{jb}^2\right)}}`,
      symbols: t("l_a, l_b: factor loading vectors compared across bootstrap resamples, time periods, or variable subsets.", "l_a, l_b: vektor muatan faktor yang dibandingkan lintas ulangan bootstrap, periode waktu, atau himpunan variabel."),
      clinician: t(
        "Quantifies structural equivalence of a factor across time or subsamples: φ ≥ 0.95 indicates virtual factor equivalence; 0.85–0.94 indicates fair similarity.",
        "Mengukur kesetaraan struktur faktor lintas waktu atau subsampel: φ ≥ 0,95 menunjukkan kesetaraan sangat kuat; 0,85–0,94 menunjukkan kemiripan cukup baik.",
      ),
      reviewer: t(
        "Evaluated across 50 development bootstraps, internal early-versus-late splits (2019–2022 vs 2023–2024), temporal evaluation (2025–2026), and 12/14/16-parameter sensitivity analyses.",
        "Dievaluasi pada 50 ulangan bootstrap pengembangan, pemisahan internal awal-akhir (2019–2022 dibanding 2023–2024), evaluasi temporal (2025–2026), serta sensitivitas 12, 14, dan 16 parameter.",
      ),
    },
  ];

  return (
    <article>
      <SectionHeader
        code={t("SECTION D · RESEARCH METHODOLOGY", "BAGIAN D · METODOLOGI PENELITIAN")}
        title={t("Analytical Strategy, Conceptual Distinctions, Preprocessing Safeguards, and Mathematical Formulations", "Strategi Analisis, Pembedaan Konsep Kunci, Pengamanan Prapemrosesan, dan Formulasi Matematis")}
        subtitle={t(
          "Written for both cardiovascular clinicians and computational reviewers. Machine learning is applied strictly as an analytical instrument serving clearly defined clinical research questions.",
          "Disusun agar mudah dipahami oleh dokter spesialis kardiovaskular maupun penelaah komputasional. Machine learning digunakan murni sebagai instrumen analitik untuk menjawab pertanyaan penelitian klinis.",
        )}
      />

      <PageToc items={tocItems} label={t("In this section", "Daftar isi bagian ini")} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--slate-700)" }}>
          {t("Explanation Depth:", "Kedalaman Penjelasan:")}
        </span>
        <button
          type="button"
          className={audienceMode === "clinician" ? "fn-btn-primary" : "fn-btn-outline"}
          onClick={() => setAudienceMode("clinician")}
        >
          {t("Clinical Explanation", "Penjelasan Klinis")}
        </button>
        <button
          type="button"
          className={audienceMode === "reviewer" ? "fn-btn-primary" : "fn-btn-outline"}
          onClick={() => setAudienceMode("reviewer")}
        >
          {t("Methodological & Statistical Detail", "Rincian Metodologis & Statistik")}
        </button>
      </div>

      {/* 1. Overall Design & Preprocessing Safeguards */}
      <section id="m-overview" className="fn-panel">
        <h2>{t("1. Research Design, Preprocessing Safeguards, and Statistical Inference", "1. Rancangan Penelitian, Pengamanan Prapemrosesan, dan Inferensi Statistik")}</h2>
        <div className="fn-two-col">
          <div>
            <h3>{t("Patient-Disjoint Temporal Evaluation Strategy", "Strategi Evaluasi Temporal Terpisah-Pasien")}</h3>
            <p>
              {audienceMode === "clinician"
                ? t(
                    "To reflect realistic prospective use honestly, all model parameters, medians, scaling factors, and classification thresholds were learned exclusively from earlier hospital examinations (2019–2024) and then evaluated once on later examinations (2025–2026) from separate patients. No patient's repeated scans were split across training and evaluation.",
                    "Agar mencerminkan penerapan prospektif secara jujur, seluruh parameter model, nilai median imputasi, faktor pembakuan, dan ambang klasifikasi ditetapkan khusus pada pemeriksaan periode awal (2019–2024), lalu dievaluasi satu kali pada pemeriksaan periode lanjutan (2025–2026) dari entitas pasien yang terpisah.",
                  )
                : t(
                    "All imputers (training-fold median), z-score scalers, regularization hyperparameters (patient-grouped 5×3 nested cross-validation), and out-of-fold Youden decision thresholds were frozen on 2019–2024 development sets prior to single-pass evaluation on 2025–2026 cohorts. Component I additionally verified performance on 1,559 examinations from 1,445 genuinely new patients with zero pre-2025 echocardiograms.",
                    "Seluruh imputasi median, pembakuan skor-z, pemilihan hiperparameter (validasi silang tersarang 5×3 berbasis pasien), dan ambang Youden dibekukan pada data pengembangan 2019–2024 sebelum evaluasi satu tahap pada kohort 2025–2026. Komponen I menambahkan uji sensitivitas pada 1.559 pemeriksaan dari 1.445 pasien baru murni tanpa riwayat ekokardiografi pra-2025.",
                  )}
            </p>
          </div>
          <div>
            <h3>{t("Data Quality, Missingness, and Uncertainty Estimation", "Mutu Data, Data Hilang, dan Estimasi Ketidakpastian")}</h3>
            <ul>
              <li>
                <strong>{t("Unit & Physiological Bounds:", "Harmonisasi Satuan & Batas Fisiologis:")}</strong>{" "}
                {t(
                  "Unit discrepancies (centimeter-to-millimeter chamber dimensions, millimeter-to-centimeter TAPSE, decimal-to-percentage LVEF) were harmonized with a physiological guard enforcing LVIDs < LVIDd; impossible values were retained as missing.",
                  "Ketidaksesuaian satuan (cm ke mm pada dimensi ruang, mm ke cm pada TAPSE, fraksi desimal ke persen pada LVEF) diselaraskan dengan penjaga fisiologis LVIDs < LVIDd; nilai di luar rentang fisiologis dipertahankan hilang.",
                )}
              </li>
              <li>
                <strong>{t("Uncertainty & Multiplicity:", "Ketidakpastian & Kendali Multiplisitas:")}</strong>{" "}
                {t(
                  "Confidence intervals and paired model comparisons used 1,000 patient-clustered bootstrap resamples (empirical two-sided resolution 0.002; zero opposite-tail resamples are reported explicitly without extrapolating smaller p-values). Regional tests applied Benjamini–Hochberg false discovery rate adjustment, and cumulative MR slope heterogeneity used clustered robust Wald chi-square tests.",
                  "Interval kepercayaan dan uji perbandingan model berpasangan menggunakan 1.000 ulangan bootstrap tertumpuk pasien (resolusi empiris dua arah 0,002; nol ulangan pada ekor berlawanan dilaporkan secara transparan tanpa ekstrapolasi nilai p lebih kecil). Uji asosiasi regional menerapkan koreksi Benjamini–Hochberg FDR, sedangkan uji kemiringan kumulatif MR menggunakan uji Wald chi-square robust tertumpuk.",
                )}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Eight Conceptual Distinctions */}
      <section id="m-contrasts" className="fn-panel">
        <h2>{t("2. Essential Methodological and Clinical Distinctions", "2. Pembedaan Konsep Metodologis dan Klinis Utama")}</h2>
        <p>
          {t(
            "To support clear interpretation by clinicians and doctoral examiners, eight foundational concepts are distinguished explicitly throughout this portal:",
            "Untuk memastikan kesamaan pemahaman antara klinisi, peneliti, dan penguji disertasi, delapan konsep metodologis utama dibedakan secara tegas:",
          )}
        </p>
        <div className="fn-contrast-grid">
          {contrasts.map((c) => (
            <div key={c.title} className="fn-contrast-card">
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Three Analytical Methods + Diagrams 7, 8, 9, 10 */}
      <section id="m-methods" className="fn-panel">
        <h2>{t("3. Methodological Architecture of the Three Analytical Components", "3. Arsitektur Metodologis Ketiga Komponen Analisis")}</h2>

        <FigureFrame
          figureId="DIAGRAM 7"
          title={t("Component I Methodology: Multivariable LVEF Calibration Pipeline", "Diagram Metodologi Komponen I: Alur Kalibrasi LVEF Multivariabel")}
          population={t("Paired Teichholz–Biplane adult cohort (2,169 dev / 1,624 temporal eval)", "Kohort dewasa berpasangan Teichholz–Biplane (2.169 dev / 1.624 eval temporal)")}
          source={t("Doctoral Dissertation Methodology (Chapter III)", "Metodologi Disertasi Doktoral (BAB III)")}
          locale={locale}
          explanation={t(
            "Fourteen demographic, geometric, and 17-segment regional wall-motion parameters pass through fold-isolated median imputation and z-score standardization into Ridge regression (continuous LVEF) and L2 logistic regression (probability of Biplane LVEF < 40%).",
            "Empat belas parameter demografi, geometri, dan gerak dinding 17 segmen diproses melalui imputasi median dan pembakuan skor-z yang terisolasi pada data latih menuju regresi Ridge (LVEF kontinu) dan regresi logistik L2 (probabilitas LVEF Biplane < 40%).",
          )}
          interpretation={t(
            "Linear regularization prevents overfitting among correlated chamber dimensions while preserving direct clinical interpretability of every parameter's contribution.",
            "Regularisasi linier mencegah overfitting antarparameter dimensi ruang yang saling berkorelasi sekaligus mempertahankan keterbacaan klinis setiap koefisien.",
          )}
        >
          <LvefCalibrationMethodDiagram locale={locale} />
        </FigureFrame>

        <FigureFrame
          figureId="DIAGRAM 8"
          title={t("AHA/ASE 17-Segment Left Ventricular Segmentation Standard Used in This Study", "Diagram Segmentasi 17 Segmen Ventrikel Kiri Standar AHA/ASE yang Digunakan dalam Penelitian")}
          population={t("Standard anatomical mapping for regional wall-motion indices", "Pemetaan anatomis standar untuk indeks gerak dinding regional")}
          source={t("Cerqueira et al. AHA/ASE 17-Segment Standard; Dissertation Chapter III", "Standar 17 Segmen AHA/ASE Cerqueira dkk.; BAB III Disertasi")}
          locale={locale}
          explanation={t(
            "Concentric rings move from basal (outer, segments 1–6) through mid-ventricular (segments 7–12) and apical (segments 13–16) to the apical cap (segment 17). Colors indicate canonical coronary territories (LAD, RCA, LCx); blue borders highlight the basal parasternal long-axis pair (segments 2 and 5); amber borders highlight the posteromedial-supporting wall segments (segments 4, 5, 10, and 11).",
            "Cincin konsentris bergerak dari tingkat basal (luar, segmen 1–6), tengah (segmen 7–12), apikal (segmen 13–16), hingga apeks (segmen 17). Warna menandai teritori koroner kanonis (LAD, RCA, LCx); garis biru menyoroti pasangan bidang basal parasternal sumbu panjang (segmen 2 dan 5); garis kuning menyoroti segmen dinding penyangga posteromedial (segmen 4, 5, 10, dan 11).",
          )}
          interpretation={t(
            "This anatomical mapping explains both why mid/apical LAD dysfunction distorts basal Teichholz LVEF (Component I) and how inferior/inferolateral segments relate to mitral apparatus geometry (Component II).",
            "Pemetaan anatomis ini menjelaskan mengapa disfungsi apikal/tengah pada teritori LAD mendistorsi LVEF Teichholz basal (Komponen I) sekaligus bagaimana segmen inferior dan inferolateral berkaitan dengan geometri aparatus mitral (Komponen II).",
          )}
        >
          <Aha17SegmentStandardDiagram locale={locale} />
        </FigureFrame>

        <FigureFrame
          figureId="DIAGRAM 9"
          title={t("Component II Conceptual Map: Multidomain Characterization and Regional Wall-Motion Associations (Non-Causal)", "Diagram Konseptual Komponen II: Karakterisasi Multidomain dan Asosiasi Gerak Dinding Regional (Nonkausal)")}
          population={t("Known-MR non-RHD/non-primary-valvular cohort (N = 8,732)", "Kohort MR diketahui pascaeksklusi PJR dan katup primer (N = 8.732)")}
          source={t("Doctoral Dissertation Methodology & Results (Chapters III–IV)", "Metodologi dan Hasil Disertasi (BAB III–IV)")}
          locale={locale}
          explanation={t(
            "Solid arrows indicate the three clinical domains integrated in the 19-parameter multidomain L2 logistic classifier (zero MR-defining predictors). The dashed amber arrow denotes separate confounder-adjusted regional wall-motion association testing with Benjamini–Hochberg FDR correction.",
            "Panah padat menunjukkan tiga domain klinis yang terpadu dalam model regresi logistik L2 multidomain 19 parameter tanpa prediktor pendefinisi MR. Panah putus-putus kuning menandai pengujian asosiasi gerak dinding regional terpisah dengan penyesuaian kovariat dan koreksi Benjamini–Hochberg FDR.",
          )}
          interpretation={t(
            "Multidomain chamber, filling, and right-sided parameters drive the large discrimination gain (+0.1324 AUROC), whereas adding all 17 individual segments to the classifier did not improve discrimination.",
            "Integrasi parameter ruang jantung, pengisian diastolik, dan jantung kanan menjadi pendorong utama peningkatan diskriminasi (+0,1324 AUROC), sementara penambahan seluruh 17 segmen individual ke model klasifikasi tidak meningkatkan AUROC.",
          )}
          limitations={t(
            "Cross-sectional associations cannot establish temporal precedence, causal papillary dysfunction, or confirmed functional mitral regurgitation etiology.",
            "Asosiasi potong-lintang tidak dapat membuktikan urutan waktu, disfungsi otot papilaris kausal, maupun konfirmasi etiologi regurgitasi mitral fungsional murni.",
          )}
        >
          <RegionalMechanicsMrConceptDiagram locale={locale} />
        </FigureFrame>

        <FigureFrame
          figureId="DIAGRAM 10"
          title={t("Component III Methodology: Exploratory Factor Analysis and Continuous Phenomapping Workflow", "Diagram Metodologi Komponen III: Alur Analisis Faktor Eksploratori dan Fenomapping Kontinu")}
          population={t("Complete-case 14-parameter cohort (4,533 dev / 2,528 temporal eval)", "Kohort kasus lengkap 14 parameter (4.533 dev / 2.528 eval temporal)")}
          source={t("Doctoral Dissertation Methodology (Chapter III)", "Metodologi Disertasi Doktoral (BAB III)")}
          locale={locale}
          explanation={t(
            "Five sequential steps ensure reproducible latent factor extraction: strict complete-case selection, Horn parallel analysis for factor count selection, Varimax rotation with clinical anchor orientation, multi-level Tucker congruence stability testing, and formal clustering-tendency diagnostics.",
            "Lima tahap berurutan menjamin ekstraksi faktor laten yang reproduksibel: seleksi kasus lengkap ketat, analisis paralel Horn untuk penentuan jumlah faktor, rotasi Varimax berjangkar klinis, uji stabilitas kongruensi Tucker berlapis, serta uji diagnostik kecenderungan pengelompokan.",
          )}
          interpretation={t(
            "Testing clustering tendency explicitly prevents imposing arbitrary discrete subgroups when routine echocardiographic variation follows a continuous multidimensional spectrum.",
            "Pengujian kecenderungan pengelompokan secara eksplisit mencegah pemaksaan subkelompok diskrit ketika variasi ekokardiografi rutin mengikuti spektrum multidimensional kontinu.",
          )}
        >
          <FactorAnalysisMethodDiagram locale={locale} />
        </FigureFrame>
      </section>

      {/* 4. Mathematical Formulations */}
      <section id="m-equations" className="fn-panel">
        <h2>{t("4. Mathematical Formulations and Symbol Definitions", "4. Persamaan Matematis dan Definisi Simbol")}</h2>
        <p>
          {t(
            "All mathematical equations below correspond directly to the formulations developed in the doctoral dissertation and executed in the interactive demonstrations.",
            "Seluruh persamaan matematis di bawah ini sesuai dengan formulasi yang digunakan dalam penelitian disertasi dan dijalankan secara identik pada demonstrasi interaktif.",
          )}
        </p>
        {equations.map((eq) => (
          <div key={eq.num} style={{ marginBottom: 20 }}>
            <h3>{eq.num} {eq.title}</h3>
            <KaTeXBlock tex={eq.tex} equationNumber={eq.num} label={eq.title} />
            <p style={{ fontSize: 12.8, color: "var(--slate-600)", marginBottom: 4 }}>
              <strong>{t("Symbols:", "Keterangan simbol:")}</strong> {eq.symbols}
            </p>
            <p style={{ fontSize: 13.5, marginTop: 0 }}>
              <strong>{audienceMode === "clinician" ? t("Clinical meaning:", "Makna klinis:") : t("Methodological note:", "Catatan metodologis:")}</strong>{" "}
              {audienceMode === "clinician" ? eq.clinician : eq.reviewer}
            </p>
          </div>
        ))}
      </section>

      <ResearchUseCallout
        variant="navy"
        title={t("Exploratory Role of Inverse Probability Weighting (IPW)", "Peran Eksploratori Pembobotan Probabilitas Terbalik (IPW)")}
        text={t(
          "In Component I, stabilized inverse probability weighting evaluates sensitivity to clinical selection in Biplane Simpson acquisition (target pool N = 10,404 adult Teichholz examinations). Because propensity separation is high (AUROC 0.953), resulting in extreme weights and reduced effective sample size (untrimmed ESS = 236.7), IPW results are interpreted strictly as exploratory diagnostic sensitivity rather than causal correction or external validation.",
          "Pada Komponen I, pembobotan probabilitas terbalik terstabilisasi digunakan untuk menguji kepekaan terhadap seleksi klinis dalam akuisisi Biplane Simpson (populasi target N = 10.404 pemeriksaan Teichholz dewasa). Karena pemisahan skor propensitas sangat tinggi (AUROC 0,953) yang menghasilkan bobot ekstrem dan penurunan ukuran sampel efektif (ESS tanpa pemangkasan = 236,7), hasil IPW ditafsirkan murni sebagai analisis sensitivitas diagnostik eksploratori, bukan koreksi kausal maupun validasi eksternal.",
        )}
      />
    </article>
  );
}
