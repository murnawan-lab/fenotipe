import {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  SEGMENT_DEFINITIONS_17,
} from "@fenotipe/data-schema";
import { MODEL_MANIFEST, RESEARCH_USE_STATEMENT } from "@fenotipe/scientific-engine";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { RELEASE_VERSION, WorkstationOperatingMode } from "../contracts/workstation-contracts";
import { serializeCsv } from "../utils/csv-safe";

export interface ReportGenerationContext {
  examOrCaseId: string;
  caseLabel?: string;
  operatingMode: WorkstationOperatingMode;
  locale: "en" | "id";
  generatedUtc: string;
  observedBiplaneComparatorPct?: number | null;
  input: EchocardiographicInput;
  assessment: IntegratedResearchAssessment;
}

function fmtNum(v: number | null | undefined, digits = 2, suffix = ""): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "Missing / N/A";
  return `${v.toFixed(digits)}${suffix}`;
}

function fmtPctProb(p: number | null | undefined): string {
  if (p === null || p === undefined || !Number.isFinite(p)) return "Ineligible / N/A";
  return `${(p * 100).toFixed(2)}% (p = ${p.toFixed(4)})`;
}

function toPdfAscii(text: string): string {
  return text
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/[−–—]/g, "-")
    .replace(/[′’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/²/g, "^2")
    .replace(/Δ/g, "Delta ")
    .replace(/α/g, "alpha")
    .replace(/φ/g, "phi")
    .replace(/σ/g, "SD")
    .replace(/·/g, "|")
    .replace(/×/g, "x")
    .replace(/⁻¹⁴/g, "^-14")
    .replace(/[^\x20-\x7E]/g, " ");
}

