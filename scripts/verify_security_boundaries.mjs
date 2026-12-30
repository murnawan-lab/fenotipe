#!/usr/bin/env node
/**
 * FENOTIPE Security, Privacy, Offline Font & Compile-Time Separation Verification Script
 * Enforces:
 * 1. Zero forbidden file types or patient-data artifacts in the repository
 * 2. Exact SHA-256 match between models/release-approved/*.json and fenotipe-v3-model-manifest.json
 * 3. Zero sensitive PII/credential patterns in source files, data files, and compiled dist/
 * 4. Zero external network telemetry, inference API calls, or external Google Fonts links
 * 5. Strict Content-Security-Policy (connect-src 'none') on all HTML entry points
 * 6. Physical compile-time absence of restricted Local Workstation modules (M08/M10) in Public dist/
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const FORBIDDEN_EXTENSIONS = new Set([
  ".accdb",
  ".mdb",
  ".joblib",
  ".pkl",
  ".pickle",
  ".parquet",
  ".feather",
  ".sqlite",
  ".db",
  ".docx",
  ".xlsx",
  ".xls",
  ".pem",
  ".key",
]);

const FORBIDDEN_FILENAME_SUBSTRINGS = [
  "master_l2",
  "linkage_key",
  "patient_ident",
  "raw_patient",
  "accdb_export",
  ".env.local",
  ".env.production",
];

const TELEMETRY_PATTERNS = [
  /\bgoogle-analytics\.com\b/i,
  /\bgtag\s*\(/i,
  /\bmixpanel\b/i,
  /\bsegment\.io\b/i,
  /\bsentry\.io\b/i,
  /\bnavigator\.sendBeacon\s*\(/,
  /\bfetch\s*\(/,
  /\bnew\s+XMLHttpRequest\b/,
];

const EXTERNAL_FONT_PATTERNS = [
  /fonts\.googleapis\.com/i,
  /fonts\.gstatic\.com/i,
];

const SECRET_OR_PII_PATTERNS = [
  { name: "GitHub PAT", regex: /\bgh[pousr]_[A-Za-z0-9]{24,}\b/ },
  { name: "Private Key Block", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "Patient Medical Record Tag", regex: /\bNO_RM\s*[:=]\s*["']?\d{6,}/i },
  { name: "Indonesian NIK Field", regex: /\bNIK\s*[:=]\s*["']?\d{16}\b/i },
];

/**
 * Markers that MUST ONLY exist in Local/Restricted Workstation code/build,
 * NEVER in the compiled public Research Platform + Synthetic Workstation bundle.
 */
const PUBLIC_DIST_FORBIDDEN_LOCAL_MARKERS = [
  "LOCAL_RESTRICTED_BATCH_ENGINE",
  "LOCAL_RESTRICTED_ADJUDICATION_ENGINE",
  "SYN-ADJ-001",
  "Rev_MR_Doc_Status",
  "ws-local-csv-input",
  "ws-adj-import",
  "ws-adj-sealed-key-input",
  "fenotipe_local_adjudication_session_v3",
];

const SKIP_DIRS = new Set(["node_modules", ".git", "coverage"]);

