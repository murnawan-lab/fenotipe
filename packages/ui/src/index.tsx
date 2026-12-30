import React, { useMemo } from "react";
import katex from "katex";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";

export function KaTeXBlock({
  tex,
  equationNumber,
  label,
}: {
  tex: string;
  equationNumber?: string;
  label?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <div className="fn-eq-row" role="region" aria-label={label ?? (equationNumber ? `Equation ${equationNumber}` : "Mathematical equation")}>
      <div className="fn-eq-spacer" aria-hidden="true" />
      <div className="fn-eq-math" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="fn-eq-num">{equationNumber ?? ""}</div>
    </div>
  );
}

export function KaTeXInline({ tex }: { tex: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: false, throwOnError: false, strict: false });
    } catch {
      return tex;
    }
  }, [tex]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function ResearchUseCallout({
  title,
  text,
  variant = "amber",
}: {
  title?: string;
  text: string;
  variant?: "amber" | "navy" | "teal";
}) {
  const Icon = variant === "amber" ? ShieldAlert : variant === "teal" ? CheckCircle2 : Info;
  return (
    <div className={`fn-callout fn-callout-${variant}`} role="note">
      <Icon size={18} className="fn-callout-icon" aria-hidden="true" />
      <div>
        {title && <div className="fn-callout-title">{title}</div>}
        <p className="fn-callout-body">{text}</p>
      </div>
    </div>
  );
}

export function MetricTile({
  label,
  value,
  sublabel,
  accent = "navy",
}: {
  label: string;
  value: string;
  sublabel?: string;
  accent?: "navy" | "teal" | "amber" | "slate";
}) {
  return (
    <div className={`fn-metric fn-metric-${accent}`}>
      <div className="fn-metric-label">{label}</div>
      <div className="fn-metric-value">{value}</div>
      {sublabel && <div className="fn-metric-sub">{sublabel}</div>}
    </div>
  );
}

export function StatusBadge({
  status,
  text,
}: {
  status: "verified" | "pending" | "caution" | "info";
  text: string;
}) {
  return <span className={`fn-badge fn-badge-${status}`}>{text}</span>;
}

export function FigureFrame({
  figureId,
  title,
  population,
  source,
  children,
  explanation,
  interpretation,
  limitations,
}: {
  figureId: string;
  title: string;
  population: string;
  source: string;
  children: React.ReactNode;
  explanation: string;
  interpretation: string;
  limitations?: string;
}) {
  return (
    <figure className="fn-figure">
      <div className="fn-figure-head">
        <div>
          <span className="fn-figure-id">{figureId}</span>
          <figcaption className="fn-figure-title">{title}</figcaption>
        </div>
        <div className="fn-figure-pop">{population}</div>
      </div>
      <div className="fn-figure-canvas">{children}</div>
      <div className="fn-figure-meta">
        <p><strong>How to read / Explanation:</strong> {explanation}</p>
        <p><strong>Clinical & Statistical Interpretation:</strong> {interpretation}</p>
        {limitations && (
          <p className="fn-figure-limit">
            <AlertTriangle size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
            <strong>Limitations:</strong> {limitations}
          </p>
        )}
        <div className="fn-figure-source">Traceable Source: {source}</div>
      </div>
    </figure>
  );
}

export function SectionHeader({
  code,
  title,
  subtitle,
}: {
  code: string;
  title: string;
  subtitle: string;
}) {
  return (
    <header className="fn-sec-header">
      <div className="fn-sec-code">{code}</div>
      <h1 className="fn-sec-title">{title}</h1>
      <p className="fn-sec-subtitle">{subtitle}</p>
    </header>
  );
}

export type ActiveEcosystemApp = "home" | "platform" | "workstation";

