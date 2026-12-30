#!/usr/bin/env python3
"""
FENOTIPE Authoritative Python-vs-TypeScript Numerical Parity Verification Suite.
- In local research environment (where locked .joblib files exist): compares browser-compatible
  TypeScript @fenotipe/scientific-engine directly against the authoritative scikit-learn .joblib pipelines.
- In CI/public environments (where .joblib files are excluded by release boundary): compares TypeScript
  engine against independent NumPy float64 reference evaluation of models/release-approved/*.json.
Target tolerance: max_abs_diff <= 1e-8 and 100% exact classification agreement.
"""
import os, sys, json, math, tempfile, subprocess
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYN_PATH = os.path.join(REPO, "data", "synthetic", "synthetic-cases.json")
REL_DIR = os.path.join(REPO, "models", "release-approved")
LOCAL_JOBLIB_DIR = "/home/antigravity/fenotipe_active_output/04_RESULTS/final_models_v3"
LOCAL_PIPE_DIR = "/home/antigravity/fenotipe_pipeline"
REPORT_OUT = os.path.join(REPO, "tests", "parity", "parity_verification_report.json")

TOLERANCE = 1e-8

m_s1_reg = json.load(open(os.path.join(REL_DIR, "study1_ridge_f3_v3.json")))
m_s1_clf = json.load(open(os.path.join(REL_DIR, "study1_logit_f3_lt40_v3.json")))
m_s2_clf = json.load(open(os.path.join(REL_DIR, "study2_b5_logit_l2_v3.json")))
m_s3_efa = json.load(open(os.path.join(REL_DIR, "study3_oriented_efa_varimax4_v3.json")))

USE_JOBLIB = os.path.isdir(LOCAL_JOBLIB_DIR) and os.path.isfile(os.path.join(LOCAL_JOBLIB_DIR, "study1_ridge_f3_v3_final.joblib"))
if USE_JOBLIB:
    import joblib
    sys.path.insert(0, LOCAL_PIPE_DIR)
    jl_s1_reg = joblib.load(os.path.join(LOCAL_JOBLIB_DIR, "study1_ridge_f3_v3_final.joblib"))
    jl_s1_clf = joblib.load(os.path.join(LOCAL_JOBLIB_DIR, "study1_logit_f3_lt40_v3_final.joblib"))
    jl_s2_clf = joblib.load(os.path.join(LOCAL_JOBLIB_DIR, "study2_b5_logit_l2_v3_final.joblib"))
    jl_s3_efa = joblib.load(os.path.join(LOCAL_JOBLIB_DIR, "study3_oriented_efa_varimax4_v3_final.joblib"))
    MODE = "AUTHORITATIVE_LOCKED_JOBLIB_SKLEARN"
else:
    MODE = "INDEPENDENT_NUMPY_JSON_REFERENCE_CI"

base_cases = json.load(open(SYN_PATH))
fixtures = [{"id": c["id"], "input": c["input"]} for c in base_cases]

SEG_KEYS = [
    "seg_ant_b", "seg_antsept_b", "seg_infsept_b", "seg_inf_b", "seg_post_b", "seg_antlat_b",
    "seg_ant_m", "seg_antsept_m", "seg_infsept_m", "seg_inf_m", "seg_post_m", "seg_antlat_m",
    "seg_ant_a", "seg_sept_a", "seg_inf_a", "seg_lat_a", "seg_apical",
]
rng = np.random.default_rng(20261227)

