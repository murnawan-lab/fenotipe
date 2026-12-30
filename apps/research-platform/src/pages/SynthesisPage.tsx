import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { ResearchUseCallout, SectionHeader } from "@fenotipe/ui";

export function SynthesisPage() {
  const { t } = useI18n();
  const ov = AGGREGATE_EVIDENCE.dataset.cohort_overlap;

  return (
    <article>
      <SectionHeader
        code={t("SECTION G · INTEGRATED SCIENTIFIC SYNTHESIS", "BAGIAN G · SINTESIS ILMIAH TERPADU")}
        title={t("Unifying Measurement Calibration, Clinical Characterization, and Continuous Phenotypic Representation", "Menyatukan Kalibrasi Pengukuran, Karakterisasi Klinis, dan Representasi Fenotipik Kontinu")}
        subtitle={t(
          "One integrated doctoral research project addressing three distinct layers of echocardiographic information without conflating estimands or fabricating composite scores.",
          "Satu penelitian doktoral terintegrasi yang menjawab tiga lapisan informasi ekokardiografi tanpa mencampuradukkan estimand maupun membuat skor komposit buatan."
        )}
      />

      <section className="fn-panel">
        <h2>{t("End-to-End Scientific Alignment Matrix", "Matriks Keselarasan Ilmiah End-to-End")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Scientific Layer</th>
                <th>Locked Model</th>
                <th>Primary Verified Result</th>
                <th>Preserved Negative / Null Finding</th>
                <th>Strict Inference Boundary</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Component 1</strong></td>
                <td>Measurement Calibration</td>
                <td>Ridge Regression (α = 1.0) + L2 Logit &lt;40% (C = 3.0)</td>
                <td>MAE 3.63 → 2.84 pp (−0.78 pp); bias +1.60 → −0.10 pp; LoA 17.73 → 15.59 pp; reclass 18.2% → 15.2%</td>
                <td>Residual LoA (15.59 pp) remain clinically wide; IPW ESS drops to 236.7</td>
                <td>Biplane is a clinical comparator (not gold standard); does NOT replace Biplane assessment</td>
              </tr>
              <tr>
                <td><strong>Component 2</strong></td>
                <td>Cross-Sectional Characterization</td>
                <td>Multidomain L2 Logistic Regression (C = 0.03; 19 non-MR features)</td>
                <td>AUROC 0.8863 vs 0.7539 (+0.1324); AUPRC 0.3790 vs 0.1989; Mid-Inferior Seg 10 OR 1.462 (q = 0.0166)</td>
                <td>RF (0.8891, p = 0.600) &amp; HGB (0.8812, p = 0.358) showed no statistically discernible gain over L2; PM proxy borderline (q = 0.0504); B6 adding 17 segs AUROC 0.8812 vs 0.8863 (Δ −0.0051, p = 0.114); 5/9 covariates violate proportional odds</td>
                <td>Cross-sectional only (not future prediction); non-RHD/non-primary-dx ≠ confirmed functional MR</td>
              </tr>
              <tr>
                <td><strong>Component 3</strong></td>
                <td>Continuous Phenotypic Representation</td>
                <td>Oriented 4-Factor EFA Varimax (14 complete indicators)</td>
                <td>Bootstrap φ ≥ 0.977; internal φ ≥ 0.984 (0.9837); temporal φ ≥ 0.987 across F1–F4</td>
                <td>Weak discrete clustering (Gaussian-null Hopkins 0.601; silhouette 0.372); PCA slightly higher AUROC on several targets; TAPSE/DT low h²</td>
                <td>Continuous research axes (not clinical diagnoses or discrete phenogroups); F4 shifts on 16-var subset (φ = 0.691)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("What Is Integrated — and What Is Deliberately Kept Separate", "Apa yang Diintegrasikan — dan Apa yang Sengaja Dipisahkan")}</h2>
          <ul>
            <li><strong>{t("Integrated conceptually:", "Diintegrasikan secara konseptual:")}</strong> {t("All three components confront the limitations of collapsing rich routine echocardiograms into isolated global metrics (LVEF alone), demonstrating the value of parsimonious, transparent, anatomically grounded multidimensional modeling.", "Ketiga komponen menghadapi keterbatasan penyederhanaan ekokardiografi ke indeks global tunggal melalui pemodelan multidimensional yang parsimonious dan transparan.")}</li>
            <li><strong>{t("NOT independent validation cohorts:", "BUKAN kohort validasi independen:")}</strong> {t(`All three derive from the same RSUDZA archive with ${ov.all_three.toLocaleString()} examinations appearing in all three cohorts simultaneously (union ${ov.union_total.toLocaleString()} exams).`, `Ketiganya berasal dari arsip RSUDZA yang sama dengan ${ov.all_three.toLocaleString()} pemeriksaan hadir bersamaan pada ketiga komponen.`)}</li>
            <li><strong>{t("NO invented composite diagnostic score:", "TIDAK ada skor diagnostik komposit buatan:")}</strong> {t("No combined multi-model risk score, new disease subtype taxonomy, or unvalidated sequential chaining (e.g., feeding calibrated LVEF into MR or EFA models) is introduced.", "Tidak dibuat skor diagnostik gabungan, klasifikasi fenotipe baru, atau ketergantungan berurutan antarmodel yang tidak diuji dalam disertasi.")}</li>
          </ul>
        </section>

        <section className="fn-panel">
          <h2>{t("Role of Machine Learning in Medical Science", "Posisi Machine Learning dalam Ilmu Kedokteran")}</h2>
          <p>
            {t(
              "A recurring empirical lesson across FENOTIPE is scientific parsimony: regularized linear models (Ridge α = 1.0; L2 Logistic C = 0.03) and orthogonal latent factor analysis achieved competitive performance without statistically discernible inferiority to complex nonlinear ensembles (Random Forest, HistGradientBoosting) while preserving exact mathematical interpretability, auditability, full-precision reproducibility, and resistance to overfitting on structured hospital data.",
              "Pelajaran empiris utama lintas FENOTIPE adalah parsimoni ilmiah: model linier teregularisasi dan analisis faktor laten mencapai kinerja kompetitif tanpa bukti keunggulan bermakna dari model pohon non-linear sembari menjaga keterbacaan klinis, ketertelusuran matematis, dan reproduksibilitas penuh."
            )}
          </p>
        </section>
      </div>

      <ResearchUseCallout
        variant="teal"
        title={t("Bridge to the Future Research Workstation", "Jembatan Menuju Research Workstation Masa Depan")}
        text={t(
          "The shared @fenotipe/scientific-engine package encapsulates these exact non-chained, eligibility-guarded locked models so any future local Research Workstation inherits identical mathematical fidelity and scientific boundaries.",
          "Paket bersama @fenotipe/scientific-engine mengemas model terkunci independen berpenjaga kelayakan ini agar Research Workstation lokal masa depan mewarisi ketepatan matematis dan batas ilmiah yang identik."
        )}
      />
    </article>
  );
}
