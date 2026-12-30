import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import {
  GLOBAL_NAV_LABELS,
  I18nProvider,
  RESEARCH_USE_BANNER_TEXT,
  getEcosystemUrls,
  useDocumentTitle,
  useI18n,
} from "@fenotipe/internationalization";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { GlobalFooter, GlobalTopbar, StatusBadge } from "@fenotipe/ui";
import {
  RELEASE_VERSION,
  WORKSTATION_MODULES,
  WorkstationModuleId,
} from "./contracts/workstation-contracts";
import { WorkstationProvider, useWorkstation } from "./modules/WorkstationContext";
import { Module01Dashboard, Module02DataInput, Module03WallMotion } from "./modules/Modules01to03";
import {
  Module04LvefCalibration,
  Module05MrCharacterization,
  Module06Phenomapping,
} from "./modules/Modules04to06";
import {
  Module07IntegratedProfile,
  Module09ReportGenerator,
  Module11ModelInfo,
} from "./modules/Modules07and09and11";

/**
 * Compile-time isolated PUBLIC SYNTHETIC RESEARCH WORKSTATION (/fenotipe/workstation/).
 * Physically imports ONLY synthetic-safe Modules 01–07, 09, and 11.
 * Local batch CSV upload (Module 08) and Restricted Clinical Adjudication (Module 10)
 * are NEVER imported here and are completely absent from the compiled public bundle.
 */
const PUBLIC_MODULES = WORKSTATION_MODULES.filter((m) => m.availableInPublicSynthetic);
const PUBLIC_MODULE_IDS = new Set<string>(PUBLIC_MODULES.map((m) => m.id));

function parsePublicWsHash(): WorkstationModuleId {
  if (typeof window === "undefined") return "m01_dashboard";
  const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (raw && PUBLIC_MODULE_IDS.has(raw)) return raw as WorkstationModuleId;
  return "m01_dashboard";
}

function PublicWorkstationShell() {
  const { locale, setLocale, t } = useI18n();
  const ws = useWorkstation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const urls = getEcosystemUrls(import.meta.env.BASE_URL);

  useDocumentTitle(
    "FENOTIPE Research Workstation — Synthetic Demonstration",
    "FENOTIPE Research Workstation — Demonstrasi Sintetis",
  );

  useEffect(() => {
    const sync = () => ws.setActiveModule(parsePublicWsHash());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigateModule = (id: WorkstationModuleId) => {
    if (!PUBLIC_MODULE_IDS.has(id)) return;
    window.location.hash = id === "m01_dashboard" ? "#/" : `#/${id}`;
    ws.setActiveModule(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <GlobalTopbar
        activeApp="workstation"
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
          sectionsMenuLabel: t("Modules", "Modul"),
        }}
        researchUseBanner={RESEARCH_USE_BANNER_TEXT[locale]}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        mobileMenuOpen={mobileMenuOpen}
        mobileMenuIcon={mobileMenuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
      />

      <div className="fn-ws-mode-banner fn-ws-mode-public" role="status">
        <strong>{t("PUBLIC SYNTHETIC RESEARCH MODE", "MODE DEMONSTRASI SINTETIS PUBLIK")}:</strong>{" "}
        {t(
          "Approved fictional synthetic cases and interactive parameter exploration only. Zero patient-record uploads, zero persistent examination storage, and zero external data transmission.",
          "Hanya untuk kasus sintetis fiktif dan eksplorasi parameter interaktif. Nol unggahan data pasien, nol penyimpanan pemeriksaan persisten, dan nol transmisi data eksternal.",
        )}
      </div>

      <div className="fn-shell">
        <nav className={`fn-sidebar ${mobileMenuOpen ? "open" : ""}`} aria-label={t("Workstation Module Navigation", "Navigasi Modul Workstation")}>
          <div className="fn-nav-group-label">{t("Workstation Modules", "Modul Workstation")}</div>
          <ul className="fn-nav-list">
            {PUBLIC_MODULES.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className={`fn-nav-btn ${ws.activeModule === m.id ? "active" : ""}`}
                  aria-current={ws.activeModule === m.id ? "page" : undefined}
                  onClick={() => navigateModule(m.id)}
                >
                  <span className="fn-nav-code">{m.code}</span>
                  <span>{locale === "id" ? m.nameId : m.nameEn}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="fn-sidebar-meta">
            <StatusBadge status="info" text={t("Public Synthetic Edition", "Edisi Sintetis Publik")} />
            <div style={{ marginTop: 8 }}>
              <strong>{t("Reserved for Offline Institutional Edition:", "Khusus Edisi Institusional Luring:")}</strong>
              <br />
              M08 ({t("Local Batch & Longitudinal", "Batch & Longitudinal Lokal")})
              <br />
              M10 ({t("Blinded Clinical Adjudication", "Adjudikasi Klinis Tersamar")})
            </div>
          </div>
        </nav>

        <main id="main-content" className="fn-main">
          {ws.activeModule === "m01_dashboard" && <Module01Dashboard />}
          {ws.activeModule === "m02_data_input" && <Module02DataInput />}
          {ws.activeModule === "m03_wall_motion" && <Module03WallMotion />}
          {ws.activeModule === "m04_lvef_calibration" && <Module04LvefCalibration />}
          {ws.activeModule === "m05_mr_characterization" && <Module05MrCharacterization />}
          {ws.activeModule === "m06_phenomapping" && <Module06Phenomapping />}
          {ws.activeModule === "m07_integrated_profile" && <Module07IntegratedProfile />}
          {ws.activeModule === "m09_report_generator" && <Module09ReportGenerator />}
          {ws.activeModule === "m11_model_info" && <Module11ModelInfo />}
        </main>
      </div>

      <GlobalFooter
        promovendus={RESEARCH_IDENTITY.promovendus}
        affiliation={`${locale === "id" ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`}
        researchUseBanner={RESEARCH_USE_BANNER_TEXT[locale]}
      />
    </div>
  );
}

export function PublicWorkstationApp({
  initialLocale,
  initialModule,
}: {
  initialLocale?: "en" | "id";
  initialModule?: WorkstationModuleId;
} = {}) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <WorkstationProvider mode="public_synthetic" initialModule={initialModule}>
        <PublicWorkstationShell />
      </WorkstationProvider>
    </I18nProvider>
  );
}

export default PublicWorkstationApp;
