import React, { useState } from "react";
import {
  Locale,
  SEGMENT_DEFINITIONS_17,
  SegmentKey,
  WallMotion17Input,
  WallMotionScore,
  formatLocaleInt,
  formatLocaleNumber,
} from "@fenotipe/data-schema";

const NAVY = "#0F2537";
const TEAL = "#0E6B74";
const TEAL_LIGHT = "#14919B";
const AMBER = "#B45309";
const RED = "#B91C1C";
const SLATE = "#64748B";
const GRID = "#E2E8F0";

/* ============================================================================
 * 1. ANATOMICALLY CORRECT 17-SEGMENT LV BULL'S-EYE DIAGRAM (Interactive & Overlay)
 * ============================================================================ */
function polarToXY(cx: number, cy: number, r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcSectorPath(cx: number, cy: number, rIn: number, rOut: number, startDeg: number, endDeg: number) {
  const p1 = polarToXY(cx, cy, rOut, startDeg);
  const p2 = polarToXY(cx, cy, rOut, endDeg);
  const p3 = polarToXY(cx, cy, rIn, endDeg);
  const p4 = polarToXY(cx, cy, rIn, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOut} ${rOut} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rIn} ${rIn} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
}

const SCORE_COLORS: Record<string, string> = {
  "1": "#E6F4F1",
  "2": "#FDE68A",
  "3": "#FB923C",
  "4": "#EF4444",
  "5": "#7F1D1D",
  null: "#E2E8F0",
};

const SCORE_TEXT_COLORS: Record<string, string> = {
  "1": "#0F2537",
  "2": "#78350F",
  "3": "#431407",
  "4": "#FFFFFF",
  "5": "#FFFFFF",
  null: "#475569",
};

