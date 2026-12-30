import React from "react";
import { useI18n } from "@fenotipe/internationalization";
import { VALIDATION_STATUS_SUMMARY } from "@fenotipe/research-evidence";
import { MetricTile, ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";
import parityReport from "../../../../tests/parity/parity_verification_report.json";

export function ValidationPage() {
  const { t } = useI18n();
  const vs = VALIDATION_STATUS_SUMMARY;

  return (
    <article>
      <SectionHeader
        code={t("SECTION H · VALIDATION & REPRODUCIBILITY", "BAGIAN H · VALIDASI & REPRODUKSIBILITAS")}
        title={t("Computational Verification, Model Parity, Pending Clinical Adjudication, and Limitations", "Verifikasi Komputasional, Paritas Model, Adjudikasi Klinis Tertunda, dan Keterbatasan")}
        subtitle={t(
          "Strict separation between completed computational verification and pending human clinical / independent external validation.",
          "Pemisahan tegas antara verifikasi komputasional yang telah selesai dan validasi klinis manusia serta eksternal independen yang masih tertunda."
        )}
      />

      <div className="fn-metrics-grid">
        <MetricTile label="Audit Verification Items" value="115 items" sublabel="104 strict PASS · 1 explained diff · 6 flags resolved · 2 source boundary · 2 pending" accent="navy" />
        <MetricTile label="TS vs Python .joblib Parity" value={`≤ ${parityReport.overall_max_abs_diff.toExponential(2)}`} sublabel={`Target ≤ 1e-8 · ${parityReport.fixtures_evaluated} synthetic/boundary fixtures`} accent="teal" />
        <MetricTile label="Human Clinical Adjudication" value="PENDING" sublabel="n = 229 blinded cardiologist sample (100 random + 129 enriched)" accent="amber" />
        <MetricTile label="External Validation" value="NOT DONE" sublabel="2025–2026 holdout is single-center temporal evaluation only" accent="amber" />
      </div>

      <section className="fn-panel">
        <h2>{t("1. Complete Validation Status Matrix", "1. Matriks Status Validasi Lengkap")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>Validation Dimension</th>
                <th>Actual Status</th>
                <th>Verified Evidence &amp; Explicit Scope Boundary</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Source-to-Locked Lineage &amp; Checksums</strong></td>
                <td><StatusBadge status="verified" text="COMPLETED" /></td>
                <td>Original hospital ACCDB SHA-256 unchanged; 19 tables / 367 columns reconciled; 13,745 exams &amp; 11,596 patient entities verified under <code>FENOTIPE-LOCKED-v3.0-2026-12-26</code>.</td>
              </tr>
              <tr>
                <td><strong>Internal &amp; Frozen Temporal Evaluation</strong></td>
                <td><StatusBadge status="verified" text="COMPLETED" /></td>
                <td>Patient-level 2019–2024 development vs 2025–2026 frozen temporal evaluation across C1 (1,624), C2 (2,900), and C3 (2,528). Single-center temporal evaluation only—NOT untouched external validation.</td>
              </tr>
              <tr>
                <td><strong>Computational Reproduction Audit (27 Dec 2026)</strong></td>
                <td><StatusBadge status="verified" text="CONDITIONAL ACCEPT" /></td>
                <td>ICR Decision: <em>{vs.icrDecision}</em>. All 5 audit errata (AC-01..AC-05, including α = 1.0 forensic proof) and post-audit manuscript corrections (NC-01..02, MC-01..04, SC-01..04) closed. Antigravity reproduction is distinct from independent ICR execution.</td>
              </tr>
              <tr>
                <td><strong>Browser TS vs Python .joblib Numerical Parity</strong></td>
                <td><StatusBadge status="verified" text={`PASS (${parityReport.overall_max_abs_diff.toExponential(2)})`} /></td>
                <td>Verified against authoritative scikit-learn <code>.joblib</code> estimators across 30 synthetic/boundary fixtures: C1 Ridge max diff <code>{parityReport.max_abs_diff.study1_ridge_lvef.toExponential(2)}</code>, C1 Logit <code>{parityReport.max_abs_diff.study1_logit_lt40_prob.toExponential(2)}</code>, C2 Logit <code>{parityReport.max_abs_diff.study2_logit_mr_prob.toExponential(2)}</code>, C3 EFA <code>{parityReport.max_abs_diff.study3_efa_scores.toExponential(2)}</code>; 100% classification agreement ({parityReport.classification_exact_agreement.study1_lt40} &amp; {parityReport.classification_exact_agreement.study2_mr_ge3}).</td>
              </tr>
              <tr>
                <td><strong>Source-Data Recalculation Boundaries</strong></td>
                <td><StatusBadge status="caution" text="NOT VERIFIED (2 ITEMS)" /></td>
                <td>Raw BSA anthropometry (for recorded LVMI) and raw PISA hydrodynamics (radius/aliasing/VTI) are absent from source hospital records and cannot be independently recalculated (MC-02).</td>
              </tr>
              <tr>
                <td><strong>Blinded Cardiologist Clinical Adjudication</strong></td>
                <td><StatusBadge status="pending" text="PENDING HUMAN REVIEW" /></td>
                <td>Stratified blinded adjudication sampling frame (n = 229: 100 random + 129 ambiguity-enriched examinations across 8 strata) is prepared and unfilled; zero results fabricated.</td>
              </tr>
              <tr>
                <td><strong>Multicenter Independent External Validation</strong></td>
                <td><StatusBadge status="pending" text="NOT YET CONDUCTED" /></td>
                <td>Required across external hospitals, distinct echocardiography vendors, and prospective clinical workflows before any clinical utility claims.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <ResearchUseCallout
        variant="amber"
        title={t("No Claim of Clinical Readiness or Completed Independent Validation", "Tidak Ada Klaim Kesiapan Klinis maupun Validasi Independen Selesai")}
        text={t(
          "Computational parity and temporal reproducibility verify mathematical correctness of the locked models within this single-center archive—they do NOT constitute blinded clinical validation, external multicenter validation, or regulatory clearance for clinical care.",
          "Paritas komputasional dan reproduksibilitas temporal membuktikan kebenaran matematis model terkunci pada arsip satu pusat ini—bukan merupakan validasi klinis tersamar, validasi eksternal multisenter, ataupun izin penggunaan klinis."
        )}
      />
    </article>
  );
}