for k in range(1, 25):
    segs = {}
    n_vis = 17 if k <= 16 else (12 if k <= 20 else 10)
    vis_idx = set(rng.choice(17, size=n_vis, replace=False).tolist())
    for i, sk in enumerate(SEG_KEYS):
        segs[sk] = int(rng.choice([1, 1, 1, 2, 2, 3, 4], p=[0.42, 0.1, 0.1, 0.15, 0.1, 0.1, 0.03])) if i in vis_idx else None

    lvef_t = round(float(rng.uniform(18, 76)), 2)
    lvef_p = round(float(np.clip(lvef_t + rng.normal(0, 6), 14, 78)), 2)
    lvidd = round(float(rng.uniform(36, 72)), 1)
    lvids = round(float(np.clip(lvidd - rng.uniform(8, 22), 20, lvidd - 4)), 1)
    ivsd = round(float(rng.uniform(6, 16)), 1)
    lvpwd = round(float(rng.uniform(6, 15)), 1)

    lvidd_in = round(lvidd / 10.0, 2) if k == 17 else lvidd
    tapse_in = round(float(rng.uniform(14, 26)), 1) if k == 18 else round(float(rng.uniform(1.2, 2.8)), 2)
    lvef_t_in = round(lvef_t / 100.0, 3) if k == 18 else lvef_t

    fixtures.append({
        "id": f"PARITY-{k:02d}",
        "input": {
            "age_years": int(rng.integers(22, 85)),
            "sex_M": None if k in (19, 23) else int(rng.integers(0, 2)),
            "lvef_teich_pct": lvef_t_in,
            "lvef_primary_pct": lvef_p,
            "lvidd_mm": lvidd_in,
            "lvids_mm": lvids,
            "ivsd_mm": ivsd,
            "lvpwd_mm": lvpwd,
            "lvmi_g_m2": None if k == 21 else round(float(rng.uniform(55, 220)), 1),
            "rwt": round(float(2 * lvpwd / lvidd), 3),
            "la_dim_mm": round(float(rng.uniform(24, 54)), 1),
            "la_ao_ratio": round(float(rng.uniform(0.9, 1.9)), 2),
            "dx_arrhythmia_af": int(rng.choice([0, 1], p=[0.85, 0.15])),
            "has_rhd_or_primary_valve_dx": (k == 24),
            "e_a_ratio": round(float(rng.uniform(0.5, 2.8)), 2),
            "e_e_prime_ratio": None if k == 22 else round(float(rng.uniform(5.0, 26.0)), 1),
            "dt_ms": round(float(rng.uniform(105, 290)), 1),
            "mr_severity_ord": None if k == 23 else int(rng.choice([0, 1, 2, 3, 4], p=[0.5, 0.15, 0.18, 0.12, 0.05])),
            "tr_severity_ord": int(rng.choice([0, 1, 2, 3], p=[0.55, 0.2, 0.18, 0.07])),
            "tapse_cm": tapse_in,
            "rv_dim_mm": round(float(rng.uniform(19, 40)), 1),
            "segments_17": segs,
        },
    })

with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as tf:
    json.dump(fixtures, tf)
    tmp_path = tf.name

try:
    tsx_bin = os.path.join(REPO, "node_modules", ".bin", "tsx")
    proc = subprocess.run(
        [tsx_bin, os.path.join(REPO, "tests", "parity", "ts_parity_runner.ts"), tmp_path],
        cwd=REPO,
        capture_output=True,
        text=True,
        check=True,
    )
    ts_results = {r["id"]: r for r in json.loads(proc.stdout)}
finally:
    os.unlink(tmp_path)

def py_clean_val(val, key, age, lvidd_clean=None):
    SPECS = {
        "lvef_teich_pct": (5.0, 95.0, 5.0, (0.10, 0.95, 100.0, "FRAC")),
        "lvef_primary_pct": (5.0, 95.0, 5.0, (0.10, 0.95, 100.0, "FRAC")),
        "lvidd_mm": (12.0, 110.0, 5.0, (2.0, 8.5, 10.0, "CM")),
        "lvids_mm": (6.0, 95.0, 3.0, (1.2, 7.5, 10.0, "CM")),
        "ivsd_mm": (2.0, 40.0, 1.5, (0.3, 1.9, 10.0, "CM")),
        "lvpwd_mm": (2.0, 35.0, 1.5, (0.3, 1.9, 10.0, "CM")),
        "lvmi_g_m2": (15.0, 450.0, 15.0, None),
        "rwt": (0.10, 1.50, 0.10, None),
        "la_dim_mm": (8.0, 100.0, 5.0, (1.2, 7.5, 10.0, "CM")),
        "la_ao_ratio": (0.3, 4.0, 0.3, None),
        "rv_dim_mm": (6.0, 80.0, 4.0, (0.8, 5.5, 10.0, "CM")),
        "tapse_cm": (0.4, 4.5, 0.3, (5.0, 35.0, 0.1, "MM")),
        "e_a_ratio": (0.2, 8.0, 0.2, None),
        "e_e_prime_ratio": (2.0, 60.0, 2.0, None),
        "dt_ms": (40.0, 600.0, 40.0, None),
    }
    if val is None or not math.isfinite(val):
        return np.nan
    a_lo, a_hi, p_lo, conv = SPECS[key]
    is_ped = age is not None and age < 18.0
    eff_lo = p_lo if is_ped else a_lo
    if conv and not (conv[3] == "CM" and is_ped):
        if conv[0] <= val <= conv[1]:
            nv = val * conv[2]
            if key == "lvids_mm" and lvidd_clean is not None and not np.isnan(lvidd_clean) and nv >= lvidd_clean:
                return round(val, 4) if eff_lo <= val <= a_hi else np.nan
            if eff_lo <= nv <= a_hi:
                return round(nv, 4)
    return round(val, 4) if eff_lo <= val <= a_hi else np.nan

