import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import {
  AlertTriangle,
  CheckCircle2,
  Expand,
  Info,
  Maximize2,
  Minimize2,
  RotateCcw,
  Scan,
  ShieldAlert,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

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

export interface InteractiveFigureViewerProps {
  open: boolean;
  onClose: () => void;
  figureId?: string;
  title: string;
  population?: string;
  caption?: string;
  source?: string;
  locale?: "en" | "id";
  children: React.ReactNode;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4.0;
const ZOOM_STEP = 0.25;

export function InteractiveFigureViewer({
  open,
  onClose,
  figureId,
  title,
  population,
  caption,
  source,
  locale = "en",
  children,
}: InteractiveFigureViewerProps) {
  const isId = locale === "id";
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);

  const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));

  const zoomIn = useCallback(() => setScale((s) => clampZoom(s + ZOOM_STEP)), []);
  const zoomOut = useCallback(() => {
    setScale((s) => {
      const next = clampZoom(s - ZOOM_STEP);
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);
  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);
  const fitToScreen = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const nativeFsActiveRef = useRef(false);

  const toggleFullscreen = useCallback(() => {
    const next = !expanded;
    setExpanded(next);
    const el = cardRef.current;
    if (typeof document !== "undefined" && el) {
      if (next && !document.fullscreenElement && typeof el.requestFullscreen === "function") {
        Promise.resolve(el.requestFullscreen())
          .then(() => {
            if (document.fullscreenElement === el) {
              nativeFsActiveRef.current = true;
            }
          })
          .catch(() => {
            nativeFsActiveRef.current = false;
          });
      } else if (!next && document.fullscreenElement && typeof document.exitFullscreen === "function") {
        nativeFsActiveRef.current = false;
        Promise.resolve(document.exitFullscreen()).catch(() => undefined);
      }
    }
  }, [expanded]);

  useEffect(() => {
    if (!open) {
      setScale(1);
      setOffset({ x: 0, y: 0 });
      setExpanded(false);
      setIsPanning(false);
      nativeFsActiveRef.current = false;
      return;
    }
    cardRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (typeof document !== "undefined" && document.fullscreenElement && document.exitFullscreen) {
          nativeFsActiveRef.current = false;
          document.exitFullscreen().catch(() => undefined);
        }
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        resetZoom();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        fitToScreen();
      } else if (scale > 1) {
        const step = 40;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setOffset((o) => ({ x: o.x + step, y: o.y }));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setOffset((o) => ({ x: o.x - step, y: o.y }));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setOffset((o) => ({ x: o.x, y: o.y + step }));
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setOffset((o) => ({ x: o.x, y: o.y - step }));
        }
      }
    };
    const onFsChange = () => {
      if (typeof document !== "undefined" && nativeFsActiveRef.current && !document.fullscreenElement) {
        nativeFsActiveRef.current = false;
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [open, onClose, zoomIn, zoomOut, resetZoom, fitToScreen, scale]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!open || !vp) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setScale((s) => {
        const next = clampZoom(s + delta);
        if (next <= 1) setOffset({ x: 0, y: 0 });
        return next;
      });
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
  }, [open]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    if ((e.target as HTMLElement).closest("button, a, select, input")) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsPanning(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning || !dragStartRef.current) return;
    setOffset({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    dragStartRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = { dist: Math.hypot(dx, dy) || 1, scale };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const ratio = (Math.hypot(dx, dy) || 1) / pinchStartRef.current.dist;
      const next = clampZoom(pinchStartRef.current.scale * ratio);
      setScale(next);
      if (next <= 1) setOffset({ x: 0, y: 0 });
    }
  };

  const handleTouchEnd = () => {
    pinchStartRef.current = null;
  };

  return (
    <div
      className="fn-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        className={`fn-lightbox-card ${expanded ? "fn-lightbox-expanded" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="fn-lightbox-head">
          <div style={{ minWidth: 0, flex: "1 1 260px" }}>
            {figureId && <span className="fn-figure-id">{figureId}</span>}
            <div className="fn-figure-title">{title}</div>
          </div>
          <div className="fn-lightbox-controls" role="toolbar" aria-label={isId ? "Kontrol tampilan gambar" : "Figure viewer controls"}>
            <button
              type="button"
              className="fn-viewer-btn"
              onClick={zoomOut}
              disabled={scale <= MIN_ZOOM}
              aria-label={isId ? "Perkecil gambar" : "Zoom out"}
              title={isId ? "Perkecil (-)" : "Zoom out (-)"}
            >
              <ZoomOut size={14} aria-hidden="true" />
            </button>
            <span className="fn-viewer-zoom-readout" aria-live="polite">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              className="fn-viewer-btn"
              onClick={zoomIn}
              disabled={scale >= MAX_ZOOM}
              aria-label={isId ? "Perbesar gambar" : "Zoom in"}
              title={isId ? "Perbesar (+)" : "Zoom in (+)"}
            >
              <ZoomIn size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="fn-viewer-btn"
              onClick={resetZoom}
              aria-label={isId ? "Atur ulang pembesaran" : "Reset zoom"}
              title={isId ? "Atur ulang (0)" : "Reset zoom (0)"}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{isId ? "Reset" : "Reset"}</span>
            </button>
            <button
              type="button"
              className="fn-viewer-btn"
              onClick={fitToScreen}
              aria-label={isId ? "Sesuaikan layar" : "Fit to screen"}
              title={isId ? "Sesuaikan layar (F)" : "Fit to screen (F)"}
            >
              <Scan size={13} aria-hidden="true" />
              <span>{isId ? "Sesuaikan" : "Fit"}</span>
            </button>
            <button
              type="button"
              className="fn-viewer-btn"
              onClick={toggleFullscreen}
              aria-label={expanded ? (isId ? "Keluar layar penuh" : "Exit fullscreen") : (isId ? "Tampilan layar penuh" : "Fullscreen view")}
              title={expanded ? (isId ? "Keluar layar penuh" : "Exit fullscreen") : (isId ? "Layar penuh" : "Fullscreen")}
            >
              {expanded ? <Minimize2 size={13} aria-hidden="true" /> : <Expand size={13} aria-hidden="true" />}
              <span>{expanded ? (isId ? "Normal" : "Exit Full") : (isId ? "Layar Penuh" : "Fullscreen")}</span>
            </button>
            <button
              type="button"
              className="fn-viewer-btn fn-viewer-btn-close"
              onClick={onClose}
              aria-label={isId ? "Tutup tampilan diperbesar" : "Close viewer"}
              title={isId ? "Tutup (Esc)" : "Close (Esc)"}
            >
              <X size={14} aria-hidden="true" />
              <span>{isId ? "Tutup" : "Close"}</span>
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          className={`fn-lightbox-viewport ${scale > 1 ? "can-pan" : ""} ${isPanning ? "is-panning" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="fn-lightbox-stage"
            style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
          >
            {children}
          </div>
        </div>

        <div className="fn-lightbox-foot">
          {caption && <div>{caption}</div>}
          <div className="fn-lightbox-foot-meta">
            {population && <span>{population}</span>}
            {population && source && " · "}
            {source && <span>{source}</span>}
            {" · "}
            <span>
              {isId
                ? "Gunakan gulir tetikus atau tombol +/- untuk memperbesar, seret untuk menggeser saat diperbesar, dan tekan Esc untuk menutup."
                : "Use mouse wheel or +/- buttons to zoom, drag to pan when zoomed, and press Esc to close."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ZoomableVisual({
  title,
  figureId,
  caption,
  locale = "en",
  clickCanvasToOpen = false,
  children,
}: {
  title: string;
  figureId?: string;
  caption?: string;
  locale?: "en" | "id";
  clickCanvasToOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isId = locale === "id";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
        <button
          type="button"
          className="fn-zoom-btn"
          onClick={() => setOpen(true)}
          aria-label={isId ? `Perbesar ${title}` : `Enlarge ${title}`}
          title={isId ? "Buka penampil visual interaktif" : "Open interactive figure viewer"}
        >
          <Maximize2 size={13} aria-hidden="true" />
          <span>{isId ? "Perbesar" : "Zoom"}</span>
        </button>
      </div>
      <div
        className={clickCanvasToOpen ? "fn-figure-canvas-zoomable" : undefined}
        onClick={
          clickCanvasToOpen
            ? (e) => {
                if ((e.target as HTMLElement).closest("button, a, input, select")) return;
                setOpen(true);
              }
            : undefined
        }
      >
        {children}
      </div>
      <InteractiveFigureViewer
        open={open}
        onClose={() => setOpen(false)}
        figureId={figureId}
        title={title}
        caption={caption}
        locale={locale}
      >
        {children}
      </InteractiveFigureViewer>
    </div>
  );
}

export function ExpandableTableModal({
  open,
  onClose,
  title,
  footnote,
  locale = "en",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  footnote?: string;
  locale?: "en" | "id";
  children: React.ReactNode;
}) {
  const isId = locale === "id";
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fn-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="fn-table-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="fn-lightbox-head">
          <div className="fn-figure-title">{title}</div>
          <button
            type="button"
            className="fn-viewer-btn fn-viewer-btn-close"
            onClick={onClose}
            aria-label={isId ? "Tutup tampilan tabel penuh" : "Close expanded table view"}
          >
            <X size={14} aria-hidden="true" />
            <span>{isId ? "Tutup" : "Close"}</span>
          </button>
        </div>
        <div className="fn-table-modal-body">
          {children}
          {footnote && <p className="fn-table-footnote">{footnote}</p>}
        </div>
      </div>
    </div>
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
  clickCanvasToOpen = true,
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
  clickCanvasToOpen?: boolean;
}) {
  const [zoomed, setZoomed] = useState(false);
  const isId = locale === "id";

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomable || !clickCanvasToOpen) return;
    if ((e.target as HTMLElement).closest("button, a, input, select")) return;
    setZoomed(true);
  };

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
                title={isId ? "Perbesar dan geser visualisasi" : "Zoom and pan visualization"}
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
        <div
          className={`fn-figure-canvas ${zoomable && clickCanvasToOpen ? "fn-figure-canvas-zoomable" : ""}`}
          onClick={handleCanvasClick}
          title={zoomable && clickCanvasToOpen ? (isId ? "Klik gambar untuk memperbesar" : "Click figure to enlarge") : undefined}
        >
          {children}
          {zoomable && clickCanvasToOpen && (
            <div className="fn-figure-zoom-cue" aria-hidden="true">
              <ZoomIn size={11} />
              <span>{isId ? "Klik visualisasi atau tombol Perbesar untuk zoom & layar penuh" : "Click visual or Zoom button for zoom, pan & fullscreen"}</span>
            </div>
          )}
        </div>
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

      <InteractiveFigureViewer
        open={zoomed}
        onClose={() => setZoomed(false)}
        figureId={figureId}
        title={title}
        population={population}
        caption={interpretation}
        source={source}
        locale={locale}
      >
        {children}
      </InteractiveFigureViewer>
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
