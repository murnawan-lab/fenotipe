import type {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  Study1Result,
  Study2Result,
  Study3Result,
} from "@fenotipe/data-schema";

export const RELEASE_VERSION = "0.3.1-release-candidate" as const;

export type WorkstationOperatingMode = "public_synthetic" | "local_restricted";

/**
 * Explicit operational boundary identifiers for FENOTIPE Research Workstation v0.3.1.
 * Public and Local builds are separated at compile time via distinct Vite entry configs
 * (never via hidden menus or client-side passwords).
 */
export const PUBLIC_SYNTHETIC_WORKSTATION_STATUS = "OPERATIONAL_PUBLIC_SYNTHETIC_ONLY" as const;
export const LOCAL_RESTRICTED_WORKSTATION_STATUS = "OPERATIONAL_LOCAL_RESTRICTED_ONLY" as const;

/** Preserved identifier for audit traceability of the restricted local adjudication & actual-data boundary. */
export const WORKSTATION_OPERATIONAL_STATUS = PUBLIC_SYNTHETIC_WORKSTATION_STATUS;

export type WorkstationModuleId =
  | "m01_dashboard"
  | "m02_data_input"
  | "m03_wall_motion"
  | "m04_lvef_calibration"
  | "m05_mr_characterization"
  | "m06_phenomapping"
  | "m07_integrated_profile"
  | "m08_batch_longitudinal"
  | "m09_report_generator"
  | "m10_clinical_adjudication"
  | "m11_model_info";

export interface WorkstationModuleDescriptor {
  id: WorkstationModuleId;
  code: string;
  nameEn: string;
  nameId: string;
  availableInPublicSynthetic: boolean;
  availableInLocalRestricted: boolean;
  requiresLocalOnlyBoundary: boolean;
  consumesSharedEngine: boolean;
  descriptionEn: string;
  descriptionId: string;
}

export type BatchValidationCategory =
  | "GENUINE_MISSING"
  | "INVALID_NUMERIC"
  | "INVALID_CATEGORICAL"
  | "UNSUPPORTED_UNIT"
  | "OUT_OF_RANGE"
  | "DUPLICATE_OR_INVALID_ID";

export type BatchAffectedComponent = "ROW" | "C1" | "C2" | "C3" | "LONGITUDINAL";

export interface BatchFieldIssue {
  rowNumber: number;
  exam_id: string;
  field: string;
  rawValue: string;
  category: BatchValidationCategory;
  severity: "ERROR" | "INFO";
  affectedComponents: BatchAffectedComponent[];
  message: string;
}

export interface LocalBatchRowInput {
  exam_id: string;
  patient_pseudo_id?: string | null;
  relative_day?: number | null;
  visit_index?: number | null;
  observed_biplane_lvef_pct?: number | null;
  lvef_method?: string | null;
  input: EchocardiographicInput;
}

export interface LocalBatchRowOutput {
  rowNumber: number;
  exam_id: string;
  patient_pseudo_id: string | null;
  relative_day: number | null;
  visit_index: number | null;
  observed_biplane_lvef_pct: number | null;
  lvef_method: string | null;
  status: "OK" | "PARTIAL_BLOCKED" | "VALIDATION_ERROR";
  blockedComponents: BatchAffectedComponent[];
  failureReasons: string[];
  fieldIssues: BatchFieldIssue[];
  evaluation: IntegratedResearchAssessment | null;
}

export interface ResearchReportExportContract {
  format: "pdf_research_summary" | "json_provenance_bundle" | "csv_examination_summary";
  includeResearchUseDisclaimer: true;
  includeModelManifestHashes: true;
  includeImputationAuditTrail: true;
  prohibitPatientIdentifiers: true;
}

/**
 * Contract matching the official FENOTIPE-BLINDED-ADJUDICATION-v3-2026-12-26 (n = 229)
 * manifest, template CSV, and local HTML workstation schema (script 23).
 * Strictly restricted to Local/Institutional Workstation builds.
 */
export interface BlindedAdjudicationCaseInput {
  Adjudication_ID: string;
  Sample_Component: "A_REPRESENTATIVE_RANDOM" | "B_ENRICHED_AMBIGUITY";
  Age_Years?: number | null;
  Sex?: string | null;
  Age_Sex_Display?: string;
  LVEF_Summary_Blinded?: string;
  Dimensions_Summary_Blinded?: string;
  Blinded_Report_Excerpt_Synthetic_Or_Local: string;
  Quantitative_Summary_Blinded?: string;
  /** Structured blinded report fields matching original script 23 local HTML schema (never contains automated labels). */
  Report_Sections_Blinded?: {
    diagnosis_klinis?: string;
    mitral?: string;
    tricuspid?: string;
    aorta?: string;
    temuan_komentar?: string;
    kesimpulan?: string;
  };
}