def py_wm(segs):
    vals = [segs[k] for k in SEG_KEYS if segs.get(k) in (1, 2, 3, 4, 5)]
    n = len(vals)
    def mmin(ks, req):
        vs = [segs[k] for k in ks if segs.get(k) in (1, 2, 3, 4, 5)]
        return round(sum(vs) / len(vs), 4) if len(vs) >= req else np.nan
    wmsi = round(sum(vals) / n, 4) if n >= 12 else np.nan
    disp = round(math.sqrt(sum((v - sum(vals)/n)**2 for v in vals) / n), 4) if n >= 12 else np.nan
    return {
        "wmsi_17seg": wmsi,
        "wmsi_basal": mmin(["seg_antsept_b","seg_ant_b","seg_antlat_b","seg_post_b","seg_inf_b","seg_infsept_b"], 4),
        "wmsi_mid": mmin(["seg_antsept_m","seg_ant_m","seg_antlat_m","seg_post_m","seg_inf_m","seg_infsept_m"], 4),
        "wmsi_apical": mmin(["seg_sept_a","seg_ant_a","seg_lat_a","seg_inf_a","seg_apical"], 4),
        "rwma_basal_plax_pair": mmin(["seg_antsept_b","seg_post_b"], 2),
        "wmsi_pm_posteromedial": mmin(["seg_inf_b","seg_inf_m","seg_post_b","seg_post_m"], 3),
        "wmsi_spatial_dispersion_sd": disp,
    }

def py_linear_eval(spec, x_vec, is_logit=False):
    x = np.array(x_vec, dtype=np.float64)
    imp = np.array(spec["imputer_statistics"], dtype=np.float64)
    x = np.where(np.isnan(x), imp, x)
    xs = (x - np.array(spec["scaler_mean"])) / np.array(spec["scaler_scale"])
    z = float(np.dot(xs, np.array(spec["coefficients"])) + spec["intercept"])
    return float(1.0 / (1.0 + math.exp(-z))) if is_logit else z

max_diffs = {
    "study1_ridge_lvef": 0.0,
    "study1_logit_lt40_prob": 0.0,
    "study2_logit_mr_prob": 0.0,
    "study3_efa_scores": 0.0,
}
clf_agreements = {"study1_lt40": [0, 0], "study2_mr_ge3": [0, 0]}
counts = {"study1": 0, "study2": 0, "study3": 0}

