import React, { useEffect, useMemo, useState } from "react";
import katex from "katex";
import { AlertTriangle, CheckCircle2, Info, Maximize2, ShieldAlert, X } from "lucide-react";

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
    <div
      className="fn-eq-row"
      role="region"
      aria-label={label ?? (equationNumber ? `Equation ${equationNumber}` : "Mathematical equation")}
    >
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

export function PageToc({
  items,
  label,
}: {
  items: Array<{ id: string; label: string }>;
  label: string;
}) {
  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <nav className="fn-page-toc" aria-label={label}>
      <span className="fn-page-toc-label">{label}:</span>
      <div className="fn-page-toc-links">
        {items.map((it) => (
          <button key={it.id} type="button" className="fn-toc-chip" onClick={() => handleJump(it.id)}>
            {it.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export function FigureFrame({
  figureId,
  title,
  population,
  source,
  children,
  preExplanation,
  explanation,
  interpretation,
  abbreviations,
  limitations,
  locale = "en",
  zoomable = true,
}: {
  figureId: string;
  title: string;
  population: string;
  source: string;
  children: React.ReactNode;
  preExplanation?: string;
  explanation: string;
  interpretation: string;
  abbreviations?: string;
  limitations?: string;
  locale?: "en" | "id";
  zoomable?: boolean;
}) {
  const [zoomed, setZoomed] = useState(false);
  const isId = locale === "id";

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomed]);

  return (
    <>
      <figure className="fn-figure">
        <div className="fn-figure-head">
          <div>
            <span className="fn-figure-id">{figureId}</span>
            <figcaption className="fn-figure-title">{title}</figcaption>
          </div>
          <div className="fn-figure-head-right">
            <div className="fn-figure-pop">{population}</div>
            {zoomable && (
              <button
                type="button"
                className="fn-zoom-btn"
                onClick={() => setZoomed(true)}
                aria-label={isId ? `Perbesar ${title}` : `Enlarge ${title}`}
                title={isId ? "Perbesar visualisasi" : "Enlarge visualization"}
              >
                <Maximize2 size={13} aria-hidden="true" />
                <span>{isId ? "Perbesar" : "Zoom"}</span>
              </button>
            )}
          </div>
        </div>
        {preExplanation && (
          <div className="fn-figure-pre">
            <p>{preExplanation}</p>
          </div>
        )}
        <div className="fn-figure-canvas">{children}</div>
        <div className="fn-figure-meta">
          <p>
            <strong>{isId ? "Cara Membaca dan Penjelasan:" : "How to Read and Explanation:"}</strong>{" "}
            {explanation}
          </p>
          <p>
            <strong>{isId ? "Interpretasi Klinis dan Statistik:" : "Clinical and Statistical Interpretation:"}</strong>{" "}
            {interpretation}
          </p>
          {abbreviations && (
            <p className="fn-figure-abbr">
              <strong>{isId ? "Singkatan dan Satuan:" : "Abbreviations and Units:"}</strong>{" "}
              {abbreviations}
            </p>
          )}
          {limitations && (
            <p className="fn-figure-limit">
              <AlertTriangle size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} aria-hidden="true" />
              <strong>{isId ? "Keterbatasan:" : "Limitations:"}</strong> {limitations}
            </p>
          )}
          <div className="fn-figure-source">
            {isId ? "Sumber Ilmiah:" : "Scientific Source:"} {source}
          </div>
        </div>
      </figure>

      {zoomed && (
        <div
          className="fn-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setZoomed(false)}
        >
          <div className="fn-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="fn-lightbox-head">
              <div>
                <span className="fn-figure-id">{figureId}</span>
                <div className="fn-figure-title">{title}</div>
              </div>
              <button
                type="button"
                className="fn-btn-outline"
                onClick={() => setZoomed(false)}
                aria-label={isId ? "Tutup pratinjau" : "Close enlarged view"}
              >
                <X size={15} aria-hidden="true" /> {isId ? "Tutup" : "Close"}
              </button>
            </div>
            <div className="fn-lightbox-body">{children}</div>
            <div className="fn-lightbox-foot">
              <span>{population}</span> · <span>{source}</span>
            </div>
          </div>
        </div>
      )}
    </>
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
  baselineVersion?: string;
  academicBadge?: string;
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
  academicBadge,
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

  const badgeText =
    academicBadge ??
    (locale === "id" ? "Portal Riset Doktoral" : "Doctoral Research Portal");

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
            <span className="fn-baseline-tag">{badgeText}</span>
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
  researchUseBanner,
}: {
  promovendus: string;
  affiliation: string;
  baselineVersion?: string;
  researchUseBanner: string;
}) {
  return (
    <footer className="fn-footer">
      <strong>FENOTIPE Research</strong> · {promovendus} · {affiliation} · {researchUseBanner}
    </footer>
  );
}
