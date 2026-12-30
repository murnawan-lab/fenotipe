# Model Card — Component 2: Multidomain Cross-Sectional Mitral Regurgitation (MR >= 3) Characterization

## 1. Model Identity & Provenance
- **Model ID:** `study2_mr_ge3_multidomain_logit_l2_v3`
- **Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`
- **Release-Approved Artifact:** `models/release-approved/study2_b5_logit_l2_v3.json`
- **JSON Artifact SHA-256:** `7e53e55a3a5ae9f4d9836703b6db7b644faf725d957938d0c255080b42824700`
- **Upstream Locked Source:** `study2_b5_logit_l2_v3_final.joblib` (SHA-256: `488338e0ca1fe8c035a19b4730bb81ff712ffbd87d449ca2ad226ed0199966d8`; NOT committed to repository)

## 2. Intended Scientific Use & Explicit Boundaries
- **Intended Purpose:** Cross-sectional multidimensional characterization of documented significant mitral regurgitation ($\text{MR} \ge 3$, moderate-to-severe or severe) in adult examinations after excluding documented rheumatic heart disease (RHD) and primary/organic valvular pathology, using 19 non-MR-defining structural, hemodynamic, right-heart, and global wall-motion parameters.
- **Zero-Leakage Guarantee:** Explicitly excludes all MR-defining Doppler or quantitative variables (`mr_severity_ord`, `eroa`, `rvol`, regurgitant jet descriptors).
- **Strict Non-Causal & Non-Prognostic Framing:** Cross-sectional characterization only — **not** future MR prediction, **not** causal mechanistic inference, **not** direct measurement of papillary muscle contractility, and **not** confirmation of pure functional/secondary MR etiology.

## 3. Specification
- **Algorithm:** Standardized L2-penalized Logistic Regression (`C = 0.03`), selected over Random Forest (`AUROC 0.8891`, $p = 0.600$) and HistGradientBoosting (`AUROC 0.8812`, $p = 0.358$) for parsimony, calibration, and full interpretability without statistically meaningful loss of discrimination.
- **Fixed Operating Threshold:** Development out-of-fold Youden threshold `0.0458`.
- **Exact Input Features (19):** `age_years`, `sex_M`, `lvef_primary_pct`, `wmsi_17seg`, `lvidd_mm_clean`, `lvids_mm_clean`, `ivsd_mm_clean`, `lvpwd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `la_dim_mm_clean`, `la_ao_ratio_clean`, `dx_arrhythmia_af`, `e_a_ratio`, `e_e_prime_ratio`, `dt_ms`, `tr_severity_ord`, `tapse_cm_clean`, `rv_dim_mm_clean`.

## 4. Verified Evaluation Performance (Temporal Evaluation Set, $n = 2,900$, `199` MR $\ge 3$ = `6.86%`)
- **4-Global Baseline (`B0_Global` L2):** AUROC `0.7539`, AUPRC `0.1989`, Brier `0.0593`.
- **Multidomain Model (`B5_Full_NoReg17` L2):** AUROC **`0.8863`** (95% CI `[0.8650, 0.9058]`, $\Delta = +0.1324$, 95% CI `[0.1022, 0.1640]`, `0/1,000` opposite-tail bootstrap resamples, empirical resolution `0.002`), AUPRC **`0.3790`** (95% CI `[0.3138, 0.4536]`), Brier score **`0.0518`**, ECE `0.0162`, calibration intercept `0.1753`, slope `1.0590`, sensitivity `86.43%`, specificity `73.94%`.
- **Regional Findings:** Mid-inferior segment 10 adjusted OR `1.462` ($q = 0.0166$); posteromedial proxy adjusted OR `1.450` ($q = 0.0504$, borderline).
- **Negative / Sensitivity Evidence:** Proportional odds assumption violated in 5/9 covariates (LVEF and LA Wald $p < 0.0001$). Adding all 17 individual regional segments (`B6`, 40 features) did not improve discrimination over `B5` (`AUROC 0.8812` vs `0.8863`, $\Delta = -0.0051$, bootstrap 95% CI `[-0.0105, +0.0010]`, $p = 0.114$); diagnosis-only AF sensitivity (`B5_DxOnlyAF_NoKes` vs `B5`) showed `p = 0.390`. Quantitative PISA-vs-ordinal discordance was evaluated across `n = 1,739` EROA records (`Spearman ρ = 0.7554`; `83/563` with EROA $\ge 0.20\text{ cm}^2$ graded `< MR 3`) and `n = 1,497` regurgitant-volume records (`Spearman ρ = 0.7233`; adjusted PISA regressions `n = 1,727` and `n = 1,489`); the deferred `n = 229` blinded cardiologist adjudication sample includes `20` discordant PISA examinations.

## 5. Parity & Limitations
- **TS vs Python Locked Joblib Parity:** Max absolute probability difference `1.67e-16`; exact fixed-threshold classification agreement `29/29` (`PASS`).
- **Key Limitations:** Retrospective single-center cohort; semi-quantitative clinical text MR grading; blinded cardiologist adjudication of the $n = 229$ stratified verification sample remains pending.
