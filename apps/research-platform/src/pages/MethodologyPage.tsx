import React, { useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { KaTeXBlock, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";

export function MethodologyPage() {
  const { t } = useI18n();
  const [audienceMode, setAudienceMode] = useState<"clinician" | "reviewer">("clinician");

  const equations = [
    {
      num: "(3.1)",
      title: t("Teichholz Ellipsoid Volume Approximation", "Aproksimasi Volume Elipsoid Teichholz"),
      tex: String.raw`V = \frac{7.0}{2.4 + D} D^3`,
      clinician: t("Estimates LV volume (mL) from a single linear diameter D (cm) perpendicular to the LV long axis—accurate only when the ventricle contracts symmetrically.", "Menaksir volume LV (mL) dari satu diameter linear D (cm) tegak lurus sumbu panjang—akurat hanya bila ventrikel berkontraksi simetris."),
      reviewer: t("Classical Teichholz formula used strictly to audit recorded vs recalculated volume consistency (189 formula-discordant records flagged; sensitivity confirms negligible effect on MAE).", "Rumus klasik Teichholz digunakan untuk mengaudit konsistensi volume terekam vs perhitungan ulang (189 catatan diskordan teridentifikasi)."),
    },
    {
      num: "(3.2)",
      title: t("Left Ventricular Ejection Fraction (LVEF)", "Fraksi Ejeksi Ventrikel Kiri (LVEF)"),
      tex: String.raw`\mathrm{LVEF} = \frac{V_{\mathrm{ED}} - V_{\mathrm{ES}}}{V_{\mathrm{ED}}} \times 100\%`,
      clinician: t("Stroke volume expressed as a percentage of end-diastolic volume. In Component 1, Biplane Simpson LVEF serves as the clinical reference comparator (not an error-free biological gold standard).", "Persentase volume sekuncup terhadap volume akhir diastole. Pada Komponen 1, Biplane Simpson berperan sebagai komparator klinis, bukan baku emas bebas galat."),
      reviewer: t("Primary modeling target in Component 1 continuous regression (y = LVEF_Biplane) and binary LVEF < 40% companion classification.", "Target utama regresi kontinu Komponen 1 dan klasifikasi pendamping LVEF < 40%."),
    },
    {
      num: "(3.3)",
      title: t("Devereux Cube LV Mass & LVMI (Theoretical Reference)", "Massa Kubus Devereux & LVMI (Referensi Teoretis)"),
      tex: String.raw`\mathrm{LVM} = 0.8\left[1.04\left((\mathrm{LVIDd}+\mathrm{IVSd}+\mathrm{LVPWd})^3 - \mathrm{LVIDd}^3\right)\right] + 0.6,\quad \mathrm{LVMI} = \frac{\mathrm{LVM}}{\mathrm{BSA}}`,
      clinician: t("Theoretical reference formula for LV mass indexed to body surface area (g/m²). Because raw height/weight are absent from hospital records, workstation-recorded LVMI values are used after physiological bounds QC.", "Rumus referensi teoretis massa LV terindeks BSA (g/m²). Karena tinggi/berat mentah tidak tersedia pada arsip, nilai LVMI terekam stasiun kerja digunakan pascakendali batas fisiologis."),
      reviewer: t("Explicit 3-layer boundary (MC-02): theoretical formula verified, extraction fidelity verified, raw BSA anthropometry NOT independently verifiable.", "Batas 3 lapis eksplisit (MC-02): kebenaran rumus & ekstraksi terverifikasi, antropometri BSA mentah tidak dapat diverifikasi ulang secara independen."),
    },
    {
      num: "(3.4)",
      title: t("Relative Wall Thickness (RWT)", "Ketebalan Dinding Relatif (RWT)"),
      tex: String.raw`\mathrm{RWT} = \frac{2 \times \mathrm{LVPWd}}{\mathrm{LVIDd}}`,
      clinician: t("Dimensionless ratio distinguishing concentric remodeling/hypertrophy from eccentric dilation. Serves as the clinical orientation anchor for Factor F3.", "Rasio tanpa satuan pemisah remodeling konsentrik dari dilatasi eksentrik; menjadi jangkar orientasi klinis Faktor F3."),
      reviewer: t("Workstation-recorded RWT retained after bounds QC (0.10–1.50); independent audit flagged 679 records differing > 0.05 without overwriting source recordings.", "Nilai RWT terekam dipertahankan pascakendali batas (0,10–1,50); audit independen mencatat 679 catatan berselisih > 0,05."),
    },
    {
      num: "(3.5a)",
      title: t("Wall Motion Score Index (17-Segment Mean)", "Indeks Skor Gerak Dinding (Rerata 17 Segmen)"),
      tex: String.raw`\mathrm{WMSI} = \frac{1}{M}\sum_{j=1}^{M} s_j,\quad M \ge 12`,
      clinician: t("Average wall-motion score across valid visualized segments (1 = normal to 5 = aneurysmal). Strictly requires at least 12 valid segments so incomplete scans never falsely appear normal.", "Rerata skor gerak dinding seluruh segmen valid (1 = normal hingga 5 = aneurismal). Mensyaratkan minimal 12 segmen valid agar pemeriksaan tak lengkap tidak tampak normal semu."),
      reviewer: t("Strict completeness guard M >= 12 enforced in both locked Python pipeline and shared TypeScript engine; sensitivity capping score 5->4 verified (max diff 0.2941 across 28 scans).", "Penjaga kelengkapan ketat M >= 12 diterapkan identik pada pipeline Python dan mesin TypeScript."),
    },
    {
      num: "(3.5b)",
      title: t("Spatial Wall-Motion Dispersion (Population SD Convention)", "Dispersi Spasial Gerak Dinding (Konvensi SD Populasi)"),
      tex: String.raw`SD_{\mathrm{WMSI}} = \sqrt{\frac{1}{M}\sum_{j=1}^{M} (s_j - \mathrm{WMSI})^2},\quad M \ge 12`,
      clinician: t("Measures how uneven wall motion is across the heart's observed segments—zero when all segments move equally, high when focal akinesis coexists with normokinetic walls.", "Mengukur ketidakseragaman gerak dinding lintas segmen teramati—nol bila seragam, tinggi bila akinesia fokal berdampingan dengan segmen normal."),
      reviewer: t("Explicitly uses population denominator M (ddof = 0, not M − 1) per MC-01 because it characterizes actual spatial heterogeneity across observed segments of a specific heart rather than sampling uncertainty.", "Menggunakan penyebut populasi M (ddof = 0, bukan M − 1) sesuai MC-01 untuk menggambarkan heterogenitas spasial aktual segmen teramati, bukan ketidakpastian penyampelan."),
    },
    {
      num: "(3.8)",
      title: t("Component 1 — Ridge Regression Calibration Objective", "Komponen 1 — Objektif Kalibrasi Regresi Ridge"),
      tex: String.raw`\hat{\boldsymbol{\beta}}_{\mathrm{Ridge}} = \arg\min_{\boldsymbol{\beta}} \left[ \sum_{i=1}^{n} (y_i - \beta_0 - \mathbf{x}_i^\top \boldsymbol{\beta})^2 + \alpha \sum_{j=1}^{p} \beta_j^2 \right]`,
      clinician: t("Adjusts Teichholz LVEF using 14 standardized geometry and regional wall-motion predictors while gently shrinking correlated coefficients (α = 1.0) so estimates stay stable.", "Menyesuaikan LVEF Teichholz memakai 14 prediktor geometri dan gerak dinding terstandar dengan penyusutan penalti kuadrat (α = 1,0) agar koefisien stabil terhadap multikolinearitas."),
      reviewer: t("Nested 5×3 patient-grouped CV on development set (n = 2,169) selected α = 1.0 (forensically verified directly on locked .joblib; AC-04 erratum corrected prior report typo). Imputation & scaling fit strictly within training folds.", "Validasi silang tersarang 5×3 berbasis pasien memilih α = 1,0 (terverifikasi langsung pada artefak .joblib terkunci; ralat AC-04)."),
    },
    {
      num: "(3.9)",
      title: t("Components 1 & 2 — L2-Regularized Logistic Regression", "Komponen 1 & 2 — Regresi Logistik Regularisasi L2"),
      tex: String.raw`\hat{\boldsymbol{\beta}}_{L2} = \arg\min_{\boldsymbol{\beta}} \left[ -C \sum_{i=1}^{n} \left(y_i \ln p_i + (1-y_i)\ln(1-p_i)\right) + \frac{1}{2}\sum_{j=1}^{p}\beta_j^2 \right],\quad p_i = \frac{1}{1 + e^{-(\beta_0 + \mathbf{x}_i^\top \boldsymbol{\beta})}}`,
      clinician: t("Produces calibrated probabilities for LVEF < 40% (C = 3.0; threshold 0.5162) and cross-sectional MR ≥ 3 (C = 0.03; threshold 0.0458) using zero MR-defining variables.", "Menghasilkan probabilitas terkalibrasi untuk LVEF < 40% (C = 3,0; ambang 0,5162) dan MR ≥ 3 lintas-seksional (C = 0,03; ambang 0,0458) tanpa variabel pendefinisi MR."),
      reviewer: t("Fixed dev-OOF Youden thresholds frozen prior to temporal evaluation. Solver stopping-tolerance sensitivity explicitly documented (MC-03): primary AUROC diff <= 0.0001; rare AF target exhibits higher numeric sensitivity.", "Ambang Youden OOF pengembangan dibekukan sebelum evaluasi temporal; sensitivitas toleransi penghentian solver terdokumentasi eksplisit (MC-03)."),
    },
    {
      num: "(3.18b)",
      title: t("Component 3 — Oriented Four-Factor Posterior Mean Scorer", "Komponen 3 — Estimator Skor Rata-Rata Posterior Empat Faktor Terorientasi"),
      tex: String.raw`\mathbf{Z} = \left(\mathbf{X}_s - \mathbf{1}\bar{\mathbf{x}}_s^\top\right)\mathbf{\Psi}^{-1}\mathbf{L}_0\left(\mathbf{I}_k + \mathbf{L}_0^\top\mathbf{\Psi}^{-1}\mathbf{L}_0\right)^{-1}\mathbf{P}\mathbf{S}`,
      clinician: t("Maps 14 complete echocardiographic measurements onto four continuous clinical axes (F1–F4) anchored so higher scores consistently reflect greater systolic/RWMA, dilation/mass, concentric, or valvular/filling burden.", "Memetakan 14 parameter ekokardiografi lengkap ke empat sumbu klinis kontinu (F1–F4) berjangkar klinis sehingga skor lebih tinggi konsisten mencerminkan beban lebih besar."),
      reviewer: t("Exact sklearn FactorAnalysis posterior mean with integrated permutation P ([1,0,2,3]) and sign matrix S ([+1,+1,+1,+1]). Verified max abs diff vs sklearn transform = 4.22e-15 in TypeScript parity testing. Complete cases strictly required (zero silent imputation).", "Rata-rata posterior FactorAnalysis eksak dengan permutasi P dan tanda S terpadu; selisih maks terhadap sklearn = 4,22e-15. Kasus lengkap mutlak dipersyaratkan."),
    },
    {
      num: "(3.19)",
      title: t("Tucker Congruence Coefficient (Factor Reproducibility)", "Koefisien Kongruensi Tucker (Reproduksibilitas Faktor)"),
      tex: String.raw`\phi(\mathbf{l}_a, \mathbf{l}_b) = \frac{\sum_{j=1}^{p} l_{ja} l_{jb}}{\sqrt{\left(\sum_{j=1}^{p} l_{ja}^2\right)\left(\sum_{j=1}^{p} l_{jb}^2\right)}}`,
      clinician: t("Measures how closely two factor loading patterns align across resamples or time periods: φ ≥ 0.95 indicates virtual factor equivalence; 0.85–0.94 indicates fair similarity.", "Mengukur kesetaraan proporsional dua pola muatan faktor lintas bootstrap atau periode waktu: φ ≥ 0,95 berarti sangat setara; 0,85–0,94 cukup setara."),
      reviewer: t("Applied across 50 development bootstraps, internal early/late splits (2019–2022 vs 2023–2024), temporal evaluation (2025–2026), and 12/14/16-variable sensitivity models.", "Diterapkan pada 50 bootstrap pengembangan, pemisahan internal awal/akhir, evaluasi temporal 2025–2026, serta sensitivitas 12/14/16 parameter."),
    },
  ];

  return (
    <article>
      <SectionHeader
        code={t("SECTION D · METHODOLOGY", "BAGIAN D · METODOLOGI PENELITIAN")}
        title={t("Observational Design, Preprocessing Safeguards, Statistical Modeling, and Mathematical Formulations", "Rancangan Observasional, Pengamanan Prapemrosesan, Pemodelan Statistik, dan Formulasi Matematis")}
        subtitle={t(
          "Switch between clinician-focused explanations and technical reviewer specifications below.",
          "Pilih tampilan penjelasan klinis atau spesifikasi teknis penelaah di bawah ini."
        )}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--slate-700)" }}>
          {t("Explanation Layer:", "Lapisan Penjelasan:")}
        </span>
        <button
          className={audienceMode === "clinician" ? "fn-btn-primary" : "fn-btn-outline"}
          onClick={() => setAudienceMode("clinician")}
        >
          {t("Clinician View (Intuitive)", "Tampilan Klinisi (Intuitif)")}
        </button>
        <button
          className={audienceMode === "reviewer" ? "fn-btn-primary" : "fn-btn-outline"}
          onClick={() => setAudienceMode("reviewer")}
        >
          {t("Scientific Reviewer View (Technical)", "Tampilan Penelaah Ilmiah (Teknis)")}
        </button>
      </div>

      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("1. Research Design & Patient-Level Temporal Split", "1. Desain Penelitian & Pemisahan Temporal Berbasis Pasien")}</h2>
          <p>
            {audienceMode === "clinician"
              ? t(
                  "This is a retrospective observational study using seven years of routine hospital echocardiograms. To mirror real-world future deployment honestly, all models were trained strictly on earlier examinations (2019–2024) and tested on later examinations (2025–2026) from separate patient entities—never mixing the same patient's scans across training and testing.",
                  "Penelitian ini menggunakan rancangan observasional retrospektif pada arsip ekokardiografi tujuh tahun. Seluruh model dilatih murni pada periode awal (2019–2024) dan diuji pada periode lanjutan (2025–2026) dengan entitas pasien terpisah."
                )
              : t(
                  "Retrospective single-center observational study (RSUDZA, 16 Aug 2019 – 9 Sep 2026) locked under FENOTIPE-LOCKED-v3.0-2026-12-26. All imputers (training-fold median), scalers (z-score), hyperparameters (5×3 patient-grouped nested CV), and Youden thresholds were frozen exclusively on 2019–2024 development sets before single-pass evaluation on 2025–2026 temporal cohorts. Sensitivity excluding 59 Component-1 patients with prior unpaired pre-2025 exams (1,559 examinations from 1,445 genuinely new DB patients) confirmed stability.",
                  "Studi observasional retrospektif satu pusat terkunci pada FENOTIPE-LOCKED-v3.0-2026-12-26. Seluruh imputasi median, pembakuan z-score, hiperparameter (CV tersarang 5×3 berbasis pasien), dan ambang Youden dibekukan hanya pada data pengembangan 2019–2024 sebelum evaluasi temporal 2025–2026."
                )}
          </p>
        </section>

        <section className="fn-panel">
          <h2>{t("2. Preprocessing, Missingness & Statistical Inference", "2. Prapemrosesan, Data Hilang & Inferensi Statistik")}</h2>
          <ul>
            <li><strong>{t("Unit & Physiological Bounds:", "Satuan & Batas Fisiologis:")}</strong> {t("Automated unit-error recovery (cm→mm for dimensions, mm→cm for TAPSE, fraction→% for LVEF) with LVIDs < LVIDd guard; physiologically impossible values set to missing.", "Pemulihan otomatis satuan (cm→mm, mm→cm pada TAPSE, fraksi→% pada LVEF) dengan penjaga LVIDs < LVIDd; nilai tak mungkin fisiologis ditetapkan hilang.")}</li>
            <li><strong>{t("Strict Missingness Semantics:", "Semantik Data Hilang Ketat:")}</strong> {t("Unknown sex is never coded as female; unspecified/blank/ungraded valve status is never coerced to absent (0); WMSI requires M ≥ 12 segments; Component 3 strictly prohibits silent imputation.", "Jenis kelamin hilang tidak pernah dikodekan perempuan; status katup tak spesifik/kosong tidak pernah diubah menjadi 0; WMSI mensyaratkan M ≥ 12 segmen; Komponen 3 menolak keras imputasi senyap.")}</li>
            <li><strong>{t("Inference & Multiplicity:", "Inferensi & Multiplisitas:")}</strong> {t("1,000 patient-clustered paired bootstrap resamples (finite empirical resolution 0.002; zero opposite-tail draws reported honestly without extrapolating p < 0.0001), Benjamini–Hochberg FDR across 4 regional indices and 17 segments, and clustered robust Wald χ² tests for cumulative MR slope homogeneity.", "1.000 ulangan bootstrap berpasangan tertumpuk pasien (resolusi empiris 0,002), koreksi Benjamini–Hochberg FDR lintas 4 indeks regional dan 17 segmen, serta uji Wald χ² robust tertumpuk untuk homogenitas kemiringan MR.")}</li>
          </ul>
        </section>
      </div>

      <section className="fn-panel">
        <h2>{t("3. Authoritative Mathematical Formulations (KaTeX Typesetting)", "3. Formulasi Matematis Otoritatif (Pengetikan KaTeX)")}</h2>
        <p>
          {t(
            "All equations mirror the standardized doctoral dissertation (Chapter III, Section 3.5) and match the exact numerical computations executed in @fenotipe/scientific-engine.",
            "Seluruh persamaan diselaraskan dengan naskah disertasi standar (BAB III subbab 3.5) dan identik dengan komputasi numerik pada @fenotipe/scientific-engine."
          )}
        </p>
        {equations.map((eq) => (
          <div key={eq.num} style={{ marginBottom: 18 }}>
            <h3>{eq.num} {eq.title}</h3>
            <KaTeXBlock tex={eq.tex} equationNumber={eq.num} label={eq.title} />
            <p style={{ fontSize: 13.5 }}>
              <strong>{audienceMode === "clinician" ? t("Clinical meaning:", "Makna klinis:") : t("Technical specification:", "Spesifikasi teknis:")}</strong>{" "}
              {audienceMode === "clinician" ? eq.clinician : eq.reviewer}
            </p>
          </div>
        ))}
      </section>

      <ResearchUseCallout
        variant="navy"
        title={t("Diagnostic IPW & Sensitivity Boundaries (MC-04)", "Batas Diagnostik IPW & Sensitivitas (MC-04)")}
        text={t(
          "Stabilized inverse probability weighting (IPW) in Component 1 evaluates sensitivity to selective Biplane availability (N = 10,404 adult Teichholz target pool). Because propensity estimation incorporates development records, exhibits extreme weights (untrimmed ESS = 236.7), and cannot eliminate unmeasured confounding, IPW is reported strictly as an exploratory diagnostic sensitivity rather than causal correction or external validation.",
          "Pembobotan probabilitas invers terstabilisasi (IPW) pada Komponen 1 menguji kepekaan terhadap seleksi ketersediaan Biplane (N = 10.404). Karena estimasi propensitas mencakup data pengembangan, memiliki bobot ekstrem (ESS = 236,7), dan tidak menghilangkan perancu tak terukur, IPW dilaporkan murni sebagai diagnostik sensitivitas eksploratori."
        )}
      />
    </article>
  );
}
