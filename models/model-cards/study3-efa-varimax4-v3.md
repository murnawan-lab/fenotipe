# Model Card — Component 3: Continuous Multidimensional Echocardiographic Phenomapping (Oriented EFA Varimax-4)

## 1. Model Identity & Provenance
- **Model ID:** `study3_oriented_efa_varimax4_v3`
- **Baseline:** `FENOTIPE-LOCKED-v3.0-2026-12-26`
- **Release-Approved Artifact:** `models/release-approved/study3_oriented_efa_varimax4_v3.json`
- **JSON Artifact SHA-256:** `b1c3f4e85990d109a3e15b61df8fd6d1aeb64e6bac56a791ef2c174ffca4ff20`
- **Upstream Locked Source:** `study3_oriented_efa_varimax4_v3_final.joblib` (SHA-256: `87270ecc715492099d7fc322a14c24c6df0feb4f213d1e87696f20918339e902`; NOT committed to repository)

## 2. Intended Scientific Use & Explicit Boundaries
- **Intended Purpose:** Derive four reproducible, orthogonal, clinically interpretable continuous latent dimensions of cardiac structure and function from 14 routine echocardiographic indicators, rather than forcing arbitrary discrete patient clusters where data geometry is continuous.
- **Strict Complete-Case Rule:** Requires valid, non-missing values across **all 14 indicators** (including WMSI computed from $\ge 12$ valid segments and explicitly documented MR and TR grades). Zero silent imputation is performed.
- **Label-Incorporation Transparency:** Because `mr_severity_ord` and `tr_severity_ord` are observed inputs to the 14-variable factor model, high correlation between Factor 4 and valvular endpoints reflects structural representation rather than leakage-free external prediction.

## 3. Specification & Authoritative Factor Orientation
- **Algorithm:** Maximum-likelihood Exploratory Factor Analysis (`n_factors = 4`) with orthogonal Varimax rotation, canonical permutation `perm = [1, 0, 2, 3]`, and sign orientation `sign = [+1, +1, +1, +1]`.
- **Exact Input Features (14):** `lvef_primary_pct`, `wmsi_17seg`, `wmsi_spatial_dispersion_sd`, `wmsi_pm_posteromedial`, `lvidd_mm_clean`, `lvmi_g_m2_clean`, `rwt_clean`, `la_dim_mm_clean`, `e_e_prime_ratio`, `e_a_ratio`, `dt_ms`, `tapse_cm_clean`, `mr_severity_ord`, `tr_severity_ord`.
- **Scoring Formula:** Exact posterior-mean factor scoring matrix $W_{\text{oriented}}$ applied to centered standardized 14-indicator vector $(x_s - \bar{x}_s)$, yielding $\hat{f} = (x_s - \bar{x}_s) \, W_{\text{oriented}}$.
- **Four Authoritative Oriented Latent Dimensions:**
  1. **Factor 1 — LV Systolic Function & Regional Wall-Motion Axis (`Systolic_RWMA`)**
  2. **Factor 2 — LV Dilatation & Eccentric Mass Axis (`LV_Dilation_Mass`)**
  3. **Factor 3 — LV Concentric Remodeling Axis (`Concentric_Remodeling`)**
  4. **Factor 4 — Valvular & Filling-Pressure Congestion Axis (`Valve_FillingPressure`)**

## 4. Verified Structural & Reproducibility Evidence ($N = 7,061$: `4,533` dev / `2,528` eval)
- **Factor Retention:** Exactly 4 eigenvalues (`5.4294`, `1.3891`, `1.2670`, `1.1615`) exceed the Horn parallel analysis 95th percentile (`1.0594` at $k=4$); 5th eigenvalue (`0.9033`) falls below threshold (`1.0454`).
- **Stability (Tucker Congruence $\phi$):** Bootstrap mean $\phi = 0.9981$ (worst minimum `0.9771`); internal split minimum `0.9837`; temporal evaluation minimum `0.9872` (factors `[0.9985, 0.9964, 0.9931, 0.9872]`).
- **Discrete Clustering Rejection:** Gaussian-null Hopkins `0.6013`, best silhouette `0.3717`, bootstrap ARI `0.5893` — empirically demonstrating a continuous multidimensional phenotypic space rather than crisp discrete clusters.

## 5. Parity & Limitations
- **TS vs Python Locked Joblib Parity:** Max absolute factor-score difference `4.22e-15` across 25 complete synthetic/boundary fixtures (`PASS`).
- **Key Limitations:** Single-center retrospective cohort; complete-case requirement restricts scoring when WMSI or valvular grading is undocumented; no longitudinal survival or hard clinical outcome linkage in the current baseline.
