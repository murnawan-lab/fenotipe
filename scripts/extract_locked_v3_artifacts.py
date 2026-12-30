#!/usr/bin/env python3
"""
FENOTIPE Research Platform — Authoritative Locked V3 Artifact & Aggregate Evidence Extractor.
Reads ONLY from the locked local computational baseline (FENOTIPE-LOCKED-v3.0-2026-12-26) and
exports strictly disclosure-safe aggregate evidence + full-precision locked model parameters.
NEVER exports patient-level rows, identifiers, clinical narratives, or individual scatter coordinates.
"""
import os, sys, csv, json, math, shutil, hashlib
import numpy as np
import pandas as pd
import joblib
from sklearn.metrics import roc_curve, precision_recall_curve

sys.path.insert(0, "/home/antigravity/fenotipe_pipeline")

REPO = "/home/antigravity/murnawan-lab/fenotipe-research"
MDIR = "/home/antigravity/fenotipe_active_output/04_RESULTS/final_models_v3"
RDIR = "/home/antigravity/fenotipe_active_output/04_RESULTS"
TDIR = os.path.join(RDIR, "eda_tables")
PDIR = "/home/antigravity/fenotipe_active_output/02_PROCESSED_DATA"
DIS_DIR = "/home/antigravity/fenotipe_active_output/05_DISSERTATION_PUBLICATION/DISERTASI"
SCRATCH_BASE = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/0e904ccb-aabd-4d40-bad9-d3cb9b46dfed/scratch"
FIG_SRC = os.path.join(SCRATCH_BASE, "dissertation_final_figs", "png")

def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for ch in iter(lambda: f.read(65536), b""):
            h.update(ch)
    return h.hexdigest()

