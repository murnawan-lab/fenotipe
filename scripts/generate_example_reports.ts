#!/usr/bin/env tsx
/**
 * Generates actual example PDF, CSV, and JSON reports directly from the operational
 * FENOTIPE Research Workstation Module 09 report engine across synthetic cases
 * SYN-02, SYN-03, and SYN-06 (boundary incomplete case), plus verifies exact numerical
 * agreement with @fenotipe/scientific-engine.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import syntheticCases from "../data/synthetic/synthetic-cases.json";
import { runIntegratedResearchAssessment } from "../packages/scientific-engine/src/index";
import {
  generateResearchReportCsv,
  generateResearchReportJson,
  generateResearchReportPdf,
} from "../apps/research-workstation/src/reports/report-engine";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(__dirname, "..", "data", "synthetic", "example-reports");

fs.mkdirSync(OUT_DIR, { recursive: true });

const TARGET_IDS = ["SYN-02", "SYN-03", "SYN-06"];
const COMPARATOR_BIPLANE: Record<string, number | null> = {
  "SYN-02": 48.0,
  "SYN-03": 41.5,
  "SYN-06": null,
};

const generated: Array<{
  case_id: string;
  file: string;
  bytes: number;
  sha256: string;
}> = [];

for (const id of TARGET_IDS) {
  const c = syntheticCases.find((item) => item.id === id);
  if (!c) throw new Error(`Missing synthetic case: ${id}`);
  const assessment = runIntegratedResearchAssessment(c.input as never);
  const ctx = {
    examOrCaseId: c.id,
    caseLabel: c.titleEn,
    operatingMode: "public_synthetic" as const,
    locale: "en" as const,
    generatedUtc: "2026-12-27T17:30:00.000Z",
    observedBiplaneComparatorPct: COMPARATOR_BIPLANE[id] ?? null,
    input: c.input as never,
    assessment,
  };

  const pdfBytes = generateResearchReportPdf(ctx);
  const csvText = generateResearchReportCsv(ctx);
  const jsonText = generateResearchReportJson(ctx);

  // Verify JSON reproduces exact engine outputs
  const parsed = JSON.parse(jsonText);
  if (parsed.computed_assessment.study1.calibratedLvefPct !== assessment.study1.calibratedLvefPct) {
    throw new Error(`Study 1 JSON mismatch on ${id}`);
  }
  if (parsed.computed_assessment.study2.probMrGe3 !== assessment.study2.probMrGe3) {
    throw new Error(`Study 2 JSON mismatch on ${id}`);
  }

  const files: Array<[string, Buffer | string]> = [
    [`FENOTIPE_EXAMPLE_REPORT_${id}.pdf`, Buffer.from(pdfBytes)],
    [`FENOTIPE_EXAMPLE_REPORT_${id}.csv`, csvText],
    [`FENOTIPE_EXAMPLE_REPORT_${id}.json`, jsonText],
  ];

  for (const [fname, content] of files) {
    const fpath = path.join(OUT_DIR, fname);
    fs.writeFileSync(fpath, content);
    const buf = fs.readFileSync(fpath);
    generated.push({
      case_id: id,
      file: fname,
      bytes: buf.length,
      sha256: crypto.createHash("sha256").update(buf).digest("hex"),
    });
  }
}

console.log(JSON.stringify({ status: "PASS", output_dir: OUT_DIR, generated }, null, 2));
