import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";

export function FrameworkPage() {
  const { t } = useI18n();

  const sotaRows = [
    { study: "İşleyen (2026) [13]", domain: "LVEF Discordance", method: "Apical 4C vs Biplane comparison", gap: "Single-plane focus; no Teichholz-to-Biplane multivariable calibration using 17-segment RWMA." },
    { study: "Sveric et al. (2024) [48]", domain: "AI LVEF vs CMR", method: "Video deep learning vs Simpson & CMR", gap: "Requires raw DICOM cine infrastructure unavailable in structured hospital reporting archives." },
    { study: "Slivnick et al. (2024) [31]", domain: "RWMA Detection", method: "Deep learning video analysis", gap: "Does not quantify incremental value of structured 17-segment scores for calibration or MR." },
    { study: "Prasad et al. (2025) [35] & Mai et al. (2025) [34]", domain: "Tabular Echo ML", method: "Logistic Regression vs RF/SVM/XGBoost", gap: "Highlights that parsimonious regularized linear models often match complex ensembles on tabular clinical data." },
    { study: "Kochav et al. (2022) [18] & Chen et al. (2025) [20]", domain: "Functional MR Mechanics", method: "Subpapillary & AFMR/VFMR echo studies", gap: "Small referral cohorts; lacks large routine-archive multidomain ablation and cumulative-threshold heterogeneity testing." },
    { study: "Peters et al. (2023) [26] & Egoavil et al. (2026) [28]", domain: "Echo Phenomapping", method: "PCA/clustering critique & continuous mapping", gap: "Cautions against forcing discrete phenogroups on continuous gradients; underscores need for Tucker stability & clustering diagnostics." },
  ];

  return (
    <article>
      <SectionHeader
        code={t("SECTION B · SCIENTIFIC FRAMEWORK", "BAGIAN B · KERANGKA ILMIAH")}
        title={t("Clinical Rationale, State of the Art, Hypotheses, and Conceptual Architecture", "Rasional Klinis, State of the Art, Hipotesis, dan Arsitektur Konseptual")}
        subtitle={t(
          "Substantive cardiovascular rationale unifying three complementary analytical components under one integrated doctoral research project.",
          "Rasional kardiovaskular substantif yang menyatukan tiga komponen analisis saling melengkapi dalam satu penelitian doktoral terintegrasi."
        )}
      />

      <section className="fn-panel">
        <h2>{t("1. Clinical Rationale & Integrated Research Gap", "1. Rasional Klinis & Kesenjangan Penelitian Terintegrasi")}</h2>
        <p>
          {t(
            "Transthoracic echocardiography is the frontline diagnostic modality for evaluating cardiac morphology and hemodynamics in tertiary hospitals across low- and middle-income settings. Yet routine clinical synthesis still relies heavily on single global summary indices—principally LVEF—which introduces three interconnected scientific problems:",
            "Ekokardiografi transtorakal adalah modalitas lini pertama untuk menilai struktur dan hemodinamika jantung di rumah sakit rujukan. Namun, penyederhanaan klinis ke indeks global tunggal—terutama LVEF—memunculkan tiga persoalan ilmiah yang saling bertautan:"
          )}
        </p>
        <ol>
          <li>
            <strong>{t("Measurement Geometry Discordance (Component 1):", "Diskordansi Geometri Pengukuran (Komponen 1):")}</strong>{" "}
            {t(
              "Linear Teichholz LVEF assumes symmetric ellipsoid contraction from two basal parasternal measurements (basal anteroseptal and basal inferolateral walls). Whenever regional wall-motion abnormalities (RWMA) affect mid-ventricular or apical segments—classic in left anterior descending (LAD) coronary territory ischemia—Teichholz systematically overestimates LVEF relative to Biplane Simpson, distorting longitudinal follow-up when measurement methods switch between serial examinations.",
              "LVEF linear Teichholz mengasumsikan kontraksi elipsoid simetris dari dua dinding basal parasternal. Ketika gangguan gerak dinding regional (RWMA) mengenai segmen tengah atau apikal—lazim pada iskemia teritori LAD—Teichholz secara sistematis menaksir LVEF lebih tinggi dibandingkan Biplane Simpson dan memicu diskordansi saat metode pengukuran berganti pada pemeriksaan serial."
            )}
          </li>
          <li>
            <strong>{t("Multidomain Mitral Regurgitation Complexity (Component 2):", "Kompleksitas Multidomain Regurgitasi Mitral (Komponen 2):")}</strong>{" "}
            {t(
              "Outside rheumatic and primary organic leaflet pathology, mitral regurgitation reflects coupled interactions among left atrial dilation, annular remodeling, ventricular geometry, diastolic filling pressure, right-sided hemodynamic load (tricuspid regurgitation), atrial fibrillation, and regional myocardial mechanics (including posteromedial papillary-supporting walls). Evaluating MR through global systolic indices alone misses this multidomain coupling.",
              "Di luar penyakit jantung rematik dan kelainan katup primer organik, regurgitasi mitral mencerminkan interaksi terpadu dilatasi atrium kiri, remodeling anulus, geometri ventrikel, tekanan pengisian diastolik, beban sisi kanan (regurgitasi trikuspid), fibrilasi atrium, serta mekanika dinding regional termasuk segmen penyangga otot papilaris posteromedial."
            )}
          </li>
          <li>
            <strong>{t("Continuous Phenotypic Gradients vs Forced Clusters (Component 3):", "Gradien Fenotipik Kontinu versus Klaster Diskrit Paksa (Komponen 3):")}</strong>{" "}
            {t(
              "Cardiovascular phenomapping studies frequently apply hard clustering algorithms that partition continuous biological variation into arbitrary discrete subtypes whose reproducibility collapses across temporal splits or alternative algorithms. Determining whether routine echocardiographic parameters organize into stable continuous latent axes rather than discrete clusters directly addresses this methodological gap.",
              "Studi fenomapping kardiovaskular kerap memaksakan klasterisasi diskrit pada variasi biologis kontinu yang sering kali rapuh lintas periode waktu dan algoritme. Menguji apakah parameter ekokardiografi rutin lebih tepat direpresentasikan sebagai dimensi laten kontinu yang stabil menjawab langsung kesenjangan metodologis tersebut."
            )}
          </li>
        </ol>
      </section>

      <section className="fn-panel">
        <h2>{t("2. Critical Comparison with State of the Art (2022–2026)", "2. Perbandingan Kritis State of the Art (2022–2026)")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Reference Study", "Penelitian Terdahulu")}</th>
                <th>{t("Domain", "Domain")}</th>
                <th>{t("Primary Approach", "Pendekatan Utama")}</th>
                <th>{t("Gap Addressed by FENOTIPE", "Kesenjangan yang Dijawab FENOTIPE")}</th>
              </tr>
            </thead>
            <tbody>
              {sotaRows.map((r) => (
                <tr key={r.study}>
                  <td><strong>{r.study}</strong></td>
                  <td>{r.domain}</td>
                  <td>{r.method}</td>
                  <td>{r.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("3. Theoretical & Conceptual Framework", "3. Kerangka Teoritis & Konseptual")}</h2>
          <p>
            {t(
              "The theoretical architecture rests on four deductive cardiovascular pillars: (i) regional-to-global LV systolic mechanics (17-segment model and ellipsoid vs disc summation geometry), (ii) closing-versus-tethering force balance of the mitral valve apparatus coupled to left atrial and right-sided hemodynamics, (iii) continuous latent-variable factor theory separating shared physiological variance from measurement-specific variance, and (iv) rigorous statistical learning validation (patient-level temporal partitioning, calibration, multiplicity control, and honest negative-finding reporting).",
              "Kerangka teoritis bertumpu pada empat pilar deduktif kardiovaskular: (i) mekanika sistolik regional-ke-global (model 17 segmen dan geometri elipsoid vs cakram), (ii) keseimbangan gaya penutupan-penarikan aparatus katup mitral yang bertautan dengan hemodinamika atrium kiri dan sisi kanan, (iii) teori faktor laten kontinu yang memisahkan varians bersama dari varians spesifik pengukuran, serta (iv) validasi statistical learning ketat (pemisahan temporal berbasis pasien, kalibrasi, kendali multiplisitas, dan pelaporan jujur hasil negatif)."
            )}
          </p>
          <p>
            {t(
              "Conceptually, the three analytical components operate in parallel on the same hospital archive—addressing measurement calibration (C1), cross-sectional clinical characterization (C2), and continuous multidimensional phenotypic representation (C3)—without artificially chaining calibrated outputs across components or claiming independent validation cohorts.",
              "Secara konseptual, ketiga komponen analisis bekerja secara paralel dan komplementer pada arsip rumah sakit yang sama—menjawab kalibrasi pengukuran (K1), karakterisasi klinis lintas-seksional (K2), dan representasi fenotipik multidimensional kontinu (K3)—tanpa menggabungkan keluaran model secara paksa maupun mengklaim kohort validasi independen."
            )}
          </p>
        </section>

        <section className="fn-panel">
          <h2>{t("4. Directional Hypotheses (H1–H3) & Exploratory Questions (E1–E4)", "4. Hipotesis Berarah (H1–H3) & Pertanyaan Eksploratori (E1–E4)")}</h2>
          <ul>
            <li><strong>H1 (Component 1):</strong> {t("Integrating LV geometry and 17-segment regional wall-motion indices with Teichholz LVEF significantly reduces MAE and systematic bias relative to Biplane Simpson compared with uncalibrated Teichholz.", "Integrasi geometri LV dan indeks gerak dinding 17 segmen dengan LVEF Teichholz menurunkan MAE dan bias sistematis terhadap Biplane Simpson secara bermakna dibandingkan Teichholz awal.")}</li>
            <li><strong>H2 (Component 2):</strong> {t("Multidomain echocardiographic integration (geometry, diastolic filling, LA, RV/TR, AF, global systolic/WMSI) significantly improves cross-sectional discrimination (AUROC/AUPRC) of documented MR ≥ 3 over four conventional global indices.", "Integrasi ekokardiografi multidomain meningkatkan diskriminasi lintas-seksional (AUROC/AUPRC) MR ≥ 3 secara bermakna dibandingkan kombinasi empat indeks global konvensional.")}</li>
            <li><strong>H3 (Component 3):</strong> {t("Routine multidimensional echocardiographic indicators form a reproducible continuous latent factor structure (Tucker congruence φ ≥ 0.95 across bootstrap and temporal splits) rather than strongly separated discrete clusters.", "Parameter ekokardiografi rutin membentuk struktur faktor laten kontinu yang reproduksibel (kongruensi Tucker φ ≥ 0,95 pada bootstrap dan evaluasi temporal) alih-alih klaster diskrit terpisah tajam.")}</li>
          </ul>
          <p>
            <strong>{t("Exploratory Questions (E1–E4):", "Pertanyaan Eksploratori (E1–E4):")}</strong>{" "}
            {t(
              "(E1) Impact of calibration on longitudinal method-switching discordance & IPW selection bias; (E2) independent incremental signal of posteromedial-supporting segments after BH-FDR multiplicity control & nonlinear ML comparison; (E3) proportional-odds homogeneity across cumulative MR thresholds and PISA discordance; (E4) leak-free clinical target discrimination and 12/14/16-variable sensitivity of continuous factor axes.",
              "(E1) Dampak kalibrasi pada diskordansi pergantian metode longitudinal & sensitivitas IPW; (E2) sinyal independen segmen penyangga posteromedial pascakoreksi BH-FDR & pembandingan ML non-linear; (E3) homogenitas kemiringan ambang kumulatif MR dan diskordansi PISA; (E4) diskriminasi target klinis bebas kebocoran langsung serta sensitivitas 12/14/16 parameter."
            )}
          </p>
        </section>
      </div>

      <section className="fn-panel">
        <h2>{t("5. Scientific Novelty Classification", "5. Klasifikasi Kebaruan Ilmiah")}</h2>
        <p>
          <StatusBadge status="info" text="NOVELTY TIER: IMPROVEMENT" />{" "}
          {t(
            "In accordance with strict doctoral scientific governance, FENOTIPE positions its novelty squarely in the Improvement category—NOT as a 'worldwide first' or Type-1 Invention. Its verifiable contribution lies in demonstrating that transparent, full-precision, auditable linear and latent-factor models built on routine Indonesian hospital echocardiographic archives achieve clinically meaningful measurement calibration, substantial multidomain MR characterization gain over conventional global indices, and temporally invariant 4-axis continuous phenomapping, while rigorously documenting where nonlinear ML, forced discrete clusters, and isolated regional proxies do NOT add validated value.",
            "Sesuai tata kelola ilmiah doktoral yang ketat, FENOTIPE memosisikan kebaruannya secara proporsional pada kategori Improvement—bukan klaim 'pertama di dunia' atau Invention Tipe-1. Kontribusi terverifikasinya adalah pembuktian bahwa model linier dan faktor laten yang transparan, berpresisi penuh, dan dapat diaudit pada arsip ekokardiografi rutin rumah sakit Indonesia menghasilkan kalibrasi pengukuran bermakna, peningkatan tajam karakterisasi MR multidomain melampaui indeks global, serta pemetaan fenotipik kontinu empat sumbu yang stabil secara temporal, sembari mendokumentasikan secara jujur keterbatasan ML non-linear, klaster diskrit, dan proksi regional terisolasi."
          )}
        </p>
      </section>

      <ResearchUseCallout
        variant="navy"
        title={t("Relationship Between the Three Analytical Components", "Hubungan Antara Ketiga Komponen Analisis")}
        text={t(
          "Component 1 addresses measurement calibration, Component 2 addresses cross-sectional clinical characterization, and Component 3 addresses continuous multidimensional phenotypic representation. They are integrated conceptually, theoretically, and clinically—NOT combined into a single composite diagnostic score or sequential computational chain.",
          "Komponen 1 menjawab kalibrasi pengukuran, Komponen 2 menjawab karakterisasi klinis lintas-seksional, dan Komponen 3 menjawab representasi fenotipik multidimensional kontinu. Ketiganya diintegrasikan pada tataran ilmiah, teoritis, dan interpretatif—bukan digabung menjadi satu skor diagnostik komposit atau rantai komputasi berurutan."
        )}
      />
    </article>
  );
}
