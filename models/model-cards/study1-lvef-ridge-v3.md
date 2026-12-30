# Model Card — Component 1 Primary: LVEF Measurement Calibration (Ridge Regression)

## 1. Model Identity & Provenance
- **Model ID:** `study1_lvef_ridge_calibration_v3`
- **Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`
- **Release-Approved Artifact:** `models/release-approved/study1_ridge_f3_v3.json`
- **JSON Artifact SHA-256:** `3770275aee3dcf0c3cd1629eeb5199d99a974c55534e315be5ad4916ff842636`
- **Upstream Locked Source:** `study1_ridge_f3_v3_final.joblib` (SHA-256: `22258590038ae3c348adbb2dcf296a284149e9ff02096bf71b871418db6be8c9`; NOT committed to repository)
- **Research Author:** dr. Sri Murdiati, Sp.JP(K), FIHA, FAsCC — Universitas Syiah Kuala

## 2. Intended Scientific Use & Explicit Boundaries
- **Intended Purpose:** Cross-sectional mathematical calibration of linear Teichholz LVEF measurements toward Biplane Simpson LVEF estimates using routinely acquired LV geometry, global and regional 17-segment wall-motion indices, and basic demographics.
- **Out-of-Scope / Prohibited Use:** Not a clinical diagnostic device; does **not** replace standard Biplane Simpson acquisition or 3D echocardiography; Biplane Simpson itself is a clinical reference comparator with inter-observer variability, not an error-free biological ground truth.
- **Cross-Model Rule:** Calibrated LVEF output is **never** automatically fed into Component 2 or Component 3.

## 3. Specification & Preprocessing
- **Algorithm:** Standardized L2-regularized linear regression (Ridge, $\alpha = 1.0$) with training-fold median imputation and Z-score standardization.
- **Exact Input Features (14):** `lvef_teich_pct_clean`, `age_years`, `sex_M`, `lvidd_mm_clean`, `lvids_mm_clean`, `ivsd_mm_clean`, `lvpwd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `wmsi_17seg`, `wmsi_basal`, `wmsi_mid`, `wmsi_apical`, `rwma_basal_plax_pair`.
- **Eligibility:** Adult examination ($\text{age} \ge 18$ years) with valid `lvef_teich_pct_clean` in $[5, 95]\%$. Missing optional predictors are explicitly flagged and imputed via locked development-set medians.

## 4. Verified Evaluation Performance (Temporal Evaluation Set, $n = 1,624$)
- **Baseline Raw Teichholz vs Biplane:** MAE `3.63` percentage points (`3.6267`, 95% CI `[3.48, 3.78]`), RMSE `4.79` (`4.7946`), $R^2 = 0.7993$, bias `+1.60 pp`, Bland–Altman LoA width `17.73 pp`, 3-band clinical reclassification `18.17%`, Universal 2021 reclassification `20.50%`.
- **Calibrated Ridge Model:** MAE **`2.84` percentage points** (`2.8419`, 95% CI `[2.70, 2.97]`, $\Delta = -0.78\text{ pp}$, 95% CI reduction `[0.68, 0.90]`, `0/1,000` opposite-tail bootstrap resamples, empirical resolution `0.002`), RMSE **`3.98`** (`3.9777`), $R^2 = \mathbf{0.8619}$, bias **`-0.10 pp`**, Bland–Altman LoA width **`15.59 pp`** (`-7.90` to `+7.69`), 3-band reclassification **`15.21%`**, Universal 2021 reclassification **`16.75%`**.
- **Genuinely New Database Patients ($n = 1,559$):** MAE `3.57` → **`2.79` pp** (`2.7891`), $R^2$ `0.8267` → **`0.8821`**.
- **Selection-Bias Sensitivity (IPW):** Untrimmed effective sample size `ESS = 236.7`.

## 5. Parity & Limitations
- **TS vs Python Locked Joblib Parity:** Max absolute error `2.13e-14` percentage points across 30 synthetic/boundary fixtures (`PASS`).
- **Key Limitations:** Single-center retrospective cohort (2015–2025); non-random Biplane acquisition; no external multicenter validation; residual LoA width (`15.59 pp`) precludes substituting calibrated estimates for direct 2D Biplane acquisition when clinically required.