export interface BlindedAdjudicationReviewDecision {
  Adjudication_ID: string;
  Sample_Component: "A_REPRESENTATIVE_RANDOM" | "B_ENRICHED_AMBIGUITY";
  Rev_MR_Doc_Status:
    | ""
    | "EXPLICIT_ABSENT"
    | "GRADED_POSITIVE"
    | "PRESENT_UNGRADED"
    | "NONBLANK_UNSPECIFIED"
    | "UNDOCUMENTED_UNKNOWN"
    | "BLANK_FIELD"
    | "CONFLICTING_DOC"
    | "UNCERTAIN";
  Rev_MR_Grade_0_to_4: "" | "0" | "1" | "2" | "3" | "4" | "UNGRADED" | "UNKNOWN" | "UNCERTAIN" | "NA";
  Rev_MR_Compound_Lower_Upper: string;
  Rev_MR_Etiology_Class:
    | ""
    | "NO_MR"
    | "NON_ORGANIC_OR_SECONDARY_SUSPECTED"
    | "FUNCTIONAL_SECONDARY"
    | "ORGANIC_PRIMARY_VALVE"
    | "ORGANIC_PRIMARY"
    | "RHD_COMPATIBLE"
    | "RHD"
    | "MIXED_OR_INDETERMINATE"
    | "MIXED"
    | "INDETERMINATE"
    | "UNCERTAIN"
    | "NA";
  Rev_TR_Grade_0_to_4: "" | "0" | "1" | "2" | "3" | "4" | "UNGRADED" | "UNKNOWN" | "UNCERTAIN" | "NA";
  Rev_AR_Grade_0_to_4: "" | "0" | "1" | "2" | "3" | "4" | "UNGRADED" | "UNKNOWN" | "UNCERTAIN" | "NA";
  Rev_RHD_Present_Y_N_U: "" | "Y" | "N" | "U";
  Rev_Organic_MV_Morphology_Y_N_U: "" | "Y" | "N" | "U";
  Rev_PISA_Consistent_Y_N_NA: "" | "Y" | "N" | "NA" | "UNCERTAIN";
  Rev_Conflicting_Doc_Y_N: "" | "Y" | "N" | "U";
  Reviewer_Confidence_High_Med_Low: "" | "High" | "Med" | "Low";
  Reviewer_Notes: string;
  Review_Status: "PENDING" | "INCOMPLETE" | "COMPLETED" | "UNCERTAIN";
  Updated_UTC: string;
}

export interface WorkstationEngineAdapter {
  readonly baselineVersion: string;
  readonly releaseVersion: string;
  evaluateSingleExamination(input: EchocardiographicInput): IntegratedResearchAssessment;
  evaluateComponent1Only(input: EchocardiographicInput): Study1Result;
  evaluateComponent2Only(input: EchocardiographicInput): Study2Result;
  evaluateComponent3Only(input: EchocardiographicInput): Study3Result;
}

