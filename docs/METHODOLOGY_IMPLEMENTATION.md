# Methodology Implementation & Numerical Parity Specification

## 1. Authoritative Computational Baseline

All model implementations derive exclusively from locked baseline **`FENOTIPE-LOCKED-v3.0-2026-12-26`**. Rounded values printed in dissertation tables are **never** used for inference. Full IEEE-754 double-precision weights, intercepts, training-fold medians, scalers, and oriented factor scoring matrices were extracted directly from the locked `.joblib` models via [`scripts/extract_locked_v3_artifacts.py`](../scripts/extract_locked_v3_artifacts.py) and audited in [`models/manifests/fenotipe-v3-model-manifest.json`](../models/manifests/fenotipe-v3-model-manifest.json).

## 2. Shared Derived Variables & Anatomical Conventions

- **17-Segment Wall Motion Scoring (AHA/ASE):** Scores range from `1` (normal/hyperkinetic) through `2` (hypokinetic), `3` (akinetic), to `4` (dyskinetic/aneurysmal).
- **WMSI:** Computed as $\text{WMSI} = \frac{1}{M}\sum_{j=1}^{M} s_j$ strictly when $M \ge 12$ valid segments are available; otherwise `null`.
- **Spatial Wall-Motion Dispersion (MC-01 Population-SD Convention):** Computed with denominator $M$ (not $M - 1$), matching the locked V3 pipeline (`np.std(..., ddof=0)`):
  $$\sigma_{\text{seg}} = \sqrt{\frac{1}{M}\sum_{j=1}^{M}(s_j - \text{WMSI})^2}$$
- **Regional Anatomical Proxies:**
  - Posteromedial papillary-bearing segments (`pm_papillary_proxy_score`): mean of available segments `{4, 5, 10, 11}`.
  - Anterolateral papillary-bearing segments (`al_papillary_proxy_score`): mean of available segments `{1, 6, 7, 12}`.
  - Level means: Basal (`1–6`), Mid-ventricular (`7–12`), Apical (`13–17`).
- **LV Geometry:** $\text{RWT} = (2 \times \text{LVPWd}) / \text{LVIDd}$; LV Mass via Devereux ASE formula indexed to Mosteller BSA ($\text{LVMI}$).

## 3. Component-by-Component Mathematical Implementation

### Component 1 — LVEF Measurement Calibration & `< 40%` Classifier
- **Eligibility:** Adult ($\ge 18$ yr) with valid `lvef_teich_pct_clean` in `[5, 95]%`.
- **Pipeline:** 14-feature vector (`lvef_teich_pct_clean`, `age_years`, `sex_M`, `lvidd_mm_clean`, `lvids_mm_clean`, `ivsd_mm_clean`, `lvpwd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `wmsi_17seg`, `wmsi_basal`, `wmsi_mid`, `wmsi_apical`, `rwma_basal_plax_pair`) → locked development median imputation (explicitly flagged) → Z-score standardization $(x_i - \mu_i)/\sigma_i$:
  - **Ridge Calibration ($\alpha = 1.0$):** $\widehat{\text{LVEF}}_{\text{cal}} = \beta_0 + \sum_{i=1}^{14}\beta_i z_i$.
  - **Companion Classifier ($C = 3.0$):** $P(\text{LVEF}_{\text{Biplane}} < 40\%) = \sigma(\gamma_0 + \sum_{i=1}^{14}\gamma_i z_i)$, classified positive at locked development Youden threshold `0.5162`.

### Component 2 — Multidomain Cross-Sectional MR (`>= 3`) Characterization
- **Eligibility:** Adult without documented RHD or primary/organic mitral valve pathology. Uses recorded `lvef_primary_pct` (never calibrated LVEF from Component 1) and strictly excludes all MR-defining variables.
- **Pipeline:** 19-feature vector (`age_years`, `sex_M`, `lvef_primary_pct`, `wmsi_17seg`, `lvidd_mm_clean`, `lvids_mm_clean`, `ivsd_mm_clean`, `lvpwd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `la_dim_mm_clean`, `la_ao_ratio_clean`, `dx_arrhythmia_af`, `e_a_ratio`, `e_e_prime_ratio`, `dt_ms`, `tr_severity_ord`, `tapse_cm_clean`, `rv_dim_mm_clean`) → locked training-fold median imputation → Z-score standardization → L2 Logistic Regression ($C = 0.03$), classified positive at locked development Youden threshold `0.0458`.

### Component 3 — Oriented EFA Varimax-4 Continuous Phenomapping
- **Eligibility:** **Strict complete-case rule** across all 14 core echocardiographic indicators (`lvef_primary_pct`, `wmsi_17seg`, `wmsi_spatial_dispersion_sd`, `wmsi_pm_posteromedial`, `lvidd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `la_dim_mm_clean`, `e_e_prime_ratio`, `e_a_ratio`, `dt_ms`, `tapse_cm_clean`, `mr_severity_ord`, `tr_severity_ord`). Any missing indicator marks Component 3 ineligible with zero silent imputation.
- **Pipeline:** Standardize complete 14-vector $x_s = (x - \mu)/\sigma$, center by FA training mean $\bar{x}_s$, then apply canonical oriented posterior-mean scoring matrix $W_{\text{oriented}}$ (`perm = [1, 0, 2, 3]`, `sign = [+1, +1, +1, +1]`):
  $$\hat{f} = (x_s - \bar{x}_s) \, W_{\text{oriented}} \in \mathbb{R}^4$$

## 4. Verified Cross-Language Numerical Parity

Direct execution of [`scripts/run_parity_suite.py`](../scripts/run_parity_suite.py) against the locked Python scikit-learn `.joblib` artifacts across 30 synthetic and boundary fixtures (`tests/parity/parity_verification_report.json`):

| Model | Evaluated Cases | Max Absolute Error (TS vs Python) | Threshold / Target | Exact Classification Match | Status |
|---|---:|---:|---:|---:|---|
| Study 1 Ridge LVEF Calibration | 30 | `2.13e-14` pp | `<= 1e-8` | N/A (continuous) | **PASS** |
| Study 1 Companion `LVEF < 40%` | 30 | `2.22e-16` prob | `<= 1e-8` | `30 / 30` (thr `0.5162`) | **PASS** |
| Study 2 Multidomain `MR >= 3` | 29 | `1.67e-16` prob | `<= 1e-8` | `29 / 29` (thr `0.0458`) | **PASS** |
| Study 3 Oriented EFA Varimax-4 | 25 | `4.22e-15` z-score | `<= 1e-8` | N/A (4 continuous axes) | **PASS** |