export function BullsEye17Chart({
  mode,
  scores,
  onScoreChange,
  orOverlay,
  locale = "en",
}: {
  mode: "editor" | "mr-association";
  scores?: WallMotion17Input;
  onScoreChange?: (key: SegmentKey, next: WallMotionScore) => void;
  orOverlay?: Record<string, { or: number; q: number }>;
  locale?: Locale;
}) {
  const [hovered, setHovered] = useState<SegmentKey | null>(null);
  const isId = locale === "id";
  const cx = 220;
  const cy = 190;
  const rings = {
    basal: { rIn: 104, rOut: 146 },
    mid: { rIn: 64, rOut: 104 },
    apical: { rIn: 28, rOut: 64 },
    apex: { rIn: 0, rOut: 28 },
  };

  const cycleScore = (cur: WallMotionScore): WallMotionScore => {
    if (cur === 1) return 2;
    if (cur === 2) return 3;
    if (cur === 3) return 4;
    if (cur === 4) return 5;
    if (cur === 5) return null;
    return 1;
  };

  const getOrColor = (orVal?: number, qVal?: number) => {
    if (orVal === undefined) return "#F1F5F9";
    if (qVal !== undefined && qVal < 0.05) return "#0E6B74";
    if (orVal >= 1.35) return "#2C7A7B";
    if (orVal >= 1.2) return "#81C4C8";
    if (orVal >= 1.05) return "#CFE8EA";
    return "#E2E8F0";
  };

  const hoveredDef = hovered ? SEGMENT_DEFINITIONS_17.find((s) => s.key === hovered) : null;

  return (
    <div className="fn-bullseye-wrap">
      <svg
        viewBox="0 0 440 380"
        className="fn-svg-bullseye"
        role="img"
        aria-label={isId ? "Diagram Bull's-Eye 17 Segmen Ventrikel Kiri" : "17-Segment LV Bull's-Eye Diagram"}
      >
        <text x={cx} y={24} textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>ANTERIOR</text>
        <text x={cx} y={366} textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>INFERIOR</text>
        <text x={10} y={cy + 4} textAnchor="start" fontSize="11" fontWeight="700" fill={NAVY}>SEPTAL</text>
        <text x={430} y={cy + 4} textAnchor="end" fontSize="11" fontWeight="700" fill={NAVY}>LATERAL</text>

        {SEGMENT_DEFINITIONS_17.map((seg) => {
          const score = scores?.[seg.key] ?? null;
          const ov = orOverlay?.[seg.key];
          const fill =
            mode === "editor"
              ? SCORE_COLORS[String(score)]
              : getOrColor(ov?.or, ov?.q);
          const textColor =
            mode === "editor"
              ? SCORE_TEXT_COLORS[String(score)]
              : ov && (ov.q < 0.05 || ov.or >= 1.35)
                ? "#FFFFFF"
                : NAVY;

          const midDeg = (seg.startDeg + seg.endDeg) / 2;
          const ringGeo = rings[seg.ring];
          const labelR = seg.ring === "apex" ? 0 : (ringGeo.rIn + ringGeo.rOut) / 2;
          const pt = seg.ring === "apex" ? { x: cx, y: cy } : polarToXY(cx, cy, labelR, midDeg);
          const isPm = seg.isPosteromedialProxy;
          const strokeColor = isPm ? AMBER : NAVY;
          const strokeWidth = isPm ? 2.4 : 1.1;

          const handleClick = () => {
            if (mode === "editor" && onScoreChange) {
              onScoreChange(seg.key, cycleScore(score));
            }
          };

          const labelPrimary =
            mode === "editor"
              ? score === null ? "X" : String(score)
              : ov ? formatLocaleNumber(ov.or, locale, 2) : "—";

          return (
            <g
              key={seg.key}
              tabIndex={mode === "editor" ? 0 : undefined}
              role={mode === "editor" ? "button" : undefined}
              aria-label={
                isId
                  ? `Segmen ${seg.id} ${seg.nameId}, skor ${score ?? "tidak dinilai"}`
                  : `Segment ${seg.id} ${seg.nameEn}, score ${score ?? "unassessed"}`
              }
              onMouseEnter={() => setHovered(seg.key)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(seg.key)}
              onBlur={() => setHovered(null)}
              onClick={handleClick}
              onKeyDown={(e) => {
                if (mode === "editor" && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleClick();
                }
              }}
              style={{ cursor: mode === "editor" ? "pointer" : "default", outline: "none" }}
            >
              {seg.ring === "apex" ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringGeo.rOut}
                  fill={fill}
                  stroke={hovered === seg.key ? TEAL : strokeColor}
                  strokeWidth={hovered === seg.key ? 2.6 : strokeWidth}
                />
              ) : (
                <path
                  d={arcSectorPath(cx, cy, ringGeo.rIn, ringGeo.rOut, seg.startDeg, seg.endDeg)}
                  fill={fill}
                  stroke={hovered === seg.key ? TEAL : strokeColor}
                  strokeWidth={hovered === seg.key ? 2.6 : strokeWidth}
                />
              )}
              <text x={pt.x} y={pt.y - 3} textAnchor="middle" fontSize="9" fontWeight="600" fill={textColor}>
                {seg.id}
              </text>
              <text x={pt.x} y={pt.y + 10} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={textColor}>
                {labelPrimary}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="fn-bullseye-info">
        {mode === "editor" ? (
          <div className="fn-legend-strip">
            <span><i style={{ background: SCORE_COLORS["1"] }} /> {isId ? "1: Normal" : "1: Normal"}</span>
            <span><i style={{ background: SCORE_COLORS["2"] }} /> {isId ? "2: Hipokinetik" : "2: Hypokinetic"}</span>
            <span><i style={{ background: SCORE_COLORS["3"] }} /> {isId ? "3: Akinetik" : "3: Akinetic"}</span>
            <span><i style={{ background: SCORE_COLORS["4"] }} /> {isId ? "4: Diskinetik" : "4: Dyskinetic"}</span>
            <span><i style={{ background: SCORE_COLORS["5"] }} /> {isId ? "5: Aneurismal" : "5: Aneurysmal"}</span>
            <span><i style={{ background: SCORE_COLORS["null"] }} /> {isId ? "X: Tidak Tervisualisasi" : "X: Not Visualized"}</span>
            <span className="fn-legend-pm">
              {isId
                ? "Garis kuning: Dinding penyangga posteromedial (Segmen 4, 5, 10, 11)"
                : "Amber outline: Posteromedial-supporting wall (Segs 4, 5, 10, 11)"}
            </span>
          </div>
        ) : (
          <div className="fn-legend-strip">
            <span><i style={{ background: "#0E6B74" }} /> {isId ? "FDR q < 0,05 (Segmen Inferior Tengah 10)" : "FDR q < 0.05 (Mid-Inferior Seg. 10)"}</span>
            <span><i style={{ background: "#81C4C8" }} /> {isId ? "OR tersesuaikan 1,20–1,34" : "Adjusted OR 1.20–1.34"}</span>
            <span><i style={{ background: "#CFE8EA" }} /> {isId ? "OR tersesuaikan 1,05–1,19" : "Adjusted OR 1.05–1.19"}</span>
            <span className="fn-legend-pm">
              {isId
                ? "Garis kuning: Proksi dinding penyangga posteromedial (OR 1,450; q = 0,0504; tidak signifikan pada 0,05)"
                : "Amber outline: Posteromedial-supporting wall proxy (OR 1.450; q = 0.0504; not significant at 0.05)"}
            </span>
          </div>
        )}
        <div className="fn-hover-readout">
          {hoveredDef ? (
            <>
              <strong>{isId ? "Segmen" : "Seg."} {hoveredDef.id}: {isId ? hoveredDef.nameId : hoveredDef.nameEn}</strong> ({hoveredDef.territory})
              {mode === "editor"
                ? isId
                  ? ` — Skor: ${scores?.[hoveredDef.key] ?? "Tidak tervisualisasi (X)"} (klik segmen untuk mengubah)`
                  : ` — Score: ${scores?.[hoveredDef.key] ?? "Not visualized (X)"} (click segment to cycle)`
                : orOverlay?.[hoveredDef.key]
                  ? isId
                    ? ` — OR tersesuaikan = ${formatLocaleNumber(orOverlay[hoveredDef.key].or, locale, 3)}, nilai q BH-FDR = ${formatLocaleNumber(orOverlay[hoveredDef.key].q, locale, 4)}`
                    : ` — Adjusted OR = ${formatLocaleNumber(orOverlay[hoveredDef.key].or, locale, 3)}, BH-FDR q = ${formatLocaleNumber(orOverlay[hoveredDef.key].q, locale, 4)}`
                  : ""}
            </>
          ) : mode === "editor" ? (
            isId
              ? "Klik segmen mana pun pada bull's-eye untuk mengubah skor gerak dinding (1 → 2 → 3 → 4 → 5 → X)."
              : "Click any myocardial segment on the bull's-eye to cycle its wall-motion score (1 → 2 → 3 → 4 → 5 → X)."
          ) : (
            isId
              ? "Arahkan kursor ke segmen untuk melihat rasio peluang tersesuaikan (OR) dan nilai q terkoreksi BH-FDR terhadap MR ≥ 3."
              : "Hover over any segment to inspect adjusted odds ratio (OR) and BH-FDR q-value for cross-sectional MR ≥ 3."
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ANNUAL VOLUME BAR CHART (2019–2026)
 * ============================================================================ */
export function AnnualVolumeChart({
  data,
  locale = "en",
}: {
  data: Array<{ year: number; count: number }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const w = 660, h = 270, padL = 62, padR = 20, padT = 30, padB = 50;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const barW = plotW / data.length - 14;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="fn-svg-chart"
      role="img"
      aria-label={isId ? "Volume Pemeriksaan Ekokardiografi Tahunan 2019–2026" : "Annual Examination Volume 2019–2026"}
    >
      <g transform={`translate(${padL}, 8)`} fontSize="9.5" fill={NAVY}>
        <rect x="0" y="0" width="11" height="11" fill={NAVY} rx="2" />
        <text x="15" y="9.5">{isId ? "Periode Pengembangan (2019–2024)" : "Development Window (2019–2024)"}</text>
        <rect x="225" y="0" width="11" height="11" fill={TEAL} rx="2" />
        <text x="240" y="9.5">{isId ? "Periode Evaluasi Temporal (2025–2026)" : "Temporal Evaluation Window (2025–2026)"}</text>
      </g>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = padT + plotH * (1 - f);
        return (
          <g key={f}>
            <line x1={padL} x2={w - padR} y1={y} y2={y} stroke={GRID} strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="9.5" fill={SLATE}>
              {formatLocaleInt(Math.round(maxVal * f), locale)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const x = padL + i * (plotW / data.length) + 7;
        const bh = (d.count / maxVal) * plotH;
        const y = padT + plotH - bh;
        const isEval = d.year >= 2025;
        return (
          <g key={d.year}>
            <rect x={x} y={y} width={barW} height={bh} rx={3} fill={isEval ? TEAL : NAVY} />
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="9.8" fontWeight="600" fill={NAVY}>
              {formatLocaleInt(d.count, locale)}
            </text>
            <text x={x + barW / 2} y={h - 28} textAnchor="middle" fontSize="10.8" fill={NAVY}>
              {d.year}
            </text>
            <text x={x + barW / 2} y={h - 15} textAnchor="middle" fontSize="8.3" fill={SLATE}>
              {isEval ? (isId ? "Evaluasi" : "Eval") : (isId ? "Pengemb." : "Dev")}
            </text>
          </g>
        );
      })}
      <line x1={padL} x2={w - padR} y1={padT + plotH} y2={padT + plotH} stroke={NAVY} strokeWidth="1" />
      <text x={padL + plotW / 2} y={h - 2} textAnchor="middle" fontSize="9.8" fontWeight="600" fill={NAVY}>
        {isId ? "Tahun Pemeriksaan" : "Examination Year"}
      </text>
      <text
        x="15"
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="9.8"
        fontWeight="600"
        fill={NAVY}
        transform={`rotate(-90 15 ${padT + plotH / 2})`}
      >
        {isId ? "Jumlah Pemeriksaan (n)" : "Examinations (n)"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * 3. VALVE DOCUMENTATION STACKED HORIZONTAL BAR CHART
 * ============================================================================ */
export function ValveDocumentationChart({
  data,
  locale = "en",
}: {
  data: Array<{
    valve: string;
    explicit_absent: number;
    documented_grade: number;
    unspecified: number;
    blank: number;
    present_ungraded: number;
    conflict: number;
  }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const valveNames: Record<string, { en: string; id: string }> = {
    MR: { en: "Mitral Regurgitation (MR)", id: "Regurgitasi Mitral (MR)" },
    TR: { en: "Tricuspid Regurgitation (TR)", id: "Regurgitasi Trikuspid (TR)" },
    PR: { en: "Pulmonary Regurgitation (PR)", id: "Regurgitasi Pulmonal (PR)" },
    MS: { en: "Mitral Stenosis (MS)", id: "Stenosis Mitral (MS)" },
    AR: { en: "Aortic Regurgitation (AR)", id: "Regurgitasi Aorta (AR)" },
    AS: { en: "Aortic Stenosis (AS)", id: "Stenosis Aorta (AS)" },
  };
  const w = 660, rowH = 34, padL = 70, padR = 24, padT = 30, padB = 34;
  const h = padT + data.length * rowH + padB;
  const plotW = w - padL - padR;

  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="fn-svg-chart"
        role="img"
        aria-label={isId ? "Status Dokumentasi Enam Jenis Kelainan Katup" : "Valve Documentation Status Across Six Valvular Abnormalities"}
      >
        <g fontSize="9.5" fill={NAVY}>
          <rect x={padL} y={6} width={10} height={10} fill="#94A3B8" />
          <text x={padL + 14} y={15}>{isId ? "Absen Eksplisit" : "Explicit Absent"}</text>
          <rect x={padL + 112} y={6} width={10} height={10} fill={TEAL} />
          <text x={padL + 126} y={15}>{isId ? "Derajat Positif Tercatat" : "Documented Positive Grade"}</text>
          <rect x={padL + 275} y={6} width={10} height={10} fill={AMBER} />
          <text x={padL + 289} y={15}>{isId ? "Tidak Spesifik (Hilang)" : "Unspecified (Unknown)"}</text>
          <rect x={padL + 422} y={6} width={10} height={10} fill={RED} />
          <text x={padL + 436} y={15}>{isId ? "Kosong / Tak Berderajat / Konflik" : "Blank / Ungraded / Conflict"}</text>
        </g>
        {data.map((d, idx) => {
          const tot = d.explicit_absent + d.documented_grade + d.unspecified + d.blank + d.present_ungraded + d.conflict;
          const y = padT + idx * rowH + 4;
          const wAbs = (d.explicit_absent / tot) * plotW;
          const wPos = (d.documented_grade / tot) * plotW;
          const wUns = (d.unspecified / tot) * plotW;
          const wOth = ((d.blank + d.present_ungraded + d.conflict) / tot) * plotW;
          const pctAbs = formatLocaleNumber((d.explicit_absent * 100) / tot, locale, 1);
          const pctPos = formatLocaleNumber((d.documented_grade * 100) / tot, locale, 1);
          const pctUns = formatLocaleNumber((d.unspecified * 100) / tot, locale, 1);
          const othCnt = d.blank + d.present_ungraded + d.conflict;
          const pctOth = formatLocaleNumber((othCnt * 100) / tot, locale, 2);
          return (
            <g key={d.valve}>
              <text x={padL - 10} y={y + 15} textAnchor="end" fontSize="11.5" fontWeight="700" fill={NAVY}>{d.valve}</text>
              <rect x={padL} y={y} width={wAbs} height={22} fill="#94A3B8">
                <title>{`${d.valve} ${isId ? "Absen Eksplisit" : "Explicit Absent"}: ${formatLocaleInt(d.explicit_absent, locale)} / ${formatLocaleInt(tot, locale)} (${pctAbs}%)`}</title>
              </rect>
              <rect x={padL + wAbs} y={y} width={wPos} height={22} fill={TEAL}>
                <title>{`${d.valve} ${isId ? "Derajat Positif Tercatat" : "Documented Positive Grade"}: ${formatLocaleInt(d.documented_grade, locale)} / ${formatLocaleInt(tot, locale)} (${pctPos}%)`}</title>
              </rect>
              <rect x={padL + wAbs + wPos} y={y} width={wUns} height={22} fill={AMBER}>
                <title>{`${d.valve} ${isId ? "Tidak Spesifik (tidak diketahui, bukan absen)" : "Unspecified (unknown, not absent)"}: ${formatLocaleInt(d.unspecified, locale)} / ${formatLocaleInt(tot, locale)} (${pctUns}%)`}</title>
              </rect>
              <rect x={padL + wAbs + wPos + wUns} y={y} width={Math.max(wOth, 1)} height={22} fill={RED}>
                <title>{`${d.valve} ${isId ? "Kosong/Tak Berderajat/Konflik" : "Blank/Ungraded/Conflict"}: ${formatLocaleInt(othCnt, locale)} (${pctOth}%)`}</title>
              </rect>
              {wAbs > 46 && (
                <text x={padL + wAbs / 2} y={y + 15} textAnchor="middle" fontSize="9.5" fill="#FFF" fontWeight="600">{pctAbs}%</text>
              )}
              {wPos > 40 && (
                <text x={padL + wAbs + wPos / 2} y={y + 15} textAnchor="middle" fontSize="9.5" fill="#FFF" fontWeight="600">{pctPos}%</text>
              )}
              {wUns > 42 && (
                <text x={padL + wAbs + wPos + wUns / 2} y={y + 15} textAnchor="middle" fontSize="9.5" fill="#FFF" fontWeight="600">{pctUns}%</text>
              )}
            </g>
          );
        })}
        {[0, 25, 50, 75, 100].map((pct) => {
          const x = padL + (pct / 100) * plotW;
          return (
            <text key={pct} x={x} y={h - 10} textAnchor="middle" fontSize="10" fill={SLATE}>{pct}%</text>
          );
        })}
      </svg>
      <div className="fn-table-scroll" style={{ marginTop: 10 }}>
        <table className="fn-table" style={{ fontSize: 12 }}>
          <thead>
            <tr>
              <th>{isId ? "Jenis Kelainan Katup" : "Valvular Abnormality"}</th>
              <th className="fn-num">{isId ? "Absen Eksplisit" : "Explicit Absent"}</th>
              <th className="fn-num">{isId ? "Derajat Positif" : "Positive Grade"}</th>
              <th className="fn-num">{isId ? "Subtotal Diketahui" : "Known Subtotal"}</th>
              <th className="fn-num">{isId ? "Tidak Spesifik" : "Unspecified"}</th>
              <th className="fn-num">{isId ? "Positif Tak Berderajat" : "Ungraded"}</th>
              <th className="fn-num">{isId ? "Kosong" : "Blank"}</th>
              <th className="fn-num">{isId ? "Konflik" : "Conflict"}</th>
              <th className="fn-num">{isId ? "Subtotal Tidak Diketahui" : "Unknown Subtotal"}</th>
              <th className="fn-num">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => {
              const known = d.explicit_absent + d.documented_grade;
              const unknown = d.unspecified + d.present_ungraded + d.blank + d.conflict;
              const tot = known + unknown;
              return (
                <tr key={d.valve}>
                  <td><strong>{valveNames[d.valve]?.[locale] ?? d.valve}</strong></td>
                  <td className="fn-num">{formatLocaleInt(d.explicit_absent, locale)}</td>
                  <td className="fn-num">{formatLocaleInt(d.documented_grade, locale)}</td>
                  <td className="fn-num"><strong>{formatLocaleInt(known, locale)}</strong> ({formatLocaleNumber((known * 100) / tot, locale, 1)}%)</td>
                  <td className="fn-num">{formatLocaleInt(d.unspecified, locale)}</td>
                  <td className="fn-num">{formatLocaleInt(d.present_ungraded, locale)}</td>
                  <td className="fn-num">{formatLocaleInt(d.blank, locale)}</td>
                  <td className="fn-num">{formatLocaleInt(d.conflict, locale)}</td>
                  <td className="fn-num"><strong>{formatLocaleInt(unknown, locale)}</strong> ({formatLocaleNumber((unknown * 100) / tot, locale, 1)}%)</td>
                  <td className="fn-num">{formatLocaleInt(tot, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ROC & PRECISION-RECALL MULTI-MODEL CURVES (DISCLOSURE-SAFE AGGREGATE BINS)
 * ============================================================================ */
export function MultiCurveChart({
  kind,
  series,
  baselineY,
  locale = "en",
}: {
  kind: "roc" | "pr";
  series: Array<{ name: string; color: string; dashed?: boolean; metricLabel: string; points: Array<{ x: number; y: number }> }>;
  baselineY?: number;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const w = 480, h = 340, padL = 52, padR = 20, padT = 18, padB = 46;
  const pw = w - padL - padR, ph = h - padT - padB;
  const toX = (x: number) => padL + x * pw;
  const toY = (y: number) => padT + (1 - y) * ph;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="fn-svg-chart"
      role="img"
      aria-label={kind === "roc" ? (isId ? "Kurva ROC" : "ROC Curve") : (isId ? "Kurva Presisi–Sensitivitas" : "Precision–Recall Curve")}
    >
      {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((t) => (
        <g key={t}>
          <line x1={padL} x2={w - padR} y1={toY(t)} y2={toY(t)} stroke={GRID} strokeDasharray="2 2" />
          <line x1={toX(t)} x2={toX(t)} y1={padT} y2={padT + ph} stroke={GRID} strokeDasharray="2 2" />
          <text x={padL - 8} y={toY(t) + 3.5} textAnchor="end" fontSize="9.5" fill={SLATE}>{formatLocaleNumber(t, locale, 1)}</text>
          <text x={toX(t)} y={padT + ph + 16} textAnchor="middle" fontSize="9.5" fill={SLATE}>{formatLocaleNumber(t, locale, 1)}</text>
        </g>
      ))}
      {kind === "roc" ? (
        <line x1={toX(0)} y1={toY(0)} x2={toX(1)} y2={toY(1)} stroke="#94A3B8" strokeDasharray="4 4" />
      ) : baselineY !== undefined ? (
        <line x1={toX(0)} y1={toY(baselineY)} x2={toX(1)} y2={toY(baselineY)} stroke="#94A3B8" strokeDasharray="4 4" />
      ) : null}

      {series.map((s) => {
        const d = s.points.map((p, i) => `${i === 0 ? "M" : "L"} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`).join(" ");
        return (
          <path
            key={s.name}
            d={d}
            fill="none"
            stroke={s.color}
            strokeWidth={s.dashed ? 1.8 : 2.5}
            strokeDasharray={s.dashed ? "5 3" : undefined}
          />
        );
      })}

      <text x={padL + pw / 2} y={h - 8} textAnchor="middle" fontSize="10.5" fontWeight="600" fill={NAVY}>
        {kind === "roc"
          ? isId ? "1 − Spesifisitas (Laju Positif Palsu)" : "1 − Specificity (False Positive Rate)"
          : isId ? "Sensitivitas (Recall)" : "Recall (Sensitivity)"}
      </text>
      <text
        x={15}
        y={padT + ph / 2}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill={NAVY}
        transform={`rotate(-90 15 ${padT + ph / 2})`}
      >
        {kind === "roc"
          ? isId ? "Sensitivitas (Laju Positif Benar)" : "Sensitivity (True Positive Rate)"
          : isId ? "Presisi (Nilai Prediktif Positif)" : "Precision (Positive Predictive Value)"}
      </text>

      <g transform={`translate(${kind === "roc" ? padL + 115 : padL + 115}, ${kind === "roc" ? padT + ph - 16 - series.length * 17 : padT + 10})`}>
        <rect x={-8} y={-8} width={285} height={series.length * 17 + 12} fill="#FFFFFFEE" stroke={GRID} rx={4} />
        {series.map((s, idx) => (
          <g key={s.name} transform={`translate(0, ${idx * 17})`}>
            <line x1={0} x2={16} y1={4} y2={4} stroke={s.color} strokeWidth={2.3} strokeDasharray={s.dashed ? "4 2" : undefined} />
            <text x={22} y={7.5} fontSize="9.1" fill={NAVY}>{s.name} ({s.metricLabel})</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/* ============================================================================
 * 5. CALIBRATION PLOT (DECILE BINNED PREDICTED VS OBSERVED)
 * ============================================================================ */
export function CalibrationCurveChart({
  bins,
  title,
  maxAxis = 1.0,
  locale = "en",
}: {
  bins: Array<{ bin: number; n: number; mean_pred: number; obs_rate: number }>;
  title?: string;
  maxAxis?: number;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const w = 440, h = 300, padL = 52, padR = 20, padT = 22, padB = 44;
  const pw = w - padL - padR, ph = h - padT - padB;
  const toX = (v: number) => padL + (Math.min(v, maxAxis) / maxAxis) * pw;
  const toY = (v: number) => padT + (1 - Math.min(v, maxAxis) / maxAxis) * ph;
  const ticks = [0, 0.25, 0.5, 0.75, 1.0].map((f) => f * maxAxis);
  const pathD = bins.map((b, i) => `${i === 0 ? "M" : "L"} ${toX(b.mean_pred).toFixed(1)} ${toY(b.obs_rate).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={title ?? (isId ? "Grafik Kalibrasi Probabilitas" : "Probability Calibration Plot")}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={w - padR} y1={toY(t)} y2={toY(t)} stroke={GRID} strokeDasharray="2 2" />
          <text x={padL - 8} y={toY(t) + 3.5} textAnchor="end" fontSize="9.5" fill={SLATE}>{formatLocaleNumber(t, locale, 2)}</text>
          <text x={toX(t)} y={padT + ph + 15} textAnchor="middle" fontSize="9.5" fill={SLATE}>{formatLocaleNumber(t, locale, 2)}</text>
        </g>
      ))}
      <line x1={toX(0)} y1={toY(0)} x2={toX(maxAxis)} y2={toY(maxAxis)} stroke="#94A3B8" strokeDasharray="4 4" />
      <path d={pathD} fill="none" stroke={TEAL} strokeWidth={2.2} />
      {bins.map((b) => (
        <circle key={b.bin} cx={toX(b.mean_pred)} cy={toY(b.obs_rate)} r={4.2} fill={NAVY} stroke="#FFF" strokeWidth={1.2}>
          <title>{`${isId ? "Desil" : "Decile"} ${b.bin} (n=${b.n}): ${isId ? "Estimasi" : "Estimated"}=${formatLocaleNumber(b.mean_pred * 100, locale, 1)}%, ${isId ? "Teramati" : "Observed"}=${formatLocaleNumber(b.obs_rate * 100, locale, 1)}%`}</title>
        </circle>
      ))}
      <text x={padL + pw / 2} y={h - 8} textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY}>
        {isId ? "Rerata Probabilitas Estimasi (Kelompok Desil)" : "Mean Estimated Probability (Decile Bins)"}
      </text>
      <text x={15} y={padT + ph / 2} textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY} transform={`rotate(-90 15 ${padT + ph / 2})`}>
        {isId ? "Proporsi Kejadian Teramati" : "Observed Event Proportion"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * 6. FOREST PLOT (ADJUSTED ODDS RATIOS WITH 95% CI & FDR STATUS)
 * ============================================================================ */
export function ForestPlotChart({
  rows,
  locale = "en",
}: {
  rows: Array<{ label: string; or: number; lo: number; hi: number; q?: number; highlight?: boolean }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const w = 700, rowH = 30, padL = 290, padR = 135, padT = 26, padB = 34;
  const h = padT + rows.length * rowH + padB;
  const pw = w - padL - padR;
  const minX = 0.6, maxX = 2.4;
  const toX = (v: number) => padL + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * pw;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={isId ? "Forest Plot Rasio Peluang Tersesuaikan" : "Adjusted Odds Ratio Forest Plot"}>
      {[0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25].map((tick) => (
        <g key={tick}>
          <line x1={toX(tick)} x2={toX(tick)} y1={padT} y2={h - padB} stroke={tick === 1.0 ? NAVY : GRID} strokeDasharray={tick === 1.0 ? "4 3" : "2 2"} strokeWidth={tick === 1.0 ? 1.3 : 1} />
          <text x={toX(tick)} y={h - 14} textAnchor="middle" fontSize="9.5" fill={tick === 1.0 ? NAVY : SLATE}>{formatLocaleNumber(tick, locale, 2)}</text>
        </g>
      ))}
      <text x={padL + pw / 2} y={h - 2} textAnchor="middle" fontSize="9.8" fontWeight="600" fill={NAVY}>
        {isId ? "Rasio Peluang Tersesuaikan per +1 Unit Skor (IK 95%)" : "Adjusted Odds Ratio per +1 Unit Score (95% CI)"}
      </text>
      <text x={w - padR + 8} y={16} fontSize="9.8" fontWeight="700" fill={NAVY}>{isId ? "OR (IK 95%)" : "OR (95% CI)"}</text>

      {rows.map((r, i) => {
        const y = padT + i * rowH + 15;
        const col = r.highlight ? TEAL : NAVY;
        return (
          <g key={r.label}>
            {i % 2 === 1 && <rect x={0} y={y - 14} width={w} height={rowH} fill="#F8FAFC" />}
            <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="9.4" fontWeight={r.highlight ? "700" : "500"} fill={NAVY}>
              {r.label}
            </text>
            <line x1={toX(r.lo)} x2={toX(r.hi)} y1={y} y2={y} stroke={col} strokeWidth={2} />
            <line x1={toX(r.lo)} x2={toX(r.lo)} y1={y - 4} y2={y + 4} stroke={col} strokeWidth={1.6} />
            <line x1={toX(r.hi)} x2={toX(r.hi)} y1={y - 4} y2={y + 4} stroke={col} strokeWidth={1.6} />
            <circle cx={toX(r.or)} cy={y} r={4.3} fill={col} />
            <text x={w - padR + 8} y={y + 4} fontSize="9.2" fontFamily="monospace" fill={NAVY}>
              {formatLocaleNumber(r.or, locale, 3)} ({formatLocaleNumber(r.lo, locale, 2)}–{formatLocaleNumber(r.hi, locale, 2)})
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
 * 7. RECLASSIFICATION / CONFUSION 3x3 MATRIX (STUDY 1)
 * ============================================================================ */
export function ConfusionMatrix3x3({
  title,
  matrix,
  labels = ["<40%", "40–<50%", "≥50%"],
  locale = "en",
}: {
  title: string;
  matrix: number[][];
  labels?: [string, string, string];
  locale?: Locale;
}) {
  const isId = locale === "id";
  const flatMax = Math.max(...matrix.flat(), 1);
  const total = matrix.flat().reduce((a, b) => a + b, 0);
  const diag = matrix[0][0] + matrix[1][1] + matrix[2][2];

  return (
    <div className="fn-matrix-card">
      <div className="fn-matrix-title">{title}</div>
      <div className="fn-matrix-sub">
        {isId ? "Kesesuaian:" : "Agreement:"} {formatLocaleInt(diag, locale)} / {formatLocaleInt(total, locale)} ({formatLocaleNumber((diag * 100) / total, locale, 1)}%)
      </div>
      <table className="fn-matrix-table">
        <thead>
          <tr>
            <th>{isId ? "Biplane \\ Estimasi" : "Biplane \\ Estimate"}</th>
            {labels.map((l) => <th key={l}>{l}</th>)}
            <th>{isId ? "Kesesuaian Baris" : "Row Recall"}</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, ri) => {
            const rowSum = row.reduce((a, b) => a + b, 0);
            const rowMatchPct = rowSum > 0 ? (row[ri] * 100) / rowSum : 0;
            return (
              <tr key={labels[ri]}>
                <th>{labels[ri]}</th>
                {row.map((val, ci) => {
                  const intensity = val / flatMax;
                  const isDiag = ri === ci;
                  const bg = isDiag
                    ? `rgba(14, 107, 116, ${0.15 + intensity * 0.72})`
                    : `rgba(180, 83, 9, ${val > 0 ? 0.08 + intensity * 0.45 : 0.02})`;
                  const txt = isDiag && intensity > 0.45 ? "#FFFFFF" : NAVY;
                  return (
                    <td key={ci} style={{ background: bg, color: txt, fontWeight: isDiag ? 700 : 500 }}>
                      {formatLocaleInt(val, locale)}
                    </td>
                  );
                })}
                <td style={{ fontSize: 11.5, fontWeight: 600, color: rowMatchPct < 75 ? AMBER : NAVY }}>
                  {formatLocaleNumber(rowMatchPct, locale, 1)}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================================
 * 8. FACTOR LOADING HEATMAP (14 x 4 + COMMUNALITY BAR)
 * ============================================================================ */
export function FactorLoadingHeatmap({
  rows,
  locale = "en",
}: {
  rows: Array<{ label: string; f1: number; f2: number; f3: number; f4: number; h2: number }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const cellBg = (v: number) => {
    const a = Math.min(Math.abs(v), 1.0);
    if (v >= 0) return `rgba(14, 107, 116, ${0.08 + a * 0.82})`;
    return `rgba(180, 83, 9, ${0.08 + a * 0.82})`;
  };
  const cellTxt = (v: number) => (Math.abs(v) >= 0.48 ? "#FFFFFF" : NAVY);

  return (
    <div className="fn-table-scroll">
      <table className="fn-heatmap-table">
        <thead>
          <tr>
            <th>{isId ? "Parameter Ekokardiografi" : "Echocardiographic Parameter"}</th>
            <th>{isId ? "F1: Sistolik & RWMA" : "F1: Systolic & RWMA"}</th>
            <th>{isId ? "F2: Dilatasi & Hipertrofi LV" : "F2: LV Dilation & Mass"}</th>
            <th>{isId ? "F3: Remodeling Konsentrik" : "F3: Concentric Remodeling"}</th>
            <th>{isId ? "F4: Regurgitasi & Pengisian" : "F4: Valvular & Filling"}</th>
            <th title={isId ? "Komunalitas (h²)" : "Communality (h²)"}>{isId ? "h² (Kom.)" : "h² (Comm.)"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td className="fn-hm-label">{r.label}</td>
              {[r.f1, r.f2, r.f3, r.f4].map((v, i) => (
                <td
                  key={i}
                  style={{
                    background: cellBg(v),
                    color: cellTxt(v),
                    fontWeight: Math.abs(v) >= 0.4 ? 700 : 400,
                    textAlign: "center",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {formatLocaleNumber(v, locale, 3, true)}
                  {Math.abs(v) >= 0.4 ? " *" : ""}
                </td>
              ))}
              <td>
                <div className="fn-h2-bar-wrap">
                  <div className="fn-h2-bar" style={{ width: `${Math.round(r.h2 * 100)}%` }} />
                  <span>{formatLocaleNumber(r.h2, locale, 3)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================================
 * 9. SCREE & HORN PARALLEL ANALYSIS PLOT (14 COMPONENTS)
 * ============================================================================ */
export function ScreeParallelChart({
  data,
  locale = "en",
}: {
  data: Array<{ component: number; observed_eigenvalue: number; horn_p95: number }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const w = 620, h = 270, padL = 50, padR = 24, padT = 22, padB = 42;
  const pw = w - padL - padR, ph = h - padT - padB;
  const maxY = 6.0;
  const toX = (c: number) => padL + ((c - 1) / (data.length - 1)) * pw;
  const toY = (v: number) => padT + (1 - v / maxY) * ph;

  const obsPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.component).toFixed(1)} ${toY(d.observed_eigenvalue).toFixed(1)}`).join(" ");
  const hornPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.component).toFixed(1)} ${toY(d.horn_p95).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={isId ? "Plot Scree dan Analisis Paralel Horn" : "Scree and Horn Parallel Analysis Plot"}>
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <line x1={padL} x2={w - padR} y1={toY(v)} y2={toY(v)} stroke={GRID} strokeDasharray={v === 1 ? "4 3" : "2 2"} />
          <text x={padL - 8} y={toY(v) + 3.5} textAnchor="end" fontSize="9.5" fill={SLATE}>{v}</text>
        </g>
      ))}
      <rect x={padL - 6} y={padT} width={toX(4.4) - padL + 6} height={ph} fill="#0E6B7412" />
      <text x={toX(2.5)} y={padT + 14} textAnchor="middle" fontSize="9.3" fontWeight="600" fill={TEAL}>
        {isId ? "4 Faktor Dipertahankan (λ > Horn p95)" : "Retained 4 Factors (λ > Horn p95)"}
      </text>

      <path d={hornPath} fill="none" stroke={AMBER} strokeWidth={2} strokeDasharray="5 3" />
      <path d={obsPath} fill="none" stroke={NAVY} strokeWidth={2.5} />

      {data.map((d) => (
        <g key={d.component}>
          <circle cx={toX(d.component)} cy={toY(d.observed_eigenvalue)} r={d.component <= 4 ? 4.5 : 3.2} fill={d.component <= 4 ? TEAL : NAVY} />
          <text x={toX(d.component)} y={h - 22} textAnchor="middle" fontSize="9.5" fill={NAVY}>{d.component}</text>
        </g>
      ))}
      <text x={padL + pw / 2} y={h - 5} textAnchor="middle" fontSize="10.2" fontWeight="600" fill={NAVY}>
        {isId ? "Nomor Komponen / Faktor" : "Component / Factor Number"}
      </text>
      <text x={15} y={padT + ph / 2} textAnchor="middle" fontSize="10.2" fontWeight="600" fill={NAVY} transform={`rotate(-90 15 ${padT + ph / 2})`}>
        {isId ? "Nilai Eigen (λ)" : "Eigenvalue (λ)"}
      </text>

      <g transform={`translate(${w - 245}, ${padT + 8})`} fontSize="9.3" fill={NAVY}>
        <line x1={0} x2={18} y1={4} y2={4} stroke={NAVY} strokeWidth={2.5} />
        <text x={24} y={8}>{isId ? "Nilai Eigen Teramati (n = 4.533)" : "Observed Eigenvalue (n = 4,533)"}</text>
        <line x1={0} x2={18} y1={22} y2={22} stroke={AMBER} strokeWidth={2} strokeDasharray="5 3" />
        <text x={24} y={26}>{isId ? "Analisis Paralel Horn (Persentil ke-95)" : "Horn Parallel Analysis (95th %ile)"}</text>
      </g>
    </svg>
  );
}

/* ============================================================================
 * 10. TUCKER CONGRUENCE STABILITY BAR CHART (k=3,4,5 & 12/14/16 SENSITIVITY)
 * ============================================================================ */
export function TuckerStabilityChart({
  groups,
  locale = "en",
}: {
  groups: Array<{ label: string; values: Array<{ series: string; val: number; color: string }> }>;
  locale?: Locale;
}) {
  const isId = locale === "id";
  const w = 620, h = 250, padL = 50, padR = 20, padT = 30, padB = 46;
  const pw = w - padL - padR, ph = h - padT - padB;
  const minY = 0.5, maxY = 1.02;
  const toY = (v: number) => padT + (1 - (Math.max(minY, v) - minY) / (maxY - minY)) * ph;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={isId ? "Stabilitas Kongruensi Tucker" : "Tucker Congruence Stability"}>
      {[0.5, 0.6, 0.7, 0.85, 0.95, 1.0].map((v) => (
        <g key={v}>
          <line
            x1={padL}
            x2={w - padR}
            y1={toY(v)}
            y2={toY(v)}
            stroke={v === 0.95 ? TEAL : v === 0.85 ? AMBER : GRID}
            strokeDasharray={v === 0.95 || v === 0.85 ? "4 3" : "2 2"}
          />
          <text x={padL - 8} y={toY(v) + 3.5} textAnchor="end" fontSize="9.5" fill={SLATE}>{formatLocaleNumber(v, locale, 2)}</text>
        </g>
      ))}
      {groups.map((g, gi) => {
        const gw = pw / groups.length;
        const gx = padL + gi * gw;
        const bw = Math.min(34, (gw - 26) / g.values.length);
        const totalBarsW = bw * g.values.length + (g.values.length - 1) * 5;
        const startX = gx + (gw - totalBarsW) / 2;
        return (
          <g key={g.label}>
            {g.values.map((item, bi) => {
              const x = startX + bi * (bw + 5);
              const y = toY(item.val);
              const bh = padT + ph - y;
              return (
                <g key={item.series}>
                  <rect x={x} y={y} width={bw} height={bh} rx={2.5} fill={item.color} />
                  <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="8.8" fontWeight="600" fill={NAVY}>
                    {formatLocaleNumber(item.val, locale, 3)}
                  </text>
                </g>
              );
            })}
            <text x={gx + gw / 2} y={h - 24} textAnchor="middle" fontSize="9.8" fontWeight="600" fill={NAVY}>{g.label}</text>
          </g>
        );
      })}
      <g transform={`translate(${padL}, 8)`} fontSize="9.2" fill={NAVY}>
        {groups[0]?.values.map((item, idx) => (
          <g key={item.series} transform={`translate(${idx * 185}, 0)`}>
            <rect x={0} y={0} width={10} height={10} fill={item.color} />
            <text x={14} y={9}>{item.series}</text>
          </g>
        ))}
      </g>
      <text x={14} y={padT + ph / 2} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={NAVY} transform={`rotate(-90 14 ${padT + ph / 2})`}>
        {isId ? "Kongruensi Tucker (φ)" : "Tucker Congruence (φ)"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * 11. COHORT OVERLAP DIAGRAM (EXACT LOCKED V3 EXAMINATION OVERLAP)
 * ============================================================================ */
export function CohortOverlapDiagram({
  overlap,
  locale = "en",
}: {
  overlap: {
    c1_total: number;
    c2_total: number;
    c3_total: number;
    union_total: number;
    only_c1: number;
    only_c2: number;
    only_c3: number;
    c1_and_c2_only: number;
    c1_and_c3_only: number;
    c2_and_c3_only: number;
    all_three: number;
  };
  locale?: Locale;
}) {
  const isId = locale === "id";
  return (
    <svg viewBox="0 0 580 326" className="fn-svg-chart" role="img" aria-label={isId ? "Diagram Tumpang Tindih Kohort Analitik" : "Analytical Cohort Overlap Diagram"}>
      <circle cx={290} cy={114} r={86} fill="#0F253720" stroke={NAVY} strokeWidth={2} />
      <circle cx={220} cy={210} r={96} fill="#0E6B7420" stroke={TEAL} strokeWidth={2} />
      <circle cx={360} cy={210} r={92} fill="#B4530920" stroke={AMBER} strokeWidth={2} />

      <text x={290} y={20} textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>
        {isId ? "Komponen I: Kalibrasi LVEF" : "Component I: LVEF Calibration"} (n = {formatLocaleInt(overlap.c1_total, locale)})
      </text>
      <text x={115} y={316} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={TEAL}>
        {isId ? "Komponen II: Karakterisasi MR" : "Component II: MR Characterization"} (n = {formatLocaleInt(overlap.c2_total, locale)})
      </text>
      <text x={465} y={316} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={AMBER}>
        {isId ? "Komponen III: Fenomapping" : "Component III: Phenomapping"} (n = {formatLocaleInt(overlap.c3_total, locale)})
      </text>

      <text x={290} y={78} textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY}>{formatLocaleInt(overlap.only_c1, locale)}</text>
      <text x={168} y={226} textAnchor="middle" fontSize="12" fontWeight="700" fill={TEAL}>{formatLocaleInt(overlap.only_c2, locale)}</text>
      <text x={412} y={226} textAnchor="middle" fontSize="12" fontWeight="700" fill={AMBER}>{formatLocaleInt(overlap.only_c3, locale)}</text>

      <text x={235} y={147} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={NAVY}>{formatLocaleInt(overlap.c1_and_c2_only, locale)}</text>
      <text x={345} y={147} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={NAVY}>{formatLocaleInt(overlap.c1_and_c3_only, locale)}</text>
      <text x={290} y={242} textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY}>{formatLocaleInt(overlap.c2_and_c3_only, locale)}</text>

      <rect x={256} y={170} width={68} height={26} rx={5} fill="#FFFFFFEE" stroke={NAVY} strokeWidth={1.2} />
      <text x={290} y={187} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={NAVY}>{formatLocaleInt(overlap.all_three, locale)}</text>
    </svg>
  );
}

/* ============================================================================
 * 12. CONTINUOUS 4-FACTOR PHENOTYPE PROFILE CHART (RESEARCH LAB)
 * ============================================================================ */
export function ContinuousPhenotypeProfileChart({
  scores,
  labels,
  locale = "en",
}: {
  scores: { F1: number; F2: number; F3: number; F4: number };
  labels: [string, string, string, string];
  locale?: Locale;
}) {
  const isId = locale === "id";
  const items = [
    { key: "F1", label: labels[0], val: scores.F1 },
    { key: "F2", label: labels[1], val: scores.F2 },
    { key: "F3", label: labels[2], val: scores.F3 },
    { key: "F4", label: labels[3], val: scores.F4 },
  ];
  const w = 600, rowH = 44, padL = 250, padR = 64, padT = 20, padB = 34;
  const h = padT + items.length * rowH + padB;
  const pw = w - padL - padR;
  const lim = 3.5;
  const toX = (z: number) => padL + ((Math.max(-lim, Math.min(lim, z)) + lim) / (2 * lim)) * pw;
  const zeroX = toX(0);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={isId ? "Profil Fenotipe Kontinu Empat Faktor" : "Continuous Four-Factor Phenotype Profile"}>
      {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
        <g key={z}>
          <line x1={toX(z)} x2={toX(z)} y1={padT} y2={h - padB} stroke={z === 0 ? NAVY : GRID} strokeDasharray={z === 0 ? undefined : "3 3"} strokeWidth={z === 0 ? 1.5 : 1} />
          <text x={toX(z)} y={h - 14} textAnchor="middle" fontSize="9.5" fill={z === 0 ? NAVY : SLATE}>{z > 0 ? `+${z} SD` : `${z} SD`}</text>
        </g>
      ))}
      {items.map((it, idx) => {
        const y = padT + idx * rowH + 10;
        const xVal = toX(it.val);
        const xStart = Math.min(zeroX, xVal);
        const barW = Math.max(Math.abs(xVal - zeroX), 2);
        const color = it.val >= 0 ? TEAL : TEAL_LIGHT;
        return (
          <g key={it.key}>
            <text x={padL - 10} y={y + 15} textAnchor="end" fontSize="10" fontWeight="600" fill={NAVY}>{it.label}</text>
            <rect x={xStart} y={y + 2} width={barW} height={20} rx={3} fill={it.val >= 1.0 ? AMBER : color} />
            <text x={w - padR + 8} y={y + 16} fontSize="10.8" fontWeight="700" fontFamily="monospace" fill={NAVY}>
              {formatLocaleNumber(it.val, locale, 3, true)}
            </text>
          </g>
        );
      })}
      <text x={padL + pw / 2} y={h - 1} textAnchor="middle" fontSize="9.3" fill={SLATE}>
        {isId
          ? "Skor Laten Kontinu Terorientasi (Rata-Rata Posterior; Rerata Kohort Pengembangan = 0,0)"
          : "Continuous Oriented Latent Score (Posterior Mean; Development Reference Mean = 0.0)"}
      </text>
    </svg>
  );
}

export * from "./scientific-diagrams";
