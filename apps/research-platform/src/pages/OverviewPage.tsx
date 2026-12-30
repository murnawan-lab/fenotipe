import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { MetricTile, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";

export function OverviewPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { locale, t } = useI18n();
  const ds = AGGREGATE_EVIDENCE.dataset;
  const s1Eval = AGGREGATE_EVIDENCE.study1.metrics.eval_all_1624;
  const s2Rows = AGGREGATE_EVIDENCE.study2.ablation_fixed_thr;
  const b0 = s2Rows.find((r) => r.block === "B0_Global" && r.model === "Logit_L2");
  const b5 = s2Rows.find((r) => r.block === "B5_Full_NoReg17" && r.model === "Logit_L2");
  const b5Rf = s2Rows.find((r) => r.block === "B5_Full_NoReg17" && r.model === "RF");
  const b5Hgb = s2Rows.find((r) => r.block === "B5_Full_NoReg17" && r.model === "HGB");
  const b0Auroc = Number(b0?.auroc ?? 0.7539);
  const b0Auprc = Number(b0?.auprc ?? 0.1989);
  const b5Auroc = Number(b5?.auroc ?? 0.8863);
  const b5Auprc = Number(b5?.auprc ?? 0.379);
  const rfAuroc = Number(b5Rf?.auroc ?? 0.8891);
  const hgbAuroc = Number(b5Hgb?.auroc ?? 0.8812);

  return (
    <article>
      <SectionHeader
        code={t("SECTION A · RESEARCH OVERVIEW", "BAGIAN A · RINGKASAN PENELITIAN")}
        title={t("FENOTIPE Research Platform", "Platform Riset FENOTIPE")}
        subtitle={t(
          "An integrated doctoral research platform presenting locked empirical evidence, full-precision reproducible models, and transparent scientific boundaries.",
          "Platform riset doktoral terpadu yang menyajikan bukti empiris terkunci, model reproduksibel berpresisi penuh, dan batas ilmiah secara transparan."
        )}
      />

      <section className="fn-dissertation-hero" aria-label="Official Dissertation Identity">
        <div className="fn-hero-kicker">
          {t("OFFICIAL DOCTORAL DISSERTATION · UNIVERSITAS SYIAH KUALA", "DISERTASI DOKTORAL RESMI · UNIVERSITAS SYIAH KUALA")}
        </div>
        <h2 className="fn-hero-title">
          {locale === "id" ? RESEARCH_IDENTITY.titleId : RESEARCH_IDENTITY.titleEn}
        </h2>
        <p className="fn-hero-alt-title">
          {locale === "id" ? RESEARCH_IDENTITY.titleEn : RESEARCH_IDENTITY.titleId}
        </p>
        <div className="fn-hero-meta">
          <div>
            <strong>{t("Promovendus", "Promovendus")}</strong>
            {RESEARCH_IDENTITY.promovendus}
          </div>
          <div>
            <strong>{t("Institution", "Institusi")}</strong>
            {locale === "id" ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, {RESEARCH_IDENTITY.location}
          </div>
          <div>
            <strong>{t("Observation Period", "Periode Observasi")}</strong>
            {locale === "id" ? RESEARCH_IDENTITY.observationPeriodId : RESEARCH_IDENTITY.observationPeriod}
          </div>
          <div>
            <strong>{t("Locked Computational Baseline", "Baseline Komputasional Terkunci")}</strong>
            <code>{RESEARCH_IDENTITY.baselineVersion}</code>
          </div>
        </div>
      </section>

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Hospital Archive", "Arsip Rumah Sakit")}
          value={ds.total_examinations.toLocaleString()}
          sublabel={t("Examinations (11,596 total patient entities; 10,852 Tier-1 verified)", "Pemeriksaan (11.596 entitas pasien total; 10.852 Tier-1 terverifikasi)")}
          accent="navy"
        />
        <MetricTile
          label={t("Component 1 · LVEF Calibration", "Komponen 1 · Kalibrasi LVEF")}
          value={`MAE ${s1Eval.f3_ridge.mae.toFixed(2)} pp`}
          sublabel={t(`Reduced from ${s1Eval.raw.mae.toFixed(2)} pp raw Teichholz (n = 1,624 temporal eval; −0.78 pp)`, `Turun dari ${s1Eval.raw.mae.toFixed(2).replace(".", ",")} poin persen Teichholz awal (n = 1.624 eval temporal; −0,78 pp)`)}
          accent="teal"
        />
        <MetricTile
          label={t("Component 2 · MR ≥ 3 Characterization", "Komponen 2 · Karakterisasi MR ≥ 3")}
          value={`AUROC ${b5Auroc.toFixed(4)}`}
          sublabel={t(`Multidomain L2 vs ${b0Auroc.toFixed(4)} four-global baseline (n = 2,900; +0.1324)`, `L2 multidomain vs ${b0Auroc.toFixed(4).replace(".", ",")} empat indeks global (n = 2.900; +0,1324)`)}
          accent="teal"
        />
        <MetricTile
          label={t("Component 3 · 4-Factor Phenomapping", "Komponen 3 · Fenomapping 4 Sumbu")}
          value="φ ≥ 0.987"
          sublabel={t("Temporal Tucker congruence across 4 continuous axes (N = 7,061)", "Kongruensi Tucker temporal lintas 4 sumbu kontinu (N = 7.061)")}
          accent="navy"
        />
      </div>

      <section className="fn-panel">
        <h2>{t("Bilingual Research Abstract", "Abstrak Penelitian")}</h2>
        {locale === "en" ? (
          <>
            <p>
              Routine transthoracic echocardiography generates rich multidimensional measurements spanning chamber geometry, global and 17-segment regional myocardial mechanics, diastolic filling, right ventricular function, and valvular abnormalities. In everyday hospital practice, however, clinical reporting and risk stratification remain heavily condensed into single global indices—particularly left ventricular ejection fraction (LVEF)—that obscure regional wall-motion asymmetry, cross-chamber coupling, and measurement discordance between linear Teichholz and biplane Simpson methods.
            </p>
            <p>
              This integrated doctoral research developed and temporally evaluated a machine learning–assisted multidimensional framework using a 7-year routine hospital echocardiography archive from RSUD dr. Zainoel Abidin, Banda Aceh (13,745 examinations spanning August 2019–September 2026; 11,596 total patient entities, of which 10,852 are Tier-1 verified medical-record-linked entities). Three complementary analytical components were executed under strict patient-level temporal partitioning (2019–2024 development; 2025–2026 frozen temporal evaluation): (1) Ridge regression calibration of Teichholz LVEF against Biplane Simpson as clinical comparator (n = 2,169 dev; n = 1,624 eval), (2) multidomain L2-regularized logistic regression for cross-sectional characterization of documented moderate-to-severe or severe mitral regurgitation (MR ≥ 3) after excluding documented rheumatic and primary valvular diagnoses (n = 5,832 dev; n = 2,900 eval), and (3) oriented four-factor Varimax exploratory factor analysis for continuous multidimensional phenomapping across 14 core echocardiographic indicators (n = 4,533 dev; n = 2,528 eval).
            </p>
            <p>
              Ridge calibration reduced LVEF absolute error from {s1Eval.raw.mae.toFixed(2)} to {s1Eval.f3_ridge.mae.toFixed(2)} percentage points (−0.78 pp), eliminated systematic positive bias (+1.60 to −0.10 pp), narrowed 95% limits of agreement from 17.73 to 15.59 pp, and reduced three-band reclassification from 18.17% to 15.21%, though residual individual agreement limits confirm it cannot replace direct Biplane assessment. Multidomain integration markedly outperformed four conventional global indices for cross-sectional MR ≥ 3 characterization (AUROC {b5Auroc.toFixed(4)} vs {b0Auroc.toFixed(4)}; AUPRC {b5Auprc.toFixed(4)} vs {b0Auprc.toFixed(4)}), while regional posteromedial-supporting wall association showed a modest borderline FDR-adjusted signal (OR 1.450, q = 0.0504) with mid-inferior segment surviving multiplicity correction (OR 1.462, q = 0.0166), and neither nonlinear tree model demonstrated statistically discernible discrimination improvement over linear L2 regression (Random Forest AUROC {rfAuroc.toFixed(4)}, p = 0.600; HistGradientBoosting AUROC {hgbAuroc.toFixed(4)}, p = 0.358; nonsignificance does not establish equivalence). Finally, four clinically interpretable continuous latent dimensions—systolic/RWMA burden (F1), LV dilation/mass (F2), concentric remodeling (F3), and valvular regurgitation/LV filling (F4)—demonstrated high bootstrap (φ ≥ 0.977) and temporal stability (φ ≥ 0.987) with weak discrete clustering support (Gaussian-null Hopkins 0.601; silhouette 0.372).
            </p>
          </>
        ) : (
          <>
            <p>
              Ekokardiografi transtorakal rutin menghasilkan informasi multidimensional yang kaya mencakup geometri ruang jantung, mekanika miokardium global dan regional 17 segmen, pengisian diastolik, fungsi ventrikel kanan, serta kelainan katup. Namun, dalam praktik layanan rumah sakit sehari-hari, pelaporan dan stratifikasi klinis masih kerap diringkas ke dalam indeks global tunggal—terutama fraksi ejeksi ventrikel kiri (LVEF)—yang menyamarkan asimetri gerak dinding regional, keterkaitan antarkompartemen, serta diskordansi pengukuran antara metode linear Teichholz dan cakram Biplane Simpson.
            </p>
            <p>
              Penelitian doktoral terintegrasi ini mengembangkan dan mengevaluasi secara temporal suatu pendekatan multidimensional berbantuan machine learning menggunakan arsip ekokardiografi rutin 7 tahun RSUD dr. Zainoel Abidin, Banda Aceh (13.745 pemeriksaan pada Agustus 2019–September 2026; 11.596 entitas pasien total dengan 10.852 entitas Tier-1 terverifikasi). Tiga komponen analisis yang saling melengkapi dilaksanakan dengan pemisahan temporal berbasis entitas pasien (pengembangan 2019–2024; evaluasi temporal beku 2025–2026): (1) kalibrasi LVEF Teichholz terhadap komparator Biplane Simpson berbasis regresi Ridge (n = 2.169 pengembangan; n = 1.624 evaluasi), (2) karakterisasi lintas-seksional derajat regurgitasi mitral terdokumentasi sedang-berat atau berat (MR ≥ 3) pascaeksklusi diagnosis penyakit jantung rematik dan kelainan katup primer terdokumentasi berbasis regresi logistik L2 multidomain (n = 5.832 pengembangan; n = 2.900 evaluasi), serta (3) pemetaan fenotipik kontinu empat dimensi berbasis analisis faktor eksploratori Varimax terorientasi pada 14 parameter inti (n = 4.533 pengembangan; n = 2.528 evaluasi).
            </p>
            <p>
              Kalibrasi Ridge menurunkan galat absolut LVEF dari 3,63 menjadi 2,84 poin persen (−0,78 pp), menghilangkan bias sistematis (+1,60 menjadi −0,10 poin persen), menyempitkan batas kesepakatan 95% dari 17,73 menjadi 15,59 poin persen, dan menurunkan reklasifikasi tiga pita dari 18,17% menjadi 15,21%, kendati batas kesepakatan residual menegaskan bahwa model ini tidak menggantikan pengukuran Biplane langsung. Integrasi multidomain mengungguli kombinasi empat indeks global konvensional secara nyata dalam karakterisasi lintas-seksional MR ≥ 3 (AUROC 0,8863 dibanding 0,7539; AUPRC 0,3790 dibanding 0,1989), sementara asosiasi proksi dinding penyangga posteromedial berada di ambang batas koreksi multipel (OR 1,450; q = 0,0504) dengan segmen inferior tengah signifikan (OR 1,462; q = 0,0166), dan kedua model pohon non-linear tidak menunjukkan peningkatan diskriminasi yang bermakna secara statistik dibanding regresi logistik L2 (Random Forest AUROC 0,8891, p = 0,600; HistGradientBoosting AUROC 0,8812, p = 0,358; tanpa mengklaim kesetaraan). Akhirnya, empat dimensi fenotipik kontinu—disfungsi sistolik/RWMA (F1), dilatasi dan massa LV (F2), remodeling konsentrik (F3), serta regurgitasi katup dan pengisian LV (F4)—memperlihatkan stabilitas bootstrap (φ ≥ 0,977) dan temporal sangat tinggi (φ ≥ 0,987) dengan dukungan lemah terhadap klaster diskrit (Hopkins nol-Gaussian 0,601; silhouette 0,372).
            </p>
          </>
        )}
      </section>

      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Core Research Questions", "Rumusan Masalah Utama & Khusus")}</h2>
          <p>
            <strong>{t("Primary Question:", "Rumusan Masalah Utama:")}</strong>{" "}
            {t(
              "How can a machine learning–assisted multidimensional approach improve the characterization of cardiac structure and function from routine echocardiographic data compared with reliance on conventional global indices?",
              "Bagaimana pendekatan multidimensional berbantuan machine learning dapat meningkatkan karakterisasi struktur dan fungsi jantung berdasarkan data ekokardiografi rutin dibandingkan pendekatan yang bertumpu pada indeks konvensional?"
            )}
          </p>
          <ol>
            <li>{t("How accurately can geometric and 17-segment regional wall-motion parameters calibrate Teichholz LVEF toward Biplane Simpson and reduce cross-method discordance?", "Bagaimana kalibrasi LVEF berbasis geometri ventrikel dan gerak dinding regional menurunkan diskordansi Teichholz terhadap Biplane Simpson?")}</li>
            <li>{t("To what extent does integrating multidomain cardiac parameters improve cross-sectional characterization of documented MR ≥ 3 beyond four conventional global indices?", "Sejauh mana integrasi parameter multidimensional meningkatkan karakterisasi lintas-seksional MR ≥ 3 dibandingkan kombinasi empat indeks global konvensional?")}</li>
            <li>{t("Can routine echocardiographic parameters yield a stable, clinically interpretable continuous multidimensional phenotypic representation?", "Bagaimana representasi fenotipik kontinu struktur dan fungsi jantung yang stabil dan dapat diinterpretasikan secara klinis?")}</li>
            <li>{t("How do the empirical contributions, negative findings, and inference boundaries of all three components synthesize into one unified medical-science framework?", "Bagaimana sintesis kontribusi, temuan negatif, dan batas inferensi ketiga komponen membentuk kerangka karakterisasi multidimensional?")}</li>
          </ol>
        </section>

        <section className="fn-panel">
          <h2>{t("Scientific Contribution & Scope Boundaries", "Kontribusi Ilmiah & Batas Ruang Lingkup")}</h2>
          <ul>
            <li>
              <strong>{t("Novelty Tier:", "Klasifikasi Kebaruan:")}</strong>{" "}
              {t("Improvement (transparent, parsimonious linear/latent multidimensional modeling on real-world routine Indonesian hospital echocardiography without overclaiming invention).", "Kategori Improvement (pemodelan multidimensional linier dan laten yang parsimonious serta transparan pada data ekokardiografi rutin rumah sakit Indonesia tanpa klaim berlebihan).")}
            </li>
            <li>
              <strong>{t("Explicit Negative Findings Preserved:", "Temuan Negatif Dipertahankan:")}</strong>{" "}
              {t("Nonlinear tree models (RF/HGB) did not outperform linear L2 regression; discrete phenoclusters were weakly supported; posteromedial proxy was borderline after BH-FDR (q = 0.0504); calibrated LVEF retains 15.59 pp limits of agreement.", "Model pohon non-linear (RF/HGB) tidak mengungguli regresi logistik L2; klaster diskrit lemah; proksi posteromedial berada di ambang BH-FDR (q = 0,0504); kalibrasi LVEF tetap menyisakan batas kesepakatan 15,59 poin persen.")}
            </li>
            <li>
              <strong>{t("Pending Milestones:", "Tahapan yang Masih Tertunda:")}</strong>{" "}
              {t("Blinded cardiologist clinical adjudication (n = 229) and independent multicenter external validation remain pending.", "Adjudikasi klinis tersamar dokter spesialis jantung (n = 229) serta validasi eksternal multisenter independen masih tertunda.")}
            </li>
          </ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            <button className="fn-btn-primary" onClick={() => onNavigate("findings")}>
              {t("Explore Empirical Findings →", "Telusuri Hasil Empiris →")}
            </button>
            <button className="fn-btn-outline" onClick={() => onNavigate("lab")}>
              {t("Open Interactive Research Lab", "Buka Laboratorium Riset Interaktif")}
            </button>
          </div>
        </section>
      </div>

      <ResearchUseCallout
        variant="amber"
        title={t("Mandatory Scientific & Release Boundary", "Batas Ilmiah & Penggunaan Wajib")}
        text={t(
          "Biplane Simpson serves as a clinical comparator rather than an error-free biological gold standard; MR characterization is strictly cross-sectional (not future event prediction); the four latent factors represent continuous research dimensions rather than established clinical diagnoses. Frozen 2025–2026 evaluation is single-center temporal evaluation, not independent external validation.",
          "Biplane Simpson berperan sebagai komparator klinis dan bukan baku emas biologis bebas galat; karakterisasi MR bersifat lintas-seksional murni (bukan prediksi kejadian masa depan); keempat faktor laten merupakan dimensi riset kontinu dan bukan diagnosis klinis baku. Evaluasi 2025–2026 merupakan evaluasi temporal satu pusat, bukan validasi eksternal independen."
        )}
      />
    </article>
  );
}
