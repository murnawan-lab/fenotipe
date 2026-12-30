import {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  Locale,
  SEGMENT_DEFINITIONS_17,
  formatLocaleNumber,
  formatProvenanceLabel,
  formatValidationFlag,
  getClinicalParamLabel,
} from "@fenotipe/data-schema";
import { MODEL_MANIFEST, RESEARCH_USE_STATEMENT } from "@fenotipe/scientific-engine";
import { RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { RELEASE_VERSION, WorkstationOperatingMode } from "../contracts/workstation-contracts";
import { serializeCsv } from "../utils/csv-safe";

export interface ReportGenerationContext {
  examOrCaseId: string;
  caseLabel?: string;
  operatingMode: WorkstationOperatingMode;
  locale: Locale;
  generatedUtc: string;
  observedBiplaneComparatorPct?: number | null;
  input: EchocardiographicInput;
  assessment: IntegratedResearchAssessment;
}

function fmtNum(v: number | null | undefined, locale: Locale, digits = 2, suffix = ""): string {
  if (v === null || v === undefined || !Number.isFinite(v)) {
    return locale === "id" ? "Tidak tersedia" : "Missing / N/A";
  }
  return `${formatLocaleNumber(v, locale, digits)}${suffix}`;
}

function fmtPctProb(p: number | null | undefined, locale: Locale): string {
  if (p === null || p === undefined || !Number.isFinite(p)) {
    return locale === "id" ? "Tidak layak" : "Ineligible / N/A";
  }
  return `${formatLocaleNumber(p * 100, locale, 2)}% (p = ${formatLocaleNumber(p, locale, 4)})`;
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
  private locale: Locale;

  constructor(modeLabel: string, locale: Locale) {
    this.modeLabel = modeLabel;
    this.locale = locale;
    this.newPage();
  }

  newPage() {
    this.pages.push([]);
    this.y = this.height - 54;
    if (this.pages.length > 1) {
      const header =
        this.locale === "id"
          ? `FENOTIPE RESEARCH WORKSTATION | ${this.modeLabel} | BUKAN LAPORAN EKOKARDIOGRAFI KLINIS`
          : `FENOTIPE RESEARCH WORKSTATION | ${this.modeLabel} | NOT A CLINICAL ECHOCARDIOGRAPHY REPORT`;
      this.drawText(header, this.margin, this.height - 26, 7.4, "F2", C_MUTED);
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

  /** Draws a true vector zero-centered 4-factor horizontal score chart (bilingual). */
  drawVectorFactorChart(scores: { F1: number; F2: number; F3: number; F4: number }) {
    const isId = this.locale === "id";
    const chartH = 92;
    this.ensureSpace(chartH + 14);
    const yTop = this.y;
    const yBot = yTop - chartH;
    this.drawRect(this.margin, yBot, this.contentWidth, chartH, C_ROW_ALT, C_BORDER, 0.6);

    const labelW = 205;
    const axisLeft = this.margin + labelW;
    const axisRight = this.width - this.margin - 55;
    const zeroX = (axisLeft + axisRight) / 2;
    const halfSpan = (axisRight - axisLeft) / 2;

    this.drawLine(zeroX, yBot + 14, zeroX, yTop - 8, C_NAVY, 0.9);
    this.drawCenteredText(isId ? "-3,0" : "-3.0", axisLeft, yBot + 4, 6.6, "F4", C_MUTED);
    this.drawCenteredText(isId ? "0,0 (Rerata Kohort)" : "0.0 (Cohort Mean)", zeroX, yBot + 4, 6.6, "F2", C_NAVY);
    this.drawCenteredText(isId ? "+3,0" : "+3.0", axisRight, yBot + 4, 6.6, "F4", C_MUTED);

    const items: Array<{ label: string; val: number }> = isId
      ? [
          { label: "F1: Disfungsi Sistolik & RWMA", val: scores.F1 },
          { label: "F2: Dilatasi & Hipertrofi LV", val: scores.F2 },
          { label: "F3: Remodeling Konsentris LV", val: scores.F3 },
          { label: "F4: Regurgitasi Katup & Pengisian", val: scores.F4 },
        ]
      : [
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
      const col = clamped >= 0 ? C_TEAL : ([35 / 255, 75 / 255, 110 / 255] as Rgb);
      this.drawRect(barX, rowY, Math.max(1.2, barW), 10, col);
      this.drawText(
        formatLocaleNumber(it.val, this.locale, 3, true),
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
    const isId = this.locale === "id";
    for (let i = 0; i < totalPages; i++) {
      const cmds = this.pages[i];
      cmds.push(
        `q ${rgbStr(C_BORDER)} RG 0.60 w ${this.margin.toFixed(2)} 38.00 m ${(this.width - this.margin).toFixed(2)} 38.00 l S Q`,
      );
      const footerLeft = isId
        ? `Baseline: ${RESEARCH_IDENTITY.baselineVersion} | Rilis: ${RELEASE_VERSION} | Khusus Penelitian & Pendidikan`
        : `Baseline: ${RESEARCH_IDENTITY.baselineVersion} | Release: ${RELEASE_VERSION} | Research & Educational Use Only`;
      cmds.push(
        `q BT ${rgbStr(C_MUTED)} rg /F1 7.2 Tf ${this.margin.toFixed(2)} 25.00 Td (${pdfEscape(footerLeft)}) Tj ET Q`,
      );
      const pgLabel = isId ? `Halaman ${i + 1} dari ${totalPages}` : `Page ${i + 1} of ${totalPages}`;
      cmds.push(
        `q BT ${rgbStr(C_NAVY)} rg /F2 7.5 Tf ${(this.width - this.margin - 64).toFixed(2)} 25.00 Td (${pdfEscape(pgLabel)}) Tj ET Q`,
      );
    }

    const objects: string[] = [];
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
 * Generates a complete, locally rendered, bilingual (EN/ID) multi-page A4 Research Report PDF.
 */
export function generateResearchReportPdf(ctx: ReportGenerationContext): Uint8Array {
  const loc = ctx.locale;
  const isId = loc === "id";
  const tx = (en: string, id: string) => (isId ? id : en);

  const modeText =
    ctx.operatingMode === "public_synthetic"
      ? tx("PUBLIC SYNTHETIC RESEARCH MODE", "MODE DEMONSTRASI SINTETIS PUBLIK")
      : tx("LOCAL / RESTRICTED RESEARCH MODE", "MODE PENELITIAN LOKAL / TERBATAS");
  const pdf = new SimpleA4PdfBuilder(modeText, loc);

  // Page 1 Masthead Banner
  const bannerH = 102;
  const bannerBot = pdf.height - 28 - bannerH;
  pdf.drawRect(pdf.margin, bannerBot, pdf.contentWidth, bannerH, C_NAVY, C_NAVY, 0.5);
  pdf.drawRect(pdf.margin, bannerBot, 5, bannerH, C_TEAL, C_TEAL, 0.5);
  pdf.drawText(
    tx(
      "FENOTIPE RESEARCH WORKSTATION - COMPUTATIONAL RESEARCH SUMMARY REPORT",
      "FENOTIPE RESEARCH WORKSTATION - LAPORAN RINGKASAN PENELITIAN KOMPUTASIONAL",
    ),
    pdf.margin + 14,
    bannerBot + bannerH - 16,
    7.9,
    "F2",
    [143 / 255, 211 / 255, 216 / 255],
  );
  const primaryTitle = isId ? RESEARCH_IDENTITY.titleId : RESEARCH_IDENTITY.titleEn;
  const secondaryTitle = isId ? RESEARCH_IDENTITY.titleEn : RESEARCH_IDENTITY.titleId;
  const titleLines = wrapText(primaryTitle, 82);
  let ty = bannerBot + bannerH - 30;
  for (const tl of titleLines) {
    pdf.drawText(tl, pdf.margin + 14, ty, 10.0, "F2", C_WHITE);
    ty -= 12.2;
  }
  const secLines = wrapText(secondaryTitle, 96);
  for (const sl of secLines) {
    pdf.drawText(sl, pdf.margin + 14, ty, 7.4, "F3", [200 / 255, 217 / 255, 232 / 255]);
    ty -= 9.3;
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
    `${isId ? RESEARCH_IDENTITY.departmentId : RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}`,
    pdf.margin + 14,
    bannerBot + 7,
    7.3,
    "F1",
    [200 / 255, 217 / 255, 232 / 255],
  );
  pdf.y = bannerBot - 10;

  // Mandatory Non-Clinical Research Notice
  pdf.addCalloutBox(
    tx(
      "MANDATORY NOTICE: RESEARCH & EDUCATIONAL REPORT - NOT A CLINICAL ECHOCARDIOGRAPHY REPORT",
      "PERINGATAN WAJIB: LAPORAN PENELITIAN & PENDIDIKAN - BUKAN LAPORAN EKOKARDIOGRAFI KLINIS",
    ),
    tx(
      `${RESEARCH_USE_STATEMENT} No direct patient identifiers (names, medical record numbers, addresses, exact dates of birth) are stored or exported in this research summary.`,
      "Hanya untuk keperluan penelitian akademik dan pendidikan. Tidak tervalidasi untuk diagnosis klinis, keputusan terapi, atau pengganti pemeriksaan ekokardiografi standar. Tidak ada pengenal langsung pasien (nama, nomor rekam medis, alamat, tanggal lahir eksak) yang disimpan atau diekspor.",
    ),
  );

  // Section 1: Case & Provenance Metadata
  pdf.addSectionTitle(
    tx(
      "1. Examination / Synthetic Case Metadata & Operating Mode",
      "1. Metadata Kasus Sintetis / Pemeriksaan dan Mode Operasi",
    ),
  );
  pdf.addTable(
    [tx("Metadata Field", "Bidang Metadata"), tx("Value", "Nilai"), tx("Metadata Field", "Bidang Metadata"), tx("Value", "Nilai")],
    [
      [
        ctx.operatingMode === "public_synthetic" ? tx("Synthetic Case ID", "Kode Kasus Sintetis") : tx("Pseudonymous ID", "Kode Pseudonim"),
        ctx.examOrCaseId,
        tx("Operating Mode", "Mode Operasi"),
        modeText,
      ],
      [
        tx("Case Description", "Label Kasus"),
        ctx.caseLabel ?? tx("Custom Research Input", "Masukan Penelitian Kustom"),
        tx("Generated (UTC)", "Waktu Pembuatan (UTC)"),
        ctx.generatedUtc,
      ],
      [
        tx("Scientific Baseline", "Baseline Ilmiah"),
        ctx.assessment.baselineVersion,
        tx("Software Release", "Versi Perangkat Lunak"),
        RELEASE_VERSION,
      ],
      [
        tx("Wall-Motion Source", "Sumber Gerak Dinding"),
        formatProvenanceLabel(ctx.assessment.wallMotion.provenance, loc),
        tx("Direct Identifiers", "Identitas Pasien"),
        tx("None Permitted (Zero PII)", "Tidak Diizinkan (Nol PII)"),
      ],
    ],
    [118, 140, 112, 145.28],
  );

  // Section 2: Structured Echocardiographic Input Summary
  pdf.addSectionTitle(
    tx(
      "2. Structured Echocardiographic Input Summary (No Direct Identifiers)",
      "2. Ringkasan Masukan Parameter Ekokardiografi (Tanpa Identitas Pasien)",
    ),
  );
  const inp = ctx.input;
  const rhdStr =
    inp.has_rhd_or_primary_valve_dx === true
      ? tx("Documented Present (Excluded from C2)", "Ada (Dikecualikan dari Komponen II)")
      : inp.has_rhd_or_primary_valve_dx === false
        ? tx("Documented Absent", "Tidak Ada")
        : tx("Unconfirmed", "Belum Dikonfirmasi");
  const sexStr =
    inp.sex_M === 1 ? tx("Male", "Laki-laki") : inp.sex_M === 0 ? tx("Female", "Perempuan") : tx("Missing", "Tidak diketahui");
  const afStr =
    inp.dx_arrhythmia_af === 1 ? tx("Present", "Ada") : inp.dx_arrhythmia_af === 0 ? tx("Absent", "Tidak ada") : tx("Missing", "Tidak diketahui");

  pdf.addTable(
    [tx("Clinical Parameter", "Parameter Klinis"), tx("Value (Units)", "Nilai (Satuan)"), tx("Clinical Parameter", "Parameter Klinis"), tx("Value (Units)", "Nilai (Satuan)")],
    [
      [
        tx("Age / Sex", "Usia / Jenis Kelamin"),
        `${fmtNum(inp.age_years, loc, 0, tx(" yr", " thn"))} / ${sexStr}`,
        tx("LVEF Teichholz / Primary", "LVEF Teichholz / Primer"),
        `${fmtNum(inp.lvef_teich_pct, loc, 1, "%")} / ${fmtNum(inp.lvef_primary_pct, loc, 1, "%")}`,
      ],
      [
        "LVIDd / LVIDs",
        `${fmtNum(inp.lvidd_mm, loc, 1, " mm")} / ${fmtNum(inp.lvids_mm, loc, 1, " mm")}`,
        "IVSd / LVPWd",
        `${fmtNum(inp.ivsd_mm, loc, 1, " mm")} / ${fmtNum(inp.lvpwd_mm, loc, 1, " mm")}`,
      ],
      [
        "LVMI / RWT",
        `${fmtNum(inp.lvmi_g_m2, loc, 1, " g/m^2")} / ${fmtNum(inp.rwt, loc, 2)}`,
        tx("LA Diameter / LA:Ao", "Diameter LA / LA:Ao"),
        `${fmtNum(inp.la_dim_mm, loc, 1, " mm")} / ${fmtNum(inp.la_ao_ratio, loc, 2)}`,
      ],
      [
        "E/A / E/e' / DT",
        `${fmtNum(inp.e_a_ratio, loc, 2)} / ${fmtNum(inp.e_e_prime_ratio, loc, 1)} / ${fmtNum(inp.dt_ms, loc, 0, tx(" ms", " mdtk"))}`,
        tx("TAPSE / RV Basal", "TAPSE / Basal RV"),
        `${fmtNum(inp.tapse_cm, loc, 2, " cm")} / ${fmtNum(inp.rv_dim_mm, loc, 1, " mm")}`,
      ],
      [
        tx("Documented MR / TR", "Derajat MR / TR"),
        `${inp.mr_severity_ord ?? tx("Missing", "Kosong")} / ${inp.tr_severity_ord ?? tx("Missing", "Kosong")} (0-4)`,
        tx("AF / RHD-Primary Valve", "AF / Rematik-Katup Primer"),
        `${afStr} / ${rhdStr}`,
      ],
    ],
    [118, 140, 118, 139.28],
  );

  // Section 3: Vector 17-Segment Regional Wall Motion Bull's-Eye
  pdf.addSectionTitle(
    tx(
      "3. AHA 17-Segment Regional Wall-Motion Diagram & Derived Indices",
      "3. Diagram Bull's-Eye 17 Segmen AHA dan Indeks Mekanika Regional",
    ),
  );
  pdf.ensureSpace(172);
  const wm = ctx.assessment.wallMotion;
  const beTop = pdf.y;
  const beCenterY = beTop - 84;
  pdf.drawVectorBullsEye(pdf.margin + 108, beCenterY, inp.segments_17);

  const rx = pdf.margin + 232;
  const rw = pdf.contentWidth - 232;
  pdf.drawRect(rx, beTop - 158, rw, 152, C_ROW_ALT, C_BORDER, 0.6);
  const wmLines = isId
    ? [
        `Segmen Tervisualisasi (M): ${wm.visualized_count} / 17`,
        `Syarat Minimal M >= 12: ${wm.wmsi_ge12_valid ? "TERPENUHI" : "BELUM TERPENUHI"}`,
        `Sumber: ${formatProvenanceLabel(wm.provenance, loc)}`,
        `WMSI Global (17 segmen): ${fmtNum(wm.wmsi_17seg, loc, 4)}`,
        `Dispersi Spasial WMSI (1/M): ${fmtNum(wm.wmsi_spatial_dispersion_sd, loc, 4)}`,
        `Rerata Basal: ${fmtNum(wm.wmsi_basal, loc, 3)} | Tengah: ${fmtNum(wm.wmsi_mid, loc, 3)} | Apikal: ${fmtNum(wm.wmsi_apical, loc, 3)}`,
        `Pasangan Basal PLAX: ${fmtNum(wm.rwma_basal_plax_pair, loc, 3)} | Apikal-Basal: ${fmtNum(wm.rwma_apical_minus_basal, loc, 3)}`,
        `Proksi Dinding Posteromedial (4,5,10,11): ${fmtNum(wm.wmsi_pm_posteromedial, loc, 3)}`,
        `Proksi Dinding Anterolateral (1,6,7,12): ${fmtNum(wm.wmsi_pm_anterolateral, loc, 3)}`,
        `Catatan: Skor regional adalah proksi dinding miokardium,`,
        `BUKAN pengukuran langsung fungsi otot papilaris.`,
        `Legenda: 1=Normal, 2=Hipo, 3=Akin, 4=Disk, 5=Aneur, X=Belum`,
      ]
    : [
        `Visualized Segments (M): ${wm.visualized_count} / 17`,
        `Strict M >= 12 Guard: ${wm.wmsi_ge12_valid ? "SATISFIED" : "NOT SATISFIED"}`,
        `Provenance: ${formatProvenanceLabel(wm.provenance, loc)}`,
        `Global WMSI (17-seg): ${fmtNum(wm.wmsi_17seg, loc, 4)}`,
        `Spatial Dispersion SD_WMSI (1/M): ${fmtNum(wm.wmsi_spatial_dispersion_sd, loc, 4)}`,
        `Level Means - Basal: ${fmtNum(wm.wmsi_basal, loc, 3)} | Mid: ${fmtNum(wm.wmsi_mid, loc, 3)} | Apical: ${fmtNum(wm.wmsi_apical, loc, 3)}`,
        `Basal PLAX Pair: ${fmtNum(wm.rwma_basal_plax_pair, loc, 3)} | Apical-Basal: ${fmtNum(wm.rwma_apical_minus_basal, loc, 3)}`,
        `Posteromedial Wall Proxy (4,5,10,11): ${fmtNum(wm.wmsi_pm_posteromedial, loc, 3)}`,
        `Anterolateral Wall Proxy (1,6,7,12): ${fmtNum(wm.wmsi_pm_anterolateral, loc, 3)}`,
        `Note: Regional scores are anatomical wall-segment proxies,`,
        `NOT direct measurements of papillary muscle function.`,
        `Legend: 1=Normal, 2=Hypo, 3=Akin, 4=Dysk, 5=Aneur, X=Unassessed`,
      ];
  let wy = beTop - 18;
  wmLines.forEach((ln, idx) => {
    pdf.drawText(ln, rx + 8, wy, idx >= 9 ? 6.8 : 7.4, idx < 5 ? "F2" : "F1", idx >= 9 ? C_MUTED : C_NAVY);
    wy -= 11.8;
  });
  pdf.y = beTop - 168;

  // Section 4: Three Parallel Analytical Components
  pdf.newPage();
  const s1 = ctx.assessment.study1;
  const s2 = ctx.assessment.study2;
  const s3 = ctx.assessment.study3;

  pdf.addSectionTitle(
    tx(
      "4. Component I - Left Ventricular Ejection Fraction Calibration (Ridge alpha=1.0)",
      "4. Komponen I - Kalibrasi Fraksi Ejeksi Ventrikel Kiri (Ridge alpha=1,0)",
    ),
  );
  const biplaneRow =
    ctx.observedBiplaneComparatorPct !== null && ctx.observedBiplaneComparatorPct !== undefined && Number.isFinite(ctx.observedBiplaneComparatorPct)
      ? [
          tx("Optional Observed Biplane Comparator", "Pembanding Biplane Terukur Opsional"),
          `${formatLocaleNumber(ctx.observedBiplaneComparatorPct, loc, 1)}% (${tx("comparator only - never used as model input; residual Cal - Obs =", "hanya pembanding - tidak masuk model; residual Kal - Obs =")} ${
            s1.calibratedLvefPct !== null ? `${formatLocaleNumber(s1.calibratedLvefPct - ctx.observedBiplaneComparatorPct, loc, 2, true)} pp` : "N/A"
          })`,
        ]
      : [tx("Optional Observed Biplane Comparator", "Pembanding Biplane Terukur Opsional"), tx("Not provided", "Tidak diisi")];

  const s1ImpNames = s1.imputedFeatures.map((f) => getClinicalParamLabel(f, loc, { short: true })).join(", ");

  pdf.addTable(
    [tx("Analytical Metric / Safeguard", "Metrik Analitik / Pengaman"), tx("Computed Value / Research Disclosure", "Nilai Terhitung / Pengungkapan Penelitian")],
    [
      [
        tx("Eligibility Criteria", "Kriteria Kelayakan"),
        s1.eligible
          ? tx("ELIGIBLE (Adult age 18-110 and valid Teichholz LVEF 5-95% met)", "LAYAK (Usia dewasa 18-110 tahun dan LVEF Teichholz 5-95% terpenuhi)")
          : `${tx("INELIGIBLE", "TIDAK LAYAK")}: ${s1.ineligibilityReasons.join("; ")}`,
      ],
      [tx("Original Teichholz LVEF", "LVEF Teichholz Awal"), fmtNum(s1.teichholzInputPct, loc, 2, "%")],
      [tx("Calibrated LVEF Estimate (Not Direct Biplane)", "Estimasi LVEF Terkalibrasi (Bukan Biplane Langsung)"), fmtNum(s1.calibratedLvefPct, loc, 2, "%")],
      [
        tx("Calibration Adjustment (Calibrated - Teichholz)", "Penyesuaian Kalibrasi (Terkalibrasi - Teichholz)"),
        s1.deltaFromTeichholzPct !== null ? `${formatLocaleNumber(s1.deltaFromTeichholzPct, loc, 2, true)} ${tx("percentage points (pp)", "poin persentase (pp)")}` : "N/A",
      ],
      [
        tx("LVEF Category Transition", "Transisi Kategori LVEF"),
        s1.lvefBandCalibrated
          ? `${s1.lvefBandRaw} -> ${s1.lvefBandCalibrated} (${s1.reclassified ? tx("Reclassified", "Tereklasifikasi") : tx("Unchanged", "Tetap")})`
          : "N/A",
      ],
      [
        tx("Companion Probability Biplane LVEF < 40%", "Probabilitas Pendamping LVEF Biplane < 40%"),
        `${fmtPctProb(s1.probLvefLt40, loc)} | ${tx("Threshold", "Ambang")}: ${formatLocaleNumber(s1.thresholdUsed, loc, 4)} -> ${
          s1.predLvefLt40AtDevThreshold === null ? "N/A" : s1.predLvefLt40AtDevThreshold ? tx("Above Threshold", "Di Atas Ambang") : tx("Below Threshold", "Di Bawah Ambang")
        }`,
      ],
      biplaneRow,
      [
        tx("Observed / Median-Imputed Parameters", "Parameter Teramati / Imputasi Median"),
        `${s1.observedFeatureCount}/${s1.totalFeatureCount} ${tx("observed", "teramati")} (${formatLocaleNumber(s1.imputedFraction * 100, loc, 1)}% ${tx("imputed", "diimputasi")}: ${s1ImpNames || tx("None", "Tidak ada")})`,
      ],
      [
        tx("Applicability & Limitations", "Aplikabilitas dan Keterbatasan"),
        s1.applicabilityWarnings.length > 0
          ? s1.applicabilityWarnings.join(" | ")
          : tx(
              "None triggered. Temporal evaluation 95% LoA width remains 15.59 pp (MAE 2.84 pp); calibration does not replace direct Biplane measurement.",
              "Tidak ada peringatan khusus. Lebar batas kesepakatan 95% evaluasi temporal tetap 15,59 pp (MAE 2,84 pp); kalibrasi tidak menggantikan pengukuran Biplane langsung.",
            ),
      ],
    ],
    [168, 347.28],
  );

  pdf.addSectionTitle(
    tx(
      "5. Component II - Multidomain Cross-Sectional MR >= Grade 3 Characterization",
      "5. Komponen II - Karakterisasi Multidomain Lintas-Seksional MR >= Derajat 3",
    ),
  );
  const topC2 = s2.eligible
    ? [...s2.featureContributions]
        .sort((a, b) => Math.abs(b.logOddsContribution) - Math.abs(a.logOddsContribution))
        .slice(0, 5)
        .map((c) => `${getClinicalParamLabel(c.feature, loc, { short: true })}: ${formatLocaleNumber(c.logOddsContribution, loc, 3, true)}`)
        .join("; ")
    : "N/A";
  const s2ImpNames = s2.imputedFeatures.map((f) => getClinicalParamLabel(f, loc, { short: true })).join(", ");

  pdf.addTable(
    [tx("Analytical Metric / Safeguard", "Metrik Analitik / Pengaman"), tx("Computed Value / Research Disclosure", "Nilai Terhitung / Pengungkapan Penelitian")],
    [
      [
        tx("Eligibility & Domain Safeguards", "Kelayakan dan Pengaman Domain"),
        s2.eligible
          ? tx("ELIGIBLE (Cross-sectional non-rheumatic/primary-valve domain; zero MR-defining predictors)", "LAYAK (Domain lintas-seksional non-rematik/katup primer; nol prediktor pendefinisi MR)")
          : `${tx("INELIGIBLE", "TIDAK LAYAK")}: ${s2.ineligibilityReasons.join("; ")}`,
      ],
      [tx("Cross-Sectional Probability MR >= 3", "Probabilitas Lintas-Seksional MR >= 3"), fmtPctProb(s2.probMrGe3, loc)],
      [
        tx("Operating Threshold (0.0458)", "Titik Operasi (0,0458)"),
        s2.predMrGe3AtDevThreshold === null
          ? "N/A"
          : s2.predMrGe3AtDevThreshold
            ? tx("Above development Youden threshold (>= 0.0458)", "Di atas ambang Youden pengembangan (>= 0,0458)")
            : tx("Below development Youden threshold (< 0.0458)", "Di bawah ambang Youden pengembangan (< 0,0458)"),
      ],
      [
        tx("Documented MR Grade (Reference Only)", "Derajat MR Tercatat (Referensi Saja)"),
        inp.mr_severity_ord !== null && inp.mr_severity_ord !== undefined
          ? `${tx("Grade", "Derajat")} ${inp.mr_severity_ord} (${tx("strictly excluded from predictors", "dikeluarkan ketat dari prediktor")})`
          : tx("Not documented", "Tidak terdokumentasi"),
      ],
      [
        tx("Observed / Imputed Parameters", "Parameter Teramati / Imputasi"),
        `${s2.observedFeatureCount}/${s2.totalFeatureCount} ${tx("observed", "teramati")} (${formatLocaleNumber(s2.imputedFraction * 100, loc, 1)}% ${tx("imputed", "diimputasi")}: ${s2ImpNames || tx("None", "Tidak ada")})`,
      ],
      [
        tx("Largest Standardized Log-Odds Terms", "Suku Log-Odds Terstandar Terbesar"),
        `${topC2} (${tx("exact linear log-odds terms - NOT causal effects or SHAP values", "suku log-odds linear eksak - BUKAN efek kausal atau nilai SHAP")})`,
      ],
      [
        tx("Aggregate Global-Index Benchmark", "Pembanding Agregat Indeks Global"),
        tx(
          "Verified aggregate temporal comparison (n=2,900): Four conventional global indices AUROC 0.7539 / AUPRC 0.1989 vs Multidomain 19-parameter L2 AUROC 0.8863 / AUPRC 0.3790 (+0.1324).",
          "Perbandingan agregat temporal terverifikasi (n=2.900): Empat indeks global konvensional AUROC 0,7539 / AUPRC 0,1989 vs Logistik L2 multidomain 19 parameter AUROC 0,8863 / AUPRC 0,3790 (+0,1324).",
        ),
      ],
      [
        tx("Scope Limitations", "Batas Cakupan"),
        s2.applicabilityWarnings.length > 0
          ? s2.applicabilityWarnings.join(" | ")
          : tx(
              "Cross-sectional characterization only - NOT future MR prediction, NOT confirmed functional MR etiology, and NOT quantitative PISA severity.",
              "Karakterisasi lintas-seksional murni - BUKAN prediksi MR masa depan, BUKAN konfirmasi etiologi MR fungsional, dan BUKAN keparahan PISA kuantitatif.",
            ),
      ],
    ],
    [168, 347.28],
  );

  pdf.addSectionTitle(
    tx(
      "6. Component III - Continuous Multidimensional Phenomapping (Four-Factor EFA)",
      "6. Komponen III - Fenomapping Multidimensional Kontinu (EFA Empat Faktor)",
    ),
  );
  pdf.addTable(
    [tx("Continuous Latent Dimension", "Dimensi Laten Kontinu"), tx("Signed Score", "Skor Bertanda"), tx("Physiological Interpretation", "Interpretasi Fisiologis")],
    s3.eligible && s3.scores
      ? [
          [
            tx("F1: Systolic Dysfunction & Regional Wall Motion", "F1: Disfungsi Sistolik & Gerak Dinding Regional"),
            formatLocaleNumber(s3.scores.F1, loc, 4, true),
            tx("Higher values reflect lower primary LVEF, higher WMSI, and greater spatial dispersion.", "Nilai lebih tinggi mencerminkan LVEF primer lebih rendah, WMSI tinggi, dan dispersi spasial besar."),
          ],
          [
            tx("F2: LV Cavity Dilation & Hypertrophy", "F2: Dilatasi Rongga & Hipertrofi LV"),
            formatLocaleNumber(s3.scores.F2, loc, 4, true),
            tx("Higher values reflect larger LVIDd, higher LVMI, and eccentric dilation remodeling.", "Nilai lebih tinggi mencerminkan LVIDd lebih besar, LVMI tinggi, dan remodeling dilatasi eksentrik."),
          ],
          [
            tx("F3: Concentric Left Ventricular Remodeling", "F3: Remodeling Ventrikel Kiri Konsentris"),
            formatLocaleNumber(s3.scores.F3, loc, 4, true),
            tx("Higher values reflect elevated relative wall thickness (RWT) and concentric thickening.", "Nilai lebih tinggi mencerminkan peningkatan ketebalan dinding relatif (RWT) dan penebalan konsentris."),
          ],
          [
            tx("F4: Valvular Regurgitation & Filling Burden", "F4: Regurgitasi Katup & Beban Pengisian"),
            formatLocaleNumber(s3.scores.F4, loc, 4, true),
            tx("Higher values reflect LA dilation, elevated E/e' and E/A, and documented MR/TR severity.", "Nilai lebih tinggi mencerminkan dilatasi LA, peningkatan E/e' dan E/A, serta beban MR/TR terdokumentasi."),
          ],
        ]
      : [
          [
            tx("Complete-Case Requirement (14/14 Parameters)", "Syarat Kasus Lengkap (14/14 Parameter)"),
            tx("INCOMPLETE", "BELUM LENGKAP"),
            `${tx("Strict complete-case rule enforced (zero silent imputation). Missing:", "Aturan kasus lengkap ketat aktif (nol imputasi senyap). Kurang:")} ${s3.missingRequiredFeatures
              .map((f) => getClinicalParamLabel(f, loc, { short: true }))
              .join(", ")}.`,
          ],
        ],
    [190, 95, 230.28],
  );
  if (s3.eligible && s3.scores) {
    pdf.drawVectorFactorChart(s3.scores);
  }
  pdf.addParagraph(
    tx(
      "Methodological Note: Factor coordinates represent continuous signed posterior-mean scores anchored to the development cohort mean (0.0) without discrete cluster labels or artificial severity cutoffs.",
      "Catatan Metodologis: Koordinat faktor merupakan skor rata-rata posterior bertanda kontinu terhadap rerata kohort pengembangan (0,0) tanpa label klaster diskrit ataupun ambang keparahan buatan.",
    ),
    7.8,
    C_MUTED,
  );

  // Section 7: Integrated Research Interpretation, Provenance & References
  pdf.addSectionTitle(
    tx(
      "7. Parallel Independence, Technical Provenance & Key References",
      "7. Independensi Paralel, Provenans Teknis, dan Referensi Utama",
    ),
  );
  pdf.addParagraph(
    tx(
      "Parallel Independence Notice: The three analytical components evaluate distinct scientific constructs (Measurement Calibration, Cross-Sectional MR Characterization, and Continuous Phenotypic Representation). Calibrated LVEF from Component I is never fed into Component II or Component III, and no composite clinical risk score or treatment recommendation is produced.",
      "Pemberitahuan Independensi Paralel: Ketiga komponen analitik mengevaluasi konstruk ilmiah yang berbeda (Kalibrasi Pengukuran, Karakterisasi MR Lintas-Seksional, dan Representasi Fenotipik Kontinu). Nilai LVEF terkalibrasi dari Komponen I tidak pernah dimasukkan ke Komponen II atau Komponen III, serta tidak dihasilkan skor risiko klinis komposit ataupun rekomendasi terapi.",
    ),
    8.1,
    C_SLATE,
  );
  if (ctx.assessment.outOfDistributionWarnings.length > 0 || ctx.assessment.validationNotices.length > 0) {
    pdf.addCalloutBox(
      tx("Input Validation & Distribution Notices", "Catatan Validasi Masukan dan Sebaran Nilai"),
      `${tx("Validation notices:", "Catatan validasi:")} ${
        ctx.assessment.validationNotices
          .map((n) => `${getClinicalParamLabel(n.field, loc, { short: true })}: ${formatValidationFlag(n.flag, loc)}`)
          .join(", ") || tx("None", "Tidak ada")
      } | ${tx("Distribution notices:", "Catatan sebaran:")} ${ctx.assessment.outOfDistributionWarnings.join(" ; ") || tx("None", "Tidak ada")}`,
    );
  }

  pdf.addTable(
    [tx("Model Artifact", "Artefak Model"), tx("Verified Hyperparameters", "Hiperparameter Terverifikasi"), "Release JSON SHA-256 (32 hex)"],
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
    tx(
      "Key Methodological References: [1] Lang RM et al. Recommendations for Cardiac Chamber Quantification by Echocardiography in Adults (JASE/EHJCI). [2] Cerqueira MD et al. Standardized Myocardial Segmentation and Nomenclature for Tomographic Imaging of the Heart (AHA 17-Segment Model). [3] Zoghbi WA et al. Recommendations for Noninvasive Evaluation of Native Valvular Regurgitation (JASE). [4] Collins GS et al. TRIPOD+AI Statement (BMJ 2024). Single-center temporal evaluation (RSUDZA, 2019-2026) does NOT constitute multicenter external validation; blinded cardiologist adjudication (n=229) remains pending.",
      "Referensi Metodologis Utama: [1] Lang RM dkk. Recommendations for Cardiac Chamber Quantification by Echocardiography in Adults (JASE/EHJCI). [2] Cerqueira MD dkk. Standardized Myocardial Segmentation and Nomenclature (Model 17 Segmen AHA). [3] Zoghbi WA dkk. Recommendations for Noninvasive Evaluation of Native Valvular Regurgitation (JASE). [4] Collins GS dkk. TRIPOD+AI Statement (BMJ 2024). Evaluasi temporal satu pusat (RSUDZA, 2019-2026) bukan validasi eksternal multisenter; adjudikasi dokter spesialis jantung tersamar (n=229) masih tertunda.",
    ),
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
      report_locale: ctx.locale,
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
        hyperparameters: m.verified_hyperparameters,
        sha256: m.sha256,
        source_joblib_sha256: m.source_joblib_sha256,
      })),
    },
    null,
    2,
  );
}
