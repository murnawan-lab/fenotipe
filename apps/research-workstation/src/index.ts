import {
  MODEL_MANIFEST,
  runIntegratedResearchAssessment,
  runStudy1LvefCalibration,
  runStudy2MrCharacterization,
  runStudy3ContinuousPhenomapping,
} from "@fenotipe/scientific-engine";
import type { EchocardiographicInput } from "@fenotipe/data-schema";
import {
  LOCAL_RESTRICTED_WORKSTATION_STATUS,
  PUBLIC_SYNTHETIC_WORKSTATION_STATUS,
  RELEASE_VERSION,
  WORKSTATION_MODULES,
  WORKSTATION_OPERATIONAL_STATUS,
  type WorkstationEngineAdapter,
} from "./contracts/workstation-contracts";

export * from "./contracts/workstation-contracts";
export * from "./utils/csv-safe";
export * from "./reports/report-engine";
export { PublicWorkstationApp } from "./PublicWorkstationApp";

/**
 * Shared engine adapter binding the FENOTIPE Research Workstation to the exact
 * full-precision `@fenotipe/scientific-engine` verified against locked V3 Python models.
 * Note: Local-restricted modules (`src/local/*`) are intentionally NOT exported from
 * this public package entry point to enforce compile-time exclusion from public bundles.
 */
export function createWorkstationEngineAdapter(): WorkstationEngineAdapter {
  return {
    baselineVersion: MODEL_MANIFEST.baseline_version,
    releaseVersion: RELEASE_VERSION,
    evaluateSingleExamination: (input: EchocardiographicInput) =>
      runIntegratedResearchAssessment(input),
    evaluateComponent1Only: (input: EchocardiographicInput) =>
      runStudy1LvefCalibration(input),
    evaluateComponent2Only: (input: EchocardiographicInput) =>
      runStudy2MrCharacterization(input),
    evaluateComponent3Only: (input: EchocardiographicInput) =>
      runStudy3ContinuousPhenomapping(input),
  };
}

export const WORKSTATION_FOUNDATION_METADATA = {
  packageName: "@fenotipe/research-workstation",
  releaseVersion: RELEASE_VERSION,
  operationalStatus: WORKSTATION_OPERATIONAL_STATUS,
  publicSyntheticStatus: PUBLIC_SYNTHETIC_WORKSTATION_STATUS,
  localRestrictedStatus: LOCAL_RESTRICTED_WORKSTATION_STATUS,
  baselineVersion: MODEL_MANIFEST.baseline_version,
  moduleCount: WORKSTATION_MODULES.length,
  publicSyntheticModuleCount: WORKSTATION_MODULES.filter((m) => m.availableInPublicSynthetic).length,
  localRestrictedModuleCount: WORKSTATION_MODULES.filter((m) => m.availableInLocalRestricted).length,
  networkTransmissionPolicy: "STRICT_ZERO_TELEMETRY_AND_ZERO_EXTERNAL_DATA_EGRESS",
  clinicalUseStatus: "NOT_AUTHORIZED_FOR_CLINICAL_DIAGNOSIS_OR_PATIENT_CARE",
} as const;
