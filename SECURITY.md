# Security, Privacy, and Clinical-Safety Policy — FENOTIPE Research

## 1. Zero-Patient-Data & Data Minimization Boundary

This repository operates under a strict **zero-patient-data boundary**:

- **Prohibited Artifacts:** Microsoft Access databases (`.accdb`, `.mdb`), raw CSV patient exports, linkage keys, pseudonymized individual-level datasets, serialized Python `.joblib`/`.pkl` model binaries containing training environment state, clinical free-text narratives, copyrighted full-text papers, and unpublished full dissertation manuscripts must **never** be committed to this repository.
- **Permitted Artifacts:** Disclosure-safe aggregate statistics, binned performance curves (no individual-level scatter coordinates), approved static visual figures, explicitly synthetic demonstration cases, and full-precision JSON model coefficients/scaling matrices extracted from locked V3 specifications.
- **Automated Enforcement:** Every build and pull request executes `pnpm security:check` (`scripts/verify_security_boundaries.mjs`) to verify the absence of forbidden file patterns, patient-identifier structures, credentials/tokens, and unauthorized network transmission calls inside both source trees and compiled production bundles.

## 2. Client-Side Privacy Guarantee (Research Platform)

The FENOTIPE Research Platform (`apps/research-platform`) runs **100% locally inside the user's browser**:

- No entered synthetic or exploratory parameters are transmitted to external servers.
- Zero third-party analytics, tracking pixels, telemetry beacons, or remote inference APIs are used.
- Users must **never** enter identifiable patient data into the Interactive Research Lab; the interface is designed strictly for synthetic educational cases and methodological exploration.

## 3. Clinical Safety Boundary

All models implemented in `@fenotipe/scientific-engine` correspond to retrospective single-center doctoral research (`FENOTIPE-LOCKED-v3.0-2026-12-26`). They have **not** undergone external multicenter validation, completed human blinded clinical adjudication (`n = 229` sample pending), or regulatory medical device clearance. Outputs must **never** be used for clinical diagnosis, triage, or treatment decisions.

## 4. Reporting Security, Privacy, or Scientific Integrity Concerns

If you detect any potential privacy leakage, unintended identifier pattern, numerical discrepancy against `FENOTIPE-LOCKED-v3.0-2026-12-26`, or software vulnerability:

1. Do **not** open a public issue containing sensitive excerpts.
2. Contact the Principal Investigator and research repository maintainers privately through authorized institutional channels at the Department of Cardiology and Vascular Medicine, Faculty of Medicine, Universitas Syiah Kuala.
3. Preserve exact commit hashes and reproduction inputs to facilitate traceable audit resolution.
