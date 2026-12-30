import datasetOverview from "../../../data/aggregate/dataset_overview.json";
import cohortCharacteristics from "../../../data/aggregate/cohort_characteristics.json";
import study1Evidence from "../../../data/aggregate/study1_lvef_calibration.json";
import study2Evidence from "../../../data/aggregate/study2_mr_characterization.json";
import study3Evidence from "../../../data/aggregate/study3_continuous_phenomapping.json";
import references95 from "../../../data/aggregate/references_95_verified.json";
import syntheticCases from "../../../data/synthetic/synthetic-cases.json";

export const RESEARCH_IDENTITY = {
  umbrellaName: "FENOTIPE Research",
  platformName: "FENOTIPE Research Platform",
  workstationName: "FENOTIPE Research Workstation",
  baselineVersion: "FENOTIPE-LOCKED-v3.0-2026-12-26",
  titleId:
    "Pengembangan Pendekatan Multidimensional Berbantuan Machine Learning untuk Karakterisasi Struktur dan Fungsi Jantung Berdasarkan Data Ekokardiografi",
  titleEn:
    "Development of a Machine Learning-Assisted Multidimensional Approach for Characterizing Cardiac Structure and Function Using Echocardiographic Data",
  promovendus: "dr. Sri Murdiati, Sp.JP(K), FIHA, FAsCC",
  departmentEn: "Department of Cardiology and Vascular Medicine, Faculty of Medicine, Universitas Syiah Kuala",
  departmentId: "Departemen Kardiologi dan Kedokteran Vaskular, Fakultas Kedokteran, Universitas Syiah Kuala",
  programEn: "Doctoral Program in Medical Sciences, Faculty of Medicine, Universitas Syiah Kuala",
  programId: "Program Studi Doktor Ilmu Kedokteran, Fakultas Kedokteran, Universitas Syiah Kuala",
  academicTagEn: "Doctoral Dissertation Portal",
  academicTagId: "Portal Penelitian Doktoral",
  location: "Banda Aceh, Indonesia",
  observationPeriod: "16 August 2019 – 9 September 2026",
  observationPeriodId: "16 Agustus 2019 – 9 September 2026",
  ethicsDeclaration: "Ethical Clearance No. 140/ETIK-RSUDZA/2026 (Protocol No. 26-06-153; valid 12 June 2026 – 12 June 2027; WHO 2011 & CIOMS 2016; PI-declared)",
  ethicsDeclarationId: "Kelaikan Etik No. 140/ETIK-RSUDZA/2026 (Protokol No. 26-06-153; berlaku 12 Juni 2026 – 12 Juni 2027; standar WHO 2011 dan CIOMS 2016)",
  noveltyClassification: "Improvement (Methodological & Clinical Characterization Refinement)",
} as const;

export const AGGREGATE_EVIDENCE = {
  dataset: datasetOverview,
  cohortCharacteristics,
  study1: study1Evidence,
  study2: study2Evidence,
  study3: study3Evidence,
  references: references95,
  syntheticCases,
} as const;

export const VALIDATION_STATUS_SUMMARY = {
  icrDecision: "CONDITIONAL COMPUTATIONAL ACCEPTANCE — NO MATERIAL COMPUTATIONAL ERROR IDENTIFIED WITHIN THE VERIFIED SCOPE",
  auditDate: "2026-12-27",
  totalVerificationItems: 115,
  strictPass: 104,
  passWithExplainedNumericalDifference: 1,
  strictToleranceAndEditorialFlagsResolved: 6,
  notVerifiedSourceBoundary: 2,
  pendingHumanClinicalAdjudication: 2,
  adjudicationSampleTotal: 229,
  adjudicationRandomStratified: 100,
  adjudicationEnrichedTargeted: 129,
  externalValidationStatus: "NOT YET CONDUCTED (frozen 2025–2026 temporal holdout is single-center temporal evaluation, NOT independent external validation)",
  clinicalReadinessStatus: "NOT CLINICALLY VALIDATED — RESEARCH AND EDUCATIONAL USE ONLY",
  auditErrataClosed: ["AC-01", "AC-02", "AC-03", "AC-04", "AC-05"],
  postAuditManuscriptCorrectionsClosed: ["NC-01", "NC-02", "MC-01", "MC-02", "MC-03", "MC-04", "SC-01", "SC-02", "SC-03", "SC-04"],
} as const;
