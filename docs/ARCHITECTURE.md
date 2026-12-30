# System Architecture — FENOTIPE Research Monorepository

## 1. Design Philosophy

The FENOTIPE Research monorepository is engineered around three core principles:

1. **Single Authoritative Scientific Engine:** Both the public-facing academic **Research Platform** and the future local institutional **Research Workstation** consume one shared, pure TypeScript package (`@fenotipe/scientific-engine`) fed exclusively by full-precision JSON parameters extracted from `FENOTIPE-LOCKED-v3.0-2026-12-26`.
2. **Strict Privacy & Disclosure Separation:** Aggregate empirical results (`@fenotipe/research-evidence`, `data/aggregate/`) and synthetic demonstration cases (`data/synthetic/`) are completely decoupled from any restricted patient-level workflow. Zero raw patient rows, `.accdb` databases, or `.joblib` binaries enter the repository.
3. **Static Verifiability & Long-Term Maintainability:** The Research Platform compiles into a zero-backend static bundle compatible with subpath hosting (`/fenotipe/`), performing all interactive calculations client-side with zero external telemetry.

## 2. Workspace Dependency Graph

```text
apps/research-platform ──► @fenotipe/ui
                       ──► @fenotipe/visualization
                       ──► @fenotipe/internationalization
                       ──► @fenotipe/research-evidence ──► data/aggregate/*.json
                       ──► @fenotipe/scientific-engine ──► models/release-approved/*.json
                       ──► @fenotipe/data-schema

apps/research-workstation (Architectural Foundation Only)
                       ──► @fenotipe/scientific-engine
                       ──► @fenotipe/data-schema
```

## 3. Package Responsibilities

- **`@fenotipe/data-schema`:** Canonical TypeScript types, AHA/ASE 17-segment definitions (`basal`, `mid`, `apical`, `pm_papillary_proxy`, `al_papillary_proxy`), unit bounds, eligibility rules, and derived-variable formulas (WMSI with $M \ge 12$, population-SD dispersion $1/M$, RWT, LVMI).
- **`@fenotipe/scientific-engine`:** Deterministic double-precision evaluation of Component 1 (Ridge + Companion Logistic), Component 2 (Multidomain Logistic), and Component 3 (Oriented EFA Varimax-4), including explicit imputation audit trails and cross-model independence enforcement.
- **`@fenotipe/research-evidence`:** Typed accessor over disclosure-safe locked V3 aggregate tables, binned ROC/PR/calibration curves, cohort overlaps, and all 95 verified Vancouver bibliography records.
- **`@fenotipe/visualization`:** Twelve pure React/SVG scientific visualization components built for crisp scaling on desktop and mobile without heavy black-box charting overhead.
- **`@fenotipe/ui`:** Shared medical-academic design components including KaTeX equation renderers, scientific figure frames, evidence badges, metric tiles, and non-clinical research disclaimers.
- **`@fenotipe/internationalization`:** Complete English (`en`) and Bahasa Indonesia (`id`) translation store preserving verbatim official dissertation titles, clinical terminology, and statistical precision.

## 4. Platform vs Workstation Boundary (`v0.3.1-release-candidate`)

- **`apps/research-platform`** is **operational** for academic review and hosts the Unified Landing Page (`/fenotipe/`), the complete bilingual Research Platform (`/fenotipe/platform/`, Sections A–I), and the **Public Synthetic Research Workstation** (`/fenotipe/workstation/`, Modules `M01`–`M07`, `M09`, `M11` — synthetic cases and parameter exploration only, with zero restricted local module code bundled).
- **`apps/research-workstation`** implements **true compile-time separation**: its public entry point exports only synthetic-safe modules (`OPERATIONAL_PUBLIC_SYNTHETIC_ONLY`), while its offline standalone distribution (`FENOTIPE_LOCAL_WORKSTATION.zip`, compiled via `vite.local.config.ts` with `base: "./"`) adds the restricted local institutional modules (`M08` Local Batch CSV & Longitudinal Comparison and `M10` Blinded Clinical Adjudication preserving the 229-case manifest design). Both distributions execute 100% locally with strict CSP (`connect-src 'none'`), locally bundled fonts, and identical `@fenotipe/scientific-engine` inference.