export interface GlobalTopbarProps {
  activeApp: ActiveEcosystemApp;
  urls: {
    home: string;
    platform: string;
    workstation: string;
  };
  locale: "en" | "id";
  onLocaleChange: (locale: "en" | "id") => void;
  baselineVersion: string;
  brandSubtitle: string;
  navLabels: {
    home: string;
    platform: string;
    workstation: string;
    skipToMain: string;
    globalNavAria: string;
    languageSwitchAria: string;
    sectionsMenuLabel?: string;
  };
  researchUseBanner: string;
  onToggleMobileMenu?: () => void;
  mobileMenuOpen?: boolean;
  mobileMenuIcon?: React.ReactNode;
}

export function GlobalTopbar({
  activeApp,
  urls,
  locale,
  onLocaleChange,
  baselineVersion,
  brandSubtitle,
  navLabels,
  researchUseBanner,
  onToggleMobileMenu,
  mobileMenuOpen = false,
  mobileMenuIcon,
}: GlobalTopbarProps) {
  const navItems: Array<{ key: ActiveEcosystemApp; label: string; compactLabel: string; href: string }> = [
    { key: "home", label: navLabels.home, compactLabel: navLabels.home, href: urls.home },
    { key: "platform", label: navLabels.platform, compactLabel: "Platform", href: urls.platform },
    { key: "workstation", label: navLabels.workstation, compactLabel: "Workstation", href: urls.workstation },
  ];

  return (
    <>
      <a className="fn-skip-link" href="#main-content">
        {navLabels.skipToMain}
      </a>
      <header className="fn-topbar">
        <div className="fn-topbar-inner">
          <a className="fn-brand fn-brand-link" href={urls.home} aria-label="FENOTIPE Research Home">
            <div className="fn-brand-mark" aria-hidden="true">F</div>
            <div>
              <div className="fn-brand-title">FENOTIPE Research</div>
              <div className="fn-brand-sub">{brandSubtitle}</div>
            </div>
          </a>

          <nav className="fn-global-nav fn-global-nav-desktop" aria-label={navLabels.globalNavAria}>
            {navItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className={`fn-global-nav-link ${activeApp === item.key ? "active" : ""}`}
                aria-current={activeApp === item.key ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="fn-topbar-actions">
            <span className="fn-baseline-tag">{baselineVersion}</span>
            <div className="fn-lang-switch" role="group" aria-label={navLabels.languageSwitchAria}>
              <button
                type="button"
                className={locale === "en" ? "active" : ""}
                aria-pressed={locale === "en"}
                onClick={() => onLocaleChange("en")}
              >
                EN
              </button>
              <button
                type="button"
                className={locale === "id" ? "active" : ""}
                aria-pressed={locale === "id"}
                onClick={() => onLocaleChange("id")}
              >
                ID
              </button>
            </div>
            {onToggleMobileMenu && (
              <button
                type="button"
                className="fn-mobile-menu-btn"
                aria-label={navLabels.sectionsMenuLabel ?? "Toggle section navigation"}
                aria-expanded={mobileMenuOpen}
                onClick={onToggleMobileMenu}
              >
                {mobileMenuIcon}
                <span>{navLabels.sectionsMenuLabel ?? "Sections"}</span>
              </button>
            )}
          </div>
        </div>

        <nav className="fn-global-nav fn-global-nav-mobile" aria-label={`${navLabels.globalNavAria} (compact)`}>
          {navItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              aria-label={item.label}
              className={`fn-global-nav-link ${activeApp === item.key ? "active" : ""}`}
              aria-current={activeApp === item.key ? "page" : undefined}
            >
              {item.compactLabel}
            </a>
          ))}
        </nav>
      </header>

      <div className="fn-research-ribbon" role="note">
        {researchUseBanner}
      </div>
    </>
  );
}

export function GlobalFooter({
  promovendus,
  affiliation,
  baselineVersion,
  researchUseBanner,
}: {
  promovendus: string;
  affiliation: string;
  baselineVersion: string;
  researchUseBanner: string;
}) {
  return (
    <footer className="fn-footer">
      <strong>FENOTIPE Research</strong> · {promovendus} · {affiliation}. Baseline:{" "}
      <code>{baselineVersion}</code>. {researchUseBanner}
    </footer>
  );
}

