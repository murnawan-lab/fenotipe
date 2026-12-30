import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { FigureFrame, PageToc, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import {
  ConceptualFrameworkDiagram,
  TheoreticalFrameworkDiagram,
  ThreeComponentsIntegrationDiagram,
} from "@fenotipe/visualization";

export function FrameworkPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";

  const tocItems = [
    { id: "fw-rationale", label: t("1. Clinical Background & Gaps", "1. Latar Belakang & Kesenjangan") },
    { id: "fw-sota", label: t("2. State of the Art", "2. Telaah Literatur") },
    { id: "fw-theory", label: t("3. Theoretical & Conceptual", "3. Kerangka Teoritis & Konseptual") },
    { id: "fw-questions", label: t("4. Questions, Objectives & Hypotheses", "4. Masalah, Tujuan & Hipotesis") },
    { id: "fw-parallel", label: t("5. Three Components & ML Role", "5. Hubungan Komponen & Peran ML") },
    { id: "fw-novelty", label: t("6. Novelty & Contributions", "6. Kebaruan & Kontribusi") },
  ];

  const sotaRows = [
    {
      study: "İşleyen (2026) [13]",
      domain: t("LVEF Method Discordance", "Diskordansi Metode LVEF"),
      method: t("Single-plane apical four-chamber vs Biplane comparison", "Perbandingan apikal empat ruang tunggal terhadap Biplane"),
      gap: t(
        "Evaluated apical single-plane bias without multivariable calibration of linear Teichholz LVEF incorporating 17-segment regional wall-motion geometry.",
        "Menelaah bias bidang apikal tunggal tanpa kalibrasi multivariabel LVEF Teichholz linear yang memadukan geometri gerak dinding regional 17 segmen.",
      ),
    },
    {
      study: "Sveric et al. (2024) [48]",
      domain: t("Deep Learning LVEF vs CMR", "Deep Learning LVEF dibanding CMR"),
      method: t("End-to-end echocardiographic video neural networks", "Jaringan saraf tiruan pada video ekokardiografi mentah"),
      gap: t(
        "Requires raw DICOM cine archives unavailable in structured routine reporting databases of regional referral hospitals.",
        "Mensyaratkan arsip video DICOM mentah yang umumnya tidak tersedia pada basis data pelaporan terstruktur rumah sakit rujukan.",
      ),
    },
    {
      study: "Slivnick et al. (2024) [31]",
      domain: t("Regional Wall-Motion Analysis", "Analisis Gerak Dinding Regional"),
      method: t("Automated video-based regional wall-motion detection", "Deteksi otomatis gerak dinding regional berbasis video"),
      gap: t(
        "Focused on image detection without quantifying the incremental value of structured 17-segment scores for LVEF calibration or mitral regurgitation characterization.",
        "Berfokus pada deteksi citra tanpa mengkuantifikasi nilai tambah skor 17 segmen terstruktur untuk kalibrasi LVEF maupun karakterisasi regurgitasi mitral.",
      ),
    },
    {
      study: "Prasad et al. (2025) [35] & Mai et al. (2025) [34]",
      domain: t("Tabular Cardiovascular ML", "Machine Learning Data Tabular"),
      method: t("Benchmarking regularized logistic regression against tree ensembles", "Perbandingan regresi logistik teregularisasi terhadap model pohon"),
      gap: t(
        "Demonstrated that parsimonious linear models often rival nonlinear ensembles on structured clinical data, motivating direct linear-versus-nonlinear evaluation with calibration and negative-finding reporting.",
        "Menunjukkan bahwa model linier sederhana kerap menyaingi ensemble nonlinier pada data klinis terstruktur sehingga diperlukan uji banding langsung disertai evaluasi kalibrasi dan pelaporan hasil negatif.",
      ),
    },
    {
      study: "Kochav et al. (2022) [18] & Chen et al. (2025) [20]",
      domain: t("Mitral Regurgitation Mechanics", "Mekanika Regurgitasi Mitral"),
      method: t("Subpapillary mechanics and atrial/ventricular functional MR studies", "Kajian mekanika subpapilaris serta MR fungsional atrial dan ventrikular"),
      gap: t(
        "Examined relatively selective cohorts; large routine-hospital evaluations combining multidomain ablation, FDR-controlled regional testing, and cumulative-threshold slope checks remained limited.",
        "Menggunakan kohort rujukan terbatas; evaluasi skala besar pada arsip rutin yang memadukan ablasi multidomain, koreksi FDR regional, dan uji kemiringan ambang kumulatif masih terbatas.",
      ),
    },
    {
      study: "Peters et al. (2023) [26] & Egoavil et al. (2026) [28]",
      domain: t("Echocardiographic Phenomapping", "Fenomapping Ekokardiografi"),
      method: t("Methodological critique of clustering and continuous latent mapping", "Kritik metodologis klasterisasi dan pemetaan laten kontinu"),
      gap: t(
        "Warned against forcing discrete clusters onto continuous cardiovascular gradients, underscoring the need for Horn parallel analysis, temporal Tucker congruence, and formal clustering-tendency diagnostics.",
        "Mengingatkan risiko pemaksaan klaster diskrit pada gradien kardiovaskular kontinu sehingga diperlukan analisis paralel Horn, kongruensi Tucker temporal, serta uji kecenderungan pengelompokan formal.",
      ),
    },
  ];

  return (
    <article>
      <SectionHeader
        code={t("SECTION B · SCIENTIFIC FRAMEWORK", "BAGIAN B · KERANGKA ILMIAH PENELITIAN")}
        title={t("Clinical Rationale, Theoretical Architecture, Research Objectives, and Scientific Contributions", "Latar Belakang Klinis, Kerangka Teoritis dan Konseptual, Tujuan, serta Kontribusi Ilmiah")}
        subtitle={t(
          "Systematic 12-point scientific foundation unifying measurement calibration, cross-sectional mitral regurgitation characterization, and continuous phenotypic representation within one integrated doctoral dissertation.",
          "Landasan ilmiah sistematis yang menyatukan kalibrasi pengukuran, karakterisasi regurgitasi mitral lintas-seksional, dan representasi fenotipe kontinu dalam satu penelitian disertasi doktoral terintegrasi.",
        )}
      />

      <PageToc items={tocItems} label={t("In this section", "Daftar isi bagian ini")} />

      {/* 1. Clinical Background, Global Index Problem, Research Gaps & Multidimensional Rationale */}
      <section id="fw-rationale" className="fn-panel">
        <h2>{t("1. Clinical Background, Limitations of Global Indices, Research Gaps, and Multidimensional Rationale", "1. Latar Belakang Klinis, Keterbatasan Parameter Global, Kesenjangan Penelitian, dan Rasional Pendekatan Multidimensional")}</h2>
        <p>
          {t(
            "Transthoracic echocardiography is the primary noninvasive diagnostic modality for evaluating cardiac structure, ventricular contractility, diastolic hemodynamics, and valvular integrity in tertiary hospitals. Despite generating dozens of quantitative measurements per examination, routine clinical communication still relies heavily on single global parameters, most notably left ventricular ejection fraction (LVEF). Condensing complex cardiac physiology into a single global index creates three closely related scientific and clinical problems.",
            "Ekokardiografi transtorakal merupakan modalitas diagnostik noninvasif utama untuk menilai struktur jantung, kontraktilitas ventrikel, hemodinamika diastolik, dan integritas katup di rumah sakit rujukan. Meskipun satu pemeriksaan menghasilkan puluhan parameter kuantitatif, komunikasi klinis rutin masih bertumpu pada indeks global tunggal, terutama fraksi ejeksi ventrikel kiri (LVEF). Penyederhanaan fisiologi jantung yang kompleks ke dalam satu parameter global menimbulkan tiga persoalan ilmiah yang saling berkaitan.",
          )}
        </p>
        <ol>
          <li>
            <strong>{t("Measurement Geometry Discordance (Component I):", "Diskordansi Geometri Pengukuran (Komponen I):")}</strong>{" "}
            {t(
              "Linear Teichholz LVEF relies on an ellipsoid volume assumption derived from two basal parasternal long-axis walls (basal anteroseptal and basal inferolateral segments). When regional wall-motion abnormalities involve mid-ventricular or apical segments, as commonly observed in left anterior descending coronary territory ischemia, linear Teichholz systematically overestimates LVEF compared with volumetric Biplane Simpson. Switching measurement methods across serial visits further introduces method-related jumps that can be mistaken for biological change.",
              "LVEF metode Teichholz bertumpu pada asumsi volume elipsoid yang diukur dari dua dinding basal parasternal sumbu panjang (segmen anteroseptal basal dan inferolateral basal). Ketika gangguan gerak dinding regional mengenai segmen tengah atau apikal, seperti yang lazim dijumpai pada iskemia teritori arteri desendens anterior kiri, metode Teichholz menaksir LVEF lebih tinggi secara sistematis dibandingkan Biplane Simpson. Pergantian metode pengukuran antarkunjungan serial juga memicu lonjakan nilai yang berisiko disalahartikan sebagai perubahan biologis sejati.",
            )}
          </li>
          <li>
            <strong>{t("Multidomain Mitral Regurgitation Complexity (Component II):", "Kompleksitas Multidomain Regurgitasi Mitral (Komponen II):")}</strong>{" "}
            {t(
              "Outside rheumatic heart disease and primary structural leaflet pathology, mitral regurgitation reflects interacting alterations across left atrial dilation, annular geometry, left ventricular dilation, elevated diastolic filling pressure, right-sided hemodynamic load (tricuspid regurgitation), atrial fibrillation, and regional myocardial mechanics around the posteromedial papillary muscle region. Assessing mitral regurgitation solely through conventional global systolic indices overlooks this multidomain coupling.",
              "Di luar penyakit jantung rematik dan kelainan struktural daun katup primer, regurgitasi mitral mencerminkan interaksi antara dilatasi atrium kiri, geometri anulus, dilatasi ventrikel kiri, peningkatan tekanan pengisian diastolik, beban hemodinamika jantung kanan (regurgitasi trikuspid), fibrilasi atrium, serta mekanika dinding regional di sekitar penyangga otot papilaris posteromedial. Penilaian yang hanya mengandalkan indeks global konvensional tidak mampu menangkap keterkaitan multidomain tersebut.",
            )}
          </li>
          <li>
            <strong>{t("Continuous Phenotypic Variation versus Forced Discrete Subtypes (Component III):", "Variasi Fenotipik Kontinu dibanding Subtipe Diskrit Paksa (Komponen III):")}</strong>{" "}
            {t(
              "Many cardiovascular phenomapping studies apply hard clustering algorithms that divide continuous structural and hemodynamic variation into discrete groups whose boundaries often fail to replicate across time or alternative clustering methods. Testing whether routine echocardiographic measurements organize into temporally reproducible continuous latent dimensions directly addresses this methodological gap.",
              "Berbagai studi fenomapping kardiovaskular menerapkan algoritme pengelompokan diskrit yang membagi variasi struktural dan hemodinamika kontinu ke dalam kelompok kaku yang kerap tidak ajek lintas waktu maupun metode. Pengujian apakah parameter ekokardiografi rutin tersusun dalam dimensi laten kontinu yang stabil secara temporal menjawab langsung kesenjangan metodologis tersebut.",
            )}
          </li>
        </ol>
        <p>
          {t(
            "Multidimensional rationale: Integrating ventricular geometry, 17-segment regional mechanics, atrial remodeling, diastolic filling, right ventricular function, and strict valvular documentation within transparent, auditable analytical models enables fuller extraction of routine echocardiographic information without requiring specialized research hardware.",
            "Rasional pendekatan multidimensional: Integrasi geometri ventrikel, mekanika regional 17 segmen, remodeling atrium, pengisian diastolik, fungsi ventrikel kanan, dan dokumentasi katup ketat melalui model analitik yang transparan memungkinkan pemanfaatan informasi ekokardiografi rutin secara lebih menyeluruh tanpa bergantung pada perangkat akuisisi khusus.",
          )}
        </p>
      </section>

      {/* 2. State of the Art */}
      <section id="fw-sota" className="fn-panel">
        <h2>{t("2. Critical Comparison with State of the Art (2022–2026)", "2. Telaah Kritis Penelitian Terdahulu (2022–2026)")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>{t("Reference Study", "Penelitian Terdahulu")}</th>
                <th>{t("Scientific Domain", "Domain Ilmiah")}</th>
                <th>{t("Prior Approach", "Pendekatan Sebelumnya")}</th>
                <th>{t("Research Gap Addressed by This Dissertation", "Kesenjangan yang Dijawab Penelitian Disertasi Ini")}</th>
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

      {/* 3. Theoretical & Conceptual Framework + Diagrams 1 & 2 */}
      <section id="fw-theory" className="fn-panel">
        <h2>{t("3. Theoretical Foundation and Conceptual Framework", "3. Landasan Teoritis dan Kerangka Konseptual")}</h2>
        <p>
          {t(
            "The theoretical foundation of this dissertation integrates four established scientific domains: (1) regional-to-global left ventricular systolic mechanics connecting 17-segment contractility with ellipsoid versus biplane disc-summation volume geometry; (2) closing-versus-tethering force mechanics of the mitral valve apparatus coupled to left atrial remodeling, diastolic filling pressure, and right-sided load; (3) continuous latent-variable factor theory separating shared structural covariance from parameter-specific unique variance; and (4) statistical learning validation theory emphasizing patient-level temporal separation, probability calibration, multiplicity control, and honest reporting of negative findings.",
            "Landasan teoritis penelitian disertasi ini memadukan empat domain ilmiah utama: (1) mekanika sistolik regional-ke-global yang menghubungkan kontraktilitas 17 segmen dengan perbedaan geometri elipsoid dan penjumlahan cakram biplane; (2) keseimbangan gaya penutupan dan penarikan aparatus katup mitral yang bertautan dengan remodeling atrium kiri, tekanan pengisian diastolik, dan beban jantung kanan; (3) teori variabel laten kontinu yang memisahkan kovarians struktural bersama dari varians unik masing-masing parameter; serta (4) teori validasi pembelajaran statistik yang menekankan pemisahan temporal berbasis pasien, kalibrasi probabilitas, kendali multiplisitas, dan pelaporan jujur hasil negatif.",
          )}
        </p>

        <FigureFrame
          figureId={isId ? "DIAGRAM 1" : "DIAGRAM 1"}
          title={t("Theoretical Framework of the Doctoral Dissertation", "Diagram Kerangka Teoritis Penelitian Disertasi")}
          population={t("Conceptual synthesis grounded in cardiovascular physiology and statistical learning", "Sintesis konseptual berbasis fisiologi kardiovaskular dan pembelajaran statistik")}
          source={t("Doctoral Dissertation Framework (Chapter II)", "Kerangka Teoritis Disertasi (BAB II)")}
          locale={locale}
          preExplanation={t(
            "This diagram maps how limitations of isolated global echocardiographic indices connect through four deductive theoretical pillars to the three analytical components of this dissertation.",
            "Diagram ini memetakan keterkaitan antara keterbatasan indeks ekokardiografi global tunggal dengan empat pilar teoritis deduktif yang menopang ketiga komponen analisis penelitian disertasi ini.",
          )}
          explanation={t(
            "Read from top to bottom: the clinical problem of collapsing routine echocardiography into LVEF alone drives four theoretical pillars (LV mechanics, mitral multidomain coupling, latent factor theory, and statistical learning validation), converging on the multidimensional dissertation framework.",
            "Dibaca dari atas ke bawah: persoalan klinis penyederhanaan ekokardiografi rutin ke LVEF tunggal ditelaah melalui empat pilar teoritis (mekanika LV, keterkaitan multidomain mitral, teori faktor laten, dan validasi pembelajaran statistik) yang bermuara pada pendekatan multidimensional penelitian.",
          )}
          interpretation={t(
            "Each pillar directly justifies both the choice of clinical variables and the choice of interpretable, parsimonious statistical methods rather than opaque black-box architectures.",
            "Setiap pilar secara langsung mendasari pemilihan parameter klinis sekaligus pemilihan metode statistik yang transparan dan mudah diinterpretasikan secara klinis.",
          )}
        >
          <TheoreticalFrameworkDiagram locale={locale} />
        </FigureFrame>

        <FigureFrame
          figureId={isId ? "DIAGRAM 2" : "DIAGRAM 2"}
          title={t("Conceptual Framework: From Multidomain Echocardiographic Inputs to Three Parallel Components", "Diagram Kerangka Konseptual: Dari Parameter Ekokardiografi Multidomain ke Tiga Komponen Paralel")}
          population={t("Eight clinical echocardiographic domains across three complementary components", "Delapan domain parameter ekokardiografi pada tiga komponen saling melengkapi")}
          source={t("Doctoral Dissertation Conceptual Framework (Chapter II)", "Kerangka Konseptual Disertasi (BAB II)")}
          locale={locale}
          preExplanation={t(
            "The conceptual diagram illustrates how eight structured echocardiographic parameter domains feed independently into three parallel analytical components before converging at the level of scientific interpretation.",
            "Diagram konseptual ini memperlihatkan bagaimana delapan domain parameter ekokardiografi terstruktur masuk secara independen ke tiga komponen analisis paralel sebelum disintesis pada tataran interpretasi ilmiah.",
          )}
          explanation={t(
            "Left column lists the eight clinical input domains; center panels show the three parallel components (measurement calibration, cross-sectional MR characterization, and continuous phenomapping); right panel summarizes integrated scientific insights and strict non-clinical boundaries.",
            "Kolom kiri menampilkan delapan domain parameter klinis; bagian tengah memuat tiga komponen paralel (kalibrasi pengukuran, karakterisasi MR lintas-seksional, dan fenomapping kontinu); kolom kanan merangkum sintesis ilmiah terpadu serta batas nonklinis.",
          )}
          interpretation={t(
            "Crucially, arrows do NOT chain calibrated LVEF from Component I into Components II or III, preventing unvalidated error propagation across distinct estimands.",
            "Anak panah sengaja tidak menghubungkan keluaran LVEF terkalibrasi dari Komponen I ke Komponen II atau III guna mencegah perambatan galat lintas estimand yang belum divalidasi.",
          )}
          limitations={t(
            "Conceptual synthesis does not imply causal pathways or a unified diagnostic risk score.",
            "Sintesis konseptual tidak menyiratkan hubungan kausal maupun pembentukan skor risiko diagnostik gabungan.",
          )}
        >
          <ConceptualFrameworkDiagram locale={locale} />
        </FigureFrame>
      </section>

      {/* 4. Research Questions, General & Specific Objectives, and Hypotheses */}
      <section id="fw-questions" className="fn-panel">
        <h2>{t("4. Research Questions, General and Specific Objectives, and Hypotheses", "4. Pertanyaan Penelitian, Tujuan Umum dan Khusus, serta Hipotesis Penelitian")}</h2>
        <div className="fn-two-col">
          <div>
            <h3>{t("General Objective", "Tujuan Umum")}</h3>
            <p>
              {t(
                "To develop and temporally evaluate a machine learning-assisted multidimensional approach for characterizing cardiac structure and function from routine hospital transthoracic echocardiography beyond reliance on conventional global indices.",
                "Mengembangkan dan mengevaluasi secara temporal pendekatan multidimensional berbantuan machine learning untuk meningkatkan karakterisasi struktur dan fungsi jantung berdasarkan data ekokardiografi transtorakal rutin rumah sakit dibandingkan ketergantungan pada indeks global konvensional.",
              )}
            </p>
            <h3>{t("Specific Objectives", "Tujuan Khusus")}</h3>
            <ol>
              <li>
                {t(
                  "To develop and temporally evaluate a multivariable calibration model reducing systematic bias and discordance between Teichholz and Biplane Simpson LVEF using ventricular geometry and 17-segment regional wall-motion parameters.",
                  "Mengembangkan dan mengevaluasi secara temporal model kalibrasi multivariabel untuk menurunkan bias sistematis dan diskordansi antara LVEF Teichholz dan Biplane Simpson dengan memanfaatkan geometri ventrikel serta parameter gerak dinding regional 17 segmen.",
                )}
              </li>
              <li>
                {t(
                  "To quantify the incremental value of multidomain echocardiographic parameters over four conventional global indices in cross-sectional characterization of documented MR ≥ 3 and to evaluate independent regional wall-motion associations.",
                  "Mengkuantifikasi nilai tambah integrasi parameter ekokardiografi multidomain dibanding empat indeks global konvensional dalam karakterisasi lintas-seksional MR ≥ 3 terdokumentasi serta mengevaluasi asosiasi independen gerak dinding regional.",
                )}
              </li>
              <li>
                {t(
                  "To derive and assess the reproducibility of a continuous multidimensional phenotypic representation of cardiac structure and function while formally testing discrete clustering support.",
                  "Menurunkan dan menilai reproduksibilitas representasi fenotipe multidimensional kontinu struktur dan fungsi jantung sekaligus menguji secara formal dukungan terhadap pengelompokan diskrit.",
                )}
              </li>
              <li>
                {t(
                  "To synthesize the empirical results, negative findings, methodological parsimony, and clinical interpretation boundaries across all three components into one integrated doctoral framework.",
                  "Mensintesis temuan empiris, hasil negatif, prinsip parsimoni metodologis, dan batas interpretasi klinis dari ketiga komponen menjadi satu kerangka ilmiah doktoral terpadu.",
                )}
              </li>
            </ol>
          </div>

          <div>
            <h3>{t("Directional Hypotheses (H1–H3)", "Hipotesis Berarah (H1–H3)")}</h3>
            <ul>
              <li>
                <strong>{t("Hypothesis 1 (Component I):", "Hipotesis 1 (Komponen I):")}</strong>{" "}
                {t(
                  "Integrating ventricular geometry and 17-segment regional wall-motion indices with baseline Teichholz LVEF significantly reduces mean absolute error and systematic bias relative to Biplane Simpson compared with uncalibrated Teichholz.",
                  "Integrasi geometri ventrikel kiri dan indeks gerak dinding 17 segmen bersama LVEF Teichholz awal menurunkan galat absolut rerata dan bias sistematis terhadap Biplane Simpson secara bermakna dibandingkan Teichholz awal.",
                )}
              </li>
              <li>
                <strong>{t("Hypothesis 2 (Component II):", "Hipotesis 2 (Komponen II):")}</strong>{" "}
                {t(
                  "Multidomain echocardiographic integration significantly improves cross-sectional discrimination (AUROC and AUPRC) of documented MR ≥ 3 compared with four conventional global indices.",
                  "Integrasi parameter ekokardiografi multidomain meningkatkan diskriminasi lintas-seksional (AUROC dan AUPRC) MR ≥ 3 terdokumentasi secara bermakna dibandingkan kombinasi empat indeks global konvensional.",
                )}
              </li>
              <li>
                <strong>{t("Hypothesis 3 (Component III):", "Hipotesis 3 (Komponen III):")}</strong>{" "}
                {t(
                  "Routine multidimensional echocardiographic indicators form a reproducible continuous latent factor structure (Tucker congruence φ ≥ 0.95 across bootstrap and temporal evaluation) rather than strongly separated discrete clusters.",
                  "Parameter ekokardiografi rutin membentuk struktur faktor laten kontinu yang reproduksibel (kongruensi Tucker φ ≥ 0,95 pada bootstrap dan evaluasi temporal) dibandingkan klaster diskrit terpisah tajam.",
                )}
              </li>
            </ul>
            <h3>{t("Exploratory Research Questions (E1–E4)", "Pertanyaan Eksploratori (E1–E4)")}</h3>
            <p style={{ fontSize: 13.5 }}>
              {t(
                "(E1) Effect of LVEF calibration on longitudinal method-switching discordance and selection-bias sensitivity; (E2) FDR-adjusted regional wall-motion associations and linear-versus-nonlinear model comparisons; (E3) proportional-odds homogeneity across cumulative MR severity thresholds and quantitative PISA discordance; (E4) clinical target discrimination and 12/14/16-parameter sensitivity of the four continuous phenotypic axes.",
                "(E1) Dampak kalibrasi LVEF terhadap diskordansi pergantian metode longitudinal dan kepekaan bias seleksi; (E2) asosiasi gerak dinding regional terkoreksi FDR serta perbandingan model linier dan nonlinier; (E3) homogenitas kemiringan pada ambang kumulatif MR dan ketidakselarasan parameter PISA kuantitatif; (E4) diskriminasi target klinis dan sensitivitas himpunan 12, 14, serta 16 parameter pada keempat sumbu fenotipe kontinu.",
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 5. Relationship of the Three Parallel Components & Role of Machine Learning + Diagram 3 */}
      <section id="fw-parallel" className="fn-panel">
        <h2>{t("5. Relationship Between the Three Analytical Components and the Role of Machine Learning", "5. Hubungan Ketiga Komponen Penelitian dan Peran Machine Learning")}</h2>
        <p>
          {t(
            "This dissertation comprises one integrated investigation structured into three parallel, complementary analytical components derived from the same hospital archive: measurement calibration (Component I), cross-sectional clinical characterization (Component II), and continuous phenotypic representation (Component III). They are NOT sequential stages of a prediction pipeline and NOT three independent external validation cohorts. Machine learning is positioned strictly as an analytical instrument serving cardiovascular science—selected for interpretability, calibration quality, and resistance to overfitting—rather than as an end in itself.",
            "Penelitian disertasi ini merupakan satu studi terintegrasi yang tersusun atas tiga komponen analitik paralel dan saling melengkapi dari arsip rumah sakit yang sama: kalibrasi pengukuran (Komponen I), karakterisasi klinis lintas-seksional (Komponen II), dan representasi fenotipe kontinu (Komponen III). Ketiganya bukan tahapan berurutan dari satu pipeline prediksi serial dan bukan tiga kohort validasi eksternal independen. Machine learning ditempatkan secara proporsional sebagai instrumen analitik untuk menjawab persoalan ilmu kedokteran kardiovaskular, bukan sebagai tujuan akhir penelitian.",
          )}
        </p>

        <FigureFrame
          figureId={isId ? "DIAGRAM 3" : "DIAGRAM 3"}
          title={t("Integration of Three Parallel Analytical Components Within One Doctoral Study", "Diagram Integrasi Tiga Komponen Penelitian Paralel dalam Satu Studi Doktoral")}
          population={t("Shared RSUDZA hospital archive (13,745 examinations; 2019–2026)", "Arsip rumah sakit RSUDZA bersama (13.745 pemeriksaan; 2019–2026)")}
          source={t("Doctoral Dissertation Architecture (Chapters I–V)", "Arsitektur Disertasi Doktoral (BAB I–V)")}
          locale={locale}
          explanation={t(
            "Each column displays one analytical layer, its sample size across development and temporal evaluation windows, its primary scientific question, and its strict inference boundary.",
            "Setiap kolom menampilkan satu lapisan analitik, ukuran sampel pada jendela pengembangan dan evaluasi temporal, pertanyaan ilmiah utama, serta batas inferensi ketatnya.",
          )}
          interpretation={t(
            "Separating measurement, characterization, and structural representation preserves estimand clarity while allowing clinicians and reviewers to understand how all three perspectives complement one another.",
            "Pemisahan lapisan pengukuran, karakterisasi, dan representasi struktural menjaga ketepatan estimand sekaligus memperlihatkan bagaimana ketiga sudut pandang saling melengkapi.",
          )}
        >
          <ThreeComponentsIntegrationDiagram locale={locale} />
        </FigureFrame>
      </section>

      {/* 6. Scientific Novelty and Contributions of the Dissertation */}
      <section id="fw-novelty" className="fn-panel">
        <h2>{t("6. Scientific Novelty and Contributions of the Dissertation", "6. Kebaruan dan Kontribusi Ilmiah Disertasi")}</h2>
        <p>
          <StatusBadge status="info" text={t("Novelty Classification: Improvement", "Klasifikasi Kebaruan: Improvement")} />
        </p>
        <p>
          {t(
            "In accordance with rigorous doctoral standards, this dissertation positions its scientific novelty within the Improvement category rather than claiming an invention or 'first-ever' discovery. Scientific novelty is neither claimed from merely applying machine learning, nor from combining three analyses, nor from constructing a web portal. Instead, the verifiable academic contribution rests on empirical refinement across routine Indonesian hospital echocardiography:",
            "Sesuai standar akademik doktoral yang ketat, penelitian disertasi ini menempatkan kebaruan ilmiahnya pada kategori Improvement, bukan klaim invensi maupun klaim pertama di dunia. Kebaruan tidak diklaim semata-mata karena penggunaan machine learning, penggabungan tiga komponen analisis, ataupun pembangunan situs web. Kontribusi ilmiah yang dapat dipertanggungjawabkan bertumpu pada penyempurnaan empiris berbasis bukti pada arsip ekokardiografi rutin rumah sakit di Indonesia:",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Methodological Contribution:", "Kontribusi Metodologis:")}</strong>{" "}
            {t(
              "Establishes strict data-quality and missingness governance (M ≥ 12 segment completeness, refusal to coerce unspecified valve status to absent, patient-disjoint temporal evaluation) and empirically demonstrates parsimony where transparent regularized linear and latent-factor models rival nonlinear ensembles without sacrificing auditability.",
              "Menerapkan tata kelola mutu data dan semantik data hilang secara ketat (syarat minimal 12 segmen valid, penolakan konversi status katup tidak spesifik menjadi absen, serta pemisahan temporal berbasis pasien) sekaligus membuktikan parsimoni bahwa model linier teregularisasi dan faktor laten menyaingi model pohon nonlinier tanpa mengorbankan keterbacaan klinis.",
            )}
          </li>
          <li>
            <strong>{t("Clinical and Cardiovascular Contribution:", "Kontribusi Klinis dan Kardiovaskular:")}</strong>{" "}
            {t(
              "Quantifies the geometric mechanism of Teichholz-versus-Biplane discordance and method-switching error, demonstrates substantial multidomain gain over global indices in cross-sectional MR ≥ 3 characterization, clarifies the distinction between FDR-significant mid-inferior segment association and borderline composite posteromedial proxy findings, and identifies four temporally stable continuous cardiac phenotype axes.",
              "Mengkuantifikasi mekanisme geometris diskordansi Teichholz terhadap Biplane serta galat pergantian metode longitudinal, membuktikan peningkatan nyata karakterisasi MR ≥ 3 melalui integrasi multidomain dibandingkan empat indeks global, memperjelas perbedaan asosiasi segmen inferior tengah yang signifikan pascakoreksi FDR dibanding proksi posteromedial yang tidak mencapai ambang 0,05, serta mengidentifikasi empat dimensi fenotipe jantung kontinu yang stabil secara temporal.",
            )}
          </li>
          <li>
            <strong>{t("Conceptual Contribution and Future Agenda:", "Kontribusi Konseptual dan Agenda Lanjutan:")}</strong>{" "}
            {t(
              "Distinguishes measurement calibration, cross-sectional clinical characterization, and continuous phenotypic representation as parallel layers while preserving negative findings (residual calibration limits, nonsignificant nonlinear gains, weak discrete clustering) and defining a concrete agenda for blinded human clinical adjudication and prospective multicenter external validation.",
              "Memisahkan kalibrasi pengukuran, karakterisasi klinis lintas-seksional, dan representasi fenotipe kontinu sebagai tiga lapisan analitik paralel sembari mempertahankan pelaporan temuan negatif serta merumuskan agenda adjudikasi klinis tersamar dan validasi eksternal multisenter prospektif.",
            )}
          </li>
        </ul>
      </section>

      <ResearchUseCallout
        variant="navy"
        title={t("No Claim of Clinical Outcome Improvement or Care Readiness", "Tidak Ada Klaim Peningkatan Luaran Pasien maupun Kesiapan Layanan Klinis")}
        text={t(
          "This dissertation evaluates retrospective hospital echocardiographic characterization and temporal reproducibility. It does not claim improved patient survival, clinical effectiveness, or readiness for autonomous clinical deployment.",
          "Penelitian disertasi ini mengevaluasi karakterisasi ekokardiografi retrospektif dan reproduksibilitas temporal satu pusat. Penelitian ini tidak mengklaim peningkatan luaran klinis pasien, efektivitas pelayanan, maupun kesiapan implementasi klinis rutin.",
        )}
      />
    </article>
  );
}
