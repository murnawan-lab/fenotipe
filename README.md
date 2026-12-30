# FENOTIPE Research

> **Official Doctoral Dissertation Title (Bahasa Indonesia):**  
> *Pengembangan Pendekatan Multidimensional Berbantuan Machine Learning untuk Karakterisasi Struktur dan Fungsi Jantung Berdasarkan Data Ekokardiografi*
>
> **Official Doctoral Dissertation Title (English):**  
> *Development of a Machine Learning-Assisted Multidimensional Approach for Characterizing Cardiac Structure and Function Using Echocardiographic Data*
>
> **Promovendus:** dr. Sri Murdiati, Sp.JP(K), FIHA, FAsCC  
> Department of Cardiology and Vascular Medicine, Faculty of Medicine, Universitas Syiah Kuala, Banda Aceh, Indonesia  
> **Locked Computational Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`  
> **Repository Release Status:** `v0.3.1-release-candidate` — **Review-Ready Google Drive Delivery Candidate (GitHub publication suspended pending independent review; NOT for clinical use)**  
> **Unified Static Entry Points (`murnawan-lab/fenotipe`):** `/fenotipe/` (Unified Landing Page) · `/fenotipe/platform/` (Research Platform, operational `v0.1.2-icr-corrected` content preserved) · `/fenotipe/workstation/` (Operational Public Synthetic Research Workstation — Modules 01–07, 09, 11)  
> **Compile-Time Separated Local/Restricted Workstation (`FENOTIPE_LOCAL_WORKSTATION.zip`):** Offline standalone distribution (`base: "./"`) containing all 11 modules including local batch CSV/longitudinal analysis (M08) and blinded clinical adjudication (M10). Excluded from public build and GitHub-ready package.

---

## ⚠️ Mandatory Scientific, Clinical & Governance Notice

- **Research & Educational Use Only:** All visualizations, mathematical formulations, and interactive model evaluations in this repository are strictly for academic review, methodological transparency, and educational demonstration. They are **not** intended for clinical diagnosis, therapeutic decision-making, or replacement of standard echocardiographic assessment.
- **Zero Patient Data:** This repository contains **zero patient-level records**, zero Microsoft Access (`.accdb`) files, zero raw `.joblib` binary models, zero clinical narratives, and zero personal identifiers. Only verified disclosure-safe aggregate results, approved static visual evidence, 100% synthetic demonstration cases, and full-precision release-approved JSON model parameters are included.
- **Unresolved Licensing & Endorsement:** No open-source public license or official institutional endorsement is assumed or implied at this review stage. Final software licensing, public repository visibility, and GitHub Pages publication remain subject to Principal Investigator (PI), academic promoter, and institutional approval. See [`docs/RELEASE_GOVERNANCE.md`](./docs/RELEASE_GOVERNANCE.md).

---

## Monorepository Architecture

```text
fenotipe/
├── apps/
│   ├── research-platform/       # Operational bilingual (EN/ID) static academic web app + Unified Portal & Public Synthetic Workstation build
│   └── research-workstation/    # Operational Research Workstation (Public Synthetic M01-07/09/11 + compile-time separated Local Restricted M08/M10)
├── packages/
│   ├── data-schema/             # Canonical V3 echocardiographic schemas, plausibility bounds, 17-segment rules
│   ├── scientific-engine/       # Full-precision TypeScript inference engine (verified <= 2.13e-14 vs Python joblib)
│   ├── research-evidence/       # Verified disclosure-safe locked V3 aggregate results & 95 Vancouver references
│   ├── visualization/           # 12 interactive SVG scientific charts (17-seg Bull's-Eye, ROC/PR, Forest, EFA, etc.)
│   ├── ui/                      # Academic typography, KaTeX math blocks, accessible callouts & metric tiles
│   └── internationalization/    # Complete English / Bahasa Indonesia bilingual dictionary & React context
├── models/
│   ├── release-approved/        # Full-precision JSON parameters extracted directly from locked V3 joblib models
│   ├── manifests/               # SHA-256 provenance manifest linking JSON artifacts to locked V3 joblib checksums
│   └── model-cards/             # Structured scientific & limitation model cards for all 4 locked V3 models
├── data/
│   ├── aggregate/               # Verified disclosure-safe locked V3 summary statistics & binned curves
│   └── synthetic/               # 6 explicitly labeled 100% synthetic demonstration cases (incl. boundary case)
├── tests/
│   ├── unit/                    # Scientific engine unit & cross-model independence tests (Vitest)
│   ├── integration/             # Full Research Platform UI & bilingual workflow tests (Testing Library)
│   └── parity/                  # Cross-language TS vs locked Python scikit-learn numerical parity suite
├── docs/                        # Architecture, methodology implementation, governance, user & developer guides
├── scripts/                     # Artifact extraction, Python parity runner, security & privacy boundary scanner
└── .github/workflows/           # Automated CI verification & review-gated manual GitHub Pages deployment
```

---

## Core Scientific Baseline (`FENOTIPE-LOCKED-v3.0-2026-12-26`)

FENOTIPE is structured as **one integrated doctoral study with three complementary analytical components** evaluated across a retrospective single-center registry (`13,745` adult examinations; `11,596` patient-linked entities = `10,852` Tier-1 strict + `289` Tier-2 heuristic + `455` Tier-3 conflicted/unlinked):

1. **Component 1 — LVEF Measurement Calibration (`n = 3,793` total / `1,624` temporal eval):**
   - Ridge Regression ($\alpha = 1.0$, 14 geometry & 17-segment predictors) reduces Teichholz–Biplane MAE from `3.63` to **`2.84` percentage points** ($\Delta = -0.78\text{ pp}$, `0/1,000` opposite-tail bootstrap resamples, empirical resolution `0.002`), bias from `+1.60` to **`-0.10 pp`**, and LoA width from `17.73` to **`15.59 pp`**.
   - Companion L2 logistic model for $\text{LVEF} < 40\%$ ($C = 3.0$, fixed threshold `0.5162`): AUROC **`0.9803`**, AUPRC **`0.9778`**, Brier `0.0552`.
2. **Component 2 — Multidimensional Cross-Sectional MR Characterization (`n = 8,732` total / `2,900` temporal eval):**
   - Multidomain L2 Logistic Regression ($C = 0.03$, 19 non-MR-defining features, fixed threshold `0.0458`) improves AUROC from `0.7539` (4-global baseline) to **`0.8863`** (95% CI `[0.8650, 0.9058]`, $\Delta = +0.1324$, AUPRC `0.3790`), matching Random Forest (`0.8891`, $p = 0.600$) and HistGradientBoosting (`0.8812`, $p = 0.358$) with superior transparency.
3. **Component 3 — Continuous Multidimensional Phenomapping (`N = 7,061`: `4,533` dev / `2,528` eval):**
   - Oriented Maximum-Likelihood EFA with Varimax rotation yields **4 stable continuous dimensions** exceeding Horn parallel p95 (`λ₁..₄ = 5.429, 1.389, 1.267, 1.162`), achieving Tucker congruence $\phi \ge 0.9771$ (bootstrap) and `0.9872` (temporal). Discrete clustering is empirically unsupported (Hopkins `0.6013`, silhouette `0.3717`, ARI `0.5893`).

**Strict Cross-Model Independence Rule:** Calibrated LVEF from Component 1 is **never** automatically fed into Component 2 or Component 3; Components 2 and 3 operate independently on recorded primary LVEF.

---

## Quick Start & Verification

```bash
# Install exact locked workspace dependencies
pnpm install --frozen-lockfile

