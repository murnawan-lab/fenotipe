import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { formatLocaleInt, formatLocaleNumber } from "@fenotipe/data-schema";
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
        title={t("Doctoral Dissertation Overview", "Ringkasan Penelitian Disertasi")}
        subtitle={t(
          "An integrated doctoral investigation in cardiovascular medicine examining multidimensional echocardiographic characterization through transparent statistical and machine learning models.",
          "Penelitian doktoral terintegrasi di bidang ilmu kedokteran kardiovaskular yang mengkaji karakterisasi ekokardiografi multidimensional melalui pemodelan statistik dan machine learning yang transparan.",
        )}
      />

      <section className="fn-dissertation-hero" aria-label={t("Official Dissertation Identity", "Identitas Resmi Disertasi")}>
        <div className="fn-hero-kicker">
          {t("DOCTORAL DISSERTATION IN MEDICAL SCIENCES · UNIVERSITAS SYIAH KUALA", "DISERTASI DOKTOR ILMU KEDOKTERAN · UNIVERSITAS SYIAH KUALA")}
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
            <strong>{t("Department & Institution", "Departemen & Institusi")}</strong>
            {locale === "id" ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, {RESEARCH_IDENTITY.location}
          </div>
          <div>
            <strong>{t("Data Archive Period", "Periode Arsip Data")}</strong>
            {locale === "id" ? RESEARCH_IDENTITY.observationPeriodId : RESEARCH_IDENTITY.observationPeriod}
          </div>
          <div>
            <strong>{t("Ethical Clearance", "Kelaikan Etik")}</strong>
            {t("No. 140/ETIK-RSUDZA/2026 (Protocol 26-06-153)", "No. 140/ETIK-RSUDZA/2026 (Protokol 26-06-153)")}
          </div>
        </div>
      </section>

      <div className="fn-metrics-grid">
        <MetricTile
          label={t("Hospital Echocardiography Archive", "Arsip Ekokardiografi Rumah Sakit")}
          value={formatLocaleInt(ds.total_examinations, locale)}
          sublabel={t(
            "Examinations (11,596 total patient entities; 10,852 strict medical-record verified)",
            "Pemeriksaan (11.596 entitas pasien total; 10.852 terverifikasi rekam medis ketat)",
          )}
          accent="navy"
        />
        <MetricTile
          label={t("Component I · LVEF Calibration", "Komponen I · Kalibrasi LVEF")}
          value={`MAE ${formatLocaleNumber(s1Eval.f3_ridge.mae, locale, 2)} pp`}
          sublabel={t(
            `Reduced from ${formatLocaleNumber(s1Eval.raw.mae, locale, 2)} pp uncalibrated Teichholz (n = 1,624; −0.78 pp)`,
            `Menurun dari ${formatLocaleNumber(s1Eval.raw.mae, locale, 2)} poin persen Teichholz awal (n = 1.624; −0,78 pp)`,
          )}
          accent="teal"
        />
        <MetricTile
          label={t("Component II · MR ≥ 3 Characterization", "Komponen II · Karakterisasi MR ≥ 3")}
          value={`AUROC ${formatLocaleNumber(b5Auroc, locale, 4)}`}
          sublabel={t(
            `Multidomain model vs ${formatLocaleNumber(b0Auroc, locale, 4)} four global indices (n = 2,900; +0.1324)`,
            `Model multidomain dibanding ${formatLocaleNumber(b0Auroc, locale, 4)} empat indeks global (n = 2.900; +0,1324)`,
          )}
          accent="teal"
        />
        <MetricTile
          label={t("Component III · Continuous Phenomapping", "Komponen III · Fenomapping Kontinu")}
          value={locale === "id" ? "φ ≥ 0,987" : "φ ≥ 0.987"}
          sublabel={t(
            "Temporal Tucker congruence across four continuous cardiac axes (N = 7,061)",
            "Kongruensi Tucker temporal lintas empat dimensi jantung kontinu (N = 7.061)",
          )}
          accent="navy"
        />
      </div>

      <section className="fn-panel">
        <h2>{t("Research Abstract", "Abstrak Penelitian")}</h2>
        {locale === "en" ? (
          <>
            <p>
              Routine transthoracic echocardiography generates detailed multidimensional measurements encompassing chamber dimensions, left ventricular hypertrophy, global and 17-segment regional myocardial contractility, diastolic filling, right ventricular function, and valvular abnormalities. In daily clinical reporting, however, cardiovascular assessment is frequently condensed into isolated global indices, particularly left ventricular ejection fraction (LVEF). Relying on a single summary measure conceals regional wall-motion asymmetry, cross-chamber hemodynamic coupling, and systematic measurement discordance between linear Teichholz and volumetric Biplane Simpson methods.
            </p>
            <p>
              This integrated doctoral research developed and temporally evaluated a machine learning-assisted multidimensional framework using a seven-year routine hospital echocardiography archive from RSUD dr. Zainoel Abidin, Banda Aceh (13,745 examinations from August 2019 through September 2026, representing 11,596 total patient entities, of which 10,852 achieved strict medical-record verification). Three parallel, complementary analytical components were investigated under strict patient-disjoint temporal partitioning (2019–2024 development; 2025–2026 temporal evaluation): (I) Ridge regression calibration of linear Teichholz LVEF against Biplane Simpson as clinical comparator (n = 2,169 development; n = 1,624 evaluation), (II) multidomain L2-regularized logistic regression for cross-sectional characterization of documented moderate-to-severe or severe mitral regurgitation (MR ≥ 3) after excluding documented rheumatic and primary valvular diagnoses (n = 5,832 development; n = 2,900 evaluation), and (III) oriented four-factor Varimax exploratory factor analysis for continuous multidimensional phenomapping across 14 core echocardiographic parameters (n = 4,533 development; n = 2,528 evaluation).
            </p>
            <p>
              In Component I, Ridge calibration reduced absolute LVEF error from {s1Eval.raw.mae.toFixed(2)} to {s1Eval.f3_ridge.mae.toFixed(2)} percentage points (−0.78 pp), eliminated positive systematic bias (+1.60 to −0.10 pp), narrowed 95% Bland–Altman limits of agreement from 17.73 to 15.59 pp, and lowered overall three-band reclassification from 18.17% to 15.21%. Residual limits of agreement and increased discordance within the preserved-LVEF subgroup (≥50%) nevertheless confirm that calibration cannot substitute for direct Biplane assessment. In Component II, multidomain integration substantially outperformed four conventional global indices for cross-sectional MR ≥ 3 characterization (AUROC {b5Auroc.toFixed(4)} vs {b0Auroc.toFixed(4)}; AUPRC {b5Auprc.toFixed(4)} vs {b0Auprc.toFixed(4)}). Regional analysis showed a statistically significant association for the mid-inferior segment after false discovery rate adjustment (OR 1.462; q = 0.0166), whereas the composite posteromedial-supporting wall index did not meet the 0.05 significance threshold (OR 1.450; q = 0.0504), and neither nonlinear ensemble demonstrated statistically discernible discrimination gain over linear L2 regression (Random Forest AUROC {rfAuroc.toFixed(4)}, p = 0.600; Histogram Gradient Boosting AUROC {hgbAuroc.toFixed(4)}, p = 0.358). In Component III, four clinically interpretable continuous dimensions (systolic dysfunction and regional wall motion, LV dilation and hypertrophy, concentric LV remodeling, and valvular regurgitation with ventricular filling) exhibited high bootstrap (φ ≥ 0.977) and temporal congruence (φ ≥ 0.987), while clustering diagnostics favored continuous representation over discrete subtypes (Gaussian-null Hopkins 0.601; silhouette 0.372).
            </p>
          </>
        ) : (
          <>
            <p>
              Pemeriksaan ekokardiografi transtorakal rutin menghasilkan pengukuran multidimensional yang kaya, mencakup dimensi ruang jantung, hipertrofi ventrikel kiri, kontraktilitas miokardium global dan regional 17 segmen, pengisian diastolik, fungsi ventrikel kanan, serta kelainan katup. Dalam praktik pelaporan rumah sakit sehari-hari, penilaian fungsi jantung masih sering diringkas ke dalam indeks global tunggal, khususnya fraksi ejeksi ventrikel kiri (LVEF). Penyederhanaan tersebut menyamarkan asimetri gerak dinding regional, keterkaitan hemodinamika antarkompartemen, serta ketidakselarasan pengukuran antara metode linear Teichholz dan metode volumetrik Biplane Simpson.
            </p>
            <p>
              Penelitian disertasi doktoral terintegrasi ini mengembangkan dan mengevaluasi secara temporal pendekatan multidimensional berbantuan machine learning pada arsip ekokardiografi rutin tujuh tahun di RSUD dr. Zainoel Abidin, Banda Aceh (13.745 pemeriksaan pada Agustus 2019 hingga September 2026; mencakup 11.596 entitas pasien total dengan 10.852 entitas terverifikasi rekam medis ketat). Tiga komponen analisis paralel yang saling melengkapi dilaksanakan dengan pemisahan temporal berbasis entitas pasien tanpa tumpang tindih (pengembangan 2019–2024; evaluasi temporal 2025–2026): (I) kalibrasi LVEF Teichholz terhadap pembanding klinis Biplane Simpson berbasis regresi Ridge (n = 2.169 pengembangan; n = 1.624 evaluasi), (II) karakterisasi lintas-seksional regurgitasi mitral terdokumentasi derajat sedang-berat atau berat (MR ≥ 3) setelah mengeksklusi diagnosis penyakit jantung rematik dan kelainan katup primer terdokumentasi melalui regresi logistik L2 multidomain (n = 5.832 pengembangan; n = 2.900 evaluasi), serta (III) pemetaan fenotipe multidimensional kontinu berbasis analisis faktor eksploratori empat dimensi berotasi Varimax pada 14 parameter ekokardiografi inti (n = 4.533 pengembangan; n = 2.528 evaluasi).
            </p>
            <p>
              Pada Komponen I, kalibrasi regresi Ridge menurunkan galat absolut rerata LVEF dari 3,63 menjadi 2,84 poin persen (−0,78 poin persen), menghilangkan bias sistematis positif (+1,60 menjadi −0,10 poin persen), menyempitkan lebar batas kesepakatan Bland–Altman 95% dari 17,73 menjadi 15,59 poin persen, dan menurunkan reklasifikasi tiga kategori dari 18,17% menjadi 15,21%. Namun, lebar batas kesepakatan residual serta peningkatan diskordansi pada subkelompok LVEF ≥ 50% menegaskan bahwa kalibrasi tidak dapat menggantikan pengukuran Biplane langsung. Pada Komponen II, integrasi parameter multidomain melampaui kombinasi empat indeks global konvensional secara nyata dalam karakterisasi lintas-seksional MR ≥ 3 (AUROC 0,8863 dibanding 0,7539; AUPRC 0,3790 dibanding 0,1989). Analisis regional menunjukkan asosiasi signifikan pada segmen inferior tengah pascakoreksi Benjamini–Hochberg FDR (OR 1,462; q = 0,0166), sedangkan indeks gabungan dinding penyangga posteromedial tidak mencapai ambang signifikansi 0,05 (OR 1,450; q = 0,0504). Kedua model pohon nonlinier tidak menunjukkan peningkatan diskriminasi yang bermakna secara statistik dibanding regresi logistik L2 (Random Forest AUROC 0,8891, p = 0,600; Histogram Gradient Boosting AUROC 0,8812, p = 0,358). Pada Komponen III, empat dimensi kontinu yang bermakna klinis (disfungsi sistolik dan gerak dinding regional, dilatasi dan hipertrofi ventrikel kiri, remodeling konsentrik ventrikel kiri, serta karakteristik regurgitasi katup dan pengisian ventrikel) memperlihatkan stabilitas bootstrap (φ ≥ 0,977) dan stabilitas temporal tinggi (φ ≥ 0,987), dengan bukti diagnostik pengelompokan yang mendukung representasi kontinu dibanding kelompok diskrit (Hopkins nol-Gaussian 0,601; silhouette 0,372).
            </p>
          </>
        )}
      </section>

      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Research Questions", "Rumusan Masalah Penelitian")}</h2>
          <p>
            <strong>{t("Primary Research Question:", "Rumusan Masalah Utama:")}</strong>{" "}
            {t(
              "How can a machine learning-assisted multidimensional approach improve the characterization of cardiac structure and function from routine echocardiographic data compared with approaches relying on conventional global indices?",
              "Bagaimana pendekatan multidimensional berbantuan machine learning dapat meningkatkan karakterisasi struktur dan fungsi jantung berdasarkan data ekokardiografi rutin dibandingkan pendekatan yang bertumpu pada indeks global konvensional?",
            )}
          </p>
          <ol>
            <li>
              {t(
                "How accurately can integrating left ventricular geometry and 17-segment regional wall-motion parameters calibrate Teichholz LVEF toward Biplane Simpson and reduce cross-method discordance?",
                "Sejauh mana integrasi geometri ventrikel kiri dan parameter gerak dinding regional 17 segmen dapat mengkalibrasi LVEF metode Teichholz terhadap Biplane Simpson serta menurunkan diskordansi antarmetode?",
              )}
            </li>
            <li>
              {t(
                "To what extent does integrating multidomain echocardiographic parameters improve cross-sectional characterization of documented MR ≥ 3 beyond four conventional global indices, and what is the independent association of regional wall motion?",
                "Sejauh mana integrasi parameter ekokardiografi multidomain meningkatkan karakterisasi lintas-seksional MR ≥ 3 terdokumentasi dibandingkan empat indeks global konvensional, serta bagaimana asosiasi independen gerak dinding regional?",
              )}
            </li>
            <li>
              {t(
                "Can routine multidimensional echocardiographic parameters establish a stable, clinically interpretable continuous phenotypic representation rather than unvalidated discrete clusters?",
                "Dapatkah parameter ekokardiografi rutin membentuk representasi fenotipe multidimensional kontinu yang stabil dan bermakna klinis dibandingkan pengelompokan diskrit?",
              )}
            </li>
            <li>
              {t(
                "How do the empirical findings, negative results, and inference boundaries across the three analytical components synthesize into a cohesive medical-science contribution?",
                "Bagaimana sintesis temuan empiris, hasil negatif, dan batas inferensi dari ketiga komponen analisis membentuk kontribusi ilmiah yang utuh dalam ilmu kedokteran kardiovaskular?",
              )}
            </li>
          </ol>
        </section>

        <section className="fn-panel">
          <h2>{t("Scientific Positioning and Scope Boundaries", "Posisi Ilmiah dan Batas Ruang Lingkup")}</h2>
          <ul>
            <li>
              <strong>{t("Dissertation Novelty Category:", "Kategori Kebaruan Disertasi:")}</strong>{" "}
              {t(
                "Improvement. This dissertation refines routine echocardiographic characterization through transparent, parsimonious linear and latent-variable models without claiming invention of a new diagnostic entity or clinical superiority on patient outcomes.",
                "Kategori Improvement. Penelitian disertasi ini menyempurnakan karakterisasi ekokardiografi rutin melalui model linier dan faktor laten yang transparan serta sederhana, tanpa mengklaim penciptaan entitas penyakit baru maupun bukti perbaikan luaran klinis pasien.",
              )}
            </li>
            <li>
              <strong>{t("Distinction Between Research and Software:", "Pembedaan Penelitian dan Perangkat Lunak:")}</strong>{" "}
              {t(
                "FENOTIPE Research is the academic dissemination and computational demonstration platform; scientific novelty resides strictly in the dissertation's empirical methods, clinical insights, and rigorously documented negative findings.",
                "FENOTIPE Research berperan sebagai portal diseminasi akademik dan sarana demonstrasi komputasional. Kebaruan ilmiah terletak pada pendekatan metodologis, bukti empiris, dan pelaporan jujur hasil negatif penelitian disertasi ini, bukan pada perangkat lunaknya.",
              )}
            </li>
            <li>
              <strong>{t("Unresolved Validation Milestones:", "Tahap Validasi Lanjutan:")}</strong>{" "}
              {t(
                "Blinded human cardiologist adjudication of the 229-examination verification sample and independent multicenter external validation have not yet been completed.",
                "Adjudikasi klinis tersamar oleh dokter spesialis jantung terhadap sampel 229 pemeriksaan serta validasi eksternal multisenter independen belum dilaksanakan.",
              )}
            </li>
          </ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            <button type="button" className="fn-btn-primary" onClick={() => onNavigate("findings")}>
              {t("Explore Complete Findings →", "Telusuri Hasil Penelitian Lengkap →")}
            </button>
            <button type="button" className="fn-btn-outline" onClick={() => onNavigate("framework")}>
              {t("Scientific Framework", "Kerangka Ilmiah")}
            </button>
            <button type="button" className="fn-btn-outline" onClick={() => onNavigate("synthesis")}>
              {t("Alignment Matrix & Novelty", "Matriks Keselarasan & Kebaruan")}
            </button>
          </div>
        </section>
      </div>

      <ResearchUseCallout
        variant="amber"
        title={t("Mandatory Scientific Interpretation Boundaries", "Batas Interpretasi Ilmiah Wajib")}
        text={t(
          "Biplane Simpson serves as a clinical research comparator rather than an error-free biological gold standard. Mitral regurgitation characterization is strictly cross-sectional rather than future event prediction. The four latent factors constitute continuous research coordinates rather than established clinical diagnoses. The 2025–2026 evaluation represents single-center temporal evaluation and must not be interpreted as independent external validation.",
          "Metode Biplane Simpson berperan sebagai pembanding klinis penelitian dan bukan baku emas biologis bebas galat. Karakterisasi regurgitasi mitral bersifat lintas-seksional murni, bukan prediksi kejadian masa depan. Keempat faktor laten merupakan koordinat riset kontinu dan bukan diagnosis klinis baku. Evaluasi periode 2025–2026 merupakan evaluasi temporal satu pusat, bukan validasi eksternal independen.",
        )}
      />
    </article>
  );
}
