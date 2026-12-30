import React, { createContext, useContext, useMemo, useState } from "react";
import type {
  EchocardiographicInput,
  IntegratedResearchAssessment,
  SegmentKey,
  WallMotionScore,
} from "@fenotipe/data-schema";
import { runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import syntheticCasesRaw from "../../../../data/synthetic/synthetic-cases.json";
import type {
  WorkstationModuleId,
  WorkstationOperatingMode,
} from "../contracts/workstation-contracts";

export interface SyntheticCaseRecord {
  id: string;
  labelEn: string;
  labelId: string;
  categoryEn: string;
  categoryId: string;
  summaryEn: string;
  summaryId: string;
  input: EchocardiographicInput;
}

export const SYNTHETIC_CASES = syntheticCasesRaw as unknown as SyntheticCaseRecord[];

export const EMPTY_EXAM_INPUT: EchocardiographicInput = {
  age_years: null,
  sex_M: null,
  lvef_teich_pct: null,
  lvef_primary_pct: null,
  lvidd_mm: null,
  lvids_mm: null,
  ivsd_mm: null,
  lvpwd_mm: null,
  lvmi_g_m2: null,
  rwt: null,
  la_dim_mm: null,
  la_ao_ratio: null,
  dx_arrhythmia_af: null,
  has_rhd_or_primary_valve_dx: null,
  e_a_ratio: null,
  e_e_prime_ratio: null,
  dt_ms: null,
  mr_severity_ord: null,
  tr_severity_ord: null,
  tapse_cm: null,
  rv_dim_mm: null,
  segments_17: {},
  direct_wmsi: undefined,
};

function cloneInput(src: EchocardiographicInput): EchocardiographicInput {
  return {
    ...src,
    segments_17: src.segments_17 ? { ...src.segments_17 } : {},
    direct_wmsi: src.direct_wmsi ? { ...src.direct_wmsi } : undefined,
  };
}

export interface WorkstationState {
  mode: WorkstationOperatingMode;
  activeModule: WorkstationModuleId;
  setActiveModule: (m: WorkstationModuleId) => void;
  activeCaseId: string | null;
  examOrCaseId: string;
  setExamOrCaseId: (id: string) => void;
  caseLabel: string;
  input: EchocardiographicInput;
  isModified: boolean;
  observedBiplaneComparatorPct: number | null;
  setObservedBiplaneComparatorPct: (v: number | null) => void;
  compareCaseId: string;
  setCompareCaseId: (id: string) => void;
  assessment: IntegratedResearchAssessment;
  selectSyntheticCase: (caseId: string) => void;
  updateInput: (patch: Partial<EchocardiographicInput>) => void;
  updateSegment: (key: SegmentKey, score: WallMotionScore) => void;
  setAllSegments: (segments: EchocardiographicInput["segments_17"]) => void;
  updateDirectWmsi: (patch: Partial<NonNullable<EchocardiographicInput["direct_wmsi"]>> | null) => void;
  resetActiveCase: () => void;
  clearExaminationState: () => void;
  loadLocalExaminationRecord: (examId: string, label: string, input: EchocardiographicInput, biplaneObs?: number | null) => void;
}

const WorkstationContext = createContext<WorkstationState | null>(null);

export function WorkstationProvider({
  mode,
  initialModule = "m01_dashboard",
  children,
}: {
  mode: WorkstationOperatingMode;
  initialModule?: WorkstationModuleId;
  children: React.ReactNode;
}) {
  const defaultCase = SYNTHETIC_CASES[1] ?? SYNTHETIC_CASES[0]; // Default SYN-02 (rich anterior/apical RWMA & equal-WMSI partner for SYN-03)
  const [activeModule, setActiveModule] = useState<WorkstationModuleId>(initialModule);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(defaultCase.id);
  const [examOrCaseId, setExamOrCaseId] = useState<string>(defaultCase.id);
  const [caseLabel, setCaseLabel] = useState<string>(defaultCase.labelEn);
  const [input, setInput] = useState<EchocardiographicInput>(() => cloneInput(defaultCase.input));
  const [isModified, setIsModified] = useState<boolean>(false);
  const [observedBiplaneComparatorPct, setObservedBiplaneComparatorPct] = useState<number | null>(null);
  const [compareCaseId, setCompareCaseId] = useState<string>("SYN-03");

  const assessment = useMemo(() => runIntegratedResearchAssessment(input), [input]);

  const selectSyntheticCase = (caseId: string) => {
    const found = SYNTHETIC_CASES.find((c) => c.id === caseId);
    if (!found) return;
    setActiveCaseId(found.id);
    setExamOrCaseId(found.id);
    setCaseLabel(found.labelEn);
    setInput(cloneInput(found.input));
    setObservedBiplaneComparatorPct(null);
    setIsModified(false);
    if (found.id === "SYN-02") setCompareCaseId("SYN-03");
    else if (found.id === "SYN-03") setCompareCaseId("SYN-02");
  };

  const updateInput = (patch: Partial<EchocardiographicInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
    setIsModified(true);
  };

  const updateSegment = (key: SegmentKey, score: WallMotionScore) => {
    setInput((prev) => ({
      ...prev,
      segments_17: { ...(prev.segments_17 ?? {}), [key]: score },
    }));
    setIsModified(true);
  };

  const setAllSegments = (segments: EchocardiographicInput["segments_17"]) => {
    setInput((prev) => ({ ...prev, segments_17: segments ? { ...segments } : {} }));
    setIsModified(true);
  };

  const updateDirectWmsi = (patch: Partial<NonNullable<EchocardiographicInput["direct_wmsi"]>> | null) => {
    setInput((prev) => ({
      ...prev,
      direct_wmsi: patch === null ? undefined : { ...(prev.direct_wmsi ?? {}), ...patch },
    }));
    setIsModified(true);
  };

  const resetActiveCase = () => {
    if (activeCaseId) {
      selectSyntheticCase(activeCaseId);
    } else {
      selectSyntheticCase(defaultCase.id);
    }
  };

  const clearExaminationState = () => {
    setActiveCaseId(null);
    setExamOrCaseId(mode === "public_synthetic" ? "SYN-CUSTOM-CLEARED" : "LOCAL-EXAM-CLEARED");
    setCaseLabel(mode === "public_synthetic" ? "Cleared Synthetic Input State" : "Cleared Local Examination State");
    setInput(cloneInput(EMPTY_EXAM_INPUT));
    setObservedBiplaneComparatorPct(null);
    setIsModified(false);
  };

  const loadLocalExaminationRecord = (
    examId: string,
    label: string,
    recInput: EchocardiographicInput,
    biplaneObs: number | null = null,
  ) => {
    setActiveCaseId(null);
    setExamOrCaseId(examId);
    setCaseLabel(label);
    setInput(cloneInput(recInput));
    setObservedBiplaneComparatorPct(biplaneObs);
    setIsModified(false);
  };

  return (
    <WorkstationContext.Provider
      value={{
        mode,
        activeModule,
        setActiveModule,
        activeCaseId,
        examOrCaseId,
        setExamOrCaseId,
        caseLabel,
        input,
        isModified,
        observedBiplaneComparatorPct,
        setObservedBiplaneComparatorPct,
        compareCaseId,
        setCompareCaseId,
        assessment,
        selectSyntheticCase,
        updateInput,
        updateSegment,
        setAllSegments,
        updateDirectWmsi,
        resetActiveCase,
        clearExaminationState,
        loadLocalExaminationRecord,
      }}
    >
      {children}
    </WorkstationContext.Provider>
  );
}

export function useWorkstation(): WorkstationState {
  const ctx = useContext(WorkstationContext);
  if (!ctx) throw new Error("useWorkstation must be used within WorkstationProvider");
  return ctx;
}