for fx in fixtures:
    inp = fx["input"]
    ts = ts_results[fx["id"]]
    age = inp["age_years"]
    lvidd = py_clean_val(inp["lvidd_mm"], "lvidd_mm", age)
    wm = py_wm(inp["segments_17"])
    fmap = {
        "age_years": float(age),
        "sex_M": np.nan if inp["sex_M"] is None else float(inp["sex_M"]),
        "lvef_teich_pct_clean": py_clean_val(inp["lvef_teich_pct"], "lvef_teich_pct", age),
        "lvef_primary_pct": py_clean_val(inp["lvef_primary_pct"], "lvef_primary_pct", age),
        "lvidd_mm_clean": lvidd,
        "lvids_mm_clean": py_clean_val(inp["lvids_mm"], "lvids_mm", age, lvidd),
        "ivsd_mm_clean": py_clean_val(inp["ivsd_mm"], "ivsd_mm", age),
        "lvpwd_mm_clean": py_clean_val(inp["lvpwd_mm"], "lvpwd_mm", age),
        "lvmi_g_m2_clean": py_clean_val(inp["lvmi_g_m2"], "lvmi_g_m2", age),
        "rwt_clean": py_clean_val(inp["rwt"], "rwt", age),
        "la_dim_mm_clean": py_clean_val(inp["la_dim_mm"], "la_dim_mm", age),
        "la_ao_ratio_clean": py_clean_val(inp["la_ao_ratio"], "la_ao_ratio", age),
        "dx_arrhythmia_af": np.nan if inp["dx_arrhythmia_af"] is None else float(inp["dx_arrhythmia_af"]),
        "e_a_ratio": py_clean_val(inp["e_a_ratio"], "e_a_ratio", age),
        "e_e_prime_ratio": py_clean_val(inp["e_e_prime_ratio"], "e_e_prime_ratio", age),
        "dt_ms": py_clean_val(inp["dt_ms"], "dt_ms", age),
        "mr_severity_ord": np.nan if inp["mr_severity_ord"] is None else float(inp["mr_severity_ord"]),
        "tr_severity_ord": np.nan if inp["tr_severity_ord"] is None else float(inp["tr_severity_ord"]),
        "tapse_cm_clean": py_clean_val(inp["tapse_cm"], "tapse_cm", age),
        "rv_dim_mm_clean": py_clean_val(inp["rv_dim_mm"], "rv_dim_mm", age),
        **wm,
    }

    if ts["study1"]["eligible"]:
        x1 = np.array([[fmap[f] for f in m_s1_reg["features"]]], dtype=np.float64)
        if USE_JOBLIB:
            py_reg = float(jl_s1_reg.predict(x1)[0])
            py_p = float(jl_s1_clf.predict_proba(x1)[0, 1])
        else:
            py_reg = py_linear_eval(m_s1_reg, x1[0], False)
            py_p = py_linear_eval(m_s1_clf, x1[0], True)
        max_diffs["study1_ridge_lvef"] = max(max_diffs["study1_ridge_lvef"], abs(py_reg - ts["study1"]["calibratedLvefPct"]))
        max_diffs["study1_logit_lt40_prob"] = max(max_diffs["study1_logit_lt40_prob"], abs(py_p - ts["study1"]["probLvefLt40"]))
        clf_agreements["study1_lt40"][1] += 1
        if (py_p >= m_s1_clf["threshold"]) == ts["study1"]["predLvefLt40"]:
            clf_agreements["study1_lt40"][0] += 1
        counts["study1"] += 1

    if ts["study2"]["eligible"]:
        x2 = np.array([[fmap[f] for f in m_s2_clf["features"]]], dtype=np.float64)
        if USE_JOBLIB:
            py_p2 = float(jl_s2_clf.predict_proba(x2)[0, 1])
        else:
            py_p2 = py_linear_eval(m_s2_clf, x2[0], True)
        max_diffs["study2_logit_mr_prob"] = max(max_diffs["study2_logit_mr_prob"], abs(py_p2 - ts["study2"]["probMrGe3"]))
        clf_agreements["study2_mr_ge3"][1] += 1
        if (py_p2 >= m_s2_clf["threshold"]) == ts["study2"]["predMrGe3"]:
            clf_agreements["study2_mr_ge3"][0] += 1
        counts["study2"] += 1

    if ts["study3"]["eligible"]:
        x3 = np.array([[fmap[f] for f in m_s3_efa["features"]]], dtype=np.float64)
        if USE_JOBLIB:
            py_z = jl_s3_efa.transform(x3)[0]
        else:
            xs3 = (x3[0] - np.array(m_s3_efa["scaler_mean"])) / np.array(m_s3_efa["scaler_scale"])
            py_z = (xs3 - np.array(m_s3_efa["fa_mean"])) @ np.array(m_s3_efa["posterior_weights_oriented"])
        ts_z = np.array([ts["study3"]["scores"]["F1"], ts["study3"]["scores"]["F2"], ts["study3"]["scores"]["F3"], ts["study3"]["scores"]["F4"]])
        max_diffs["study3_efa_scores"] = max(max_diffs["study3_efa_scores"], float(np.max(np.abs(py_z - ts_z))))
        counts["study3"] += 1

overall_max = max(max_diffs.values())
s1_exact = clf_agreements["study1_lt40"][0] == clf_agreements["study1_lt40"][1]
s2_exact = clf_agreements["study2_mr_ge3"][0] == clf_agreements["study2_mr_ge3"][1]
passed = (overall_max <= TOLERANCE) and s1_exact and s2_exact

report = {
    "verification_mode": MODE,
    "baseline_version": "FENOTIPE-LOCKED-v3.0-2026-12-26",
    "fixtures_evaluated": len(fixtures),
    "eligible_counts": counts,
    "tolerance": TOLERANCE,
    "max_abs_diff": max_diffs,
    "overall_max_abs_diff": overall_max,
    "classification_exact_agreement": {
        "study1_lt40": f"{clf_agreements['study1_lt40'][0]}/{clf_agreements['study1_lt40'][1]}",
        "study2_mr_ge3": f"{clf_agreements['study2_mr_ge3'][0]}/{clf_agreements['study2_mr_ge3'][1]}",
    },
    "status": "PASS" if passed else "FAIL",
}
with open(REPORT_OUT, "w", encoding="utf-8") as f:
    json.dump(report, f, indent=2)

print("=== FENOTIPE NUMERICAL PARITY REPORT ===")
print(json.dumps(report, indent=2))
if not passed:
    sys.exit(1)
