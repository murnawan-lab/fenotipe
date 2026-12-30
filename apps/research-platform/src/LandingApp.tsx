import React, { useEffect } from "react";
import { ArrowRight, BookOpen, Cpu, FlaskConical, Layers, Lock, ShieldCheck, Wrench } from "lucide-react";
import {
  GLOBAL_NAV_LABELS,
  I18nProvider,
  NAV_LABELS,
  RESEARCH_USE_BANNER_TEXT,
  getEcosystemUrls,
  useI18n,
} from "@fenotipe/internationalization";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { MODEL_MANIFEST } from "@fenotipe/scientific-engine";
import { WORKSTATION_OPERATIONAL_STATUS } from "@fenotipe/research-workstation";
import { GlobalFooter, GlobalTopbar, ResearchUseCallout, StatusBadge } from "@fenotipe/ui";

function LandingShell() {
  const { locale, setLocale, t } = useI18n();
  const urls = getEcosystemUrls(import.meta.env.BASE_URL);

  // Seamless backward compatibility if a visitor opens a legacy v0.1.2 hash URL on /fenotipe/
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
        baselineVersion={RESEARCH_IDENTITY.baselineVersion}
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
              "FENOTIPE RESEARCH ECOSYSTEM · DOCTORAL RESEARCH PORTAL · UNIVERSITAS SYIAH KUALA",
              "EKOSISTEM RISET FENOTIPE · PORTAL PENELITIAN DOKTORAL · UNIVERSITAS SYIAH KUALA",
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
              <strong>{t("Locked Computational Baseline", "Baseline Komputasional Terkunci")}</strong>
              <code>{RESEARCH_IDENTITY.baselineVersion}</code>
            </div>
            <div>
              <strong>{t("Ecosystem Applications", "Aplikasi Ekosistem")}</strong>
              {t(
                "Research Platform (Operational) · Research Workstation (Public Synthetic Operational · Local Package Offline)",
                "Platform Riset (Operasional) · Workstation Riset (Sintetis Publik Operasional · Paket Lokal Luring)",
              )}
            </div>
          </div>
        </section>

        {/* Two Equally Prominent Application Entry Cards */}
        <section className="fn-portal-section" aria-labelledby="ecosystem-apps-heading">
          <div className="fn-portal-section-head">
            <h2 id="ecosystem-apps-heading">
              {t("Two Complementary Applications, One Locked Scientific Core", "Dua Aplikasi Saling Melengkapi, Satu Inti Ilmiah Terkunci")}
            </h2>
            <p>
              {t(
                "Choose between the operational interactive scientific publication portal and the operational Public Synthetic Research Workstation built on the identical locked V3 engine.",
                "Pilih antara portal publikasi ilmiah interaktif yang telah operasional atau Workstation Riset Sintetis Publik yang dibangun di atas mesin V3 terkunci yang identik.",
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
                  text={t("Operational · v0.3.1-release-candidate", "Operasional · v0.3.1-release-candidate")}
                />
              </div>

              <h3 className="fn-app-card-title">FENOTIPE Research Platform</h3>
              <p className="fn-app-card-desc">
                {t(
                  "Bilingual academic dissemination and methodological transparency portal presenting verified locked V3 empirical findings, native mathematical formulations, interactive visualizations, synthetic model exploration, and standardized literature documentation.",
                  "Portal diseminasi akademik dwibahasa dan transparansi metodologis yang menyajikan hasil empiris terkunci V3 terverifikasi, formulasi matematis, visualisasi interaktif, eksplorasi model sintetis, serta dokumentasi pustaka terstandar.",
                )}
              </p>

              {/* Research Platform Preview */}
              <div className="fn-preview-box" aria-label={t("Research Platform preview", "Pratinjau Platform Riset")}>
                <div className="fn-preview-header">
                  <span>{t("Application Preview — Available Now", "Pratinjau Aplikasi — Tersedia Saat Ini")}</span>
                  <span className="fn-preview-path">/fenotipe/platform/</span>
                </div>
                <ul className="fn-preview-list">
                  <li>
                    <Layers size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Sections A–I:", "Bagian A–I:")}</strong>{" "}
                      {t(
                        "Structured dissertation overview, cohort dataset audit (N = 13,745), methodology, findings, synthesis, and validation.",
                        "Ringkasan disertasi terstruktur, audit kohort data (N = 13.745), metodologi, hasil, sintesis, dan validasi.",
                      )}
                    </span>
                  </li>
                  <li>
                    <FlaskConical size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Interactive Research Lab:", "Laboratorium Riset Interaktif:")}</strong>{" "}
                      {t(
                        "Client-side synthetic cases (SYN-01–SYN-06) with clickable 17-segment Bull's-Eye and transparent eligibility/imputation safeguards.",
                        "Kasus sintetis sisi-klien (SYN-01–SYN-06) dengan editor Bull's-Eye 17 segmen dan pengaman eligibilitas/imputasi transparan.",
                      )}
                    </span>
                  </li>
                  <li>
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Verified Evidence & Library:", "Bukti Terverifikasi & Pustaka:")}</strong>{" "}
                      {t(
                        "12 interactive SVG charts, reconciled 6-valve audit, approved Bland–Altman figure, and 95 Vancouver references (RIS/BibTeX).",
                        "12 grafik SVG interaktif, audit 6 kelainan katup terekonsiliasi, gambar Bland–Altman resmi, dan 95 referensi Vancouver (RIS/BibTeX).",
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
                  <a href={urls.platformFindings}>{t("Findings", "Hasil")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformLab}>{t("Interactive Lab", "Lab Interaktif")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformDataset}>{t("Dataset", "Basis Data")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={urls.platformLibrary}>{t("Library", "Pustaka")}</a>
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
                  status="verified"
                  text={t("Public Synthetic Operational · Local Package Separate", "Sintetis Publik Operasional · Paket Lokal Terpisah")}
                />
              </div>

              <h3 className="fn-app-card-title">FENOTIPE Research Workstation</h3>
              <p className="fn-app-card-desc">
                {t(
                  "Operational modular computational environment built on @fenotipe/scientific-engine with strict compile-time separation between the public browser synthetic workstation (Modules 01–07, 09, 11) and the offline local/restricted workstation (all 11 modules).",
                  "Lingkungan komputasi riset modular operasional di atas @fenotipe/scientific-engine dengan pemisahan waktu-kompilasi ketat antara workstation sintetis publik di peramban (Modul 01–07, 09, 11) dan workstation lokal/terbatas luring (seluruh 11 modul).",
                )}
              </p>

              {/* Research Workstation Preview */}
              <div className="fn-preview-box fn-preview-box-caution" aria-label={t("Research Workstation preview", "Pratinjau Workstation Riset")}>
                <div className="fn-preview-header">
                  <span>{t("Workstation Preview — Public Synthetic Operational", "Pratinjau Workstation — Sintetis Publik Operasional")}</span>
                  <span className="fn-preview-path">/fenotipe/workstation/</span>
                </div>
                <ul className="fn-preview-list">
                  <li>
                    <FlaskConical size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Public Web Modules (M01–M07, M09, M11):", "Modul Web Publik (M01–M07, M09, M11):")}</strong>{" "}
                      {t(
                        "Dashboard, 10-domain input, 17-segment Bull's-Eye, C1/C2/C3 modules, equal-WMSI synthetic comparison, local A4 PDF/CSV/JSON report export, and model info.",
                        "Dasbor, input 10 domain, Bull's-Eye 17 segmen, modul C1/C2/C3, perbandingan sintetis WMSI identik, ekspor laporan PDF/CSV/JSON A4 lokal, dan informasi model.",
                      )}
                    </span>
                  </li>
                  <li>
                    <Lock size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Local / Restricted Offline Package (M08 & M10):", "Paket Lokal / Terbatas Luring (M08 & M10):")}</strong>{" "}
                      {t(
                        "Compile-time separated local CSV batch/longitudinal engine and blinded 229-case clinical adjudication workbench — physically excluded from public GitHub Pages.",
                        "Mesin batch/longitudinal CSV lokal dan meja kerja ajudikasi klinis tersamar 229 kasus terpisah di waktu kompilasi — dikecualikan fisik dari GitHub Pages publik.",
                      )}
                    </span>
                  </li>
                  <li>
                    <Cpu size={15} aria-hidden="true" />
                    <span>
                      <strong>{t("Verified Operating Mode:", "Mode Operasi Terverifikasi:")}</strong>{" "}
                      <code>{WORKSTATION_OPERATIONAL_STATUS}</code>{" "}
                      ({t("zero patient uploads · zero network egress", "nol unggah pasien · nol transmisi jaringan")}).
                    </span>
                  </li>
                </ul>
              </div>

              <div className="fn-app-card-actions">
                <a href={urls.workstation} className="fn-btn-primary fn-btn-cta">
                  <span>{t("Open Public Synthetic Workstation", "Buka Workstation Sintetis Publik")}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <div className="fn-quick-links">
                  <a href={`${urls.workstation}#/m03_wall_motion`}>{t("17-Seg Editor", "Editor 17-Seg")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={`${urls.workstation}#/m07_integrated_profile`}>{t("Integrated Profile", "Profil Terpadu")}</a>
                  <span aria-hidden="true">·</span>
                  <a href={`${urls.workstation}#/m09_report_generator`}>{t("PDF/CSV Reports", "Laporan PDF/CSV")}</a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Shared Scientific Engine Information */}
        <section className="fn-panel fn-engine-panel" aria-labelledby="shared-engine-heading">
          <div className="fn-engine-head">
            <div>
              <div className="fn-sec-code">@fenotipe/scientific-engine</div>
              <h2 id="shared-engine-heading" style={{ marginTop: 2 }}>
                {t("Shared Full-Precision Scientific Inference Engine", "Mesin Inferensi Ilmiah Presisi Penuh Bersama")}
              </h2>
            </div>
            <StatusBadge
              status="verified"
              text={t("Python Parity Verified (max |Δ| ≤ 2.13 × 10⁻¹⁴)", "Paritas Python Terverifikasi (maks |Δ| ≤ 2,13 × 10⁻¹⁴)")}
            />
          </div>

          <p className="fn-engine-lead">
            {t(
              "Both the Research Platform and the upcoming Research Workstation bind to one immutable TypeScript inference engine implementing exact IEEE-754 double-precision parameters extracted from the locked V3 scikit-learn models—eliminating divergence between academic demonstration and controlled research execution.",
              "Baik Platform Riset maupun Workstation Riset yang akan datang terikat pada satu mesin inferensi TypeScript tidak berubah yang mengimplementasikan parameter presisi ganda IEEE-754 eksak dari model scikit-learn V3 terkunci—menghilangkan divergensi antara demonstrasi akademik dan eksekusi riset terkendali.",
            )}
          </p>

          <div className="fn-engine-grid">
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Locked Estimators", "Estimator Terkunci")}</div>
              <div className="fn-engine-v">{MODEL_MANIFEST.models.length} {t("Models", "Model")}</div>
              <div className="fn-engine-s">
                {t(
                  "Ridge LVEF calibration (α=1.0), LVEF < 40% logit (C=3.0), MR ≥ 3 multidomain logit (C=0.03), Oriented EFA Varimax-4.",
                  "Kalibrasi LVEF Ridge (α=1,0), logit LVEF < 40% (C=3,0), logit MR ≥ 3 multidomain (C=0,03), EFA Terorientasi Varimax-4.",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Cross-Language Parity", "Paritas Lintas-Bahasa")}</div>
              <div className="fn-engine-v">2.13 × 10⁻¹⁴</div>
              <div className="fn-engine-s">
                {t(
                  "Verified directly against locked Python .joblib binaries across 30 fixtures (100% classification agreement).",
                  "Diverifikasi langsung terhadap biner Python .joblib terkunci pada 30 kasus uji (100% kesesuaian klasifikasi).",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Cross-Model Independence", "Independensi Antar-Model")}</div>
              <div className="fn-engine-v">{t("Strictly Enforced", "Ditegakkan Ketat")}</div>
              <div className="fn-engine-s">
                {t(
                  "Calibrated LVEF is never auto-fed into MR or EFA scoring; Study 3 enforces strict complete-case inputs with zero silent imputation.",
                  "LVEF terkalibrasi tidak pernah dimasukkan otomatis ke MR atau EFA; Studi 3 mensyaratkan kasus lengkap tanpa imputasi diam-diam.",
                )}
              </div>
            </div>
            <div className="fn-engine-item">
              <div className="fn-engine-k">{t("Privacy & Network Policy", "Kebijakan Privasi & Jaringan")}</div>
              <div className="fn-engine-v">{t("Zero Egress", "Nol Transmisi")}</div>
              <div className="fn-engine-s">
                {t(
                  "100% client-side execution with zero analytics, zero telemetry, zero external API calls, and zero patient records.",
                  "Eksekusi 100% di sisi klien tanpa analitik, tanpa telemetri, tanpa panggilan API eksternal, dan nol data pasien.",
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Mandatory Research-Use Limitation & Governance Notice */}
        <ResearchUseCallout
          variant="amber"
          title={t("Mandatory Research-Use Limitation & Data Protection Notice", "Batasan Penggunaan Riset & Perlindungan Data Wajib")}
          text={t(
            "FENOTIPE Research is provided strictly for academic review, methodological transparency, and educational demonstration. Neither application is cleared or intended for clinical diagnosis, treatment planning, or replacement of standard echocardiographic assessment. No patient-level records, hospital databases, or clinical narratives are hosted on this public website. Software licensing and public deployment remain subject to Principal Investigator, academic promoter, and institutional approval.",
            "FENOTIPE Research disediakan secara ketat untuk penelaahan akademik, transparansi metodologis, dan demonstrasi pendidikan. Kedua aplikasi tidak ditujukan maupun disetujui untuk diagnosis klinis, penentuan terapi, atau pengganti pemeriksaan ekokardiografi standar. Tidak ada data tingkat pasien, basis data rumah sakit, atau narasi klinis yang disimpan pada situs web publik ini. Lisensi perangkat lunak dan publikasi terbuka tetap menunggu persetujuan Peneliti Utama, promotor, dan institusi.",
          )}
        />
      </main>

      <GlobalFooter
        promovendus={RESEARCH_IDENTITY.promovendus}
        affiliation={`${locale === "id" ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`}
        baselineVersion={RESEARCH_IDENTITY.baselineVersion}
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
