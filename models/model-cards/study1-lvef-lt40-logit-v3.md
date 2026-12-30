# Model Card — Component 1 Companion: LVEF < 40% Probability Classifier (L2 Logistic Regression)

## 1. Model Identity & Provenance
- **Model ID:** `study1_lvef_lt40_logit_l2_v3`
- **Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`
- **Release-Approved Artifact:** `models/release-approved/study1_logit_f3_lt40_v3.json`
- **JSON Artifact SHA-256:** `496dcc54ef3f3902189f8bd583b0c3bb3ceb211a3185559a4635284d045b47d6`
- **Upstream Locked Source:** `study1_logit_f3_lt40_v3_final.joblib` (SHA-256: `007d2041947b99d58a1b5cfd596768bf713df781fc042f3a5baf34cedcda8a86`; NOT committed to repository)

## 2. Intended Scientific Use & Explicit Boundaries
- **Intended Purpose:** Companion binary probability model estimating the probability that Biplane Simpson LVEF is below the `< 40%` reduced-ejection-fraction cutoff, given the identical 14-feature geometry and wall-motion specification as Component 1 Ridge calibration.
- **Threshold Governance:** Fixed development-set out-of-fold Youden threshold `0.5162` (never tuned on the temporal evaluation set).
- **Important Clinical Clarification:** An echocardiographic category of `LVEF < 40%` does **not** by itself constitute a clinical diagnosis of heart failure with reduced ejection fraction (HFrEF), which requires clinical signs, symptoms, and comprehensive physician evaluation.

## 3. Specification
- **Algorithm:** Standardized L2-penalized Logistic Regression (`C = 3.0`) with locked training-fold median imputation and Z-score standardization.
- **Exact Input Features (14):** `lvef_teich_pct_clean`, `age_years`, `sex_M`, `lvidd_mm_clean`, `lvids_mm_clean`, `ivsd_mm_clean`, `lvpwd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `wmsi_17seg`, `wmsi_basal`, `wmsi_mid`, `wmsi_apical`, `rwma_basal_plax_pair`.

## 4. Verified Evaluation Performance (Temporal Evaluation Set, $n = 1,624$)
- **AUROC:** `0.9803`
- **AUPRC:** `0.9778`
- **Brier Score:** `0.0552` (ECE `0.0393`)
- **Calibration:** Intercept `-0.3585`, Slope `1.2927`
- **Fixed-Threshold (`0.5162`) Performance:** Sensitivity `91.70%`, Specificity `93.01%`, PPV `91.32%`, NPV `93.32%`.

## 5. Parity & Limitations
- **TS vs Python Locked Joblib Parity:** Max absolute probability difference `2.22e-16`; exact fixed-threshold classification agreement `30/30` (`PASS`).
- **Key Limitations:** Single-center retrospective cohort; shares Biplane acquisition selection bias with Component 1 Ridge; unvalidated externally.
