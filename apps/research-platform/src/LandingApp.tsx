import React, { useEffect } from "react";
import { ArrowRight, BookOpen, Cpu, FlaskConical, Layers, Lock, ShieldCheck, Wrench } from "lucide-react";
import {
  GLOBAL_NAV_LABELS,
  I18nProvider,
  NAV_LABELS,
  RESEARCH_USE_BANNER_TEXT,
  getEcosystemUrls,
  useDocumentTitle,
  useI18n,
} from "@fenotipe/internationalization";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { MODEL_MANIFEST } from "@fenotipe/scientific-engine";
import { GlobalFooter, GlobalTopbar, ResearchUseCallout, StatusBadge } from "@fenotipe/ui";

function LandingShell() {
  const { locale, setLocale, t } = useI18n();
  const urls = getEcosystemUrls(import.meta.env.BASE_URL);

  useDocumentTitle(
    "FENOTIPE Research — Multidimensional Echocardiographic Research Portal",
    "FENOTIPE Research — Portal Diseminasi Penelitian Ekokardiografi Multidimensional",
  );

  // Seamless backward compatibility for legacy hash routes on /fenotipe/
  useEffect(() => {
    if (typeof window === "undefined") return;
    const clean = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    if (clean && clean in NAV_LABELS) {
      window.location.replace(`${urls.platform}#/${clean}`);
    }
  }, [urls.platform]);

  return (
    <div className="fn-portal-root">
      <GlobalTopbar
        activeApp="home"
        urls={urls}
        locale={locale}
        onLocaleChange={setLocale}
        academicBadge={locale === "id" ? RESEARCH_IDENTITY.academicTagId : RESEARCH_IDENTITY.academicTagEn}
        brandSubtitle={t(
          "Faculty of Medicine · Universitas Syiah Kuala",
          "Fakultas Kedokteran · Universitas Syiah Kuala",
        )}
        navLabels={{
          home: GLOBAL_NAV_LABELS.home[locale],
          platform: GLOBAL_NAV_LABELS.platform[locale],
          workstation: GLOBAL_NAV_LABELS.workstation[locale],
          skipToMain: t("Skip to main content", "Lompat ke konten utama"),
          globalNavAria: t("Global FENOTIPE Research Navigation", "Navigasi Global Riset FENOTIPE"),
          languageSwitchAria: t("Language selector", "Pemilih bahasa"),
        }}
        researchUseBanner={RESEARCH_USE_BANNER_TEXT[locale]}
      />

      <main id="main-content" className="fn-portal-main">
        {/* Official Academic Identity Masthead */}
        <section className="fn-dissertation-hero fn-portal-hero" aria-labelledby="fenotipe-dissertation-title">
          <div className="fn-hero-kicker">
            {t(
              "DOCTORAL DISSERTATION RESEARCH PORTAL · FACULTY OF MEDICINE · UNIVERSITAS SYIAH KUALA",
              "PORTAL PENELITIAN DISERTASI DOKTOR · FAKULTAS KEDOKTERAN · UNIVERSITAS SYIAH KUALA",
            )}
          </div>
          <h1 id="fenotipe-dissertation-title" className="fn-hero-title">
            {locale === "id" ? RESEARCH_IDENTITY.titleId : RESEARCH_IDENTITY.titleEn}
          </h1>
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
              {locale === "id"
                ? `${RESEARCH_IDENTITY.departmentId}, ${RESEARCH_IDENTITY.location}`
                : `${RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`}
            </div>
            <div>
              <strong>{t("Observation Period", "Periode Observasi")}</strong>
              {locale === "id" ? RESEARCH_IDENTITY.observationPeriodId : RESEARCH_IDENTITY.observationPeriod}
            </div>
            <div>
              <strong>{t("Portal Components", "Komponen Portal")}</strong>
              {t(
                "Research Platform (Academic Dissemination) · Research Workstation (Synthetic Demonstration)",
                "Platform Riset (Diseminasi Akademik) · Workstation Riset (Demonstrasi Sintetis)",
              )}
            </div>
          </div>
        </section>

        {/* Two Equally Prominent Application Entry Cards */}
        <section className="fn-portal-section" aria-labelledby="ecosystem-apps-heading">
          <div className="fn-portal-section-head">
            <h2 id="ecosystem-apps-heading">
              {t("Two Complementary Academic Applications", "Dua Aplikasi Akademik yang Saling Melengkapi")}
            </h2>
            <p>
              {t(
                "FENOTIPE Research serves as the academic dissemination and computational demonstration portal for this doctoral dissertation. Readers may inspect the complete empirical findings on the Research Platform or explore the analytical models with fictional synthetic cases on the Research Workstation.",
                "FENOTIPE Research merupakan portal diseminasi akademik dan demonstrasi komputasional dari penelitian disertasi doktor ini. Pembaca dapat menelaah hasil empiris secara lengkap pada Platform Riset atau mengeksplorasi perilaku model analitik dengan kasus sintetis fiktif pada Workstation Riset.",
              )}
            </p>
          </div>

          <div className="fn-portal-app-grid">
            {/* Card 1: FENOTIPE Research Platform */}
            <article className="fn-app-card fn-app-card-platform">
              <div className="fn-app-card-top">
                <div className="fn-app-icon fn-app-icon-teal" aria-hidden="true">
                  <BookOpen size={20} />
                </div>
                <StatusBadge
                  status="verified"
                  text={t("Academic Dissemination Portal", "Portal Diseminasi Akademik")}
                />
              </div>

              <h3 className="fn-app-card-title">FENOTIPE Research Platform</h3>
              <p className="fn-app-card-desc">
                {t(
                  "Bilingual doctoral dissemination portal presenting the theoretical and conceptual framework, cohort architecture, mathematical methodology, full empirical findings across three analytical components, negative findings, clinical interpretation boundaries, and standardized Vancouver literature.",
                  "Portal diseminasi doktoral dwibahasa yang menyajikan kerangka teoritis dan konseptual, arsitektur populasi penelitian, metodologi matematis, hasil empiris lengkap pada ketiga komponen analisis, temuan negatif, batas interpretasi klinis, serta daftar pustaka bergaya Vancouver.",
                )}
              </p>

              <div className="fn-preview-box" aria-label={t("Research Platform preview", "Ringkasan isi Platform Riset")}>
                <div className="fn-preview-header">
                  <span>{t("Dissemination Scope", "Cakupan Diseminasi")}</span>
                  <span className="fn-preview-path">/fenotipe/platform/</span>
                </div>
                <ul className="fn-preview-list">
                  <li>
                    <Layers size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Framework, Data & Methodology:", "Kerangka, Data & Metodologi:")}</strong>{" "}
                      {t(
                        "Twelve-point scientific framework, hospital echocardiography cohort analysis (13,745 examinations), conceptual diagrams, and accessible statistical formulations.",
                        "Kerangka ilmiah terstruktur, karakteristik arsip ekokardiografi rumah sakit (13.745 pemeriksaan), diagram konseptual, dan formulasi statistik yang mudah dipahami.",
                      )}
                    </span>
                  </li>
                  <li>
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Complete Empirical Findings:", "Hasil Empiris Lengkap:")}</strong>{" "}
                      {t(
                        "Calibration of Teichholz LVEF against Biplane Simpson, multidomain mitral regurgitation characterization, continuous four-axis phenomapping, sensitivity analyses, and transparent limitations.",
                        "Kalibrasi LVEF Teichholz terhadap Biplane Simpson, karakterisasi regurgitasi mitral multidomain, pemetaan fenotipe kontinu empat dimensi, analisis sensitivitas, serta keterbatasan penelitian.",
                      )}
                    </span>
                  </li>
                  <li>
                    <FlaskConical size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Interactive Demonstration & References:", "Demonstrasi Interaktif & Pustaka:")}</strong>{" "}
                      {t(
                        "Educational synthetic case exploration with a clickable 17-segment left ventricular diagram and searchable 95-reference Vancouver bibliography.",
                        "Eksplorasi kasus sintetis edukatif dengan diagram 17 segmen ventrikel kiri interaktif serta daftar pustaka 95 referensi bergaya Vancouver.",
                      )}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="fn-app-card-actions">
                <a href={urls.platform} className="fn-btn-primary fn-btn-cta">
                  <span>{t("Open Research Platform", "Buka Platform Riset")}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <div className="fn-quick-links">
                  <a href={urls.platformFindings}>{t("Findings", "Hasil Penelitian")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformDataset}>{t("Dataset", "Data & Populasi")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformLab}>{t("Interactive Demo", "Demonstrasi")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformLibrary}>{t("References", "Daftar Pustaka")}</a>
                </div>
              </div>
            </article>

            {/* Card 2: FENOTIPE Research Workstation */}
            <article className="fn-app-card fn-app-card-workstation">
              <div className="fn-app-card-top">
                <div className="fn-app-icon fn-app-icon-amber" aria-hidden="true">
                  <Wrench size={20} />
                </div>
                <StatusBadge
                  status="info"
                  text={t("Public Synthetic Demonstration", "Demonstrasi Sintetis Publik")}
                />
              </div>

              <h3 className="fn-app-card-title">FENOTIPE Research Workstation</h3>
              <p className="fn-app-card-desc">
                {t(
                  "Interactive computational research environment demonstrating the three parallel analytical models developed in this dissertation using approved fictional synthetic cases. Functions handling actual clinical datasets or blinded adjudication remain restricted to controlled offline local environments.",
                  "Lingkungan komputasi riset interaktif untuk mendemonstrasikan ketiga model analitik paralel yang dikembangkan dalam disertasi ini menggunakan kasus sintetis fiktif. Fungsi pengolahan data klinis aktual dan adjudikasi tersamar tetap dibatasi pada lingkungan lokal terkendali secara luring.",
                )}
              </p>

              <div className="fn-preview-box fn-preview-box-caution" aria-label={t("Research Workstation preview", "Ringkasan isi Workstation Riset")}>
                <div className="fn-preview-header">
                  <span>{t("Demonstration Scope", "Cakupan Demonstrasi")}</span>
                  <span className="fn-preview-path">/fenotipe/workstation/</span>
                </div>
                <ul className="fn-preview-list">
                  <li>
                    <FlaskConical size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Structured Parameter Exploration:", "Eksplorasi Parameter Terstruktur:")}</strong>{" "}
                      {t(
                        "Ten clinical echocardiographic input domains, 17-segment regional wall-motion scoring, parallel outputs across all three analytical components, and side-by-side synthetic case comparison.",
                        "Sepuluh domain parameter ekokardiografi klinis, penilaian gerak dinding regional 17 segmen, keluaran paralel ketiga komponen analisis, dan perbandingan kasus sintetis berdampingan.",
                      )}
                    </span>
                  </li>
                  <li>
                    <Cpu size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Local Report Export:", "Ekspor Ringkasan Riset:")}</strong>{" "}
                      {t(
                        "Generates bilingual A4 PDF, structured CSV, and JSON research summaries directly inside the browser with zero external data transmission.",
                        "Menghasilkan ringkasan riset PDF A4 dwibahasa, tabel CSV terstruktur, dan berkas JSON secara langsung di peramban tanpa pengiriman data ke server luar.",
                      )}
                    </span>
                  </li>
                  <li>
                    <Lock size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Data Protection Boundary:", "Batas Perlindungan Data:")}</strong>{" "}
                      {t(
                        "Strictly excludes patient uploads, persistent patient storage, batch hospital processing, and blinded clinical adjudication from the public web portal.",
                        "Mengecualikan secara ketat unggahan data pasien, penyimpanan rekam pasien, pemrosesan batch rumah sakit, serta adjudikasi klinis tersamar dari portal publik.",
                      )}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="fn-app-card-actions">
                <a href={urls.workstation} className="fn-btn-primary fn-btn-cta">
                  <span>{t("Open Research Workstation", "Buka Workstation Riset")}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <div className="fn-quick-links">
                  <a href={`${urls.workstation}#/m03_wall_motion`}>{t("17-Segment Map", "Peta 17 Segmen")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={`${urls.workstation}#/m07_integrated_profile`}>{t("Integrated Profile", "Profil Terpadu")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={`${urls.workstation}#/m09_report_generator`}>{t("Research Reports", "Laporan Riset")}</a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Shared Scientific Engine Information */}
        <section className="fn-panel fn-engine-panel" aria-labelledby="shared-engine-heading">
          <div className="fn-engine-head">
            <div>
              <div className="fn-sec-code">{t("COMPUTATIONAL FIDELITY", "KETEPATAN KOMPUTASIONAL")}</div>
              <h2 id="shared-engine-heading" style={{ marginTop: 2 }}>
                {t("One Shared Scientific Computation Core", "Satu Inti Komputasi Ilmiah Bersama")}
              </h2>
            </div>
            <StatusBadge
              status="verified"
              text={t("Numerical Parity Verified (max |Δ| ≤ 2.13 × 10⁻¹⁴)", "Paritas Numerik Terverifikasi (maks |Δ| ≤ 2,13 × 10⁻¹⁴)")}
            />
          </div>

          <p className="fn-engine-lead">
            {t(
              "Both the Research Platform and the Research Workstation execute the identical set of four final statistical and latent-variable models derived from this dissertation, ensuring exact numerical consistency between published tables and interactive demonstrations.",
              "Platform Riset dan Workstation Riset menjalankan empat model statistik serta model faktor laten final yang identik dari penelitian disertasi ini sehingga keselarasan numerik antara tabel ilmiah dan demonstrasi interaktif tetap terjaga.",
            )}
          </p>

          <div className="fn-engine-grid">
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Final Analytical Models", "Model Analitik Final")}</div>
              <div className="fn-engine-v">{MODEL_MANIFEST.models.length} {t("Models", "Model")}</div>
              <div className="fn-engine-s">
                {t(
                  "Ridge regression for LVEF calibration, L2 logistic regression for LVEF < 40%, multidomain L2 logistic regression for MR ≥ 3, and oriented four-factor Varimax analysis.",
                  "Regresi Ridge untuk kalibrasi LVEF, regresi logistik L2 untuk LVEF < 40%, regresi logistik L2 multidomain untuk MR ≥ 3, serta analisis faktor Varimax empat dimensi.",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Numerical Consistency", "Konsistensi Numerik")}</div>
              <div className="fn-engine-v">{locale === "id" ? "2,13 × 10⁻¹⁴" : "2.13 × 10⁻¹⁴"}</div>
              <div className="fn-engine-s">
                {t(
                  "Maximum absolute difference verified against the final statistical reference models across 30 boundary test cases with complete threshold agreement.",
                  "Selisih absolut maksimum yang terverifikasi terhadap model referensi statistik final pada 30 kasus uji batas dengan kesesuaian klasifikasi penuh.",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Component Independence", "Independensi Komponen")}</div>
              <div className="fn-engine-v">{t("Strictly Parallel", "Paralel Ketat")}</div>
              <div className="fn-engine-s">
                {t(
                  "Calibrated LVEF is never automatically passed into mitral regurgitation or phenomapping models. Factor scoring requires all 14 parameters without silent imputation.",
                  "LVEF terkalibrasi tidak pernah dimasukkan secara otomatis ke model regurgitasi mitral atau fenomapping. Perhitungan skor faktor mensyaratkan 14 parameter lengkap tanpa imputasi tersembunyi.",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Privacy & Data Governance", "Privasi & Tata Kelola Data")}</div>
              <div className="fn-engine-v">{t("Browser-Local Only", "Lokal di Peramban")}</div>
              <div className="fn-engine-s">
                {t(
                  "All interactive computations execute locally within the user's browser with zero analytics, zero external requests, and zero patient-level data.",
                  "Seluruh komputasi interaktif berjalan lokal di dalam peramban pengguna tanpa analitik, tanpa pengiriman data eksternal, dan tanpa data tingkat pasien.",
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Mandatory Research-Use Limitation & Governance Notice */}
        <ResearchUseCallout
          variant="amber"
          title={t("Research-Use Scope and Data Protection Notice", "Batasan Penggunaan Penelitian dan Perlindungan Data")}
          text={t(
            "This portal is intended strictly for academic review, scientific dissemination, and educational demonstration. Neither application is validated or intended for clinical diagnosis, therapeutic decision-making, or replacement of standard transthoracic echocardiography. Blinded clinical adjudication and independent multicenter external validation remain pending. No patient-level records, hospital databases, or clinical narratives are hosted on this public website.",
            "Portal ini ditujukan khusus untuk penelaahan akademik, diseminasi ilmiah, dan demonstrasi pendidikan. Kedua aplikasi belum divalidasi secara klinis dan tidak dimaksudkan untuk diagnosis klinis, keputusan terapi, atau pengganti pemeriksaan ekokardiografi transtorakal standar. Adjudikasi klinis tersamar oleh dokter spesialis jantung dan validasi eksternal multisenter independen masih perlu dilaksanakan pada tahap lanjutan. Tidak ada data tingkat pasien, basis data rumah sakit, atau narasi klinis yang disimpan pada situs web publik ini.",
          )}
        />
      </main>

      <GlobalFooter
        promovendus={RESEARCH_IDENTITY.promovendus}
        affiliation={`${locale === "id" ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`}
        researchUseBanner={RESEARCH_USE_BANNER_TEXT[locale]}
      />
    </div>
  );
}

export function LandingApp({ initialLocale }: { initialLocale?: "en" | "id" } = {}) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <LandingShell />
    </I18nProvider>
  );
}

export default LandingApp;
