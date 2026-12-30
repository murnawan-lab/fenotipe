# FENOTIPE Research Workstation — Operational Architecture (`v0.3.1-release-candidate`)

> **Operational Status (Public Distribution):** `OPERATIONAL_PUBLIC_SYNTHETIC_WORKSTATION` (Modules `M01`–`M07`, `M09`, `M11` — Synthetic cases & parameter exploration only; ZERO file upload, ZERO restricted code in public bundle)  
> **Operational Status (Local/Restricted Distribution):** `OPERATIONAL_LOCAL_RESTRICTED_WORKSTATION` (All 11 Modules `M01`–`M11` including Local Batch CSV/Longitudinal `M08` and Blinded Clinical Adjudication `M10` — compiled exclusively via `vite.local.config.ts` with `base: "./"`)  
> **Locked Computational Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`  
> **Research & Educational Use Only:** Not intended for clinical diagnosis, prognosis, or therapeutic decision-making.

## 1. True Compile-Time Architectural Separation

The FENOTIPE Research Workstation is physically separated at compile time — never gated by hidden menus or client-side passwords:

| Dimension | Public Synthetic Workstation (`/fenotipe/workstation/`) | Local / Institutionally Restricted Workstation (`FENOTIPE_LOCAL_WORKSTATION.zip`) |
|---|---|---|
| **Entry Point & Build Config** | `apps/research-platform/workstation/index.html` → `PublicWorkstationApp` (`vite.config.ts`, `base: "/fenotipe/"`) | `apps/research-workstation/local/index.html` → `LocalWorkstationApp` (`vite.local.config.ts`, `base: "./"`) |
| **Compiled Modules** | 9 Modules: `M01`–`M07`, `M09`, `M11` | All 11 Modules: `M01`–`M11` (adds `M08` & `M10`) |
| **Restricted Module Code in Bundle** | **Physically excluded** (verified automatically by `scripts/verify_security_boundaries.mjs`) | Included only in offline local distribution |
| **Allowed Data Inputs** | 6 approved 100% synthetic cases & manual synthetic parameter exploration | Local de-identified research cohorts & blinded institutional adjudication packages (zero patient datasets shipped) |
| **Network & Font Policy** | Strict CSP `connect-src 'none'`; locally bundled Liberation WOFF fonts; zero external APIs or telemetry | Strict CSP `connect-src 'none'`; 100% offline capable via local static server (`sh`/`bat`/`ps1` launchers) |
| **Inference Engine** | `@fenotipe/scientific-engine` (full-precision locked V3 JSON, verified `<= 1e-8` vs `.joblib`) | **Identical** `@fenotipe/scientific-engine` via `createWorkstationEngineAdapter()` |

## 2. Operational Module Inventory (11 Modules)

All module contracts are formally typed in [`src/contracts/workstation-contracts.ts`](./src/contracts/workstation-contracts.ts):

1. **M01 — Workstation Dashboard** (`public-synthetic` & `local-restricted`): Active mode notice, dataset/case summary, eligibility summary for all three parallel components, quick navigation, and explicit non-clinical boundary statement.
2. **M02 — Structured Echocardiographic Input** (`public-synthetic` & `local-restricted`): 10-domain structured entry enforcing V3 units, adult plausibility flags, explicit missingness (`blank` ≠ `zero`), `"Unknown / Unconfirmed"` valve/RHD options, and zero PII fields.
3. **M03 — Interactive 17-Segment AHA/ASE Wall-Motion Editor** (`public-synthetic` & `local-restricted`): Keyboard-accessible interactive bull's-eye (`1–5` / `NA`), live WMSI (`>= 12` valid segments), spatial population SD (`1/M`), dyskinetic burden, posteromedial papillary-bearing regional proxy scores, and ENG-03 direct override provenance guard.
4. **M04 — Component 1: LVEF Calibration Module** (`public-synthetic` & `local-restricted`): Ridge LVEF calibration (`α = 1.0`) + companion `LVEF < 40%` logistic probability (`C = 3.0`, threshold `0.5162`), optional non-leaking Biplane comparator, and imputation transparency.
5. **M05 — Component 2: Multidomain MR Characterization** (`public-synthetic` & `local-restricted`): Multidomain L2 logistic characterization (`C = 0.03`, threshold `0.0458`, zero MR-defining predictors), non-causal standardized log-odds breakdown, and verified aggregate `B0_Global` benchmark disclosure (`AUROC 0.7539 vs 0.8863`, explicitly disclosing individual `B0` artifact unavailability).
6. **M06 — Component 3: Continuous Multidimensional Phenomapping** (`public-synthetic` & `local-restricted`): Exact locked posterior transformation `Z = (Xs − μ_FA) W_oriented` (`perm = [1, 0, 2, 3]`, `sign = [+1, +1, +1, +1]`) enforcing strict complete-case 14-indicator eligibility with zero silent imputation and zero discrete clustering.
7. **M07 — Integrated Multidimensional Research Profile** (`public-synthetic` & `local-restricted`): Side-by-side parallel display of C1, C2, and C3 enforcing strict cross-model independence (calibrated LVEF is never automatically fed into C2 or C3), plus live equal-WMSI `SYN-02 vs SYN-03` (`WMSI = 1.7647`) comparison.
8. **M08 — Local Batch CSV & Longitudinal Comparison** (`local-restricted` ONLY): Offline CSV template download, pre-flight PII-column rejection, row-level eligibility audit, relative-time longitudinal method-switch trajectories, and OWASP formula-injection sanitized CSV/JSON exports.
9. **M09 — Local Research Report Generator** (`public-synthetic` & `local-restricted`): 100% browser-local A4 vector PDF-1.4 (with vector 17-segment bull's-eye and 4-factor coordinate chart), OWASP-sanitized CSV, and full-precision JSON export stamped with `FENOTIPE-LOCKED-v3.0-2026-12-26` and SHA-256 provenance.
10. **M10 — Restricted Blinded Clinical Adjudication Workbench** (`local-restricted` ONLY): Preserves the 229-case institutional verification manifest design (`100` random + `129` enriched, 8 strata), ships with an 8-case 100% synthetic demonstration package, enforces strict blinding of parser/model labels, supports local save/resume & JSON backup, separates Component A and Component B progress, and restricts reference comparison strictly to post-completion review.
11. **M11 — Model Information, Governance & Reproducibility** (`public-synthetic` & `local-restricted`): Bilingual model specifications, SHA-256 digests, mathematical formulas, parity verification status, and scientific/clinical boundaries.