def to_py(obj):
    if isinstance(obj, (np.floating, float)):
        v = float(obj)
        return None if (math.isnan(v) or math.isinf(v)) else v
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, np.ndarray):
        return [to_py(x) for x in obj.tolist()]
    if isinstance(obj, dict):
        return {k: to_py(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [to_py(x) for x in obj]
    return obj

def read_csv_records(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

# ==============================================================================
# 1. FULL-PRECISION LOCKED MODEL EXTRACTION
# ==============================================================================
s1_spec = json.load(open(os.path.join(MDIR, "study1_model_spec_v3.json")))
s2_spec = json.load(open(os.path.join(MDIR, "study2_model_spec_v3.json")))
s3_spec = json.load(open(os.path.join(MDIR, "study3_model_spec_v3.json")))

s1_ridge_path = os.path.join(MDIR, "study1_ridge_f3_v3_final.joblib")
s1_logit_path = os.path.join(MDIR, "study1_logit_f3_lt40_v3_final.joblib")
s2_logit_path = os.path.join(MDIR, "study2_b5_logit_l2_v3_final.joblib")
s3_efa_path = os.path.join(MDIR, "study3_oriented_efa_varimax4_v3_final.joblib")

s1_ridge = joblib.load(s1_ridge_path)
s1_logit = joblib.load(s1_logit_path)
s2_logit = joblib.load(s2_logit_path)
s3_efa = joblib.load(s3_efa_path)

# Verify resolved Ridge alpha directly from fitted estimator!
assert float(s1_ridge.named_steps["m"].alpha) == 1.0, f"Unexpected alpha: {s1_ridge.named_steps['m'].alpha}"
assert float(s1_logit.named_steps["m"].C) == 3.0
assert float(s2_logit.named_steps["m"].C) == 0.03

def extract_linear_pipeline(pipe, features, model_id, model_type, source_path, extra):
    imp = pipe.named_steps["imp"]
    sc = pipe.named_steps["sc"]
    m = pipe.named_steps["m"]
    coef = m.coef_.ravel()
    intercept = float(np.ravel(m.intercept_)[0])
    return to_py({
        "model_id": model_id,
        "model_type": model_type,
        "baseline_version": "FENOTIPE-LOCKED-v3.0-2026-12-26",
        "source_artifact": os.path.basename(source_path),
        "source_artifact_sha256": sha256_file(source_path),
        "features": features,
        "imputer_strategy": imp.strategy,
        "imputer_statistics": imp.statistics_,
        "scaler_mean": sc.mean_,
        "scaler_scale": sc.scale_,
        "coefficients": coef,
        "intercept": intercept,
        **extra,
    })

art_s1_ridge = extract_linear_pipeline(
    s1_ridge, s1_spec["features"], "study1_lvef_ridge_calibration_v3", "ridge_regression",
    s1_ridge_path, {"alpha": float(s1_ridge.named_steps["m"].alpha), "output_unit": "%"}
)
art_s1_logit = extract_linear_pipeline(
    s1_logit, s1_spec["features"], "study1_lvef_lt40_logit_l2_v3", "logistic_regression_l2",
    s1_logit_path, {"C": float(s1_logit.named_steps["m"].C), "threshold": float(s1_spec["fixed_dev_oof_threshold_lt40"]), "target": "lvef_biplane_pct_lt_40"}
)
art_s2_logit = extract_linear_pipeline(
    s2_logit, s2_spec["features_b5"], "study2_mr_ge3_multidomain_logit_l2_v3", "logistic_regression_l2",
    s2_logit_path, {"C": float(s2_logit.named_steps["m"].C), "threshold": float(s2_spec["fixed_dev_oof_threshold_b5_l2"]), "target": "mr_grade_ge_3_cross_sectional", "zero_mr_defining_features": True}
)

# Study 3: exact sklearn FactorAnalysis posterior mean + permutation + clinical sign orientation
L0 = s3_efa.fa_.components_.T  # (14, 4) unpermuted loadings
psi = s3_efa.fa_.noise_variance_  # (14,)
fa_mean = s3_efa.fa_.mean_  # (14,)
perm = list(s3_efa.perm_)
sign = [float(x) for x in s3_efa.sign_]

# Compute exact posterior weight matrix W_post = Psi^-1 L0 (I_4 + L0^T Psi^-1 L0)^-1 P S
inv_psi_L0 = L0 / psi[:, None]  # (14, 4)
M = np.eye(L0.shape[1]) + L0.T @ inv_psi_L0  # (4, 4)
W_raw = inv_psi_L0 @ np.linalg.inv(M)  # (14, 4)
W_oriented = W_raw[:, perm] * np.array(sign)[None, :]  # (14, 4)
L_oriented = L0[:, perm] * np.array(sign)[None, :]  # (14, 4)
communalities = np.sum(L_oriented ** 2, axis=1)

# Self-verify exact match against s3_efa.transform on synthetic random matrix!
rng = np.random.default_rng(20261226)
X_chk = s3_efa.scaler_.mean_ + rng.normal(0, 1, size=(25, 14)) * s3_efa.scaler_.scale_
Z_sklearn = s3_efa.transform(X_chk)
Xs_chk = (X_chk - s3_efa.scaler_.mean_) / s3_efa.scaler_.scale_
Z_formula = (Xs_chk - fa_mean) @ W_oriented
max_s3_diff = float(np.max(np.abs(Z_sklearn - Z_formula)))
assert max_s3_diff < 1e-13, f"Study 3 formula mismatch: {max_s3_diff}"
print(f"Study 3 formula self-check max_abs_diff = {max_s3_diff:.3e}")

art_s3_efa = to_py({
    "model_id": "study3_oriented_efa_varimax4_v3",
    "model_type": "oriented_efa_varimax_posterior_mean",
    "baseline_version": "FENOTIPE-LOCKED-v3.0-2026-12-26",
    "source_artifact": os.path.basename(s3_efa_path),
    "source_artifact_sha256": sha256_file(s3_efa_path),
    "features": s3_spec["features_primary_14"],
    "requires_complete_cases": True,
    "scaler_mean": s3_efa.scaler_.mean_,
    "scaler_scale": s3_efa.scaler_.scale_,
    "fa_mean": fa_mean,
    "noise_variance": psi,
    "loadings_raw": L0,
    "loadings_oriented": L_oriented,
    "communalities": communalities,
    "factor_perm": perm,
    "factor_sign": sign,
    "posterior_weights_oriented": W_oriented,
    "anchors": s3_spec["anchors_4"],
    "factor_names": {
        "en": [
            "F1: Systolic Dysfunction & Regional Wall Motion",
            "F2: LV Dilation & Mass Burden",
            "F3: Concentric Remodeling",
            "F4: Valvular Regurgitation & LV Filling",
        ],
        "id": [
            "F1: Disfungsi Sistolik & Gerak Dinding Regional",
            "F2: Dilatasi & Beban Massa Ventrikel Kiri",
            "F3: Remodeling Konsentrik",
            "F4: Regurgitasi Katup & Pengisian Ventrikel Kiri",
        ],
    },
})

# Write release-approved full-precision JSON artifacts
rel_dir = os.path.join(REPO, "models", "release-approved")
for fn, data in [
    ("study1_ridge_f3_v3.json", art_s1_ridge),
    ("study1_logit_f3_lt40_v3.json", art_s1_logit),
    ("study2_b5_logit_l2_v3.json", art_s2_logit),
    ("study3_oriented_efa_varimax4_v3.json", art_s3_efa),
]:
    with open(os.path.join(rel_dir, fn), "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

# Write authoritative model manifest
manifest = {
    "manifest_version": "1.0.0",
    "baseline_version": "FENOTIPE-LOCKED-v3.0-2026-12-26",
    "dissertation_title_id": "Pengembangan Pendekatan Multidimensional Berbantuan Machine Learning untuk Karakterisasi Struktur dan Fungsi Jantung Berdasarkan Data Ekokardiografi",
    "dissertation_title_en": "Development of a Machine Learning-Assisted Multidimensional Approach for Characterizing Cardiac Structure and Function Using Echocardiographic Data",
    "promovendus": "dr. Sri Murdiati, Sp.JP(K), FIHA, FAsCC",
    "institution": "Department of Cardiology and Vascular Medicine, Faculty of Medicine, Universitas Syiah Kuala, Banda Aceh, Indonesia",
    "research_use_limitation": "For research and educational use only. Not intended for clinical diagnosis, treatment decisions, or replacement of standard echocardiographic assessment.",
    "cross_model_independence_rule": "Calibrated LVEF from Component 1 is NEVER automatically fed into Component 2 or Component 3; Component 2 and Component 3 consume recorded lvef_primary_pct independently.",
    "models": [
        {
            "id": art_s1_ridge["model_id"],
            "component": 1,
            "file": "models/release-approved/study1_ridge_f3_v3.json",
            "sha256": sha256_file(os.path.join(rel_dir, "study1_ridge_f3_v3.json")),
            "source_joblib": art_s1_ridge["source_artifact"],
            "source_joblib_sha256": art_s1_ridge["source_artifact_sha256"],
            "n_features": len(art_s1_ridge["features"]),
            "verified_hyperparameters": {"alpha": 1.0},
            "eligibility": "Requires adult age >=18 years and valid lvef_teich_pct_clean (5–95%); optional predictors imputed strictly via locked training-fold medians."
        },
        {
            "id": art_s1_logit["model_id"],
            "component": 1,
            "file": "models/release-approved/study1_logit_f3_lt40_v3.json",
            "sha256": sha256_file(os.path.join(rel_dir, "study1_logit_f3_lt40_v3.json")),
            "source_joblib": art_s1_logit["source_artifact"],
            "source_joblib_sha256": art_s1_logit["source_artifact_sha256"],
            "n_features": len(art_s1_logit["features"]),
            "verified_hyperparameters": {"C": 3.0, "dev_oof_youden_threshold": 0.5162},
            "eligibility": "Same eligibility as Component 1 Ridge calibration."
        },
        {
            "id": art_s2_logit["model_id"],
            "component": 2,
            "file": "models/release-approved/study2_b5_logit_l2_v3.json",
            "sha256": sha256_file(os.path.join(rel_dir, "study2_b5_logit_l2_v3.json")),
            "source_joblib": art_s2_logit["source_artifact"],
            "source_joblib_sha256": art_s2_logit["source_artifact_sha256"],
            "n_features": len(art_s2_logit["features"]),
            "verified_hyperparameters": {"C": 0.03, "dev_oof_youden_threshold": 0.0458},
            "eligibility": "Cross-sectional characterization for adult examinations without documented RHD or primary/organic valvular diagnosis; zero MR-defining predictors; missing optional covariates imputed via locked medians."
        },
        {
            "id": art_s3_efa["model_id"],
            "component": 3,
            "file": "models/release-approved/study3_oriented_efa_varimax4_v3.json",
            "sha256": sha256_file(os.path.join(rel_dir, "study3_oriented_efa_varimax4_v3.json")),
            "source_joblib": art_s3_efa["source_artifact"],
            "source_joblib_sha256": art_s3_efa["source_artifact_sha256"],
            "n_features": len(art_s3_efa["features"]),
            "verified_hyperparameters": {"n_factors": 4, "rotation": "varimax", "perm": [1, 0, 2, 3], "sign": [1.0, 1.0, 1.0, 1.0]},
            "eligibility": "Strictly requires complete values across all 14 core echocardiographic indicators (including WMSI >= 12 valid segments and known MR & TR grades); zero silent imputation."
        }
    ]
}
with open(os.path.join(REPO, "models", "manifests", "fenotipe-v3-model-manifest.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)

# ==============================================================================
# 2. DISCLOSURE-SAFE AGGREGATE DATASET & COHORT OVERLAP COUNTS
# ==============================================================================
m_ex = pd.read_csv(os.path.join(PDIR, "master_l2_examinations_v3_locked.csv"), low_memory=False)
m_pt = pd.read_csv(os.path.join(PDIR, "master_l2_patients_v3_locked.csv"), low_memory=False)
s1_df = pd.read_csv(os.path.join(PDIR, "study1_lvef_calibration_v3_locked.csv"), low_memory=False)
s2_df = pd.read_csv(os.path.join(PDIR, "study2_mr_characterization_v3_locked.csv"), low_memory=False)
s3_df = pd.read_csv(os.path.join(PDIR, "study3_continuous_phenomapping_v3_locked.csv"), low_memory=False)

# Annual examination counts
yr_counts = m_ex["exam_year"].value_counts(dropna=False).to_dict()
annual_volume = [
    {"year": int(y), "count": int(yr_counts.get(y, 0))}
    for y in range(2019, 2027)
]
invalid_date_count = int(m_ex["exam_year"].isna().sum())

# Patient-entity linkage tiers (strictly distinguishing 11,596 total entities vs confirmed linked!)
tier_ex = m_ex["analytical_linkage_tier"].value_counts().to_dict()
tier_pt = m_pt["analytical_linkage_tier"].value_counts().to_dict() if "analytical_linkage_tier" in m_pt.columns else {}
multi_exam_pt = int((m_pt["total_visits"] > 1).sum()) if "total_visits" in m_pt.columns else None

# WMSI 17-segment completeness distribution
seg_bands = m_ex["wmsi_completeness_band"].value_counts().to_dict()

# Valve documentation status (6 valves)
valve_docs = []
for v_code, v_col, v_label_en, v_label_id in [
    ("MR", "mr_documentation_status", "Mitral Regurgitation (MR)", "Regurgitasi Mitral (MR)"),
    ("TR", "tr_documentation_status", "Tricuspid Regurgitation (TR)", "Regurgitasi Trikuspid (TR)"),
    ("PR", "pr_documentation_status", "Pulmonary Regurgitation (PR)", "Regurgitasi Pulmonal (PR)"),
    ("MS", "ms_documentation_status", "Mitral Stenosis (MS)", "Stenosis Mitral (MS)"),
    ("AR", "ar_documentation_status", "Aortic Regurgitation (AR)", "Regurgitasi Aorta (AR)"),
    ("AS", "as_documentation_status", "Aortic Stenosis (AS)", "Stenosis Aorta (AS)"),
]:
    vc = m_ex[v_col].value_counts(dropna=False).to_dict()
    total = len(m_ex)
    exp_abs = int(vc.get("EXPLICIT_ABSENT", 0))
    pos_grd = int(vc.get("GRADED_POSITIVE", 0))
    unspec = int(vc.get("NONBLANK_UNSPECIFIED", 0))
    blank = int(vc.get("BLANK_FIELD", 0))
    ungraded = int(vc.get("PRESENT_UNGRADED", 0))
    conflict = int(vc.get("CONFLICTING_DOC", 0))
    known_total = exp_abs + pos_grd
    unknown_total = unspec + blank + ungraded + conflict
    assert known_total + unknown_total == total, f"Valve {v_code} status sum mismatch: {known_total}+{unknown_total}!={total} ({vc})"
    valve_docs.append({
        "valve": v_code,
        "label_en": v_label_en,
        "label_id": v_label_id,
        "total": total,
        "known_total": known_total,
        "known_pct": round(known_total * 100.0 / total, 2),
        "explicit_absent": exp_abs,
        "documented_grade": pos_grd,
        "unspecified": unspec,
        "blank": blank,
        "present_ungraded": ungraded,
        "conflict": conflict,
        "strict_missing_total": unknown_total,
        "strict_missing_pct": round(unknown_total * 100.0 / total, 2),
    })

# Cohort overlap (using non-identifiable pseudonymized examination IDs -> aggregate set cardinalities ONLY!)
id_col = "Research_Exam_ID" if "Research_Exam_ID" in s1_df.columns else s1_df.columns[0]
set1 = set(s1_df[id_col].dropna())
set2 = set(s2_df[id_col].dropna())
set3 = set(s3_df[id_col].dropna())
cohort_overlap = {
    "c1_total": len(set1),
    "c2_total": len(set2),
    "c3_total": len(set3),
    "union_total": len(set1 | set2 | set3),
    "only_c1": len(set1 - set2 - set3),
    "only_c2": len(set2 - set1 - set3),
    "only_c3": len(set3 - set1 - set2),
    "c1_and_c2_only": len((set1 & set2) - set3),
    "c1_and_c3_only": len((set1 & set3) - set2),
    "c2_and_c3_only": len((set2 & set3) - set1),
    "all_three": len(set1 & set2 & set3),
}

# Variable missingness summary on adult TIER1 non-duplicate examinations
adult_t1 = m_ex[(m_ex["analytical_linkage_tier"] == "TIER1_RM_MATCH") & (m_ex["age_years"] >= 18) & (m_ex["same_day_exact_clinical_dup_flag"] == 0)] if "same_day_exact_clinical_dup_flag" in m_ex.columns else m_ex
var_missingness = []
for col, label in [
    ("lvef_teich_pct_clean", "LVEF Teichholz (%)"),
    ("lvef_biplane_pct_clean", "LVEF Biplane Simpson (%)"),
    ("wmsi_17seg", "WMSI 17 Segments (M>=12)"),
    ("lvidd_mm_clean", "LVIDd (mm)"),
    ("lvids_mm_clean", "LVIDs (mm)"),
    ("ivsd_mm_clean", "IVSd (mm)"),
    ("lvpwd_mm_clean", "LVPWd (mm)"),
    ("lvmi_g_m2_clean", "LVMI (g/m²)"),
    ("rwt_clean", "RWT (ratio)"),
    ("la_dim_mm_clean", "LA Dimension (mm)"),
    ("la_ao_ratio_clean", "LA/Ao Ratio"),
    ("e_a_ratio", "Mitral E/A Ratio"),
    ("e_e_prime_ratio", "E/e' Ratio"),
    ("dt_ms", "Deceleration Time (ms)"),
    ("tapse_cm_clean", "TAPSE (cm)"),
    ("rv_dim_mm_clean", "RV Basal Dimension (mm)"),
    ("mr_severity_ord", "MR Severity (strict)"),
    ("tr_severity_ord", "TR Severity (strict)"),
]:
    if col in m_ex.columns:
        n_obs = int(m_ex[col].notna().sum())
        var_missingness.append({
            "variable": col,
            "label": label,
            "available_n": n_obs,
            "missing_n": int(len(m_ex) - n_obs),
            "available_pct": round(n_obs * 100.0 / len(m_ex), 2),
        })

dataset_agg = to_py({
    "source_archive": "Hospital Echocardiography Database (RSUDZA, Banda Aceh; 16 Aug 2019 – 9 Sep 2026)",
    "source_tables": 19,
    "source_columns": 367,
    "total_examinations": int(len(m_ex)),
    "valid_dates": int(len(m_ex) - invalid_date_count),
    "invalid_dates": invalid_date_count,
    "total_patient_entities": int(len(m_pt)),
    "linkage_tiers_examinations": tier_ex,
    "linkage_tiers_entities": tier_pt,
    "multi_exam_entities": multi_exam_pt,
    "patient_entity_disclosure": "The 11,596 total patient entities comprise confirmed medical-record-linked entities (Tier 1) plus provisional name/fallback entities (Tier 2) and unlinked single-record entities lacking reliable identifiers (Tier 3). They must NOT be described as 11,596 confirmed unique linked patients.",
    "annual_volume": annual_volume,
    "wmsi_completeness_bands": seg_bands,
    "valve_documentation": valve_docs,
    "cohort_overlap": cohort_overlap,
    "variable_completeness": var_missingness,
})

# ==============================================================================
# 3. DISCLOSURE-SAFE BINNED AGGREGATE ROC / PR / CALIBRATION CURVES (STUDY 1 & 2)
#    (Binned aggregate operating points only — ZERO individual patient records!)
# ==============================================================================
def binned_roc(y_true, y_score, n_pts=41):
    fpr, tpr, _ = roc_curve(y_true, y_score)
    grid = np.linspace(0.0, 1.0, n_pts)
    tpr_interp = np.interp(grid, fpr, tpr)
    tpr_interp[0] = 0.0
    tpr_interp[-1] = 1.0
    return [{"fpr": round(float(x), 4), "tpr": round(float(y), 4)} for x, y in zip(grid, tpr_interp)]

def binned_pr(y_true, y_score, n_pts=41):
    prec, rec, _ = precision_recall_curve(y_true, y_score)
    # rec is descending -> reverse for np.interp
    rec_asc = rec[::-1]
    prec_asc = prec[::-1]
    grid = np.linspace(0.0, 1.0, n_pts)
    prec_interp = np.interp(grid, rec_asc, prec_asc)
    return [{"recall": round(float(r), 4), "precision": round(float(p), 4)} for r, p in zip(grid, prec_interp)]

def decile_calibration(y_true, y_score, n_bins=10):
    y_true = np.asarray(y_true, dtype=float)
    y_score = np.asarray(y_score, dtype=float)
    edges = np.quantile(y_score, np.linspace(0.0, 1.0, n_bins + 1))
    edges[0] -= 1e-9
    edges[-1] += 1e-9
    bins = []
    for b in range(n_bins):
        mask = (y_score > edges[b]) & (y_score <= edges[b + 1])
        if mask.sum() >= 10:  # strict k-anonymity minimum bin count
            bins.append({
                "bin": b + 1,
                "n": int(mask.sum()),
                "mean_pred": round(float(y_score[mask].mean()), 4),
                "obs_rate": round(float(y_true[mask].mean()), 4),
            })
    return bins

s1_npz = np.load(os.path.join(SCRATCH_BASE, "v3_s1_eval_preds.npz"))
s2_npz = np.load(os.path.join(SCRATCH_BASE, "v3_s2_eval_preds.npz"))
print("s1_npz keys:", list(s1_npz.keys()))
print("s2_npz keys:", list(s2_npz.keys()))

# Reconstruct exact aggregate binned curves from saved eval prediction arrays
s1_curves = {}
if "y_true" in s1_npz and "p_lt40" in s1_npz:
    y_lt40 = (s1_npz["y_true"] < 40.0).astype(int)
    s1_curves["lt40_roc"] = binned_roc(y_lt40, s1_npz["p_lt40"])
    s1_curves["lt40_pr"] = binned_pr(y_lt40, s1_npz["p_lt40"])
    s1_curves["lt40_calibration"] = decile_calibration(y_lt40, s1_npz["p_lt40"])
    # Continuous calibration deciles (predicted vs observed Biplane mean)
    for key, name in [("y_teich", "raw_teichholz"), ("y_pred", "ridge_calibrated")]:
        if key in s1_npz:
            pred = s1_npz[key]
            obs = s1_npz["y_true"]
            edges = np.quantile(pred, np.linspace(0.0, 1.0, 11))
            edges[0] -= 1e-9; edges[-1] += 1e-9
            cdec = []
            for b in range(10):
                m = (pred > edges[b]) & (pred <= edges[b + 1])
                if m.sum() >= 10:
                    diff = pred[m] - obs[m]
                    cdec.append({
                        "bin": b + 1,
                        "n": int(m.sum()),
                        "mean_pred": round(float(pred[m].mean()), 2),
                        "mean_obs": round(float(obs[m].mean()), 2),
                        "mean_diff": round(float(diff.mean()), 2),
                        "sd_diff": round(float(diff.std(ddof=1)), 2),
                    })
            s1_curves[f"{name}_deciles"] = cdec

s2_curves = {}
if "y_eval" in s2_npz:
    ye = s2_npz["y_eval"].astype(int)
    for k in s2_npz.keys():
        if k != "y_eval" and s2_npz[k].shape == ye.shape:
            s2_curves[k] = {
                "roc": binned_roc(ye, s2_npz[k]),
                "pr": binned_pr(ye, s2_npz[k]),
                "calibration": decile_calibration(ye, s2_npz[k]),
            }

# ==============================================================================
# 4. ASSEMBLE VERIFIED AGGREGATE RESULTS FOR STUDIES 1, 2, 3 + VALIDATION + 95 REFS
# ==============================================================================
s1_metrics = json.load(open(os.path.join(RDIR, "icr_study1_v3_metrics.json")))
s2_metrics = json.load(open(os.path.join(RDIR, "icr_study2_v3_metrics.json")))
s3_metrics = json.load(open(os.path.join(RDIR, "icr_study3_v3_metrics.json")))

study1_agg = to_py({
    "metrics": s1_metrics,
    "summary_and_newness": read_csv_records(os.path.join(TDIR, "v3_s1_summary_and_newness_sens.csv")),
    "subgroups": read_csv_records(os.path.join(TDIR, "final_v3_table03_s1_eval_subgroups.csv")),
    "confusion_3band": read_csv_records(os.path.join(TDIR, "final_v3_table04_s1_3band_confusion_matrix.csv")),
    "longitudinal_868": read_csv_records(os.path.join(TDIR, "v3_s1_longitudinal_868_harmonized.csv")),
    "aggregate_curves": s1_curves,
})

study2_agg = to_py({
    "metrics": s2_metrics,
    "ablation_fixed_thr": read_csv_records(os.path.join(TDIR, "v3_s2_ablation_fixed_dev_thr.csv")),
    "regional_ors_bh_fdr": read_csv_records(os.path.join(TDIR, "v3_s2_regional_ors_all_tests_bh_fdr.csv")),
    "cumulative_slope_test": read_csv_records(os.path.join(TDIR, "v3_s2_cumulative_logit_sandwich_slope_test.csv")),
    "sensitivities_compound_pisa": read_csv_records(os.path.join(TDIR, "v3_s2_sensitivities_compound_and_pisa.csv")),
    "aggregate_curves": s2_curves,
})

study3_agg = to_py({
    "metrics": s3_metrics,
    "loadings_and_weights": read_csv_records(os.path.join(TDIR, "v3_s3_loadings_and_authoritative_weights.csv")),
    "k3_k4_k5_stability": read_csv_records(os.path.join(TDIR, "v3_s3_k3_k4_k5_stability_comparison.csv")),
    "leakfree_targets": read_csv_records(os.path.join(TDIR, "v3_s3_leakfree_targets_vars14.csv")),
})

cohort_chars = read_csv_records(os.path.join(TDIR, "final_v3_table01_cohort_characteristics.csv"))

# Extract all 95 verified references with full citations from standardized DOCX + verification CSV
from docx import Document
dis_doc = Document(os.path.join(DIS_DIR, "FENOTIPE_DISSERTATION_FINAL_MANUSCRIPT.docx"))
bib_start = next(i for i, p in enumerate(dis_doc.paragraphs) if p.text.strip().upper() == "DAFTAR PUSTAKA" and i > 200)
ref_csv_rows = [r for r in read_csv_records(os.path.join(DIS_DIR, "FENOTIPE_DISSERTATION_FINAL_REFERENCE_VERIFICATION.csv")) if r["record_id"].startswith("REF-")]
references_95 = []
for idx, r in enumerate(ref_csv_rows, 1):
    full_vanc = dis_doc.paragraphs[bib_start + idx].text.strip()
    # strip leading "N.\t" or "N. "
    full_vanc_clean = full_vanc.split("\t", 1)[1].strip() if "\t" in full_vanc else full_vanc.split(". ", 1)[1].strip()
    references_95.append({
        "number": idx,
        "record_id": r["record_id"],
        "tag": r["tag"],
        "lead_author": r["lead_author"],
        "year": int(r["year"]) if r["year"].isdigit() else r["year"],
        "journal": r["journal_nlm"],
        "doi": r["doi"],
        "pmid": r["pmid"],
        "verification_tier": r["verification_tier"],
        "verification_evidence": r["verification_evidence"],
        "notes": r["currency_or_notes"],
        "vancouver": full_vanc_clean,
    })

# Copy approved disclosure-safe static Bland–Altman figure (Gambar 4.4) for public platform display
for fn in sorted(os.listdir(FIG_SRC)):
    if "4_4" in fn or "04_4" in fn or "fig4_4" in fn.lower() or "bland" in fn.lower():
        shutil.copy2(os.path.join(FIG_SRC, fn), os.path.join(REPO, "apps", "research-platform", "public", "figures", "fig4_4_bland_altman_approved.png"))
        print("Copied approved static Bland-Altman figure:", fn)

# Also copy RIS & BibTeX (approved non-copyrighted bibliography metadata) to public downloads
dl_dir = os.path.join(REPO, "apps", "research-platform", "public", "downloads")
os.makedirs(dl_dir, exist_ok=True)
shutil.copy2(os.path.join(DIS_DIR, "FENOTIPE_DISSERTATION_FINAL_REFERENCES.ris"), os.path.join(dl_dir, "fenotipe_references_v3.ris"))
shutil.copy2(os.path.join(DIS_DIR, "FENOTIPE_DISSERTATION_FINAL_REFERENCES.bib"), os.path.join(dl_dir, "fenotipe_references_v3.bib"))
shutil.copy2(os.path.join(REPO, "models", "manifests", "fenotipe-v3-model-manifest.json"), os.path.join(dl_dir, "fenotipe_v3_model_manifest.json"))

# Write aggregate JSONs to data/aggregate/
agg_dir = os.path.join(REPO, "data", "aggregate")
for fn, payload in [
    ("dataset_overview.json", dataset_agg),
    ("cohort_characteristics.json", cohort_chars),
    ("study1_lvef_calibration.json", study1_agg),
    ("study2_mr_characterization.json", study2_agg),
    ("study3_continuous_phenomapping.json", study3_agg),
    ("references_95_verified.json", references_95),
]:
    with open(os.path.join(agg_dir, fn), "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

print("\n=== EXTRACTION COMPLETE ===")
print("Cohort overlap:", cohort_overlap)
print("Linkage tiers (exams):", tier_ex)
print("Linkage tiers (entities):", tier_pt)
print("Study 1 curves:", list(s1_curves.keys()))
print("Study 2 curves:", list(s2_curves.keys()))
print("References extracted:", len(references_95))
