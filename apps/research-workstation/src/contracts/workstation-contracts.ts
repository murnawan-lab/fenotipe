import type {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  Study1Result,
  Study2Result,
  Study3Result,
} from "@fenotipe/data-schema";

export const RELEASE_VERSION = "0.4.0-academic-refinement" as const;

export type WorkstationOperatingMode = "public_synthetic" | "local_restricted";

/**
 * Explicit operational boundary identifiers for FENOTIPE Research Workstation v0.4.0.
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
    nameId: "Dasbor Penelitian",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Overview of the active synthetic case or local examination, operating mode, parameter completeness, component eligibility, and applicability notices.",
    descriptionId: "Ringkasan kasus sintetis aktif atau pemeriksaan lokal, mode operasi, kelengkapan parameter, kelayakan komponen, dan catatan aplikabilitas.",
  },
  {
    id: "m02_data_input",
    code: "M02",
    nameEn: "Echocardiographic Data Input",
    nameId: "Masukan Data Ekokardiografi",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Structured 10-domain clinical input form with parameter definitions, measurement units, physiological range checks, explicit missing states, and zero direct identifiers.",
    descriptionId: "Formulir masukan klinis 10 domain terstruktur dengan definisi parameter, satuan pengukuran, pemeriksaan rentang fisiologis, status hilang eksplisit, tanpa identitas pasien.",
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
    descriptionEn: "Interactive anatomically oriented AHA 17-segment bull's-eye computing WMSI (at least 12 valid segments), level means, regional wall proxies, and spatial dispersion.",
    descriptionId: "Bull's-eye 17 segmen AHA interaktif berorientasi anatomis untuk menghitung WMSI (minimal 12 segmen valid), rerata tingkat ventrikel, proksi dinding regional, dan dispersi spasial.",
  },
  {
    id: "m04_lvef_calibration",
    code: "M04",
    nameEn: "LVEF Calibration (Component I)",
    nameId: "Kalibrasi LVEF (Komponen I)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Regularized linear calibration (Ridge, alpha = 1.0) and companion LVEF < 40% logistic classifier with optional non-leaking Biplane comparator and imputation audit.",
    descriptionId: "Kalibrasi regresi linear teregularisasi (Ridge, alpha = 1,0) dan pengklasifikasi pendamping LVEF < 40% beserta pembanding Biplane opsional tanpa kebocoran target dan audit imputasi.",
  },
  {
    id: "m05_mr_characterization",
    code: "M05",
    nameEn: "MR Characterization (Component II)",
    nameId: "Karakterisasi MR (Komponen II)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Multidomain 19-parameter L2 logistic model (strictly non-MR predictors) with standardized log-odds breakdown, aggregate global-index benchmark, and regional FDR transparency.",
    descriptionId: "Model logistik L2 multidomain 19 parameter (ketat bebas prediktor MR) dengan rincian log-odds terstandar, pembanding agregat indeks global, dan transparansi hasil FDR regional.",
  },
  {
    id: "m06_phenomapping",
    code: "M06",
    nameEn: "Continuous Phenomapping (Component III)",
    nameId: "Fenomapping Kontinu (Komponen III)",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Four-factor oriented exploratory factor analysis computing continuous signed coordinates (F1–F4) with strict 14-parameter complete-case guard and loading matrix.",
    descriptionId: "Analisis faktor eksploratori empat faktor terorientasi yang menghitung koordinat kontinu bertanda (F1–F4) dengan penjaga kasus lengkap 14 parameter ketat dan matriks muatan.",
  },
  {
    id: "m07_integrated_profile",
    code: "M07",
    nameEn: "Integrated Research Profile",
    nameId: "Profil Penelitian Terpadu",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Side-by-side three-component examination profile preserving distinct scientific meanings alongside live synthetic case comparison (including equal-WMSI profiles).",
    descriptionId: "Profil pemeriksaan tiga komponen berdampingan yang mempertahankan makna ilmiah terpisah disertai perbandingan kasus sintetis langsung (termasuk profil ber-WMSI identik).",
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
    descriptionEn: "Offline CSV template, schema validation, batch scoring across all three components, relative-time longitudinal comparison, and formula-safe CSV/JSON export.",
    descriptionId: "Templat CSV luring, validasi skema, skoring batch pada ketiga komponen, perbandingan longitudinal berbasis waktu relatif, serta ekspor CSV/JSON aman formula.",
  },
  {
    id: "m09_report_generator",
    code: "M09",
    nameEn: "Research Report Generator",
    nameId: "Generator Laporan Penelitian",
    availableInPublicSynthetic: true,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: false,
    consumesSharedEngine: true,
    descriptionEn: "Offline browser-local bilingual A4 vector PDF, CSV, and JSON research summary generator with 17-segment bull's-eye, four-factor chart, provenance hashes, and research notices.",
    descriptionId: "Generator laporan ringkasan penelitian PDF vektor A4 dwibahasa, CSV, dan JSON lokal di peramban berisi bull's-eye 17 segmen, grafik empat faktor, hash provenans, dan catatan penelitian.",
  },
  {
    id: "m10_clinical_adjudication",
    code: "M10",
    nameEn: "Blinded Clinical Adjudication",
    nameId: "Adjudikasi Klinis Tersamar",
    availableInPublicSynthetic: false,
    availableInLocalRestricted: true,
    requiresLocalOnlyBoundary: true,
    consumesSharedEngine: false,
    descriptionEn: "Restricted local blinded cardiologist review workflow preserving the 229-case manifest (100 random + 129 enriched), verified persistence, and controlled unblinding.",
    descriptionId: "Alur kerja telaah tersamar lokal terbatas untuk dokter spesialis jantung yang mempertahankan manifes 229 kasus (100 acak + 129 ambigu), penyimpanan terverifikasi, dan pembukaan samaran terkendali.",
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
    descriptionEn: "Bilingual research objectives, analytic populations, mathematical equations, hyperparameters, single-center temporal evaluation boundaries, and technical provenance.",
    descriptionId: "Tujuan penelitian dwibahasa, populasi analitik, persamaan matematis, hiperparameter, batas evaluasi temporal satu pusat, serta provenans teknis.",
  },
];

/** Backward-compatible alias for existing tests and docs. */
export const PLANNED_WORKSTATION_MODULES = WORKSTATION_MODULES;