export const WORKSTATION_MODULES: readonly WorkstationModuleDescriptor[] = [
  {
    id: "m01_dashboard",
    code: "M01",
    nameEn: "Research Dashboard",
    nameId: "Dasbor Riset",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Active synthetic case or local examination status, mode badge, completeness, eligibility, three component summaries, and warnings.",
    descriptionId: "Status kasus sintetis aktif atau pemeriksaan lokal, lencana mode, kelengkapan, kelayakan, ringkasan tiga komponen, dan peringatan.",
  },
  {
    id: "m02_data_input",
    code: "M02",
    nameEn: "Echocardiographic Data Input",
    nameId: "Input Data Ekokardiografi",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Structured 10-domain locked schema input with variable definitions, units, bounds, explicit missing/unknown states, provenance, and zero direct identifiers.",
    descriptionId: "Input skema terkunci 10 domain terstruktur dengan definisi variabel, satuan, batas validitas, status hilang/tidak diketahui eksplisit, provenans, tanpa pengenal langsung.",
  },
  {
    id: "m03_wall_motion",
    code: "M03",
    nameEn: "Regional Wall Motion Analysis",
    nameId: "Analisis Gerak Dinding Regional",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Interactive anatomically oriented AHA 17-segment bull's-eye computing WMSI (M >= 12), level means, regional proxies, population-SD dispersion (1/M), and override safeguards.",
    descriptionId: "Bull's-eye 17 segmen AHA interaktif berorientasi anatomis menghitung WMSI (M >= 12), rerata level, proksi regional, dispersi SD populasi (1/M), dan pengaman override.",
  },
  {
    id: "m04_lvef_calibration",
    code: "M04",
    nameEn: "LVEF Calibration (Component 1)",
    nameId: "Kalibrasi LVEF (Komponen 1)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Locked Ridge calibration (alpha = 1.0) and LVEF < 40% logistic classifier (C = 3.0, thr 0.5162) with optional non-leaking Biplane comparator and imputation audit.",
    descriptionId: "Kalibrasi Ridge terkunci (alpha = 1,0) dan klasifikasi logistik LVEF < 40% (C = 3,0, ambang 0,5162) dengan pembanding Biplane opsional tanpa kebocoran target dan audit imputasi.",
  },
  {
    id: "m05_mr_characterization",
    code: "M05",
    nameEn: "MR Characterization (Component 2)",
    nameId: "Karakterisasi MR (Komponen 2)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Locked 19-feature multidomain B5 L2 logistic model (C = 0.03, thr 0.0458) with standardized log-odds breakdown, verified aggregate B0 vs B5 comparison, and FDR transparency.",
    descriptionId: "Model logistik L2 multidomain B5 19 fitur terkunci (C = 0,03, ambang 0,0458) dengan rincian log-odds terstandar, perbandingan agregat B0 vs B5 terverifikasi, dan transparansi FDR.",
  },
  {
    id: "m06_phenomapping",
    code: "M06",
    nameEn: "Continuous Phenomapping (Component 3)",
    nameId: "Fenomapping Kontinu (Komponen 3)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Locked VARS14 four-factor oriented EFA posterior scoring (F1–F4) with strict complete-case guard, zero-centered profile, loading matrix, and stability evidence.",
    descriptionId: "Skoring posterior EFA 4-faktor terorientasi VARS14 terkunci (F1–F4) dengan penjaga kasus lengkap ketat, profil berpusat nol, matriks muatan, dan bukti stabilitas.",
  },
  {
    id: "m07_integrated_profile",
    code: "M07",
    nameEn: "Integrated Research Profile",
    nameId: "Profil Riset Terpadu",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Side-by-side three-component examination profile preserving distinct scientific meanings plus live synthetic case comparison (including equal-WMSI SYN-02 vs SYN-03).",
    descriptionId: "Profil pemeriksaan tiga komponen berdampingan dengan makna ilmiah terpisah serta perbandingan kasus sintetis langsung (termasuk SYN-02 vs SYN-03 dengan WMSI identik).",
  },
  {
    id: "m08_batch_longitudinal",
    code: "M08",
    nameEn: "Batch Analysis & Longitudinal Comparison",
    nameId: "Analisis Batch & Perbandingan Longitudinal",
    availableInPublicSynthetic: false,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: true,
    consumesSharedEngine: true,
    descriptionEn: "Local/restricted CSV template, schema validation, offline batch scoring of all three locked models, relative-time longitudinal comparison, and formula-safe CSV/JSON export.",
    descriptionId: "Templat CSV lokal/terbatas, validasi skema, skoring batch luring ketiga model terkunci, perbandingan longitudinal berbasis waktu relatif, serta ekspor CSV/JSON aman formula.",
  },
  {
    id: "m09_report_generator",
    code: "M09",
    nameEn: "Research Report Generator",
    nameId: "Generator Laporan Riset",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "100% local zero-external-API A4 vector PDF, CSV, and JSON research report generator with 17-segment bull's-eye, factor chart, provenance hashes, and non-clinical notices.",
    descriptionId: "Generator laporan riset PDF vektor A4, CSV, dan JSON 100% lokal tanpa API eksternal berisi bull's-eye 17 segmen, grafik faktor, hash provenans, dan catatan non-klinis.",
  },
  {
    id: "m10_clinical_adjudication",
    code: "M10",
    nameEn: "Blinded Clinical Adjudication",
    nameId: "Ajudikasi Klinis Tersamar",
    availableInPublicSynthetic: false,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: true,
    consumesSharedEngine: false,
    descriptionEn: "Restricted local blinded review workflow preserving the 229-case manifest (100 random + 129 enriched), save/resume persistence, separate stratum summaries, and controlled unblinding.",
    descriptionId: "Alur kerja telaah tersamar lokal terbatas mempertahankan manifes 229 kasus (100 acak + 129 diperkaya), simpan/lanjutkan, ringkasan strata terpisah, dan pembukaan samaran terkendali.",
  },
  {
    id: "m11_model_info",
    code: "M11",
    nameEn: "Model Information & Reproducibility",
    nameId: "Informasi Model & Reproduksibilitas",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Bilingual objectives, analytical populations, KaTeX equations, locked hyperparameters, temporal evaluation (not external validation), model cards, and SHA-256 provenance.",
    descriptionId: "Tujuan dwibahasa, populasi analitik, persamaan KaTeX, hiperparameter terkunci, evaluasi temporal (bukan validasi eksternal), kartu model, dan provenans SHA-256.",
  },
];

/** Backward-compatible alias for existing tests and docs. */
export const PLANNED_WORKSTATION_MODULES = WORKSTATION_MODULES;