const errors = [];
let scannedFiles = 0;
let publicDistFilesScanned = 0;
let localDistFilesScanned = 0;
let cspVerifiedHtmlFiles = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(REPO_ROOT, fullPath);

    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    scannedFiles += 1;
    const ext = path.extname(entry.name).toLowerCase();
    const lowerName = entry.name.toLowerCase();

    if (FORBIDDEN_EXTENSIONS.has(ext)) {
      errors.push(`FORBIDDEN_EXTENSION: ${relPath}`);
    }
    for (const sub of FORBIDDEN_FILENAME_SUBSTRINGS) {
      if (lowerName.includes(sub)) {
        errors.push(`FORBIDDEN_FILENAME: ${relPath} (matched '${sub}')`);
      }
    }
    if (lowerName === ".env") {
      errors.push(`FORBIDDEN_ENV_FILE: ${relPath}`);
    }

    const textExts = new Set([
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
      ".json",
      ".html",
      ".css",
      ".md",
      ".yml",
      ".yaml",
      ".py",
      ".ris",
      ".bib",
    ]);
    if (!textExts.has(ext)) continue;

    if (relPath === "scripts/verify_security_boundaries.mjs") continue;

    const content = fs.readFileSync(fullPath, "utf8");

    for (const pat of SECRET_OR_PII_PATTERNS) {
      if (pat.regex.test(content)) {
        errors.push(`SENSITIVE_PATTERN (${pat.name}): ${relPath}`);
      }
    }

    // Zero external Google Fonts anywhere in apps/ or packages/ (source or built dist)
    if (
      (relPath.startsWith("apps/") || relPath.startsWith("packages/")) &&
      (ext === ".html" || ext === ".css" || ext === ".ts" || ext === ".tsx" || ext === ".js")
    ) {
      for (const fpat of EXTERNAL_FONT_PATTERNS) {
        if (fpat.test(content)) {
          errors.push(`EXTERNAL_FONT_DEPENDENCY (${fpat}): ${relPath}`);
        }
      }
    }

    // Enforce zero network egress inside Research Platform, Research Workstation & shared frontend packages
    if (
      (relPath.startsWith("apps/research-platform/src/") ||
        relPath.startsWith("apps/research-workstation/src/") ||
        relPath.startsWith("packages/")) &&
      (ext === ".ts" || ext === ".tsx" || ext === ".js")
    ) {
      for (const tpat of TELEMETRY_PATTERNS) {
        if (tpat.test(content)) {
          errors.push(`PROHIBITED_NETWORK_OR_TELEMETRY (${tpat}): ${relPath}`);
        }
      }
    }

    // Compile-time separation check: public dist/ MUST NOT contain any restricted local module markers
    if (
      relPath.startsWith("apps/research-platform/dist/") &&
      (ext === ".js" || ext === ".html" || ext === ".css")
    ) {
      publicDistFilesScanned += 1;
      for (const marker of PUBLIC_DIST_FORBIDDEN_LOCAL_MARKERS) {
        if (content.includes(marker)) {
          errors.push(`RESTRICTED_LOCAL_CODE_LEAKED_TO_PUBLIC_DIST (${marker}): ${relPath}`);
        }
      }
    }

    if (
      relPath.startsWith("apps/research-workstation/dist-local/") &&
      (ext === ".js" || ext === ".html" || ext === ".css")
    ) {
      localDistFilesScanned += 1;
    }

    // Verify CSP connect-src 'none' on all app HTML entry points
    if (
      ext === ".html" &&
      (relPath.startsWith("apps/research-platform/") ||
        relPath.startsWith("apps/research-workstation/"))
    ) {
      if (!content.includes("Content-Security-Policy") || !content.includes("connect-src 'none'")) {
        errors.push(`MISSING_STRICT_CSP_CONNECT_NONE: ${relPath}`);
      } else {
        cspVerifiedHtmlFiles += 1;
      }
    }
  }
}

function verifyModelManifestHashes() {
  const manifestPath = path.join(
    REPO_ROOT,
    "models",
    "manifests",
    "fenotipe-v3-model-manifest.json",
  );
  if (!fs.existsSync(manifestPath)) {
    errors.push("MISSING_MODEL_MANIFEST: models/manifests/fenotipe-v3-model-manifest.json");
    return 0;
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  let verified = 0;
  for (const model of manifest.models || []) {
    const modelPath = path.join(REPO_ROOT, model.file);
    if (!fs.existsSync(modelPath)) {
      errors.push(`MISSING_MODEL_FILE: ${model.file}`);
      continue;
    }
    const digest = crypto
      .createHash("sha256")
      .update(fs.readFileSync(modelPath))
      .digest("hex");
    if (digest !== model.sha256) {
      errors.push(`MODEL_SHA256_MISMATCH: ${model.file} (expected ${model.sha256}, got ${digest})`);
    } else {
      verified += 1;
    }
  }
  return verified;
}

walk(REPO_ROOT);
const verifiedModels = verifyModelManifestHashes();

const distIndex = path.join(REPO_ROOT, "apps", "research-platform", "dist", "index.html");
const distPlatform = path.join(REPO_ROOT, "apps", "research-platform", "dist", "platform", "index.html");
const distWorkstation = path.join(REPO_ROOT, "apps", "research-platform", "dist", "workstation", "index.html");
const distChecked = fs.existsSync(distIndex) && fs.existsSync(distPlatform) && fs.existsSync(distWorkstation);

const localDistIndex = path.join(REPO_ROOT, "apps", "research-workstation", "dist-local", "index.html");
const localDistChecked = fs.existsSync(localDistIndex);

if (errors.length > 0) {
  console.error("SECURITY, OFFLINE FONT & COMPILE-TIME SEPARATION CHECK FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: "PASS",
      scanned_files: scannedFiles,
      verified_release_models_sha256: verifiedModels,
      public_dist_checked: distChecked,
      public_dist_files_scanned: publicDistFilesScanned,
      local_dist_checked: localDistChecked,
      local_dist_files_scanned: localDistFilesScanned,
      csp_verified_html_files: cspVerifiedHtmlFiles,
      restricted_local_markers_in_public_dist: 0,
      external_font_dependencies: 0,
      forbidden_artifacts: 0,
      telemetry_or_network_calls: 0,
      sensitive_patterns: 0,
    },
    null,
    2,
  ),
);
