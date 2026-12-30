import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE } from "@fenotipe/research-evidence";
import { formatLocaleInt } from "@fenotipe/data-schema";
import { FigureFrame, PageToc, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";
import {
  ResearchTranslationDiagram,
  ScientificContributionSynthesisDiagram,
} from "@fenotipe/visualization";

interface AlignmentRow {
  dimensionEn: string;
  dimensionId: string;
  c1En: string;
  c1Id: string;
  c2En: string;
  c2Id: string;
  c3En: string;
  c3Id: string;
}

const ALIGNMENT_MATRIX_12: AlignmentRow[] = [
  {
    dimensionEn: "1. Clinical & Scientific Problem",
    dimensionId: "1. Masalah Klinis dan Ilmiah",
    c1En: "Linear basal Teichholz LVEF systematically overestimates systolic function when apical or mid-ventricular regional wall-motion abnormalities are present.",
    c1Id: "Pengukuran LVEF Teichholz berbasis diameter basal secara sistematis menaksir fungsi sistolik lebih tinggi saat gangguan gerak dinding apikal atau tengah terjadi.",
    c2En: "Single global indices fail to capture the multidomain structural, regional, filling-pressure, and right-heart alterations accompanying documented mitral regurgitation.",
    c2Id: "Indeks global tunggal tidak memadai untuk menangkap perubahan struktural, regional, tekanan pengisian, dan jantung kanan yang menyertai regurgitasi mitral terdokumentasi.",
    c3En: "Discrete disease categories and single-parameter cutoffs oversimplify overlapping structural, systolic, diastolic, and valvular cardiac remodeling.",
    c3Id: "Kategori penyakit diskrit dan ambang parameter tunggal terlalu menyederhanakan remodeling struktural, sistolik, diastolik, dan katup yang saling tumpang tindih.",
  },
  {
    dimensionEn: "2. Research Gap",
    dimensionId: "2. Kesenjangan Penelitian",
    c1En: "Quantitative calibration integrating 17-segment regional mechanics with routine geometry, alongside transparent longitudinal method-switching evaluation, remains scarce in Southeast Asian referral hospitals.",
    c1Id: "Kalibrasi kuantitatif yang memadukan mekanika 17 segmen dengan geometri rutin serta evaluasi transparan dampak pergantian metode longitudinal masih terbatas pada rumah sakit rujukan Asia Tenggara.",
    c2En: "Few routine-care studies compare multidomain linear versus nonlinear models using strictly non-MR predictors while testing specific segmental associations under multiplicity control.",
    c2Id: "Masih jarang studi layanan rutin yang membandingkan model multidomain linear dan non-linear dengan prediktor ketat bebas variabel MR sekaligus menguji asosiasi segmental dengan kontrol uji jamak.",
    c3En: "Many phenomapping studies impose discrete clusters without first rigorously testing whether routine echocardiographic data are fundamentally continuous.",
    c3Id: "Banyak penelitian fenomapping langsung memaksakan klaster diskrit tanpa terlebih dahulu menguji secara ketat apakah struktur data ekokardiografi rutin bersifat kontinu.",
  },
  {
    dimensionEn: "3. Research Question",
    dimensionId: "3. Pertanyaan Penelitian",
    c1En: "Can integrating 17-segment regional wall-motion indices and left ventricular geometry reduce Teichholz-versus-Biplane discordance and category reclassification?",
    c1Id: "Apakah integrasi indeks gerak dinding 17 segmen dan geometri ventrikel kiri dapat menurunkan diskordansi Teichholz terhadap Biplane serta reklasifikasi kategori LVEF?",
    c2En: "Does multidomain echocardiographic characterization improve discrimination of documented MR ≥ grade 3 beyond four global indices, and which regional segments show independent association?",
    c2Id: "Apakah karakterisasi ekokardiografi multidomain meningkatkan diskriminasi MR terdokumentasi ≥ derajat 3 melampaui empat indeks global, serta segmen mana yang berasosiasi independen?",
    c3En: "Do routine echocardiographic parameters organize into discrete clusters or stable, interpretable continuous latent dimensions across temporal cohorts?",
    c3Id: "Apakah parameter ekokardiografi rutin membentuk klaster diskrit atau dimensi laten kontinu yang stabil dan bermakna klinis lintas kohort temporal?",
  },
  {
    dimensionEn: "4. Specific Objective",
    dimensionId: "4. Tujuan Khusus",
    c1En: "Develop and temporally evaluate a parsimonious calibration model aligning Teichholz LVEF toward Biplane Simpson LVEF and quantify residual agreement limits.",
    c1Id: "Mengembangkan dan mengevaluasi secara temporal model kalibrasi parsimonious yang menyelaraskan LVEF Teichholz terhadap Biplane Simpson serta mengkuantifikasi batas kesepakatan residual.",
    c2En: "Evaluate multidomain non-MR characterization of documented MR ≥ grade 3, benchmark linear versus nonlinear algorithms, and assess segmental regional associations.",
    c2Id: "Mengevaluasi karakterisasi multidomain non-MR terhadap MR terdokumentasi ≥ derajat 3, membandingkan model linear dan non-linear, serta menguji asosiasi mekanika regional.",
    c3En: "Derive and test the structural stability, clinical interpretability, and target discrimination of continuous multidimensional echocardiographic latent factors.",
    c3Id: "Menurunkan serta menguji stabilitas struktural, keterbacaan klinis, dan daya diskriminasi target dari faktor laten ekokardiografi multidimensional kontinu.",
  },
  {
    dimensionEn: "5. Working Hypothesis",
    dimensionId: "5. Hipotesis Kerja",
    c1En: "Adding regional wall-motion and geometric indices reduces systematic bias and absolute calibration error relative to raw Teichholz measurements.",
    c1Id: "Penambahan indeks gerak dinding regional dan geometri menurunkan bias sistematis serta galat kalibrasi absolut dibandingkan pengukuran Teichholz mentah.",
    c2En: "Multidomain structural, diastolic, and right-sided parameters substantially outperform global indices alone, with posteromedial-supporting wall segments showing positive association.",
    c2Id: "Parameter multidomain struktural, diastolik, dan jantung kanan mengungguli indeks global saja, dengan segmen penyangga dinding posteromedial menunjukkan asosiasi positif.",
    c3En: "Routine hospital echocardiography exhibits low discrete clusterability and is better represented by reproducible continuous orthogonal physiological dimensions.",
    c3Id: "Ekokardiografi layanan rutin memiliki kecenderungan klasterisasi diskrit yang rendah sehingga lebih tepat direpresentasikan oleh dimensi fisiologis kontinu yang stabil.",
  },
  {
    dimensionEn: "6. Analytic Population",
    dimensionId: "6. Populasi Analitik",
    c1En: "Paired Teichholz–Biplane examinations (n = 3,793 total: 2,169 development 2019–2024; 1,624 temporal evaluation 2025–2026) plus 868 paired longitudinal follow-ups.",
    c1Id: "Pemeriksaan berpasangan Teichholz dan Biplane (n = 3.793 total: 2.169 pengembangan 2019–2024; 1.624 evaluasi temporal 2025–2026) serta 868 pasangan longitudinal.",
    c2En: "Examinations with known documented MR grade and no documented rheumatic or primary structural valve diagnosis (n = 8,732 total: 5,832 development; 2,900 temporal evaluation).",
    c2Id: "Pemeriksaan dengan derajat MR terdokumentasi jelas tanpa diagnosis rematik atau katup primer (n = 8.732 total: 5.832 pengembangan; 2.900 evaluasi temporal).",
    c3En: "Complete-case examinations across all 14 core structural, systolic, diastolic, right-sided, and valvular indicators (n = 7,061 total: 4,533 development; 2,528 temporal evaluation).",
    c3Id: "Pemeriksaan kasus lengkap pada seluruh 14 indikator inti struktural, sistolik, diastolik, jantung kanan, dan katup (n = 7.061 total: 4.533 pengembangan; 2.528 evaluasi temporal).",
  },
  {
    dimensionEn: "7. Core Clinical Variables",
    dimensionId: "7. Variabel Klinis Inti",
    c1En: "Teichholz LVEF, 17-segment regional wall-motion indices (global, basal, mid, apical, spatial dispersion, parasternal pair), LV cavity diameters, wall thickness, RWT, age, and sex.",
    c1Id: "LVEF Teichholz, indeks gerak dinding 17 segmen (global, basal, tengah, apikal, dispersi spasial, pasangan parasternal), diameter rongga LV, ketebalan dinding, RWT, usia, dan jenis kelamin.",
    c2En: "Nineteen strictly non-MR predictors spanning global systolic function, regional mechanics, LV/LA remodeling, diastolic Doppler, RV/TR indices, atrial fibrillation, age, and sex.",
    c2Id: "Sembilan belas prediktor ketat bebas variabel MR yang mencakup fungsi sistolik global, mekanika regional, remodeling LV/LA, Doppler diastolik, RV/TR, fibrilasi atrium, usia, dan jenis kelamin.",
    c3En: "Fourteen complete-case parameters spanning systolic contractility, LV cavity size, concentric wall thickness, LA enlargement, mitral Doppler filling, TAPSE, and MR/TR grades.",
    c3Id: "Empat belas parameter kasus lengkap mencakup kontraktilitas sistolik, ukuran rongga LV, ketebalan dinding konsentris, pembesaran LA, pengisian Doppler mitral, TAPSE, serta derajat MR/TR.",
  },
  {
    dimensionEn: "8. Analytical Method",
    dimensionId: "8. Metode Analisis",
    c1En: "L2-regularized linear Ridge calibration (α = 1.0) paired with companion L2 logistic regression for Biplane LVEF < 40%, Bland–Altman agreement, IPW sensitivity, and longitudinal analysis.",
    c1Id: "Kalibrasi regresi linear Ridge teregularisasi L2 (α = 1,0) disertai regresi logistik pendamping LVEF Biplane < 40%, analisis Bland–Altman, sensitivitas IPW, dan analisis longitudinal.",
    c2En: "Multidomain L2 logistic regression (C = 0.03) benchmarked against Random Forest and Histogram Gradient Boosting, feature-block ablation, FDR-controlled segmental models, and proportional-odds testing.",
    c2Id: "Regresi logistik multidomain L2 (C = 0,03) dibandingkan dengan Random Forest dan Histogram Gradient Boosting, ablasi blok fitur, uji segmental terkendali FDR, dan uji proportional odds.",
    c3En: "Horn Parallel Analysis, exploratory factor analysis with Varimax rotation and orientation alignment, Tucker congruence testing, Hopkins/silhouette clusterability audit, and leakage-free target tests.",
    c3Id: "Analisis Paralel Horn, analisis faktor eksploratori rotasi Varimax terorientasi, uji kongruensi Tucker, audit klasterisasi Hopkins dan siluet, serta evaluasi target bebas kebocoran.",
  },
  {
    dimensionEn: "9. Primary Empirical Result",
    dimensionId: "9. Hasil Empiris Utama",
    c1En: "Temporal MAE decreased from 3.63 to 2.84 pp (−0.78 pp), bias from +1.60 to −0.10 pp, limits of agreement width from 17.73 to 15.59 pp, and LVEF < 40% AUROC reached 0.9803.",
    c1Id: "MAE temporal turun dari 3,63 menjadi 2,84 pp (−0,78 pp), bias dari +1,60 menjadi −0,10 pp, lebar batas kesepakatan dari 17,73 menjadi 15,59 pp, dan AUROC LVEF < 40% mencapai 0,9803.",
    c2En: "Multidomain AUROC rose from 0.7539 to 0.8863 (+0.1324) and AUPRC from 0.1989 to 0.3790; Mid-Inferior Segment 10 remained independently associated (OR 1.462; FDR q = 0.0166).",
    c2Id: "AUROC multidomain meningkat dari 0,7539 menjadi 0,8863 (+0,1324) dan AUPRC dari 0,1989 menjadi 0,3790; Segmen 10 Mid-Inferior berasosiasi independen (OR 1,462; FDR q = 0,0166).",
    c3En: "Four continuous physiological axes achieved near-perfect structural reproducibility (bootstrap φ ≥ 0.977; temporal φ ≥ 0.987) while discrete clustering proved weak (Hopkins 0.601; silhouette 0.372).",
    c3Id: "Empat sumbu fisiologis kontinu mencapai reproduksibilitas struktural sangat tinggi (bootstrap φ ≥ 0,977; temporal φ ≥ 0,987), sedangkan klasterisasi diskrit lemah (Hopkins 0,601; siluet 0,372).",
  },
  {
    dimensionEn: "10. Clinical Interpretation",
    dimensionId: "10. Interpretasi Klinis",
    c1En: "Regional wall-motion asymmetry drives a substantial portion of linear-to-volumetric discrepancy; statistical calibration improves group-level agreement and mitigates cross-method longitudinal drift.",
    c1Id: "Asimetri gerak dinding regional mendorong sebagian besar perbedaan linear terhadap volumetrik; kalibrasi statistik memperbaiki kesepakatan kelompok dan menekan bias pergantian metode longitudinal.",
    c2En: "Significant mitral regurgitation coexists with integrated left-atrial, ventricular, diastolic, and right-sided remodeling beyond global LVEF, and parsimonious linear modeling matches nonlinear ensembles.",
    c2Id: "Regurgitasi mitral bermakna hadir bersama remodeling terpadu atrium kiri, ventrikel, diastolik, dan jantung kanan melampaui LVEF global, serta model linear parsimonious sebanding dengan ansambel non-linear.",
    c3En: "Routine cardiac remodeling in this referral cohort operates along four orthogonal clinical continua (systolic-regional, concentric hypertrophy, chamber dilation, and filling-pressure/valvular burden).",
    c3Id: "Remodeling jantung pada kohort rujukan ini bergerak sepanjang empat kontinum klinis ortogonal (sistolik-regional, hipertrofi konsentris, dilatasi rongga, serta beban pengisian dan katup).",
  },
  {
    dimensionEn: "11. Explicit Limitations & Null Findings",
    dimensionId: "11. Keterbatasan dan Temuan Negatif",
    c1En: "Residual limits of agreement remain clinically wide (15.59 pp); Biplane ≥ 50% subgroup discordance rose from 11.39% to 28.11%; IPW effective sample size narrowed to 236.7; Biplane is a comparator, not an error-free gold standard.",
    c1Id: "Batas kesepakatan residual masih lebar secara klinis (15,59 pp); diskordansi subkelompok Biplane ≥ 50% meningkat dari 11,39% menjadi 28,11%; ESS IPW menyempit ke 236,7; Biplane adalah pembanding, bukan baku emas tanpa galat.",
    c2En: "Cross-sectional only (not future prediction); nonlinear models showed no statistically discernible gain over L2; posteromedial proxy was borderline after FDR (q = 0.0504); five of nine covariates violated proportional odds; human adjudication (n = 229) remains pending.",
    c2Id: "Bersifat lintas-seksional (bukan prediksi masa depan); model non-linear tidak menunjukkan keunggulan bermakna atas L2; proksi posteromedial berada di ambang FDR (q = 0,0504); lima dari sembilan kovariat melanggar proportional odds; adjudikasi manusia (n = 229) masih tertunda.",
    c3En: "Low communality for deceleration time (0.099) and TAPSE (0.156) proves right-ventricular and relaxation indices retain independent clinical variance; Factor 4 shifts when valve variables are excluded (φ = 0.691); no external mortality outcomes.",
    c3Id: "Komunalitas rendah pada waktu deselerasi (0,099) dan TAPSE (0,156) membuktikan fungsi ventrikel kanan dan relaksasi tetap menyimpan informasi independen; Faktor 4 bergeser saat variabel katup dikeluarkan (φ = 0,691); belum tersedia luaran mortalitas eksternal.",
  },
  {
    dimensionEn: "12. Scientific Contribution",
    dimensionId: "12. Kontribusi Ilmiah",
    c1En: "Demonstrates transparent measurement harmonization grounded in 17-segment physiology and quantifies how longitudinal method switching can mimic true systolic decline.",
    c1Id: "Membuktikan harmonisasi pengukuran transparan berbasis fisiologi 17 segmen serta mengkuantifikasi bagaimana pergantian metode longitudinal dapat menyerupai penurunan sistolik sejati.",
    c2En: "Quantifies the exact incremental value of multidomain echocardiographic profiles over global indices while documenting parsimony and preserving strict non-leakage evaluation.",
    c2Id: "Mengkuantifikasi nilai tambah eksak profil ekokardiografi multidomain melampaui indeks global sambil menegaskan prinsip parsimoni dan evaluasi ketat bebas kebocoran target.",
    c3En: "Establishes an empirically verified continuous four-axis framework that avoids forced artificial phenogroups and documents which cardiac domains remain irreducible.",
    c3Id: "Menyajikan kerangka empat sumbu kontinu teruji secara empiris yang menghindari pemaksaan fenogrup buatan sekaligus memetakan domain jantung yang tetap tidak tereduksi.",
  },
];

export function SynthesisPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const ov = AGGREGATE_EVIDENCE.dataset.cohort_overlap;

  return (
    <article>
      <SectionHeader
        code={t("SECTION G · INTEGRATED SCIENTIFIC SYNTHESIS", "BAGIAN G · SINTESIS ILMIAH TERPADU")}
        title={t(
          "Scientific Alignment, Dissertation Novelty, and Integrated Synthesis",
          "Keselarasan Ilmiah, Kebaruan Disertasi, dan Sintesis Terpadu",
        )}
        subtitle={t(
          "Synthesizing measurement calibration, multidomain mitral regurgitation characterization, and continuous phenotypic representation into one cohesive doctoral contribution without forcing artificial model chaining.",
          "Menyatukan kalibrasi pengukuran, karakterisasi multidomain regurgitasi mitral, dan representasi fenotipik kontinu menjadi satu kontribusi doktoral yang utuh tanpa memaksakan penggabungan model secara buatan.",
        )}
      />

      <PageToc
        label={t("On this page", "Pada halaman ini")}
        items={[
          { id: "alignment-matrix", label: t("12-Dimension Alignment Matrix", "Matriks Keselarasan 12 Dimensi") },
          { id: "dissertation-novelty", label: t("Scientific Novelty (Improvement)", "Kebaruan Ilmiah Disertasi") },
          { id: "integrated-synthesis", label: t("Empirical vs Conceptual Synthesis", "Sintesis Empiris vs Konseptual") },
          { id: "translation-role", label: t("ML Role & Translation", "Peran ML & Translasi") },
        ]}
      />

      {/* 1. 12-Dimension Research Component Alignment Matrix */}
      <section className="fn-panel" id="alignment-matrix">
        <h2>{t("1. Research Component Alignment Matrix (12 Dimensions)", "1. Matriks Keselarasan Komponen Penelitian (12 Dimensi)")}</h2>
        <p style={{ fontSize: 13.5 }}>
          {t(
            "This matrix traces the complete scientific coherence of the dissertation from clinical problem to explicit limitations and scientific contribution across all three complementary analytical components.",
            "Matriks berikut menelusuri koherensi ilmiah lengkap disertasi mulai dari masalah klinis hingga keterbatasan eksplisit dan kontribusi ilmiah pada ketiga komponen analisis yang saling melengkapi.",
          )}
        </p>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th style={{ minWidth: 165 }}>{t("Research Dimension", "Dimensi Penelitian")}</th>
                <th style={{ minWidth: 220 }}>{t("Component I: LVEF Calibration", "Komponen I: Kalibrasi LVEF")}</th>
                <th style={{ minWidth: 220 }}>{t("Component II: Mitral Regurgitation", "Komponen II: Regurgitasi Mitral")}</th>
                <th style={{ minWidth: 220 }}>{t("Component III: Continuous Phenomapping", "Komponen III: Fenomapping Kontinu")}</th>
              </tr>
            </thead>
            <tbody>
              {ALIGNMENT_MATRIX_12.map((row) => (
                <tr key={row.dimensionEn}>
                  <td><strong>{isId ? row.dimensionId : row.dimensionEn}</strong></td>
                  <td style={{ fontSize: 12.6 }}>{isId ? row.c1Id : row.c1En}</td>
                  <td style={{ fontSize: 12.6 }}>{isId ? row.c2Id : row.c2En}</td>
                  <td style={{ fontSize: 12.6 }}>{isId ? row.c3Id : row.c3En}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Scientific Novelty and Contributions of the Dissertation */}
      <section className="fn-panel" id="dissertation-novelty">
        <h2>
          {t(
            "2. Scientific Novelty and Contributions of the Dissertation",
            "2. Kebaruan dan Kontribusi Ilmiah Disertasi",
          )}
        </h2>
        <p>
          {t(
            "In accordance with rigorous doctoral research standards, the scientific novelty of this dissertation is positioned transparently in the Improvement category: methodological and clinical characterization refinement within routine cardiovascular imaging, rather than a claim of a brand-new mathematical algorithm or a newly discovered disease entity.",
            "Sesuai standar penelitian doktoral yang akuntabel, kebaruan ilmiah disertasi ini ditempatkan secara proporsional pada kategori Improvement, yaitu penyempurnaan metodologis dan karakterisasi klinis dalam pencitraan kardiovaskular rutin, bukan klaim penemuan algoritma matematis baru ataupun entitas penyakit baru.",
          )}
        </p>
        <div className="fn-two-col">
          <div className="fn-contrast-card">
            <h3>{t("What Is Not Claimed as Novelty", "Hal yang Tidak Diklaim sebagai Kebaruan")}</h3>
            <ul style={{ marginBottom: 0 }}>
              <li>
                {t(
                  "Routine transthoracic echocardiography, 17-segment scoring, Ridge regression, L2 logistic regression, and exploratory factor analysis are individually well-established methods.",
                  "Ekokardiografi transtorakal rutin, penilaian 17 segmen, regresi Ridge, regresi logistik L2, dan analisis faktor eksploratori secara individual merupakan metode yang sudah mapan.",
                )}
              </li>
              <li>
                {t(
                  "The umbrella research name FENOTIPE is a project identifier, not a novel clinical algorithm, diagnostic classification, or source of scientific novelty.",
                  "Nama payung penelitian FENOTIPE merupakan identitas proyek, bukan algoritma klinis baru, klasifikasi diagnosis baru, maupun sumber kebaruan ilmiah.",
                )}
              </li>
              <li>
                {t(
                  "No unverified composite cardiovascular risk score or artificial discrete disease taxonomy is proposed.",
                  "Tidak diusulkan skor risiko kardiovaskular komposit yang belum tervalidasi ataupun taksonomi penyakit diskrit buatan.",
                )}
              </li>
            </ul>
          </div>

          <div className="fn-contrast-card">
            <h3>{t("Substantive Contributions in the Improvement Category", "Kontribusi Substantif dalam Kategori Improvement")}</h3>
            <ul style={{ marginBottom: 0 }}>
              <li>
                {t(
                  "Integrates measurement calibration, multidomain valvular characterization, and continuous phenotypic representation within one large routine hospital echocardiographic archive (13,745 examinations) from Indonesia.",
                  "Memadukan kalibrasi pengukuran, karakterisasi katup multidomain, dan representasi fenotipik kontinu dalam satu arsip ekokardiografi layanan rutin berskala besar (13.745 pemeriksaan) di Indonesia.",
                )}
              </li>
              <li>
                {t(
                  "Demonstrates empirically that parsimonious regularized linear and latent-factor models achieve competitive accuracy alongside transparent mathematical auditability without statistically discernible inferiority to complex nonlinear tree ensembles.",
                  "Membuktikan secara empiris bahwa model linear teregularisasi dan faktor laten yang parsimonious mencapai akurasi kompetitif dengan auditabilitas matematis penuh tanpa bukti inferioritas bermakna terhadap ansambel pohon non-linear.",
                )}
              </li>
              <li>
                {t(
                  "Corrects common analytical pitfalls in routine echocardiography: preserving undocumented valve status instead of zero-imputation, exposing longitudinal method-switching distortion, and rejecting weak discrete clustering in favor of verified continuous dimensions.",
                  "Memperbaiki jebakan analitik lazim pada ekokardiografi rutin, mencakup pelestarian status katup tidak terdokumentasi tanpa pengisian nol, pengungkapan bias pergantian metode longitudinal, serta penolakan klasterisasi diskrit yang lemah demi dimensi kontinu yang stabil.",
                )}
              </li>
            </ul>
          </div>
        </div>

        <FigureFrame
          figureId={t("DIAGRAM 12", "DIAGRAM 12")}
          title={t(
            "Synthesis of Scientific Contributions Across Measurement, Characterization, and Representation",
            "Sintesis Kontribusi Ilmiah Lintas Pengukuran, Karakterisasi, dan Representasi",
          )}
          population={t("Integrated dissertation synthesis (union n = 9,481 exams)", "Sintesis disertasi terintegrasi (gabungan n = 9.481 pemeriksaan)")}
          source={t("Consolidated Dissertation Scientific Findings", "Konsolidasi Temuan Ilmiah Disertasi")}
          locale={locale}
          preExplanation={t(
            "This diagram maps how verified empirical findings from each analytical layer converge into an integrated doctoral contribution while explicitly preserving negative findings and inference limits.",
            "Diagram ini memetakan cara temuan empiris terverifikasi dari tiap lapisan analisis bertemu membentuk kontribusi doktoral terpadu sambil mempertahankan temuan negatif dan batas inferensi secara eksplisit.",
          )}
          explanation={t(
            "Each column pairs an empirical improvement with its methodological boundary, demonstrating why scientific rigor requires reporting residual limits of agreement, nonsignificant nonlinear gains, and low-communality indicators alongside positive performance metrics.",
            "Setiap kolom memasangkan capaian perbaikan empiris dengan batas metodologisnya, memperlihatkan bahwa ketelitian ilmiah menuntut pelaporan batas kesepakatan residual, ketiadaan keunggulan non-linear yang bermakna, dan indikator berkomunalitas rendah secara sejajar dengan capaian positif.",
          )}
          interpretation={t(
            "The overarching contribution lies in structured multidimensional interpretation of routine echocardiography that remains faithful to cardiovascular physiology and statistical transparency.",
            "Kontribusi utamanya terletak pada kerangka interpretasi multidimensional ekokardiografi rutin yang tetap setia pada fisiologi kardiovaskular dan transparansi statistik.",
          )}
        >
          <ScientificContributionSynthesisDiagram locale={locale} />
        </FigureFrame>
      </section>

      {/* 3. Empirical Evidence vs Conceptual Synthesis */}
      <section className="fn-panel" id="integrated-synthesis">
        <h2>{t("3. Empirical Findings vs Conceptual Integration Boundaries", "3. Pemisahan Bukti Empiris dan Sintesis Konseptual")}</h2>
        <div className="fn-two-col">
          <div>
            <h3>{t("What Is Supported by Direct Empirical Evidence", "Hal yang Didukung Bukti Empiris Langsung")}</h3>
            <ul>
              <li>
                {t(
                  "Regional wall-motion asymmetry accounts for systematic Teichholz overestimation relative to Biplane Simpson, and longitudinal method switches create apparent LVEF shifts (−2.30 pp) that attenuate markedly after calibration (−0.37 pp).",
                  "Asimetri gerak dinding regional menjelaskan taksiran lebih sistematis Teichholz terhadap Biplane Simpson, dan pergantian metode longitudinal memunculkan pergeseran LVEF semu (−2,30 pp) yang menyusut bermakna pascakalibrasi (−0,37 pp).",
                )}
              </li>
              <li>
                {t(
                  "Documented MR ≥ grade 3 reflects a multidomain structural-hemodynamic signature (AUROC 0.8863 vs 0.7539 for four global indices), with Mid-Inferior Segment 10 retaining independent association after multiplicity control.",
                  "MR terdokumentasi ≥ derajat 3 mencerminkan profil struktural-hemodinamik multidomain (AUROC 0,8863 dibanding 0,7539 pada empat indeks global), dengan Segmen 10 Mid-Inferior mempertahankan asosiasi independen pascakontrol uji jamak.",
                )}
              </li>
              <li>
                {t(
                  "Four orthogonal continuous latent axes reproduce with very high congruence (φ ≥ 0.987 temporally), whereas discrete cluster separation remains weak.",
                  "Empat sumbu laten kontinu ortogonal terulang dengan kongruensi sangat tinggi (φ ≥ 0,987 secara temporal), sedangkan pemisahan klaster diskrit tetap lemah.",
                )}
              </li>
            </ul>
          </div>

          <div>
            <h3>{t("What Is Deliberately Kept Separate", "Hal yang Sengaja Dijaga Terpisah")}</h3>
            <ul>
              <li>
                <strong>{t("Not three independent validation cohorts:", "Bukan tiga kohort validasi independen:")}</strong>{" "}
                {t(
                  `All three analytic populations originate from the same referral hospital archive, with ${formatLocaleInt(ov.all_three, locale)} examinations overlapping across all three components simultaneously (union ${formatLocaleInt(ov.union_total, locale)} examinations).`,
                  `Ketiga populasi analitik berasal dari arsip rumah sakit rujukan yang sama dengan ${formatLocaleInt(ov.all_three, locale)} pemeriksaan hadir bersamaan pada ketiga komponen (gabungan ${formatLocaleInt(ov.union_total, locale)} pemeriksaan).`,
                )}
              </li>
              <li>
                <strong>{t("No forced computational chaining:", "Tanpa perangkaian komputasional paksa:")}</strong>{" "}
                {t(
                  "Calibrated LVEF from Component I is never fed into Component II or Component III. Each component preserves its exact locked estimand and population eligibility.",
                  "Nilai LVEF terkalibrasi dari Komponen I tidak pernah dimasukkan sebagai prediktor Komponen II maupun Komponen III. Setiap komponen mempertahankan estimand dan kelayakan populasinya secara ketat.",
                )}
              </li>
              <li>
                <strong>{t("No clinical prognostic or diagnostic claims:", "Tanpa klaim prognosis atau diagnosis klinis:")}</strong>{" "}
                {t(
                  "Without prospective clinical outcomes, completed human cardiologist adjudication, or multicenter external validation, all three components remain research-stage analytical models.",
                  "Tanpa luaran klinis prospektif, adjudikasi dokter spesialis jantung yang selesai, ataupun validasi eksternal multisenter, ketiga komponen tetap berstatus model analitik tahap penelitian.",
                )}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Role of Machine Learning & Research Translation Pathway */}
      <section className="fn-panel" id="translation-role">
        <h2>{t("4. Role of Machine Learning in Medical Science and Translation Pathway", "4. Posisi Machine Learning dalam Ilmu Kedokteran dan Alur Translasi")}</h2>
        <p>
          {t(
            "A central methodological lesson of this dissertation is scientific parsimony. In structured clinical echocardiography, regularized linear models and orthogonal latent-factor analysis delivered transparent parameter interpretability, exact mathematical reproducibility, and protection against overfitting without losing discriminative accuracy relative to more opaque tree ensembles. Machine learning therefore serves as a disciplined quantitative instrument to test cardiovascular hypotheses rather than an autonomous clinical decision-maker.",
            "Pelajaran metodologis utama dari disertasi ini adalah prinsip parsimoni ilmiah. Pada data ekokardiografi klinis terstruktur, model linear teregularisasi dan analisis faktor laten ortogonal memberikan keterbacaan parameter yang jernih, reproduksibilitas matematis eksak, serta ketahanan terhadap overfitting tanpa kehilangan akurasi diskriminatif dibanding ansambel pohon yang kurang transparan. Dengan demikian, machine learning berperan sebagai instrumen kuantitatif yang disiplin untuk menguji hipotesis kardiovaskular, bukan pengambil keputusan klinis otonom.",
          )}
        </p>

        <FigureFrame
          figureId={t("DIAGRAM 13", "DIAGRAM 13")}
          title={t(
            "Research Translation Pathway: From Dissertation Evidence to Future Clinical Validation",
            "Alur Translasi Penelitian: Dari Bukti Disertasi Menuju Validasi Klinis Masa Depan",
          )}
          population={t("Translational roadmap (current stage: single-center computational completion)", "Peta jalan translasi (tahap saat ini: penyelesaian komputasional satu pusat)")}
          source={t("Dissertation Translational Architecture", "Arsitektur Translasi Disertasi")}
          locale={locale}
          preExplanation={t(
            "This roadmap distinguishes completed research stages (retrospective extraction, temporal evaluation, academic portal, and research workstation) from mandatory future prerequisites prior to any clinical deployment.",
            "Peta jalan ini membedakan secara tegas tahapan penelitian yang telah selesai (ekstraksi retrospektif, evaluasi temporal, portal akademik, dan stasiun kerja riset) dari prasyarat wajib sebelum penerapan klinis apa pun.",
          )}
          explanation={t(
            "Stage 1 and Stage 2 are complete within the single-center archive. Stage 3 (blinded cardiologist adjudication of 229 stratified examinations) and Stage 4 (multicenter external validation with prospective outcomes) are explicitly demarcated as future research phases.",
            "Tahap 1 dan Tahap 2 telah selesai pada arsip satu pusat. Tahap 3 (adjudikasi tersamar oleh dokter spesialis jantung atas 229 pemeriksaan terstratifikasi) serta Tahap 4 (validasi eksternal multisenter dengan luaran prospektif) dipisahkan secara eksplisit sebagai tahapan penelitian lanjutan.",
          )}
          interpretation={t(
            "Clear stage separation protects patient safety, upholds ethical governance, and provides a realistic agenda for post-doctoral multicenter collaboration.",
            "Pemisahan tahap yang tegas menjaga keselamatan pasien, menegakkan tata kelola etik, serta menyusun agenda kolaborasi multisenter pascadoktoral yang realistis.",
          )}
        >
          <ResearchTranslationDiagram locale={locale} />
        </FigureFrame>
      </section>

      <ResearchUseCallout
        variant="teal"
        title={t("Operational Companion: FENOTIPE Research Workstation", "Pendamping Operasional: FENOTIPE Research Workstation")}
        text={t(
          "The verified mathematical formulations synthesized on this platform are directly implemented in the companion FENOTIPE Research Workstation (accessible via the top navigation bar) for interactive synthetic demonstrations, single-case educational analysis, and reproducible bilingual research reporting.",
          "Formulasi matematis terverifikasi yang disintesiskan pada platform ini telah diimplementasikan secara langsung dalam FENOTIPE Research Workstation pendamping (dapat diakses melalui bilah navigasi atas) untuk demonstrasi sintetis interaktif, analisis edukatif kasus tunggal, dan pelaporan riset dwibahasa yang reprodusibel.",
        )}
      />
    </article>
  );
}
