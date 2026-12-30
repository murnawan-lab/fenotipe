import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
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
import { GlobalFooter, GlobalTopbar } from "@fenotipe/ui";
import { OverviewPage } from "./pages/OverviewPage";
import { FrameworkPage } from "./pages/FrameworkPage";
import { DatasetPage } from "./pages/DatasetPage";
import { MethodologyPage } from "./pages/MethodologyPage";
import { FindingsPage } from "./pages/FindingsPage";
import { InteractiveLabPage } from "./pages/InteractiveLabPage";
import { SynthesisPage } from "./pages/SynthesisPage";
import { ValidationPage } from "./pages/ValidationPage";
import { LibraryPage } from "./pages/LibraryPage";

type RouteKey = keyof typeof NAV_LABELS;

const ROUTES: Array<{ key: RouteKey; code: string }> = [
  { key: "overview", code: "A" },
  { key: "framework", code: "B" },
  { key: "dataset", code: "C" },
  { key: "methodology", code: "D" },
  { key: "findings", code: "E" },
  { key: "lab", code: "F" },
  { key: "synthesis", code: "G" },
  { key: "validation", code: "H" },
  { key: "library", code: "I" },
];

function parseHashRoute(): RouteKey {
  const clean = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (clean && clean in NAV_LABELS) return clean as RouteKey;
  return "overview";
}

function PlatformShell() {
  const { locale, setLocale, t } = useI18n();
  const [route, setRoute] = useState<RouteKey>(() => parseHashRoute());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const urls = getEcosystemUrls(import.meta.env.BASE_URL);

  useDocumentTitle(
    "FENOTIPE Research Platform — Multidimensional Echocardiographic Characterization",
    "Platform Riset FENOTIPE — Karakterisasi Ekokardiografi Multidimensional",
  );

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (next: string) => {
    const key = (next in NAV_LABELS ? next : "overview") as RouteKey;
    window.location.hash = key === "overview" ? "#/" : `#/${key}`;
    setRoute(key);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <GlobalTopbar
        activeApp="platform"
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
          sectionsMenuLabel: t("Sections", "Bagian"),
        }}
        researchUseBanner={RESEARCH_USE_BANNER_TEXT[locale]}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        mobileMenuOpen={mobileMenuOpen}
        mobileMenuIcon={mobileMenuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
      />

      <div className="fn-shell">
        <nav
          className={`fn-sidebar ${mobileMenuOpen ? "open" : ""}`}
          aria-label={t("Primary Research Navigation", "Navigasi Utama Penelitian")}
        >
          <div className="fn-nav-group-label">{t("Dissertation Sections", "Bagian Penelitian")}</div>
          <ul className="fn-nav-list">
            {ROUTES.map((r) => (
              <li key={r.key}>
                <button
                  type="button"
                  className={`fn-nav-btn ${route === r.key ? "active" : ""}`}
                  aria-current={route === r.key ? "page" : undefined}
                  onClick={() => navigate(r.key)}
                >
                  <span className="fn-nav-code">{r.code}</span>
                  <span>{NAV_LABELS[r.key][locale]}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="fn-sidebar-meta">
            <strong>{RESEARCH_IDENTITY.promovendus}</strong>
            <br />
            {t("Cardiology & Vascular Medicine, FK USK", "Kardiologi & Kedokteran Vaskular, FK USK")}
            <br />
            <br />
            <span>{t("Companion Demonstration:", "Aplikasi Pendamping:")}</span>
            <br />
            <a href={urls.workstation}>FENOTIPE Research Workstation</a>{" "}
            ({t("Synthetic Research Mode", "Mode Riset Sintetis")})
          </div>
        </nav>

        <main id="main-content" className="fn-main">
          {route === "overview" && <OverviewPage onNavigate={navigate} />}
          {route === "framework" && <FrameworkPage />}
          {route === "dataset" && <DatasetPage />}
          {route === "methodology" && <MethodologyPage />}
          {route === "findings" && <FindingsPage />}
          {route === "lab" && <InteractiveLabPage />}
          {route === "synthesis" && <SynthesisPage />}
          {route === "validation" && <ValidationPage />}
          {route === "library" && <LibraryPage />}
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

export function App({ initialLocale }: { initialLocale?: "en" | "id" } = {}) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <PlatformShell />
    </I18nProvider>
  );
}
export default App;