# Run local development server for the bilingual Research Platform
pnpm dev

# Execute full verification suite (typecheck, unit + integration tests, Python parity, build, security check)
pnpm verify:all
```

> Note: Running `pnpm test:parity` compares the TypeScript engine directly against the locked `.joblib` binaries when executed in the authorized local research environment, or automatically validates against the committed verified parity fixtures when `.joblib` binaries are intentionally absent (e.g., GitHub Actions CI).

---

## Documentation Index

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Monorepo architecture, shared engine, and Research Platform vs Workstation separation
- [`docs/METHODOLOGY_IMPLEMENTATION.md`](./docs/METHODOLOGY_IMPLEMENTATION.md) — Mathematical formulas, 17-segment conventions, and numerical parity proof
- [`docs/RELEASE_GOVERNANCE.md`](./docs/RELEASE_GOVERNANCE.md) — Unresolved licensing, privacy boundaries, clinical adjudication status, and release gates
- [`docs/USER_GUIDE.md`](./docs/USER_GUIDE.md) — Guide for doctoral examiners, reviewers, and researchers using the Research Platform
- [`docs/DEVELOPER_GUIDE.md`](./docs/DEVELOPER_GUIDE.md) — Build, test, security check, and GitHub Pages deployment guide
- [`apps/research-workstation/ARCHITECTURE.md`](./apps/research-workstation/ARCHITECTURE.md) — Future Workstation architectural contracts (not operational)