function pdfEscape(text: string): string {
  return toPdfAscii(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toPdfAscii(text).replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current = `${current} ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

type Rgb = [number, number, number];
const C_NAVY: Rgb = [15 / 255, 37 / 255, 55 / 255];
const C_TEAL: Rgb = [14 / 255, 107 / 255, 116 / 255];
const C_AMBER_BG: Rgb = [1.0, 0.984, 0.922];
const C_AMBER_BORDER: Rgb = [0.96, 0.62, 0.04];
const C_AMBER_TXT: Rgb = [146 / 255, 64 / 255, 14 / 255];
const C_SLATE: Rgb = [51 / 255, 65 / 255, 85 / 255];
const C_MUTED: Rgb = [100 / 255, 116 / 255, 139 / 255];
const C_ROW_ALT: Rgb = [248 / 255, 250 / 255, 252 / 255];
const C_BORDER: Rgb = [203 / 255, 213 / 255, 225 / 255];
const C_WHITE: Rgb = [1, 1, 1];

const SCORE_RGB: Record<string, Rgb> = {
  "1": [230 / 255, 244 / 255, 241 / 255],
  "2": [253 / 255, 230 / 255, 138 / 255],
  "3": [251 / 255, 146 / 255, 60 / 255],
  "4": [239 / 255, 68 / 255, 68 / 255],
  "5": [127 / 255, 29 / 255, 29 / 255],
  null: [226 / 255, 232 / 255, 240 / 255],
};

function rgbStr(c: Rgb): string {
  return `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)}`;
}

class SimpleA4PdfBuilder {
  readonly width = 595.28;
  readonly height = 841.89;
  readonly margin = 38;
  readonly contentWidth = 595.28 - 76;
  pages: string[][] = [];
  y = 841.89 - 52;
  private modeLabel: string;

  constructor(modeLabel: string) {
    this.modeLabel = modeLabel;
    this.newPage();
  }

  newPage() {
    this.pages.push([]);
    this.y = this.height - 54;
    // Running top institutional header bar on pages 2+
    if (this.pages.length > 1) {
      this.drawText(
        `FENOTIPE RESEARCH WORKSTATION | ${this.modeLabel} | NOT A CLINICAL ECHOCARDIOGRAPHY REPORT`,
        this.margin,
        this.height - 26,
        7.4,
        "F2",
        C_MUTED,
      );
      this.drawLine(this.margin, this.height - 32, this.width - this.margin, this.height - 32, C_BORDER, 0.7);
      this.y = this.height - 48;
    }
  }

  ensureSpace(neededPt: number) {
    if (this.y - neededPt < 54) {
      this.newPage();
    }
  }

  private push(cmd: string) {
    this.pages[this.pages.length - 1].push(cmd);
  }

  drawRect(x: number, yBottom: number, w: number, h: number, fill?: Rgb, stroke?: Rgb, lineWidth = 0.6) {
    const ops: string[] = ["q"];
    if (fill) ops.push(`${rgbStr(fill)} rg`);
    if (stroke) ops.push(`${rgbStr(stroke)} RG ${lineWidth.toFixed(2)} w`);
    ops.push(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    if (fill && stroke) ops.push("B");
    else if (fill) ops.push("f");
    else if (stroke) ops.push("S");
    ops.push("Q");
    this.push(ops.join(" "));
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, stroke: Rgb, lineWidth = 0.7) {
    this.push(
      `q ${rgbStr(stroke)} RG ${lineWidth.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`,
    );
  }

  drawText(
    text: string,
    x: number,
    y: number,
    size: number,
    font: "F1" | "F2" | "F3" | "F4" = "F1",
    color: Rgb = C_SLATE,
  ) {
    this.push(
      `q BT ${rgbStr(color)} rg /${font} ${size.toFixed(1)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfEscape(text)}) Tj ET Q`,
    );
  }

  drawCenteredText(
    text: string,
    cx: number,
    y: number,
    size: number,
    font: "F1" | "F2" | "F3" | "F4" = "F1",
    color: Rgb = C_SLATE,
  ) {
    const estW = toPdfAscii(text).length * size * 0.52;
    this.drawText(text, cx - estW / 2, y, size, font, color);
  }

  drawPolygon(pts: Array<[number, number]>, fill?: Rgb, stroke?: Rgb, lineWidth = 0.7) {
    if (pts.length < 3) return;
    const ops: string[] = ["q"];
    if (fill) ops.push(`${rgbStr(fill)} rg`);
    if (stroke) ops.push(`${rgbStr(stroke)} RG ${lineWidth.toFixed(2)} w`);
    ops.push(`${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)} m`);
    for (let i = 1; i < pts.length; i++) {
      ops.push(`${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)} l`);
    }
    ops.push("h");
    if (fill && stroke) ops.push("B");
    else if (fill) ops.push("f");
    else if (stroke) ops.push("S");
    ops.push("Q");
    this.push(ops.join(" "));
  }

  addSectionTitle(title: string) {
    this.ensureSpace(28);
    this.y -= 6;
    this.drawText(title, this.margin, this.y, 10.8, "F2", C_NAVY);
    this.y -= 4;
    this.drawLine(this.margin, this.y, this.width - this.margin, this.y, C_TEAL, 1.1);
    this.y -= 11;
  }

  addParagraph(text: string, size = 8.4, color: Rgb = C_SLATE, font: "F1" | "F2" | "F3" | "F4" = "F1") {
    const maxChars = Math.floor(this.contentWidth / (size * 0.48));
    const lines = wrapText(text, maxChars);
    const lineH = size + 3.2;
    this.ensureSpace(lines.length * lineH + 4);
    for (const line of lines) {
      this.drawText(line, this.margin, this.y, size, font, color);
      this.y -= lineH;
    }
    this.y -= 3;
  }

  addCalloutBox(title: string, body: string, bg: Rgb = C_AMBER_BG, border: Rgb = C_AMBER_BORDER, titleColor: Rgb = C_AMBER_TXT) {
    const bodyLines = wrapText(body, 96);
    const boxH = 16 + bodyLines.length * 10.5 + 10;
    this.ensureSpace(boxH + 8);
    const yBottom = this.y - boxH;
    this.drawRect(this.margin, yBottom, this.contentWidth, boxH, bg, border, 0.9);
    this.drawText(title, this.margin + 9, this.y - 13, 8.3, "F2", titleColor);
    let ty = this.y - 24;
    for (const line of bodyLines) {
      this.drawText(line, this.margin + 9, ty, 7.9, "F1", titleColor);
      ty -= 10.5;
    }
    this.y = yBottom - 10;
  }

  addTable(headers: string[], rows: string[][], colWidths: number[]) {
    const headerH = 17;
    this.ensureSpace(headerH + 20);
    const drawHeader = () => {
      const yBot = this.y - headerH;
      this.drawRect(this.margin, yBot, this.contentWidth, headerH, C_NAVY, C_NAVY, 0.5);
      let cx = this.margin;
      for (let i = 0; i < headers.length; i++) {
        this.drawText(headers[i], cx + 5, this.y - 11.5, 7.7, "F2", C_WHITE);
        cx += colWidths[i];
      }
      this.y = yBot;
    };
    drawHeader();

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx];
      const wrappedCols = row.map((cell, ci) => wrapText(cell, Math.max(10, Math.floor((colWidths[ci] - 10) / 4.2))));
      const maxLines = Math.max(1, ...wrappedCols.map((w) => w.length));
      const rowH = Math.max(15, maxLines * 9.8 + 6);
      if (this.y - rowH < 52) {
        this.newPage();
        drawHeader();
      }
      const yBot = this.y - rowH;
      this.drawRect(
        this.margin,
        yBot,
        this.contentWidth,
        rowH,
        rIdx % 2 === 1 ? C_ROW_ALT : C_WHITE,
        C_BORDER,
        0.4,
      );
      let cx = this.margin;
      for (let ci = 0; ci < row.length; ci++) {
        let ty = this.y - 10.5;
        for (const ln of wrappedCols[ci]) {
          this.drawText(ln, cx + 5, ty, 7.5, ci === 0 ? "F2" : "F1", ci === 0 ? C_NAVY : C_SLATE);
          ty -= 9.8;
        }
        cx += colWidths[ci];
      }
      this.y = yBot;
    }
    this.y -= 9;
  }

  /** Draws a true vector AHA 17-segment LV bull's-eye directly into PDF page stream. */
  drawVectorBullsEye(
    cx: number,
    cy: number,
    segments: EchocardiographicInput["segments_17"],
  ) {
    const rings = {
      basal: { rIn: 48, rOut: 67 },
      mid: { rIn: 30, rOut: 48 },
      apical: { rIn: 14, rOut: 30 },
      apex: { rIn: 0, rOut: 14 },
    };

    const polarPdf = (r: number, degFromTop: number): [number, number] => {
      const rad = ((90 - degFromTop) * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    };

    this.drawCenteredText("ANTERIOR", cx, cy + 72, 6.8, "F2", C_NAVY);
    this.drawCenteredText("INFERIOR", cx, cy - 78, 6.8, "F2", C_NAVY);
    this.drawText("SEPTAL", cx - 96, cy - 2, 6.5, "F2", C_NAVY);
    this.drawText("LATERAL", cx + 70, cy - 2, 6.5, "F2", C_NAVY);

    for (const seg of SEGMENT_DEFINITIONS_17) {
      const score = segments?.[seg.key] ?? null;
      const fill = SCORE_RGB[String(score)] ?? SCORE_RGB.null;
      const stroke = seg.isPosteromedialProxy ? C_AMBER_BORDER : C_NAVY;
      const lw = seg.isPosteromedialProxy ? 1.3 : 0.6;
      const g = rings[seg.ring];

      if (seg.ring === "apex") {
        const pts: Array<[number, number]> = [];
        for (let a = 0; a < 360; a += 15) pts.push(polarPdf(g.rOut, a));
        this.drawPolygon(pts, fill, stroke, lw);
        this.drawCenteredText(`17:${score ?? "X"}`, cx, cy - 2.5, 6.5, "F2", score && score >= 4 ? C_WHITE : C_NAVY);
      } else {
        const steps = 14;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= steps; i++) {
          const deg = seg.startDeg + ((seg.endDeg - seg.startDeg) * i) / steps;
          pts.push(polarPdf(g.rOut, deg));
        }
        for (let i = steps; i >= 0; i--) {
          const deg = seg.startDeg + ((seg.endDeg - seg.startDeg) * i) / steps;
          pts.push(polarPdf(g.rIn, deg));
        }
        this.drawPolygon(pts, fill, stroke, lw);
        const midDeg = (seg.startDeg + seg.endDeg) / 2;
        const [lx, ly] = polarPdf((g.rIn + g.rOut) / 2, midDeg);
        const tCol = score && score >= 4 ? C_WHITE : C_NAVY;
        this.drawCenteredText(`${seg.id}`, lx, ly + 1.5, 5.8, "F1", tCol);
        this.drawCenteredText(`${score ?? "X"}`, lx, ly - 5.5, 6.6, "F2", tCol);
      }
    }
  }

  /** Draws a true vector zero-centered 4-factor horizontal score chart. */
  drawVectorFactorChart(scores: { F1: number; F2: number; F3: number; F4: number }) {
    const chartH = 92;
    this.ensureSpace(chartH + 14);
    const yTop = this.y;
    const yBot = yTop - chartH;
    this.drawRect(this.margin, yBot, this.contentWidth, chartH, C_ROW_ALT, C_BORDER, 0.6);

    const labelW = 195;
    const axisLeft = this.margin + labelW;
    const axisRight = this.width - this.margin - 55;
    const zeroX = (axisLeft + axisRight) / 2;
    const halfSpan = (axisRight - axisLeft) / 2;

    this.drawLine(zeroX, yBot + 14, zeroX, yTop - 8, C_NAVY, 0.9);
    this.drawCenteredText("-3.0", axisLeft, yBot + 4, 6.6, "F4", C_MUTED);
    this.drawCenteredText("0.0 (Cohort Mean)", zeroX, yBot + 4, 6.6, "F2", C_NAVY);
    this.drawCenteredText("+3.0", axisRight, yBot + 4, 6.6, "F4", C_MUTED);

    const items: Array<{ label: string; val: number }> = [
      { label: "F1: Systolic Dysfunction & RWMA", val: scores.F1 },
      { label: "F2: LV Dilation & Hypertrophy", val: scores.F2 },
      { label: "F3: Concentric LV Remodeling", val: scores.F3 },
      { label: "F4: Valvular Regurg & Filling", val: scores.F4 },
    ];

    items.forEach((it, idx) => {
      const rowY = yTop - 22 - idx * 17;
      this.drawText(it.label, this.margin + 8, rowY + 2, 7.6, "F2", C_NAVY);
      const clamped = Math.max(-3.0, Math.min(3.0, it.val));
      const barW = (Math.abs(clamped) / 3.0) * halfSpan;
      const barX = clamped >= 0 ? zeroX : zeroX - barW;
      const col = clamped >= 0 ? C_TEAL : [35 / 255, 75 / 255, 110 / 255] as Rgb;
      this.drawRect(barX, rowY, Math.max(1.2, barW), 10, col);
      this.drawText(
        `${it.val >= 0 ? "+" : ""}${it.val.toFixed(3)}`,
        axisRight + 8,
        rowY + 2,
        7.6,
        "F4",
        C_NAVY,
      );
    });

    this.y = yBot - 10;
  }

  buildBytes(): Uint8Array {
    const totalPages = this.pages.length;
    // Stamp running footer with page numbers on every page
    for (let i = 0; i < totalPages; i++) {
      const cmds = this.pages[i];
      cmds.push(
        `q ${rgbStr(C_BORDER)} RG 0.60 w ${this.margin.toFixed(2)} 38.00 m ${(this.width - this.margin).toFixed(2)} 38.00 l S Q`,
      );
      const footerLeft = `Baseline: ${RESEARCH_IDENTITY.baselineVersion} | Release: ${RELEASE_VERSION} | Research & Educational Use Only`;
      cmds.push(
        `q BT ${rgbStr(C_MUTED)} rg /F1 7.2 Tf ${this.margin.toFixed(2)} 25.00 Td (${pdfEscape(footerLeft)}) Tj ET Q`,
      );
      const pgLabel = `Page ${i + 1} of ${totalPages}`;
      cmds.push(
        `q BT ${rgbStr(C_NAVY)} rg /F2 7.5 Tf ${(this.width - this.margin - 48).toFixed(2)} 25.00 Td (${pdfEscape(pgLabel)}) Tj ET Q`,
      );
    }

    // Assemble valid PDF 1.4 binary with exact byte-offset xref table
    const objects: string[] = [];
    // 1: Catalog, 2: Pages, 3..6: Standard Type1 Fonts (F1=Helvetica, F2=Helvetica-Bold, F3=Helvetica-Oblique, F4=Courier)
    const pageObjStart = 7;
    const pageIds: number[] = [];
    for (let i = 0; i < totalPages; i++) {
      pageIds.push(pageObjStart + i * 2);
    }

    objects.push("<< /Type /Catalog /Pages 2 0 R >>");
    objects.push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${totalPages} >>`);
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>");
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");

    for (let i = 0; i < totalPages; i++) {
      const streamData = this.pages[i].join("\n");
      const contentId = pageObjStart + i * 2 + 1;
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.width.toFixed(2)} ${this.height.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> /Contents ${contentId} 0 R >>`,
      );
      objects.push(`<< /Length ${streamData.length} >>\nstream\n${streamData}\nendstream`);
    }

    const chunks: string[] = ["%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"];
    const offsets: number[] = [0];
    let bytePos = new TextEncoder().encode(chunks[0]).length;

    for (let i = 0; i < objects.length; i++) {
      offsets.push(bytePos);
      const objStr = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
      chunks.push(objStr);
      bytePos += new TextEncoder().encode(objStr).length;
    }

    const xrefStart = bytePos;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    chunks.push(xref, trailer);

    return new TextEncoder().encode(chunks.join(""));
  }
}

/**
 * Generates a complete, locally rendered, multi-page A4 Research Report PDF (zero external APIs).
 */
export function generateResearchReportPdf(ctx: ReportGenerationContext): Uint8Array {
  const modeText =
    ctx.operatingMode === "public_synthetic"
      ? "PUBLIC SYNTHETIC RESEARCH MODE"
      : "LOCAL / RESTRICTED RESEARCH MODE";
  const pdf = new SimpleA4PdfBuilder(modeText);

  // Page 1 Masthead Banner
  const bannerH = 100;
  const bannerBot = pdf.height - 28 - bannerH;
  pdf.drawRect(pdf.margin, bannerBot, pdf.contentWidth, bannerH, C_NAVY, C_NAVY, 0.5);
  pdf.drawRect(pdf.margin, bannerBot, 5, bannerH, C_TEAL, C_TEAL, 0.5);
  pdf.drawText("FENOTIPE RESEARCH WORKSTATION — COMPUTATIONAL RESEARCH SUMMARY REPORT", pdf.margin + 14, bannerBot + bannerH - 16, 8.0, "F2", [143 / 255, 211 / 255, 216 / 255]);
  const titleLines = wrapText(RESEARCH_IDENTITY.titleEn, 82);
  let ty = bannerBot + bannerH - 30;
  for (const tl of titleLines) {
    pdf.drawText(tl, pdf.margin + 14, ty, 10.2, "F2", C_WHITE);
    ty -= 12.5;
  }
  const idLines = wrapText(RESEARCH_IDENTITY.titleId, 96);
  for (const il of idLines) {
    pdf.drawText(il, pdf.margin + 14, ty, 7.5, "F3", [200 / 255, 217 / 255, 232 / 255]);
    ty -= 9.5;
  }
  pdf.drawText(
    `Promovendus: ${RESEARCH_IDENTITY.promovendus}`,
    pdf.margin + 14,
    bannerBot + 17,
    7.4,
    "F2",
    [226 / 255, 236 / 255, 244 / 255],
  );
  pdf.drawText(
    `${RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`,
    pdf.margin + 14,
    bannerBot + 7,
    7.3,
    "F1",
    [200 / 255, 217 / 255, 232 / 255],
  );
  pdf.y = bannerBot - 10;

  // Mandatory Non-Clinical Research Notice
  pdf.addCalloutBox(
    "MANDATORY NOTICE: RESEARCH & EDUCATIONAL REPORT — NOT A CLINICAL ECHOCARDIOGRAPHY REPORT",
    `${RESEARCH_USE_STATEMENT} No direct patient identifiers (names, medical record numbers, addresses, exact DOB) are stored or exported in this research summary.`,
  );

  // Section 1: Case & Provenance Metadata
  pdf.addSectionTitle("1. Examination / Synthetic Case Provenance & Operating Mode");
  pdf.addTable(
    ["Metadata Field", "Value", "Metadata Field", "Value"],
    [
      ["Pseudonymous / Case ID", ctx.examOrCaseId, "Operating Mode", modeText],
      ["Case Label", ctx.caseLabel ?? "Custom Research Input", "Generated (UTC)", ctx.generatedUtc],
      ["Locked Scientific Baseline", ctx.assessment.baselineVersion, "Software Release", RELEASE_VERSION],
      ["Wall-Motion Provenance", ctx.assessment.wallMotion.provenance, "Direct Identifiers", "None Permitted (Zero PII)"],
    ],
    [118, 140, 112, 145.28],
  );

  // Section 2: Structured Echocardiographic Input Summary
  pdf.addSectionTitle("2. Structured Echocardiographic Input Summary (No Direct Identifiers)");
  const inp = ctx.input;
  const rhdStr =
    inp.has_rhd_or_primary_valve_dx === true
      ? "Documented Present (Excluded from C2)"
      : inp.has_rhd_or_primary_valve_dx === false
        ? "Documented Absent"
        : "Unknown / Unconfirmed";
  pdf.addTable(
    ["Parameter", "Value (Units)", "Parameter", "Value (Units)"],
    [
      ["Age / Sex", `${fmtNum(inp.age_years, 0, " yr")} / ${inp.sex_M === 1 ? "Male (1)" : inp.sex_M === 0 ? "Female (0)" : "Missing"}`, "LVEF Teichholz / Primary", `${fmtNum(inp.lvef_teich_pct, 1, "%")} / ${fmtNum(inp.lvef_primary_pct, 1, "%")}`],
      ["LVIDd / LVIDs", `${fmtNum(inp.lvidd_mm, 1, " mm")} / ${fmtNum(inp.lvids_mm, 1, " mm")}`, "IVSd / LVPWd", `${fmtNum(inp.ivsd_mm, 1, " mm")} / ${fmtNum(inp.lvpwd_mm, 1, " mm")}`],
      ["LVMI / RWT", `${fmtNum(inp.lvmi_g_m2, 1, " g/m^2")} / ${fmtNum(inp.rwt, 2)}`, "LA Dim / LA:Ao", `${fmtNum(inp.la_dim_mm, 1, " mm")} / ${fmtNum(inp.la_ao_ratio, 2)}`],
      ["E/A / E/e' / DT", `${fmtNum(inp.e_a_ratio, 2)} / ${fmtNum(inp.e_e_prime_ratio, 1)} / ${fmtNum(inp.dt_ms, 0, " ms")}`, "TAPSE / RV Dim", `${fmtNum(inp.tapse_cm, 2, " cm")} / ${fmtNum(inp.rv_dim_mm, 1, " mm")}`],
      ["Documented MR / TR", `${inp.mr_severity_ord ?? "Missing"} / ${inp.tr_severity_ord ?? "Missing"} (0-4)`, "AF / RHD-Primary Valve", `${inp.dx_arrhythmia_af === 1 ? "Yes (1)" : inp.dx_arrhythmia_af === 0 ? "No (0)" : "Missing"} / ${rhdStr}`],
    ],
    [118, 140, 118, 139.28],
  );

  // Section 3: Vector 17-Segment Regional Wall Motion Bull's-Eye
  pdf.addSectionTitle("3. AHA 17-Segment Regional Wall Motion Visualization & Derived Indices");
  pdf.ensureSpace(172);
  const wm = ctx.assessment.wallMotion;
  const beTop = pdf.y;
  const beCenterY = beTop - 84;
  pdf.drawVectorBullsEye(pdf.margin + 108, beCenterY, inp.segments_17);

  // Right-side summary block beside the bull's-eye
  const rx = pdf.margin + 232;
  const rw = pdf.contentWidth - 232;
  pdf.drawRect(rx, beTop - 158, rw, 152, C_ROW_ALT, C_BORDER, 0.6);
  const wmLines = [
    `Visualized Segments (M): ${wm.visualized_count} / 17 (${wm.completeness_band})`,
    `Strict M >= 12 Guard: ${wm.wmsi_ge12_valid ? "SATISFIED" : "NOT SATISFIED (WMSI = N/A)"}`,
    `Provenance: ${wm.provenance}`,
    `Global WMSI (17-seg): ${fmtNum(wm.wmsi_17seg, 4)}`,
    `Spatial Dispersion SD_WMSI (1/M): ${fmtNum(wm.wmsi_spatial_dispersion_sd, 4)}`,
    `Level Means — Basal: ${fmtNum(wm.wmsi_basal, 3)} | Mid: ${fmtNum(wm.wmsi_mid, 3)} | Apical: ${fmtNum(wm.wmsi_apical, 3)}`,
    `Basal PLAX Pair: ${fmtNum(wm.rwma_basal_plax_pair, 3)} | Apical-Basal: ${fmtNum(wm.rwma_apical_minus_basal, 3)}`,
    `Posteromedial Wall Proxy (4,5,10,11): ${fmtNum(wm.wmsi_pm_posteromedial, 3)}`,
    `Anterolateral Wall Proxy (1,6,7,12): ${fmtNum(wm.wmsi_pm_anterolateral, 3)}`,
    `Note: Regional scores are anatomical wall-segment proxies,`,
    `NOT direct measurements of papillary muscle function.`,
    `Legend: 1=Normal, 2=Hypo, 3=Akin, 4=Dysk, 5=Aneur, X=Unassessed`,
  ];
  let wy = beTop - 18;
  wmLines.forEach((ln, idx) => {
    pdf.drawText(ln, rx + 8, wy, idx >= 9 ? 6.8 : 7.5, idx < 5 ? "F2" : "F1", idx >= 9 ? C_MUTED : C_NAVY);
    wy -= 11.8;
  });
  pdf.y = beTop - 168;

  // Section 4: Three Parallel Analytical Components
  pdf.newPage();
  const s1 = ctx.assessment.study1;
  const s2 = ctx.assessment.study2;
  const s3 = ctx.assessment.study3;

  pdf.addSectionTitle("4. Component 1 — LVEF Measurement Calibration (Ridge alpha=1.0 & LVEF < 40% Logit)");
  const biplaneRow =
    ctx.observedBiplaneComparatorPct !== null && ctx.observedBiplaneComparatorPct !== undefined && Number.isFinite(ctx.observedBiplaneComparatorPct)
      ? [
          "Optional Observed Biplane Comparator",
          `${ctx.observedBiplaneComparatorPct.toFixed(1)}% (strictly comparator only — never used as model input; residual Cal - Obs = ${s1.calibratedLvefPct !== null ? (s1.calibratedLvefPct - ctx.observedBiplaneComparatorPct).toFixed(2) + " pp" : "N/A"})`,
        ]
      : ["Optional Observed Biplane Comparator", "Not provided"];

  pdf.addTable(
    ["Metric / Safeguard Field", "Computed Value / Research Disclosure"],
    [
      ["Model Eligibility & Locked Criteria", s1.eligible ? "ELIGIBLE (Locked adult age 18-110 & valid Teichholz 5-95% met)" : `INELIGIBLE: ${s1.ineligibilityReasons.join("; ")}`],
      ["Original Teichholz LVEF", fmtNum(s1.teichholzInputPct, 2, "%")],
      ["Calibrated LVEF Estimate (Not True Measured LVEF)", fmtNum(s1.calibratedLvefPct, 2, "%")],
      ["Calibration Delta (Calibrated - Teichholz)", s1.deltaFromTeichholzPct !== null ? `${s1.deltaFromTeichholzPct >= 0 ? "+" : ""}${s1.deltaFromTeichholzPct.toFixed(2)} percentage points (pp)` : "N/A"],
      ["LVEF Band Transition (Raw -> Calibrated)", s1.lvefBandCalibrated ? `${s1.lvefBandRaw} -> ${s1.lvefBandCalibrated} (${s1.reclassified ? "Reclassified" : "Unchanged"})` : "N/A"],
      ["Probability Biplane Comparator LVEF < 40%", `${fmtPctProb(s1.probLvefLt40)} | Locked Threshold: ${s1.thresholdUsed} -> ${s1.predLvefLt40AtDevThreshold === null ? "N/A" : s1.predLvefLt40AtDevThreshold ? "Above Threshold (>=0.5162)" : "Below Threshold (<0.5162)"}`],
      biplaneRow,
      ["Observed / Imputed Predictors", `${s1.observedFeatureCount}/${s1.totalFeatureCount} observed (${(s1.imputedFraction * 100).toFixed(1)}% median-imputed: ${s1.imputedFeatures.length > 0 ? s1.imputedFeatures.join(", ") : "None"})`],
      ["Applicability Warnings & Limitations", s1.applicabilityWarnings.length > 0 ? s1.applicabilityWarnings.join(" | ") : "None triggered. Note: Temporal validation LoA width 15.59 pp (MAE 2.84 pp); calibration cannot substitute for direct Biplane measurement."],
    ],
    [168, 347.28],
  );

  pdf.addSectionTitle("5. Component 2 — Multidomain Cross-Sectional MR >= 3 Characterization (B5 L2 Logit)");
  const topC2 = s2.eligible
    ? [...s2.featureContributions]
        .sort((a, b) => Math.abs(b.logOddsContribution) - Math.abs(a.logOddsContribution))
        .slice(0, 5)
        .map((c) => `${c.feature}: ${c.logOddsContribution >= 0 ? "+" : ""}${c.logOddsContribution.toFixed(3)}`)
        .join("; ")
    : "N/A";
  pdf.addTable(
    ["Metric / Safeguard Field", "Computed Value / Research Disclosure"],
    [
      ["Model Eligibility & Safeguards", s2.eligible ? "ELIGIBLE (Cross-sectional non-RHD/primary-valve domain; zero MR-defining predictors)" : `INELIGIBLE (Locked met: ${s2.lockedInclusionCriteriaMet ? "Yes" : "No"}): ${s2.ineligibilityReasons.join("; ")}`],
      ["Contemporaneous MR >= 3 Probability", fmtPctProb(s2.probMrGe3)],
      ["Locked Research Threshold (0.0458)", s2.predMrGe3AtDevThreshold === null ? "N/A" : s2.predMrGe3AtDevThreshold ? "Above locked Youden threshold (>= 0.0458)" : "Below locked Youden threshold (< 0.0458)"],
      ["Documented MR Grade (Reference Only)", inp.mr_severity_ord !== null && inp.mr_severity_ord !== undefined ? `Grade ${inp.mr_severity_ord} (strictly excluded from B5 predictors)` : "Not documented"],
      ["Observed / Imputed Predictors", `${s2.observedFeatureCount}/${s2.totalFeatureCount} observed (${(s2.imputedFraction * 100).toFixed(1)}% imputed: ${s2.imputedFeatures.length > 0 ? s2.imputedFeatures.join(", ") : "None"})`],
      ["Top Standardized Log-Odds Terms (Non-Causal)", `${topC2} (Exact additive linear log-odds terms — NOT causal effects, SHAP values, or clinical importance)`],
      ["B0 Global Comparison Status", "Individual B0 inference UNAVAILABLE (no locked full-precision B0 estimator artifact in FENOTIPE-LOCKED-v3.0-2026-12-26). Verified aggregate temporal benchmark: B0 AUROC 0.7539 / AUPRC 0.1989 vs B5 AUROC 0.8863 / AUPRC 0.3790 (+0.1324)."],
      ["Applicability Warnings & Scope Caveats", s2.applicabilityWarnings.length > 0 ? s2.applicabilityWarnings.join(" | ") : "Cross-sectional characterization only — NOT future MR prediction, NOT confirmed functional MR, NOT quantitative PISA severity prediction."],
    ],
    [168, 347.28],
  );

  pdf.addSectionTitle("6. Component 3 — Continuous Multidimensional Phenomapping (Oriented EFA Varimax-4)");
  pdf.addTable(
    ["Continuous Latent Dimension", "Signed Posterior Score", "Scientific Interpretation & Completeness"],
    s3.eligible && s3.scores
      ? [
          ["F1: Systolic Dysfunction & Regional Wall Motion", `${s3.scores.F1 >= 0 ? "+" : ""}${s3.scores.F1.toFixed(4)}`, "Higher values reflect lower LVEF, higher WMSI, and elevated spatial wall-motion dispersion (continuous z-scale)."],
          ["F2: Left Ventricular Dilation & Hypertrophy", `${s3.scores.F2 >= 0 ? "+" : ""}${s3.scores.F2.toFixed(4)}`, "Higher values reflect larger LVIDd, higher LVMI, and eccentric dilation remodeling."],
          ["F3: Concentric Left Ventricular Remodeling", `${s3.scores.F3 >= 0 ? "+" : ""}${s3.scores.F3.toFixed(4)}`, "Higher values reflect elevated RWT and concentric wall-thickening geometry."],
          ["F4: Valvular Regurgitation & Ventricular Filling", `${s3.scores.F4 >= 0 ? "+" : ""}${s3.scores.F4.toFixed(4)}`, "Higher values reflect LA dilation, elevated E/e' and E/A, and documented MR/TR burden."],
        ]
      : [
          ["Complete-Case Requirement (14/14 Indicators)", "INELIGIBLE", `Strict complete-case rule enforced (zero silent imputation). Missing ${s3.missingRequiredFeatures.length} indicator(s): ${s3.missingRequiredFeatures.join(", ")}.`],
        ],
    [190, 95, 230.28],
  );
  if (s3.eligible && s3.scores) {
    pdf.drawVectorFactorChart(s3.scores);
  }
  pdf.addParagraph(
    "Methodological Safeguard: Factor scores are computed via the exact locked posterior transformation Z = (Xs - fa_mean) W_oriented (perm=[1,0,2,3], sign=[+1,+1,+1,+1]). They represent continuous signed coordinates rather than discrete patient clusters, arbitrary severity categories, or percentages.",
    7.8,
    C_MUTED,
  );

  // Section 7: Integrated Research Interpretation, Provenance & References
  pdf.addSectionTitle("7. Integrated Multidimensional Profile, Model Provenance & Key References");
  pdf.addParagraph(
    "Parallel Independence Notice: The three FENOTIPE analytical components evaluate distinct scientific constructs (Measurement Calibration, Cross-Sectional MR Characterization, and Continuous Multidimensional Structural Representation). Calibrated LVEF from Component 1 is never fed into Component 2 or Component 3, and no composite clinical risk score or treatment recommendation is produced.",
    8.1,
    C_SLATE,
  );
  if (ctx.assessment.outOfDistributionWarnings.length > 0 || ctx.assessment.validationNotices.length > 0) {
    pdf.addCalloutBox(
      "Input Validation & Out-of-Distribution Audit Trail",
      `Validation notices: ${ctx.assessment.validationNotices.map((n) => `${n.field}:${n.flag}`).join(", ") || "None"} | OOD / Provenance warnings: ${ctx.assessment.outOfDistributionWarnings.join(" ; ") || "None"}`,
    );
  }

  pdf.addTable(
    ["Locked Model Artifact", "Hyperparameters", "Release JSON SHA-256 (32 hex)"],
    MODEL_MANIFEST.models.map((m) => [
      m.id,
      Object.entries(m.verified_hyperparameters)
        .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
        .join(", "),
      `${m.sha256.slice(0, 32)}...`,
    ]),
    [168, 177, 170.28],
  );

  pdf.addParagraph(
    "Key Methodological References: [1] Lang RM et al. Recommendations for Cardiac Chamber Quantification by Echocardiography in Adults (JASE/EHJCI). [2] Cerqueira MD et al. Standardized Myocardial Segmentation and Nomenclature for Tomographic Imaging of the Heart (AHA 17-Segment Model). [3] Zoghbi WA et al. Recommendations for Noninvasive Evaluation of Native Valvular Regurgitation (JASE). [4] Collins GS et al. TRIPOD+AI Statement for Transparent Reporting of Prediction Model Studies (BMJ 2024). [5] Temporal evaluation in RSUDZA (2019-2026) is single-center temporal validation and does NOT constitute external multicenter validation; blinded clinical adjudication (n=229) remains pending.",
    7.4,
    C_MUTED,
  );

  return pdf.buildBytes();
}

/**
 * Generates an exact CSV-formula-injection-safe examination report reproducing all engine outputs.
 */
export function generateResearchReportCsv(ctx: ReportGenerationContext): string {
  const s1 = ctx.assessment.study1;
  const s2 = ctx.assessment.study2;
  const s3 = ctx.assessment.study3;
  const wm = ctx.assessment.wallMotion;

  const headers = [
    "report_notice",
    "release_version",
    "baseline_version",
    "operating_mode",
    "exam_or_case_id",
    "generated_utc",
    "wmsi_visualized_count",
    "wmsi_provenance",
    "wmsi_17seg",
    "wmsi_spatial_dispersion_sd",
    "wmsi_pm_posteromedial",
    "c1_eligible",
    "c1_teichholz_lvef_pct",
    "c1_calibrated_lvef_pct",
    "c1_delta_pp",
    "c1_observed_biplane_comparator_pct",
    "c1_prob_lvef_lt40",
    "c1_pred_lvef_lt40_thr_0_5162",
    "c1_observed_features",
    "c1_imputed_fraction",
    "c2_eligible",
    "c2_locked_criteria_met",
    "c2_prob_mr_ge3",
    "c2_pred_mr_ge3_thr_0_0458",
    "c2_documented_mr_grade_ref_only",
    "c2_observed_features",
    "c2_imputed_fraction",
    "c3_eligible",
    "c3_F1_systolic_rwma",
    "c3_F2_lv_dilation_mass",
    "c3_F3_concentric_remodeling",
    "c3_F4_valvular_filling",
    "c3_missing_required_features",
    "warnings",
  ];

  const row = [
    "RESEARCH_AND_EDUCATIONAL_USE_ONLY_NOT_A_CLINICAL_REPORT",
    RELEASE_VERSION,
    ctx.assessment.baselineVersion,
    ctx.operatingMode,
    ctx.examOrCaseId,
    ctx.generatedUtc,
    wm.visualized_count,
    wm.provenance,
    wm.wmsi_17seg,
    wm.wmsi_spatial_dispersion_sd,
    wm.wmsi_pm_posteromedial,
    s1.eligible,
    s1.teichholzInputPct,
    s1.calibratedLvefPct,
    s1.deltaFromTeichholzPct,
    ctx.observedBiplaneComparatorPct ?? "",
    s1.probLvefLt40,
    s1.predLvefLt40AtDevThreshold,
    s1.observedFeatureCount,
    s1.imputedFraction,
    s2.eligible,
    s2.lockedInclusionCriteriaMet,
    s2.probMrGe3,
    s2.predMrGe3AtDevThreshold,
    ctx.input.mr_severity_ord ?? "",
    s2.observedFeatureCount,
    s2.imputedFraction,
    s3.eligible,
    s3.scores?.F1 ?? "",
    s3.scores?.F2 ?? "",
    s3.scores?.F3 ?? "",
    s3.scores?.F4 ?? "",
    s3.missingRequiredFeatures.join("; "),
    [
      ...ctx.assessment.outOfDistributionWarnings,
      ...s1.applicabilityWarnings,
      ...s2.applicabilityWarnings,
      ...s3.applicabilityWarnings,
    ].join(" | "),
  ];

  return serializeCsv(headers, [row]);
}

/**
 * Generates a complete provenance-stamped JSON research report reproducing exact double-precision outputs.
 */
export function generateResearchReportJson(ctx: ReportGenerationContext): string {
  return JSON.stringify(
    {
      report_type: "FENOTIPE_RESEARCH_SUMMARY_NOT_A_CLINICAL_REPORT",
      research_use_limitation: RESEARCH_USE_STATEMENT,
      release_version: RELEASE_VERSION,
      baseline_version: ctx.assessment.baselineVersion,
      academic_identity: {
        title_en: RESEARCH_IDENTITY.titleEn,
        title_id: RESEARCH_IDENTITY.titleId,
        promovendus: RESEARCH_IDENTITY.promovendus,
        institution: `${RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`,
      },
      operating_mode: ctx.operatingMode,
      exam_or_case_id: ctx.examOrCaseId,
      case_label: ctx.caseLabel ?? null,
      generated_utc: ctx.generatedUtc,
      direct_identifiers_included: false,
      observed_biplane_comparator_pct_non_input: ctx.observedBiplaneComparatorPct ?? null,
      input: ctx.input,
      computed_assessment: ctx.assessment,
      model_provenance: MODEL_MANIFEST.models.map((m) => ({
        id: m.id,
        component: m.component,
        sha256: m.sha256,
        source_joblib_sha256: m.source_joblib_sha256,
        verified_hyperparameters: m.verified_hyperparameters,
      })),
    },
    null,
    2,
  );
}
