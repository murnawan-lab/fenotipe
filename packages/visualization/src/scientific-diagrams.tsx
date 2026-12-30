import React from "react";
import { Locale, SEGMENT_DEFINITIONS_17, formatLocaleNumber } from "@fenotipe/data-schema";

const NAVY = "#0F2537";
const TEAL = "#0E6B74";
const BLUE = "#1D4ED8";
const INDIGO = "#4338CA";
const AMBER = "#B45309";
const SLATE = "#475569";
const MUTED = "#64748B";
const GRID = "#E2E8F0";
const BG_LIGHT = "#F8FAFC";

/* ============================================================================
 * DIAGRAM 1: THEORETICAL FRAMEWORK (Kerangka Teoritis)
 * ============================================================================ */
export function TheoreticalFrameworkDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg
      viewBox="0 0 820 340"
      className="fn-svg-chart"
      role="img"
      aria-label={id ? "Diagram Kerangka Teoritis Penelitian" : "Theoretical Framework Diagram"}
    >
      <defs>
        <marker id="fn-arrow-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>

      {/* Top clinical problem bar */}
      <rect x="30" y="14" width="760" height="48" rx="7" fill={NAVY} />
      <text x="410" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
        {id
          ? "PERSOALAN KLINIS EKOKARDIOGRAFI RUTIN: REDUKSI KE INDEKS GLOBAL TUNGGAL (LVEF)"
          : "CLINICAL PROBLEM IN ROUTINE ECHOCARDIOGRAPHY: REDUCTION TO SINGLE GLOBAL INDICES (LVEF)"}
      </text>
      <text x="410" y="51" textAnchor="middle" fontSize="10" fill="#CBD5E1">
        {id
          ? "Menyamarkan asimetri gerak dinding regional, interaksi multidomain katup, dan struktur fenotipe kontinu"
          : "Obscures regional wall-motion asymmetry, multidomain valvular coupling, and continuous phenotypic structure"}
      </text>

      {/* 4 Theoretical Pillars */}
      {[
        {
          x: 24,
          col: TEAL,
          num: id ? "PILAR 1" : "PILLAR 1",
          title: id ? "Mekanika Sistolik & Geometri LV" : "LV Systolic Mechanics & Geometry",
          l1: id ? "Model 17 segmen AHA/ASE" : "AHA/ASE 17-segment model",
          l2: id ? "Asumsi elipsoid Teichholz" : "Teichholz ellipsoid assumption",
          l3: id ? "vs penjumlahan cakram Biplane" : "vs Biplane disc summation",
          l4: id ? "Efek RWMA apikal & tengah" : "Mid/apical RWMA distortion",
        },
        {
          x: 220,
          col: BLUE,
          num: id ? "PILAR 2" : "PILLAR 2",
          title: id ? "Aparatus Mitral & Multidomain" : "Mitral Apparatus & Multidomain",
          l1: id ? "Gaya penutupan vs tethering" : "Closing vs tethering forces",
          l2: id ? "Remodeling LA, LV & anulus" : "LA, LV & annular remodeling",
          l3: id ? "Tekanan pengisian & sisi kanan" : "Filling pressure & right heart",
          l4: id ? "Proksi segmen posteromedial" : "Posteromedial wall proxy",
        },
        {
          x: 416,
          col: INDIGO,
          num: id ? "PILAR 3" : "PILLAR 3",
          title: id ? "Teori Faktor Laten Kontinu" : "Continuous Latent Factor Theory",
          l1: id ? "Varians fisiologis bersama" : "Shared physiological variance",
          l2: id ? "vs varians unik parameter" : "vs parameter-specific variance",
          l3: id ? "Analisis Paralel Horn & EFA" : "Horn Parallel Analysis & EFA",
          l4: id ? "Gradien kontinu vs klaster" : "Continuous gradient vs clusters",
        },
        {
          x: 612,
          col: AMBER,
          num: id ? "PILAR 4" : "PILLAR 4",
          title: id ? "Validasi Statistical Learning" : "Statistical Learning Validation",
          l1: id ? "Pemisahan temporal pasien" : "Patient-level temporal split",
          l2: id ? "Parsimoni & kalibrasi model" : "Model parsimony & calibration",
          l3: id ? "Kendali multiplisitas BH-FDR" : "BH-FDR multiplicity control",
          l4: id ? "Pelaporan hasil negatif jujur" : "Honest negative reporting",
        },
      ].map((p) => (
        <g key={p.num}>
          <line x1={p.x + 92} y1="62" x2={p.x + 92} y2="86" stroke={NAVY} strokeWidth="1.5" markerEnd="url(#fn-arrow-navy)" />
          <rect x={p.x} y="90" width="184" height="146" rx="6" fill="#FFFFFF" stroke={p.col} strokeWidth="1.8" />
          <rect x={p.x} y="90" width="184" height="24" rx="5" fill={p.col} />
          <text x={p.x + 92} y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">{p.num}</text>
          <text x={p.x + 92} y="131" textAnchor="middle" fontSize="10.2" fontWeight="700" fill={NAVY}>{p.title}</text>
          <text x={p.x + 12} y="154" fontSize="9.4" fill={SLATE}>• {p.l1}</text>
          <text x={p.x + 12} y="172" fontSize="9.4" fill={SLATE}>• {p.l2}</text>
          <text x={p.x + 12} y="190" fontSize="9.4" fill={SLATE}>• {p.l3}</text>
          <text x={p.x + 12} y="208" fontSize="9.4" fill={SLATE}>• {p.l4}</text>
          <line x1={p.x + 92} y1="236" x2={p.x + 92} y2="264" stroke={NAVY} strokeWidth="1.5" markerEnd="url(#fn-arrow-navy)" />
        </g>
      ))}

      {/* Bottom synthesis bar */}
      <rect x="30" y="268" width="760" height="56" rx="7" fill="#E6F4F1" stroke={TEAL} strokeWidth="1.8" />
      <text x="410" y="290" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={NAVY}>
        {id
          ? "LANDASAN PENDEKATAN MULTIDIMENSIONAL BERBANTUAN MACHINE LEARNING"
          : "FOUNDATION FOR MACHINE LEARNING-ASSISTED MULTIDIMENSIONAL CHARACTERIZATION"}
      </text>
      <text x="410" y="309" textAnchor="middle" fontSize="10" fill={SLATE}>
        {id
          ? "Kalibrasi Pengukuran LVEF (Komponen I) · Karakterisasi MR Multidomain (Komponen II) · Representasi Fenotipe Kontinu (Komponen III)"
          : "LVEF Measurement Calibration (Component I) · Multidomain MR Characterization (Component II) · Continuous Phenotype Representation (Component III)"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 2: CONCEPTUAL FRAMEWORK (Kerangka Konseptual)
 * ============================================================================ */
export function ConceptualFrameworkDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg
      viewBox="0 0 820 350"
      className="fn-svg-chart"
      role="img"
      aria-label={id ? "Diagram Kerangka Konseptual Penelitian" : "Conceptual Framework Diagram"}
    >
      <defs>
        <marker id="fn-arrow-cf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>

      {/* Left: Input Domains */}
      <rect x="16" y="22" width="215" height="306" rx="7" fill={BG_LIGHT} stroke={NAVY} strokeWidth="1.6" />
      <rect x="16" y="22" width="215" height="30" rx="6" fill={NAVY} />
      <text x="123" y="41" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
        {id ? "DOMAIN PARAMETER EKOKARDIOGRAFI" : "ECHOCARDIOGRAPHIC DOMAINS"}
      </text>
      {[
        id ? "1. Demografi & Irama (Usia, JK, FA)" : "1. Demographics & Rhythm (Age, Sex, AF)",
        id ? "2. Fungsi Sistolik Global (LVEF)" : "2. Global Systolic Function (LVEF)",
        id ? "3. Mekanika Regional 17 Segmen" : "3. 17-Segment Regional Mechanics",
        id ? "4. Geometri & Massa LV (LVID, LVMI, RWT)" : "4. LV Geometry & Mass (LVID, LVMI, RWT)",
        id ? "5. Remodeling Atrium Kiri (LA, LA/Ao)" : "5. Left Atrial Remodeling (LA, LA/Ao)",
        id ? "6. Pengisian Diastolik (E/A, E/e′, DT)" : "6. Diastolic Filling (E/A, E/e′, DT)",
        id ? "7. Fungsi & Ukuran RV (TAPSE, RV)" : "7. RV Function & Size (TAPSE, RV)",
        id ? "8. Dokumentasi Katup Ketat (MR, TR)" : "8. Strict Valve Status (MR, TR)",
      ].map((txt, idx) => (
        <g key={txt}>
          <rect x="28" y={62 + idx * 32} width="191" height="25" rx="4" fill="#FFFFFF" stroke={GRID} />
          <text x="36" y={78 + idx * 32} fontSize="9.3" fill={NAVY}>{txt}</text>
        </g>
      ))}

      {/* Middle: Three Parallel Analytical Components */}
      {[
        {
          y: 26,
          col: TEAL,
          title: id ? "Komponen I: Kalibrasi LVEF" : "Component I: LVEF Calibration",
          sub: id ? "Regresi Ridge & Logistik L2 (<40%)" : "Ridge Regression & L2 Logit (<40%)",
          out: id ? "Koreksi bias & diskordansi Teichholz–Biplane" : "Reduces Teichholz–Biplane bias & error",
        },
        {
          y: 130,
          col: BLUE,
          title: id ? "Komponen II: Karakterisasi MR ≥ 3" : "Component II: MR ≥ 3 Characterization",
          sub: id ? "Regresi Logistik L2 Multidomain (0 fitur MR)" : "Multidomain L2 Logistic (0 MR features)",
          out: id ? "Diskriminasi lintas-seksional & asosiasi regional" : "Cross-sectional discrimination & regional ORs",
        },
        {
          y: 234,
          col: INDIGO,
          title: id ? "Komponen III: Fenomapping Kontinu" : "Component III: Continuous Phenomapping",
          sub: id ? "EFA Varimax Terorientasi (4 Faktor, 14 parameter)" : "Oriented Varimax EFA (4 Factors, 14 params)",
          out: id ? "Koordinat kontinu F1–F4 stabil secara temporal" : "Temporally stable F1–F4 continuous axes",
        },
      ].map((c) => (
        <g key={c.title}>
          <line x1="231" y1={c.y + 46} x2="274" y2={c.y + 46} stroke={NAVY} strokeWidth="1.6" markerEnd="url(#fn-arrow-cf)" />
          <rect x="278" y={c.y} width="290" height="90" rx="7" fill="#FFFFFF" stroke={c.col} strokeWidth="2" />
          <rect x="278" y={c.y} width="290" height="24" rx="6" fill={c.col} />
          <text x="423" y={c.y + 16} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#FFFFFF">{c.title}</text>
          <text x="423" y={c.y + 46} textAnchor="middle" fontSize="9.6" fontWeight="600" fill={NAVY}>{c.sub}</text>
          <text x="423" y={c.y + 68} textAnchor="middle" fontSize="9.2" fill={SLATE}>{c.out}</text>
          <line x1="568" y1={c.y + 46} x2="610" y2="174" stroke={NAVY} strokeWidth="1.5" markerEnd="url(#fn-arrow-cf)" />
        </g>
      ))}

      {/* Explicit No-Chaining Note */}
      <text x="423" y="124" textAnchor="middle" fontSize="8.5" fontStyle="italic" fill={AMBER}>
        {id ? "Paralel & independen (keluaran K1 tidak masuk K2/K3)" : "Parallel & independent (C1 output never feeds C2/C3)"}
      </text>
      <text x="423" y="228" textAnchor="middle" fontSize="8.5" fontStyle="italic" fill={AMBER}>
        {id ? "Tanpa skor komposit buatan maupun klaster paksa" : "No invented composite score or forced clusters"}
      </text>

      {/* Right: Conceptual Synthesis */}
      <rect x="614" y="54" width="190" height="242" rx="7" fill="#F0FDFA" stroke={TEAL} strokeWidth="2" />
      <rect x="614" y="54" width="190" height="32" rx="6" fill={TEAL} />
      <text x="709" y="74" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#FFFFFF">
        {id ? "SINTESIS ILMIAH TERPADU" : "INTEGRATED SYNTHESIS"}
      </text>
      {[
        id ? "Pengukuran lebih presisi" : "More precise measurement",
        id ? "Karakterisasi katup kontekstual" : "Contextual MR characterization",
        id ? "Representasi struktur kontinu" : "Continuous structural mapping",
        id ? "Parsimoni model linier/laten" : "Linear & latent parsimony",
        id ? "Batas inferensi transparan" : "Transparent inference limits",
        id ? "Bukan alat diagnosis klinis" : "Not a clinical diagnostic tool",
      ].map((it, idx) => (
        <text key={it} x="626" y={112 + idx * 29} fontSize="9.5" fill={idx === 5 ? AMBER : NAVY} fontWeight={idx === 5 ? "700" : "500"}>
          • {it}
        </text>
      ))}
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 3: INTEGRATION OF THREE PARALLEL RESEARCH COMPONENTS
 * ============================================================================ */
export function ThreeComponentsIntegrationDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg
      viewBox="0 0 820 260"
      className="fn-svg-chart"
      role="img"
      aria-label={id ? "Diagram Integrasi Tiga Komponen Penelitian Paralel" : "Three Parallel Research Components Integration Diagram"}
    >
      <rect x="20" y="14" width="780" height="40" rx="6" fill={NAVY} />
      <text x="410" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
        {id
          ? "ARSIP EKOKARDIOGRAFI RUTIN RSUD dr. ZAINOEL ABIDIN (2019–2026 · 13.745 PEMERIKSAAN)"
          : "ROUTINE ECHOCARDIOGRAPHY ARCHIVE — RSUD dr. ZAINOEL ABIDIN (2019–2026 · 13,745 EXAMINATIONS)"}
      </text>

      {[
        {
          x: 20,
          col: TEAL,
          layer: id ? "LAPISAN 1 · PENGUKURAN" : "LAYER 1 · MEASUREMENT",
          title: id ? "Komponen I: Kalibrasi LVEF" : "Component I: LVEF Calibration",
          cohort: id ? "n = 3.793 (2.169 dev / 1.624 eval)" : "n = 3,793 (2,169 dev / 1,624 eval)",
          question: id ? "Menurunkan diskordansi Teichholz–Biplane" : "Reduces Teichholz–Biplane discordance",
          limit: id ? "LoA residual 15,59 pp; bukan pengganti Biplane" : "Residual LoA 15.59 pp; cannot replace Biplane",
        },
        {
          x: 286,
          col: BLUE,
          layer: id ? "LAPISAN 2 · KARAKTERISASI" : "LAYER 2 · CHARACTERIZATION",
          title: id ? "Komponen II: Karakterisasi MR ≥ 3" : "Component II: MR ≥ 3 Characterization",
          cohort: id ? "n = 8.732 (5.832 dev / 2.900 eval)" : "n = 8,732 (5,832 dev / 2,900 eval)",
          question: id ? "Integrasi 19 parameter non-MR multidomain" : "Integrates 19 non-MR multidomain parameters",
          limit: id ? "Lintas-seksional non-kausal; bukan prediksi masa depan" : "Cross-sectional non-causal; not future prediction",
        },
        {
          x: 552,
          col: INDIGO,
          layer: id ? "LAPISAN 3 · REPRESENTASI" : "LAYER 3 · REPRESENTATION",
          title: id ? "Komponen III: Fenomapping Kontinu" : "Component III: Continuous Phenomapping",
          cohort: id ? "n = 7.061 (4.533 dev / 2.528 eval)" : "n = 7,061 (4,533 dev / 2,528 eval)",
          question: id ? "4 dimensi laten kontinu stabil (φ ≥ 0,987)" : "4 temporally stable continuous axes (φ ≥ 0.987)",
          limit: id ? "Kasus lengkap ketat; bukan 4 kelas diagnosis" : "Strict complete-case; not 4 disease categories",
        },
      ].map((c) => (
        <g key={c.layer}>
          <line x1={c.x + 124} y1="54" x2={c.x + 124} y2="76" stroke={c.col} strokeWidth="2" />
          <rect x={c.x} y="76" width="248" height="122" rx="6" fill="#FFFFFF" stroke={c.col} strokeWidth="1.8" />
          <rect x={c.x} y="76" width="248" height="24" rx="5" fill={c.col} />
          <text x={c.x + 124} y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#FFFFFF">{c.layer}</text>
          <text x={c.x + 124} y="117" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>{c.title}</text>
          <text x={c.x + 124} y="136" textAnchor="middle" fontSize="9.2" fontWeight="600" fill={c.col}>{c.cohort}</text>
          <text x={c.x + 124} y="155" textAnchor="middle" fontSize="9.1" fill={SLATE}>{c.question}</text>
          <text x={c.x + 124} y="179" textAnchor="middle" fontSize="8.6" fontStyle="italic" fill={AMBER}>{c.limit}</text>
        </g>
      ))}

      <rect x="20" y="212" width="780" height="36" rx="6" fill="#FFFBEB" stroke={AMBER} strokeWidth="1.4" />
      <text x="410" y="234" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#92400E">
        {id
          ? "Integrasi dilakukan pada tataran konseptual, teoritis, dan interpretatif — BUKAN pipeline prediksi serial dan BUKAN tiga kohort eksternal terpisah"
          : "Integrated conceptually, theoretically, and clinically — NOT a serial prediction pipeline and NOT three independent external cohorts"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 4: POPULATION SELECTION FLOWCHART (Alur Seleksi Populasi)
 * ============================================================================ */
export function PopulationSelectionFlowDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg
      viewBox="0 0 820 385"
      className="fn-svg-chart"
      role="img"
      aria-label={id ? "Diagram Alur Seleksi Populasi Penelitian" : "Population Selection Flowchart"}
    >
      <defs>
        <marker id="fn-arrow-flow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>

      {/* Step 1: Source archive */}
      <rect x="195" y="10" width="430" height="46" rx="6" fill={NAVY} />
      <text x="410" y="29" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
        {id ? "Arsip Ekokardiografi Rumah Sakit (16 Agt 2019 – 9 Sep 2026)" : "Hospital Echocardiography Archive (16 Aug 2019 – 9 Sep 2026)"}
      </text>
      <text x="410" y="46" textAnchor="middle" fontSize="9.6" fill="#CBD5E1">
        {id ? "13.745 pemeriksaan · 11.596 entitas pasien total (13.732 tanggal valid)" : "13,745 examinations · 11,596 total patient entities (13,732 valid dates)"}
      </text>
      <line x1="410" y1="56" x2="410" y2="82" stroke={NAVY} strokeWidth="1.6" markerEnd="url(#fn-arrow-flow)" />

      {/* Exclusion box 1 */}
      <line x1="410" y1="69" x2="598" y2="69" stroke={AMBER} strokeWidth="1.4" />
      <rect x="598" y="54" width="208" height="44" rx="5" fill="#FFFBEB" stroke={AMBER} strokeWidth="1.2" />
      <text x="702" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400E">
        {id ? "Eksklusi Penautan Non-Tier-1" : "Excluded Non-Tier-1 Linkage"}
      </text>
      <text x="702" y="87" textAnchor="middle" fontSize="8.6" fill={SLATE}>
        {id ? "Tier 2: 738 · Tier 3: 599 pemeriksaan" : "Tier 2: 738 · Tier 3: 599 exams"}
      </text>

      {/* Step 2: Tier-1 verified */}
      <rect x="210" y="86" width="400" height="46" rx="6" fill="#FFFFFF" stroke={TEAL} strokeWidth="1.8" />
      <text x="410" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>
        {id ? "Penautan Rekam Medis Terverifikasi Ketat (Tier 1)" : "Strict Verified Medical-Record Linkage (Tier 1)"}
      </text>
      <text x="410" y="122" textAnchor="middle" fontSize="9.4" fill={SLATE}>
        {id ? "12.408 pemeriksaan (90,3%) · 10.852 entitas pasien terverifikasi" : "12,408 examinations (90.3%) · 10,852 verified patient entities"}
      </text>
      <line x1="410" y1="132" x2="410" y2="158" stroke={NAVY} strokeWidth="1.6" markerEnd="url(#fn-arrow-flow)" />

      {/* Exclusion box 2 */}
      <line x1="410" y1="145" x2="598" y2="145" stroke={AMBER} strokeWidth="1.4" />
      <rect x="598" y="130" width="208" height="44" rx="5" fill="#FFFBEB" stroke={AMBER} strokeWidth="1.2" />
      <text x="702" y="147" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400E">
        {id ? "Filter Dewasa, Tanggal & Duplikat" : "Adult, Date & Duplicate Filters"}
      </text>
      <text x="702" y="163" textAnchor="middle" fontSize="8.6" fill={SLATE}>
        {id ? "Usia <18 thn, tanggal tak valid, duplikat" : "Age <18 yr, invalid dates, same-day dups"}
      </text>

      {/* Step 3: Eligible adult pool */}
      <rect x="210" y="162" width="400" height="44" rx="6" fill="#F0FDFA" stroke={TEAL} strokeWidth="1.6" />
      <text x="410" y="181" textAnchor="middle" fontSize="10.2" fontWeight="700" fill={NAVY}>
        {id ? "Populasi Dewasa Terverifikasi Non-Duplikat" : "Verified Non-Duplicate Adult Base Pool"}
      </text>
      <text x="410" y="197" textAnchor="middle" fontSize="9.2" fill={SLATE}>
        {id ? "Pemisahan Temporal Berbasis Pasien: Dev (2019–2024) vs Eval (2025–2026)" : "Patient-Disjoint Temporal Split: Dev (2019–2024) vs Eval (2025–2026)"}
      </text>

      {/* Branch lines to 3 components */}
      <line x1="410" y1="206" x2="410" y2="224" stroke={NAVY} strokeWidth="1.6" />
      <line x1="142" y1="224" x2="678" y2="224" stroke={NAVY} strokeWidth="1.6" />
      <line x1="142" y1="224" x2="142" y2="244" stroke={TEAL} strokeWidth="1.6" markerEnd="url(#fn-arrow-flow)" />
      <line x1="410" y1="224" x2="410" y2="244" stroke={BLUE} strokeWidth="1.6" markerEnd="url(#fn-arrow-flow)" />
      <line x1="678" y1="224" x2="678" y2="244" stroke={INDIGO} strokeWidth="1.6" markerEnd="url(#fn-arrow-flow)" />

      {/* 3 Component Cohort Boxes */}
      {[
        {
          x: 20,
          col: TEAL,
          title: id ? "Komponen I · Kalibrasi LVEF" : "Component I · LVEF Calibration",
          crit: id ? "Pasangan Teichholz + Biplane (3.978; 185 ulangan dev dieksklusi)" : "Paired Teichholz + Biplane (3,978; 185 dev repeats excluded)",
          nTot: id ? "Total Analitik: 3.793 pemeriksaan" : "Analytic Total: 3,793 exams",
          split: id ? "Dev: 2.169 (1.976 pasien) | Eval: 1.624 (1.504 pasien)" : "Dev: 2,169 (1,976 pts) | Eval: 1,624 (1,504 pts)",
          extra: id ? "Pasien baru murni: 1.559 · Longitudinal: 868" : "Genuinely new pts: 1,559 · Longitudinal: 868",
        },
        {
          x: 286,
          col: BLUE,
          title: id ? "Komponen II · Karakterisasi MR" : "Component II · MR Characterization",
          crit: id ? "Tanpa PJR/katup primer (8.844) & status MR jelas (112 tak jelas)" : "Excl. RHD/primary valve (8,844) & known MR (112 unknown)",
          nTot: id ? "Total Analitik: 8.732 pemeriksaan/pasien" : "Analytic Total: 8,732 exams/patients",
          split: id ? "Dev: 5.832 (348 MR ≥ 3) | Eval: 2.900 (199 MR ≥ 3)" : "Dev: 5,832 (348 MR ≥ 3) | Eval: 2,900 (199 MR ≥ 3)",
          extra: id ? "Subgrup non-organik: 8.351 · PISA EROA: 1.739" : "Non-organic subset: 8,351 · PISA EROA: 1,739",
        },
        {
          x: 552,
          col: INDIGO,
          title: id ? "Komponen III · Fenomapping" : "Component III · Phenomapping",
          crit: id ? "Kasus lengkap ketat 14 parameter inti (nol imputasi)" : "Strict complete-case 14 core parameters (zero imputation)",
          nTot: id ? "Total Analitik: 7.061 pemeriksaan/pasien" : "Analytic Total: 7,061 exams/patients",
          split: id ? "Dev: 4.533 pasien | Eval: 2.528 pasien" : "Dev: 4,533 patients | Eval: 2,528 patients",
          extra: id ? "Sensitivitas 12 var: 7.163 · 16 var (+AR/MS): 976" : "12-param sens: 7,163 · 16-param (+AR/MS): 976",
        },
      ].map((b) => (
        <g key={b.title}>
          <rect x={b.x} y="248" width="248" height="126" rx="6" fill="#FFFFFF" stroke={b.col} strokeWidth="1.8" />
          <rect x={b.x} y="248" width="248" height="24" rx="5" fill={b.col} />
          <text x={b.x + 124} y="264" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">{b.title}</text>
          <text x={b.x + 124} y="286" textAnchor="middle" fontSize="8.3" fill={SLATE}>{b.crit}</text>
          <text x={b.x + 124} y="308" textAnchor="middle" fontSize="9.6" fontWeight="700" fill={NAVY}>{b.nTot}</text>
          <text x={b.x + 124} y="328" textAnchor="middle" fontSize="8.4" fill={SLATE}>{b.split}</text>
          <text x={b.x + 124} y="352" textAnchor="middle" fontSize="8.3" fill={b.col}>{b.extra}</text>
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 5: ANALYTIC POPULATIONS BY COMPONENT (Populasi Analitik per Komponen)
 * ============================================================================ */
export function ComponentAnalyticPopulationsDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  const rows = [
    {
      label: id ? "Komponen I · Kalibrasi LVEF" : "Component I · LVEF Calibration",
      dev: 2169,
      evalN: 1624,
      total: 3793,
      col: TEAL,
      note: id ? "Berpasangan Teichholz–Biplane" : "Paired Teichholz–Biplane",
    },
    {
      label: id ? "Komponen II · Karakterisasi MR" : "Component II · MR Characterization",
      dev: 5832,
      evalN: 2900,
      total: 8732,
      col: BLUE,
      note: id ? "Non-PJR/katup primer, MR diketahui" : "Non-RHD/primary valve, known MR",
    },
    {
      label: id ? "Komponen III · Fenomapping (14 var)" : "Component III · Phenomapping (14 vars)",
      dev: 4533,
      evalN: 2528,
      total: 7061,
      col: INDIGO,
      note: id ? "Kasus lengkap ketat 14 parameter" : "Strict complete-case 14 parameters",
    },
    {
      label: id ? "Sensitivitas Komponen I (IPW Target)" : "Component I Sensitivity (IPW Target)",
      dev: 6500,
      evalN: 3904,
      total: 10404,
      col: SLATE,
      note: id ? "Populasi Teichholz dewasa Tier 1" : "Adult Tier-1 Teichholz pool",
    },
  ];
  const maxVal = 11000;
  const padL = 240, padR = 95, plotW = 780 - padL - padR;

  return (
    <svg
      viewBox="0 0 780 235"
      className="fn-svg-chart"
      role="img"
      aria-label={id ? "Diagram Populasi Analitik per Komponen" : "Analytic Populations by Component"}
    >
      <g transform={`translate(${padL}, 10)`} fontSize="10" fill={NAVY}>
        <rect x="0" y="0" width="12" height="12" fill={NAVY} rx="2" />
        <text x="17" y="10">{id ? "Pengembangan (2019–2024)" : "Development (2019–2024)"}</text>
        <rect x="195" y="0" width="12" height="12" fill={TEAL} rx="2" />
        <text x="212" y="10">{id ? "Evaluasi Temporal Beku (2025–2026)" : "Frozen Temporal Evaluation (2025–2026)"}</text>
      </g>

      {[0, 2500, 5000, 7500, 10000].map((tk) => {
        const x = padL + (tk / maxVal) * plotW;
        return (
          <g key={tk}>
            <line x1={x} x2={x} y1="34" y2="198" stroke={GRID} strokeDasharray="3 3" />
            <text x={x} y="214" textAnchor="middle" fontSize="9.5" fill={MUTED}>
              {tk.toLocaleString(id ? "id-ID" : "en-US")}
            </text>
          </g>
        );
      })}

      {rows.map((r, i) => {
        const y = 44 + i * 39;
        const wDev = (r.dev / maxVal) * plotW;
        const wEval = (r.evalN / maxVal) * plotW;
        const isTarget = i === 3;
        return (
          <g key={r.label}>
            <text x={padL - 10} y={y + 11} textAnchor="end" fontSize="10" fontWeight="700" fill={NAVY}>{r.label}</text>
            <text x={padL - 10} y={y + 23} textAnchor="end" fontSize="8.6" fill={MUTED}>{r.note}</text>
            {isTarget ? (
              <rect x={padL} y={y + 2} width={wDev + wEval} height="20" rx="3" fill="#CBD5E1" stroke={SLATE} />
            ) : (
              <>
                <rect x={padL} y={y + 2} width={wDev} height="20" rx="3" fill={NAVY} />
                <rect x={padL + wDev} y={y + 2} width={wEval} height="20" rx="3" fill={r.col} />
              </>
            )}
            <text x={padL + wDev + wEval + 8} y={y + 15} fontSize="10" fontWeight="700" fill={NAVY}>
              n = {r.total.toLocaleString(id ? "id-ID" : "en-US")}
            </text>
          </g>
        );
      })}
      <text x={padL + plotW / 2} y="230" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={NAVY}>
        {id ? "Jumlah Pemeriksaan Analitik (n)" : "Analytic Examination Count (n)"}
      </text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 7: LVEF CALIBRATION METHODOLOGY (Metodologi Kalibrasi LVEF)
 * ============================================================================ */
export function LvefCalibrationMethodDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  const steps = [
    {
      x: 16,
      w: 175,
      col: NAVY,
      title: id ? "1. Masukan 14 Parameter" : "1. 14 Clinical Predictors",
      lines: id
        ? ["LVEF Teichholz awal (%)", "Usia & jenis kelamin", "Geometri & ketebalan LV", "WMSI global, basal, tengah,", "apikal & pasangan basal PLAX"]
        : ["Baseline Teichholz LVEF (%)", "Age & biological sex", "LV geometry & wall thickness", "Global, basal, mid, apical", "WMSI & basal PLAX pair"],
    },
    {
      x: 214,
      w: 175,
      col: TEAL,
      title: id ? "2. Prapemrosesan Ketat" : "2. Leakage-Free Pipeline",
      lines: id
        ? ["Imputasi median dihitung", "khusus pada data latih", "Pembakuan skor-z (μ, σ)", "Validasi silang tersarang", "5×3 berbasis entitas pasien"]
        : ["Median imputation fit strictly", "within training folds", "Z-score standardization (μ, σ)", "5×3 patient-grouped", "nested cross-validation"],
    },
    {
      x: 412,
      w: 175,
      col: BLUE,
      title: id ? "3. Dua Estimator Paralel" : "3. Dual Locked Estimators",
      lines: id
        ? ["Regresi Ridge (α = 1,0):", "estimasi LVEF kontinu (%)", "Logistik L2 (C = 3,0):", "probabilitas LVEF < 40%", "Ambang Youden tetap 0,5162"]
        : ["Ridge Regression (α = 1.0):", "continuous calibrated LVEF", "L2 Logistic (C = 3.0):", "P(Biplane LVEF < 40%)", "Frozen Youden thr 0.5162"],
    },
    {
      x: 610,
      w: 194,
      col: AMBER,
      title: id ? "4. Evaluasi Temporal Beku" : "4. Temporal Evaluation",
      lines: id
        ? ["n = 1.624 (2025–2026)", "MAE, RMSE, R², Bland–Altman", "Reklasifikasi 3 pita & 2021", "Sensitivitas pasien baru,", "longitudinal (868) & IPW"]
        : ["n = 1,624 (2025–2026)", "MAE, RMSE, R², Bland–Altman", "3-band & Universal 2021", "New-patient, longitudinal", "(n = 868) & IPW sensitivity"],
    },
  ];

  return (
    <svg viewBox="0 0 820 190" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Metodologi Kalibrasi LVEF" : "LVEF Calibration Methodology Diagram"}>
      <defs>
        <marker id="fn-arrow-m1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>
      {steps.map((s, idx) => (
        <g key={s.title}>
          <rect x={s.x} y="16" width={s.w} height="156" rx="6" fill="#FFFFFF" stroke={s.col} strokeWidth="1.8" />
          <rect x={s.x} y="16" width={s.w} height="26" rx="5" fill={s.col} />
          <text x={s.x + s.w / 2} y="33" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">{s.title}</text>
          {s.lines.map((ln, li) => (
            <text key={ln} x={s.x + 10} y={62 + li * 20} fontSize="9" fill={SLATE}>{ln}</text>
          ))}
          {idx < steps.length - 1 && (
            <line x1={s.x + s.w} y1="94" x2={steps[idx + 1].x - 3} y2="94" stroke={NAVY} strokeWidth="1.8" markerEnd="url(#fn-arrow-m1)" />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 8: AHA 17-SEGMENT LV STANDARD MAP (Segmentasi 17 Segmen LV)
 * ============================================================================ */
export function Aha17SegmentStandardDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  const cx = 210, cy = 185;
  const rings = {
    basal: { rIn: 100, rOut: 140 },
    mid: { rIn: 62, rOut: 100 },
    apical: { rIn: 26, rOut: 62 },
    apex: { rIn: 0, rOut: 26 },
  };
  const terrColor: Record<string, string> = {
    LAD: "#DBEAFE",
    RCA: "#CCFBF1",
    LCx: "#FEF3C7",
  };
  const polar = (r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };
  const arc = (rIn: number, rOut: number, s: number, e: number) => {
    const p1 = polar(rOut, s), p2 = polar(rOut, e), p3 = polar(rIn, e), p4 = polar(rIn, s);
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)} A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)} Z`;
  };

  return (
    <svg viewBox="0 0 780 370" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Segmentasi 17 Segmen Ventrikel Kiri Standar AHA" : "AHA 17-Segment LV Standard Segmentation Diagram"}>
      <text x={cx} y="24" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>ANTERIOR</text>
      <text x={cx} y="354" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>INFERIOR</text>
      <text x="14" y={cy + 4} fontSize="10.5" fontWeight="700" fill={NAVY}>SEPTAL</text>
      <text x="398" y={cy + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill={NAVY}>LATERAL</text>

      {SEGMENT_DEFINITIONS_17.map((seg) => {
        const g = rings[seg.ring];
        const midDeg = (seg.startDeg + seg.endDeg) / 2;
        const pt = seg.ring === "apex" ? { x: cx, y: cy } : polar((g.rIn + g.rOut) / 2, midDeg);
        const stroke = seg.isPosteromedialProxy ? AMBER : seg.isBasalPlaxPair ? BLUE : NAVY;
        const sw = seg.isPosteromedialProxy || seg.isBasalPlaxPair ? 2.4 : 1.1;
        return (
          <g key={seg.key}>
            {seg.ring === "apex" ? (
              <circle cx={cx} cy={cy} r={g.rOut} fill={terrColor[seg.territory]} stroke={NAVY} strokeWidth="1.2" />
            ) : (
              <path d={arc(g.rIn, g.rOut, seg.startDeg, seg.endDeg)} fill={terrColor[seg.territory]} stroke={stroke} strokeWidth={sw} />
            )}
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>{seg.id}</text>
          </g>
        );
      })}

      {/* Right legend panel */}
      <rect x="425" y="24" width="335" height="320" rx="7" fill={BG_LIGHT} stroke={GRID} strokeWidth="1.4" />
      <text x="442" y="48" fontSize="11" fontWeight="700" fill={NAVY}>
        {id ? "Standar Segmentasi 17 Segmen AHA/ASE" : "AHA/ASE 17-Segment Standard Reference"}
      </text>
      <rect x="442" y="62" width="14" height="14" fill="#DBEAFE" stroke={NAVY} />
      <text x="464" y="73" fontSize="9.6" fill={NAVY}>{id ? "Teritori LAD (7 segmen: 1, 2, 7, 8, 13, 14, 17)" : "LAD Territory (7 segments: 1, 2, 7, 8, 13, 14, 17)"}</text>
      <rect x="442" y="84" width="14" height="14" fill="#CCFBF1" stroke={NAVY} />
      <text x="464" y="95" fontSize="9.6" fill={NAVY}>{id ? "Teritori RCA (5 segmen: 3, 4, 9, 10, 15)" : "RCA Territory (5 segments: 3, 4, 9, 10, 15)"}</text>
      <rect x="442" y="106" width="14" height="14" fill="#FEF3C7" stroke={NAVY} />
      <text x="464" y="117" fontSize="9.6" fill={NAVY}>{id ? "Teritori LCx (5 segmen: 5, 6, 11, 12, 16)" : "LCx Territory (5 segments: 5, 6, 11, 12, 16)"}</text>

      <line x1="442" y1="134" x2="742" y2="134" stroke={GRID} />
      <text x="442" y="154" fontSize="10.2" fontWeight="700" fill={NAVY}>
        {id ? "Kelompok Anatomis Kunci dalam Penelitian" : "Key Anatomical Groupings in This Study"}
      </text>
      <rect x="442" y="166" width="14" height="14" fill="#FFFFFF" stroke={BLUE} strokeWidth="2.4" />
      <text x="464" y="177" fontSize="9.4" fill={NAVY}>{id ? "Bidang Basal PLAX (Segmen 2 & 5): bidang ukur Teichholz" : "Basal PLAX Pair (Segs 2 & 5): Teichholz sampling plane"}</text>
      <rect x="442" y="190" width="14" height="14" fill="#FFFFFF" stroke={AMBER} strokeWidth="2.4" />
      <text x="464" y="201" fontSize="9.4" fill={NAVY}>{id ? "Dinding Penyangga Posteromedial (Segmen 4, 5, 10, 11)" : "Posteromedial-Supporting Wall (Segs 4, 5, 10, 11)"}</text>

      <line x1="442" y1="220" x2="742" y2="220" stroke={GRID} />
      <text x="442" y="240" fontSize="10.2" fontWeight="700" fill={NAVY}>
        {id ? "Konvensi Skor dan Kelengkapan Data" : "Scoring Scale & Completeness Rules"}
      </text>
      <text x="442" y="260" fontSize="9.2" fill={SLATE}>{id ? "1 = Normal · 2 = Hipokinetik · 3 = Akinetik" : "1 = Normal · 2 = Hypokinetic · 3 = Akinetic"}</text>
      <text x="442" y="278" fontSize="9.2" fill={SLATE}>{id ? "4 = Diskinetik · 5 = Aneurismal · X = Tidak tervisualisasi" : "4 = Dyskinetic · 5 = Aneurysmal · X = Not visualized"}</text>
      <text x="442" y="300" fontSize="9.1" fontWeight="600" fill={TEAL}>{id ? "Aturan ketat: WMSI hanya dihitung jika M ≥ 12 segmen valid." : "Strict rule: WMSI computed only when M ≥ 12 valid segments."}</text>
      <text x="442" y="320" fontSize="8.8" fontStyle="italic" fill={AMBER}>{id ? "Skor segmen adalah proksi dinding, bukan ukur otot papilaris langsung." : "Segment scores are wall proxies, not direct papillary muscle measures."}</text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 9: REGIONAL WALL MOTION & MR CHARACTERIZATION (NON-CAUSAL)
 * ============================================================================ */
export function RegionalMechanicsMrConceptDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg viewBox="0 0 820 250" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Hubungan Konseptual Gerak Dinding Regional dan Karakterisasi MR" : "Non-Causal Regional Mechanics and MR Characterization Conceptual Map"}>
      <defs>
        <marker id="fn-arrow-mr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={BLUE} />
        </marker>
      </defs>

      {[
        { y: 18, col: NAVY, t: id ? "Domain Sistolik & Geometri LV" : "LV Systolic & Geometry Domain", s: id ? "LVEF primer, WMSI, LVIDd/LVIDs, LVMI, RWT" : "Primary LVEF, WMSI, LVIDd/LVIDs, LVMI, RWT" },
        { y: 78, col: TEAL, t: id ? "Domain Atrium Kiri, Diastolik & Irama" : "Left Atrial, Diastolic & Rhythm Domain", s: id ? "Dimensi LA, LA/Ao, E/A, E/e′, DT, Fibrilasi Atrium" : "LA dimension, LA/Ao, E/A, E/e′, DT, Atrial Fibrillation" },
        { y: 138, col: BLUE, t: id ? "Domain Jantung Kanan & Katup Trikuspid" : "Right Heart & Tricuspid Domain", s: id ? "Derajat TR terdokumentasi, TAPSE, Dimensi Basal RV" : "Documented TR grade, TAPSE, RV Basal Dimension" },
        { y: 198, col: AMBER, t: id ? "Mekanika Regional (Analisis Asosiasi Terpisah)" : "Regional Mechanics (Separate Association Analysis)", s: id ? "Segmen 10 (OR 1,462; q = 0,0166) · Proksi PM (q = 0,0504)" : "Seg. 10 (OR 1.462; q = 0.0166) · PM Proxy (q = 0.0504)" },
      ].map((d, i) => (
        <g key={d.t}>
          <rect x="18" y={d.y} width="350" height="48" rx="6" fill="#FFFFFF" stroke={d.col} strokeWidth="1.7" />
          <text x="30" y={d.y + 20} fontSize="10" fontWeight="700" fill={d.col}>{d.t}</text>
          <text x="30" y={d.y + 37} fontSize="8.9" fill={SLATE}>{d.s}</text>
          <line
            x1="368"
            y1={d.y + 24}
            x2="452"
            y2={i === 3 ? 176 : 108}
            stroke={i === 3 ? AMBER : BLUE}
            strokeWidth="1.6"
            strokeDasharray={i === 3 ? "5 3" : undefined}
            markerEnd="url(#fn-arrow-mr)"
          />
        </g>
      ))}

      {/* Target box */}
      <rect x="456" y="42" width="344" height="168" rx="7" fill="#EFF6FF" stroke={BLUE} strokeWidth="2" />
      <rect x="456" y="42" width="344" height="28" rx="6" fill={BLUE} />
      <text x="628" y="60" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#FFFFFF">
        {id ? "KARAKTERISASI LINTAS-SEKSIONAL MR ≥ 3" : "CROSS-SECTIONAL MR ≥ 3 CHARACTERIZATION"}
      </text>
      <text x="470" y="92" fontSize="9.6" fontWeight="700" fill={NAVY}>
        {id ? "• Regresi Logistik L2 Multidomain (19 parameter, 0 fitur MR)" : "• Multidomain L2 Logistic Regression (19 params, 0 MR inputs)"}
      </text>
      <text x="470" y="112" fontSize="9.4" fill={TEAL} fontWeight="700">
        {id ? "• AUROC 0,8863 vs 0,7539 (4 indeks global; +0,1324)" : "• AUROC 0.8863 vs 0.7539 (4 global indices; +0.1324)"}
      </text>
      <text x="470" y="132" fontSize="9.2" fill={SLATE}>
        {id ? "• Penambahan 17 segmen individual tidak menaikkan AUROC (0,8812)" : "• Adding 17 individual segments did not raise AUROC (0.8812)"}
      </text>
      <rect x="468" y="148" width="320" height="50" rx="5" fill="#FFFBEB" stroke={AMBER} />
      <text x="628" y="166" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#92400E">
        {id ? "BATAS INFERENSI: ASOSIASI POTONG-LINTANG NON-KAUSAL" : "INFERENCE BOUNDARY: CROSS-SECTIONAL NON-CAUSAL"}
      </text>
      <text x="628" y="182" textAnchor="middle" fontSize="8.4" fill="#92400E">
        {id ? "Bukan prediksi kejadian MR masa depan, bukan bukti mekanisme kausal," : "Not future MR prediction, not proof of causal mechanism,"}
      </text>
      <text x="628" y="193" textAnchor="middle" fontSize="8.4" fill="#92400E">
        {id ? "dan bukan konfirmasi klinis MR fungsional murni." : "and not confirmed clinical functional MR etiology."}
      </text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 10: EXPLORATORY FACTOR ANALYSIS METHODOLOGY
 * ============================================================================ */
export function FactorAnalysisMethodDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  const steps = [
    { x: 16, col: NAVY, title: id ? "1. Seleksi 14 Parameter" : "1. 14 Core Parameters", l: id ? ["Kasus lengkap ketat", "n = 4.533 (dev)", "n = 2.528 (eval)", "Nol imputasi senyap"] : ["Strict complete-case", "n = 4,533 (dev)", "n = 2,528 (eval)", "Zero silent imputation"] },
    { x: 176, col: TEAL, title: id ? "2. Penentuan Jumlah k" : "2. Selecting k Factors", l: id ? ["Analisis Paralel Horn", "(200 permutasi, p95)", "Perbandingan k = 3, 4, 5", "Terpilih k = 4 faktor"] : ["Horn Parallel Analysis", "(200 perms, 95th %ile)", "Compare k = 3, 4, 5", "Retained k = 4 factors"] },
    { x: 336, col: INDIGO, title: id ? "3. EFA & Rotasi Varimax" : "3. EFA & Varimax", l: id ? ["Ekstraksi faktor bersama", "Rotasi ortogonal Varimax", "Orientasi jangkar klinis", "Skor rata-rata posterior"] : ["Common factor model", "Varimax rotation", "Clinical anchor orient.", "Posterior mean scores"] },
    { x: 496, col: BLUE, title: id ? "4. Uji Stabilitas Tucker" : "4. Tucker Stability", l: id ? ["50 bootstrap (φ ≥ 0,977)", "Belah internal (0,984)", "Temporal 2025–26 (0,987)", "Sensitivitas 12 & 16 var"] : ["50 bootstraps (φ ≥ 0.977)", "Internal split (0.984)", "Temporal 25–26 (0.987)", "12 & 16-var sensitivity"] },
    { x: 656, col: AMBER, title: id ? "5. Uji Klaster vs Kontinu" : "5. Cluster Diagnostics", l: id ? ["Hopkins nol-Gaussian:", "0,601 (lemah)", "Silhouette k=2: 0,372", "→ Representasi kontinu"] : ["Gaussian-null Hopkins:", "0.601 (weak)", "Silhouette k=2: 0.372", "→ Continuous axes"] },
  ];

  return (
    <svg viewBox="0 0 820 170" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Metodologi Analisis Faktor" : "Factor Analysis Methodology Diagram"}>
      <defs>
        <marker id="fn-arrow-fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>
      {steps.map((s, idx) => (
        <g key={s.title}>
          <rect x={s.x} y="14" width="144" height="142" rx="6" fill="#FFFFFF" stroke={s.col} strokeWidth="1.7" />
          <rect x={s.x} y="14" width="144" height="25" rx="5" fill={s.col} />
          <text x={s.x + 72} y="30" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#FFFFFF">{s.title}</text>
          {s.l.map((ln, li) => (
            <text key={ln} x={s.x + 8} y={58 + li * 22} fontSize="8.8" fill={SLATE}>{ln}</text>
          ))}
          {idx < steps.length - 1 && (
            <line x1={s.x + 144} y1="84" x2={steps[idx + 1].x - 3} y2="84" stroke={NAVY} strokeWidth="1.6" markerEnd="url(#fn-arrow-fa)" />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 11: FOUR-DIMENSIONAL CONTINUOUS PHENOTYPE INTERPRETATION
 * ============================================================================ */
export function FourDimensionPhenotypeDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  const dims = [
    {
      x: 18,
      col: TEAL,
      code: "F1",
      title: id ? "Disfungsi Sistolik & Gerak Dinding Regional" : "Systolic Dysfunction & Regional Wall Motion",
      anchors: id ? "WMSI (+0,939) · Dispersi (+0,869) · PM (+0,803) · LVEF (−0,815)" : "WMSI (+0.939) · Dispersion (+0.869) · PM (+0.803) · LVEF (−0.815)",
      meaning: id ? "Nilai lebih tinggi menandai penurunan fungsi sistolik global disertai beban gerak dinding regional yang lebih berat." : "Higher values denote lower global systolic function coupled with greater regional wall-motion burden.",
      phi: id ? "φ temporal = 0,9985" : "Temporal φ = 0.9985",
    },
    {
      x: 418,
      col: BLUE,
      code: "F2",
      title: id ? "Dilatasi & Hipertrofi Ventrikel Kiri" : "Left Ventricular Dilation & Hypertrophy",
      anchors: id ? "LVMI (+0,826) · LVIDd (+0,727) · Dimensi LA (+0,409)" : "LVMI (+0.826) · LVIDd (+0.727) · LA Dim (+0.409)",
      meaning: id ? "Nilai lebih tinggi menandai pembesaran rongga ventrikel kiri disertai peningkatan massa miokardium dan dimensi atrium kiri." : "Higher values denote left ventricular cavity enlargement accompanied by increased myocardial mass and LA size.",
      phi: id ? "φ temporal = 0,9964" : "Temporal φ = 0.9964",
    },
    {
      x: 18,
      yOff: 122,
      col: INDIGO,
      code: "F3",
      title: id ? "Remodeling Konsentrik Ventrikel Kiri" : "Concentric Left Ventricular Remodeling",
      anchors: id ? "RWT (+0,877) · LVIDd (−0,521)" : "RWT (+0.877) · LVIDd (−0.521)",
      meaning: id ? "Nilai lebih tinggi menandai penebalan dinding relatif yang meningkat terhadap rongga ventrikel kiri yang lebih kecil." : "Higher values denote elevated relative wall thickness paired with a smaller left ventricular cavity.",
      phi: id ? "φ temporal = 0,9931" : "Temporal φ = 0.9931",
    },
    {
      x: 418,
      yOff: 122,
      col: AMBER,
      code: "F4",
      title: id ? "Karakteristik Regurgitasi Katup & Pengisian Ventrikel" : "Valvular Regurgitation & Ventricular Filling",
      anchors: id ? "E/e′ (+0,517) · TR (+0,511) · E/A (+0,494) · MR (+0,481)" : "E/e′ (+0.517) · TR (+0.511) · E/A (+0.494) · MR (+0.481)",
      meaning: id ? "Nilai lebih tinggi menandai beban regurgitasi mitral/trikuspid yang lebih besar dan profil pengisian tekanan tinggi." : "Higher values denote greater mitral/tricuspid regurgitation burden and elevated filling-pressure profiles.",
      phi: id ? "φ temporal = 0,9872" : "Temporal φ = 0.9872",
    },
  ];

  return (
    <svg viewBox="0 0 820 292" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Interpretasi Empat Dimensi Fenotipe" : "Four-Dimensional Phenotype Interpretation Diagram"}>
      {dims.map((d) => {
        const y = 12 + (d.yOff ?? 0);
        return (
          <g key={d.code}>
            <rect x={d.x} y={y} width="384" height="108" rx="7" fill="#FFFFFF" stroke={d.col} strokeWidth="1.8" />
            <rect x={d.x} y={y} width="46" height="108" rx="6" fill={d.col} />
            <text x={d.x + 23} y={y + 60} textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">{d.code}</text>
            <text x={d.x + 58} y={y + 23} fontSize="10.4" fontWeight="700" fill={NAVY}>{d.title}</text>
            <text x={d.x + 58} y={y + 42} fontSize="8.9" fontWeight="600" fill={d.col}>{d.anchors}</text>
            <text x={d.x + 58} y={y + 64} fontSize="8.7" fill={SLATE}>{d.meaning.slice(0, 62)}</text>
            <text x={d.x + 58} y={y + 78} fontSize="8.7" fill={SLATE}>{d.meaning.slice(62)}</text>
            <text x={d.x + 58} y={y + 98} fontSize="8.6" fontWeight="700" fill={NAVY}>{d.phi}</text>
          </g>
        );
      })}
      <rect x="18" y="250" width="784" height="32" rx="5" fill="#F8FAFC" stroke={NAVY} strokeWidth="1.2" />
      <text x="410" y="270" textAnchor="middle" fontSize="9.3" fontWeight="600" fill={NAVY}>
        {id
          ? "Keempat sumbu merupakan koordinat kontinu (bukan 4 kelompok penyakit). TAPSE (h² = 0,156) dan DT (h² = 0,099) tetap dinilai terpisah."
          : "All four axes represent continuous coordinates (not four disease categories). TAPSE (h² = 0.156) and DT (h² = 0.099) require separate assessment."}
      </text>
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 12: SYNTHESIS OF DISSERTATION SCIENTIFIC CONTRIBUTIONS
 * ============================================================================ */
export function ScientificContributionSynthesisDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg viewBox="0 0 820 260" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Sintesis Kontribusi Ilmiah Disertasi" : "Synthesis of Dissertation Scientific Contributions"}>
      <rect x="24" y="14" width="772" height="40" rx="6" fill={NAVY} />
      <text x="410" y="38" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#FFFFFF">
        {id
          ? "SINTESIS KONTRIBUSI ILMIAH DISERTASI (KLASIFIKASI KEBARUAN: IMPROVEMENT)"
          : "SYNTHESIS OF DISSERTATION SCIENTIFIC CONTRIBUTIONS (NOVELTY TIER: IMPROVEMENT)"}
      </text>

      {[
        {
          x: 24,
          col: TEAL,
          title: id ? "Kontribusi Metodologis" : "Methodological Contributions",
          items: id
            ? ["Kalibrasi LVEF berbasis geometri & 17 segmen", "Semantik data hilang ketat (M ≥ 12, status katup)", "Pembuktian parsimoni model linier/laten", "Pelaporan jujur hasil negatif & batas validasi"]
            : ["Geometry & 17-segment LVEF calibration", "Strict missingness rules (M ≥ 12, valve status)", "Evidence of linear/latent model parsimony", "Transparent negative findings & limits"],
        },
        {
          x: 288,
          col: BLUE,
          title: id ? "Kontribusi Klinis & Kardiovaskular" : "Clinical & Cardiovascular Contributions",
          items: id
            ? ["Kuantifikasi bias Teichholz–Biplane & switch", "Nilai tambah multidomain karakterisasi MR ≥ 3", "Klarifikasi sinyal segmen 10 vs proksi PM", "Empat sumbu fenotipe ekokardiografi kontinu"]
            : ["Quantifies Teichholz–Biplane & switch bias", "Multidomain gain in MR ≥ 3 characterization", "Clarifies Seg. 10 vs PM proxy after BH-FDR", "Four continuous cardiac phenotype axes"],
        },
        {
          x: 552,
          col: INDIGO,
          title: id ? "Kontribusi Konseptual & Agenda Lanjut" : "Conceptual Contributions & Future Agenda",
          items: id
            ? ["Pemisahan lapisan ukur, karakterisasi, fenotipe", "Penolakan klaster diskrit tanpa bukti kuat", "Kerangka adjudikasi klinis tersamar (n = 229)", "Agenda validasi eksternal multisenter prospektif"]
            : ["Separates measurement, characterization, mapping", "Avoids unvalidated forced discrete clusters", "Blinded clinical adjudication design (n = 229)", "Prospective multicenter external validation"],
        },
      ].map((c) => (
        <g key={c.title}>
          <rect x={c.x} y="68" width="244" height="176" rx="6" fill="#FFFFFF" stroke={c.col} strokeWidth="1.8" />
          <rect x={c.x} y="68" width="244" height="26" rx="5" fill={c.col} />
          <text x={c.x + 122} y="85" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#FFFFFF">{c.title}</text>
          {c.items.map((it, idx) => (
            <text key={it} x={c.x + 10} y={116 + idx * 30} fontSize="9.1" fill={SLATE}>• {it}</text>
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
 * DIAGRAM 13: TRANSLATION INTO RESEARCH PLATFORM & RESEARCH WORKSTATION
 * ============================================================================ */
export function ResearchTranslationDiagram({ locale = "en" }: { locale?: Locale }) {
  const id = locale === "id";
  return (
    <svg viewBox="0 0 820 225" className="fn-svg-chart" role="img" aria-label={id ? "Diagram Translasi Hasil Penelitian ke Platform dan Workstation" : "Translation of Research Findings into Platform and Workstation"}>
      <defs>
        <marker id="fn-arrow-tr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={NAVY} />
        </marker>
      </defs>

      {/* Left: Dissertation Empirical Core */}
      <rect x="18" y="38" width="220" height="148" rx="7" fill={NAVY} />
      <text x="128" y="64" textAnchor="middle" fontSize="10.4" fontWeight="700" fill="#FFFFFF">
        {id ? "PENELITIAN DISERTASI" : "DOCTORAL DISSERTATION"}
      </text>
      <text x="128" y="86" textAnchor="middle" fontSize="9.1" fill="#CBD5E1">{id ? "Analisis final 13.745 pemeriksaan" : "Final analysis of 13,745 exams"}</text>
      <text x="128" y="106" textAnchor="middle" fontSize="9.1" fill="#CBD5E1">{id ? "4 model statistik & laten terkunci" : "4 locked statistical & latent models"}</text>
      <text x="128" y="126" textAnchor="middle" fontSize="9.1" fill="#CBD5E1">{id ? "Paritas numerik terverifikasi" : "Verified numerical parity"}</text>
      <text x="128" y="146" textAnchor="middle" fontSize="9.1" fill="#5EEAD4" fontWeight="700">{id ? "Tanpa data pasien pada publikasi" : "Zero patient data in public layer"}</text>

      {/* Center: Shared Scientific Engine */}
      <line x1="238" y1="112" x2="278" y2="112" stroke={NAVY} strokeWidth="1.8" markerEnd="url(#fn-arrow-tr)" />
      <rect x="282" y="54" width="210" height="116" rx="7" fill="#F0FDFA" stroke={TEAL} strokeWidth="2" />
      <text x="387" y="78" textAnchor="middle" fontSize="10.2" fontWeight="700" fill={TEAL}>
        {id ? "INTI KOMPUTASI ILMIAH BERSAMA" : "SHARED SCIENTIFIC ENGINE"}
      </text>
      <text x="387" y="100" textAnchor="middle" fontSize="9" fill={NAVY}>{id ? "Eksekusi deterministik sisi klien" : "Deterministic client-side execution"}</text>
      <text x="387" y="118" textAnchor="middle" fontSize="9" fill={NAVY}>{id ? "Penjaga kelayakan & data hilang" : "Eligibility & missingness guards"}</text>
      <text x="387" y="136" textAnchor="middle" fontSize="9" fill={NAVY}>{id ? "Independensi ketat antar-komponen" : "Strict cross-component independence"}</text>
      <text x="387" y="154" textAnchor="middle" fontSize="8.8" fill={SLATE}>{id ? "Nol transmisi jaringan eksternal" : "Zero external network transmission"}</text>

      {/* Arrows to right */}
      <line x1="492" y1="86" x2="544" y2="62" stroke={TEAL} strokeWidth="1.8" markerEnd="url(#fn-arrow-tr)" />
      <line x1="492" y1="138" x2="544" y2="162" stroke={BLUE} strokeWidth="1.8" markerEnd="url(#fn-arrow-tr)" />

      {/* Right Top: Research Platform */}
      <rect x="548" y="16" width="254" height="90" rx="7" fill="#FFFFFF" stroke={TEAL} strokeWidth="1.8" />
      <text x="675" y="38" textAnchor="middle" fontSize="10.2" fontWeight="700" fill={TEAL}>FENOTIPE Research Platform</text>
      <text x="675" y="57" textAnchor="middle" fontSize="9" fill={SLATE}>{id ? "Diseminasi ilmiah, kerangka teori, hasil" : "Scientific dissemination, framework, findings"}</text>
      <text x="675" y="73" textAnchor="middle" fontSize="9" fill={SLATE}>{id ? "lengkap, visualisasi, dan daftar pustaka" : "visualizations, and Vancouver references"}</text>
      <text x="675" y="92" textAnchor="middle" fontSize="8.6" fontWeight="700" fill={NAVY}>{id ? "Publik · Data agregat & demonstrasi sintetis" : "Public · Aggregate data & synthetic demos"}</text>

      {/* Right Bottom: Research Workstation */}
      <rect x="548" y="118" width="254" height="92" rx="7" fill="#FFFFFF" stroke={BLUE} strokeWidth="1.8" />
      <text x="675" y="140" textAnchor="middle" fontSize="10.2" fontWeight="700" fill={BLUE}>FENOTIPE Research Workstation</text>
      <text x="675" y="159" textAnchor="middle" fontSize="9" fill={SLATE}>{id ? "Web Publik: simulasi sintetis & laporan PDF/CSV" : "Public Web: synthetic simulation & PDF/CSV"}</text>
      <text x="675" y="175" textAnchor="middle" fontSize="9" fill={SLATE}>{id ? "Paket Lokal Luring: batch & ajudikasi terbatas" : "Offline Local Package: batch & adjudication"}</text>
      <text x="675" y="195" textAnchor="middle" fontSize="8.6" fontWeight="700" fill={AMBER}>{id ? "Bukan sistem pendukung keputusan klinis" : "Not a clinical decision support system"}</text>
    </svg>
  );
}

/* ============================================================================
 * NEW LOCKED-DATA STATISTICAL CHARTS (BILINGUAL SVG)
 * ============================================================================ */

/** Study 1: Subgroup MAE Before vs After Calibration */
export function SubgroupMaeComparisonChart({
  rows,
  locale = "en",
}: {
  rows: Array<{ label: string; rawMae: number; calMae: number; n: number }>;
  locale?: Locale;
}) {
  const id = locale === "id";
  const w = 680, rowH = 30, padL = 250, padR = 90, padT = 32, padB = 34;
  const h = padT + rows.length * rowH + padB;
  const pw = w - padL - padR;
  const maxX = 5.6;
  const toX = (v: number) => padL + (Math.min(v, maxX) / maxX) * pw;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={id ? "Grafik Perbandingan MAE Subkelompok" : "Subgroup MAE Comparison Chart"}>
      <g transform={`translate(${padL}, 8)`} fontSize="9.8" fill={NAVY}>
        <circle cx="6" cy="6" r="4.5" fill={SLATE} />
        <text x="16" y="10">{id ? "Teichholz Awal (MAE, pp)" : "Uncalibrated Teichholz (MAE, pp)"}</text>
        <circle cx="210" cy="6" r="4.5" fill={TEAL} />
        <text x="220" y="10">{id ? "Kalibrasi Regresi Ridge (MAE, pp)" : "Ridge-Calibrated LVEF (MAE, pp)"}</text>
      </g>
      {[0, 1, 2, 3, 4, 5].map((tk) => (
        <g key={tk}>
          <line x1={toX(tk)} x2={toX(tk)} y1={padT} y2={h - padB} stroke={GRID} strokeDasharray="2 2" />
          <text x={toX(tk)} y={h - 14} textAnchor="middle" fontSize="9.5" fill={MUTED}>{tk}</text>
        </g>
      ))}
      <text x={padL + pw / 2} y={h - 2} textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY}>
        {id ? "Galat Absolut Rerata / MAE (poin persen)" : "Mean Absolute Error / MAE (percentage points)"}
      </text>
      {rows.map((r, i) => {
        const y = padT + i * rowH + 15;
        const improved = r.calMae <= r.rawMae;
        return (
          <g key={r.label}>
            {i % 2 === 1 && <rect x="0" y={y - 14} width={w} height={rowH} fill="#F8FAFC" />}
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="9.5" fill={NAVY}>
              {r.label} (n={r.n.toLocaleString(id ? "id-ID" : "en-US")})
            </text>
            <line x1={toX(r.rawMae)} x2={toX(r.calMae)} y1={y} y2={y} stroke={improved ? TEAL : AMBER} strokeWidth="2.4" />
            <circle cx={toX(r.rawMae)} cy={y} r="4.2" fill={SLATE} />
            <circle cx={toX(r.calMae)} cy={y} r="4.5" fill={improved ? TEAL : AMBER} />
            <text x={w - padR + 8} y={y + 4} fontSize="9.2" fontFamily="monospace" fill={improved ? TEAL : AMBER} fontWeight="700">
              {formatLocaleNumber(r.calMae - r.rawMae, locale, 2, true)} pp
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Study 1: Decile Calibration Scatter (Mean Estimated vs Mean Observed Biplane LVEF) */
export function CalibrationDecileScatterChart({
  rawDeciles,
  calDeciles,
  locale = "en",
}: {
  rawDeciles: Array<{ mean_pred: number; mean_obs: number; n: number }>;
  calDeciles: Array<{ mean_pred: number; mean_obs: number; n: number }>;
  locale?: Locale;
}) {
  const id = locale === "id";
  const w = 480, h = 320, padL = 54, padR = 20, padT = 20, padB = 46;
  const pw = w - padL - padR, ph = h - padT - padB;
  const minV = 15, maxV = 70;
  const toX = (v: number) => padL + ((v - minV) / (maxV - minV)) * pw;
  const toY = (v: number) => padT + (1 - (v - minV) / (maxV - minV)) * ph;
  const rawPath = rawDeciles.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.mean_pred).toFixed(1)} ${toY(d.mean_obs).toFixed(1)}`).join(" ");
  const calPath = calDeciles.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.mean_pred).toFixed(1)} ${toY(d.mean_obs).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={id ? "Grafik Kalibrasi Desil LVEF" : "LVEF Decile Calibration Chart"}>
      {[20, 30, 40, 50, 60, 70].map((v) => (
        <g key={v}>
          <line x1={padL} x2={w - padR} y1={toY(v)} y2={toY(v)} stroke={GRID} strokeDasharray="2 2" />
          <line x1={toX(v)} x2={toX(v)} y1={padT} y2={padT + ph} stroke={GRID} strokeDasharray="2 2" />
          <text x={padL - 8} y={toY(v) + 3.5} textAnchor="end" fontSize="9.5" fill={MUTED}>{v}%</text>
          <text x={toX(v)} y={padT + ph + 16} textAnchor="middle" fontSize="9.5" fill={MUTED}>{v}%</text>
        </g>
      ))}
      <line x1={toX(minV)} y1={toY(minV)} x2={toX(maxV)} y2={toY(maxV)} stroke="#94A3B8" strokeDasharray="4 4" />
      <path d={rawPath} fill="none" stroke={SLATE} strokeWidth="2" strokeDasharray="5 3" />
      <path d={calPath} fill="none" stroke={TEAL} strokeWidth="2.5" />
      {rawDeciles.map((d, i) => (
        <circle key={`r-${i}`} cx={toX(d.mean_pred)} cy={toY(d.mean_obs)} r="3.6" fill={SLATE}>
          <title>{`${id ? "Teichholz Awal Desil" : "Raw Teichholz Decile"} ${i + 1}: ${formatLocaleNumber(d.mean_pred, locale, 1)}% vs Biplane ${formatLocaleNumber(d.mean_obs, locale, 1)}%`}</title>
        </circle>
      ))}
      {calDeciles.map((d, i) => (
        <circle key={`c-${i}`} cx={toX(d.mean_pred)} cy={toY(d.mean_obs)} r="4.2" fill={TEAL} stroke="#FFFFFF" strokeWidth="1">
          <title>{`${id ? "Kalibrasi Ridge Desil" : "Ridge Calibrated Decile"} ${i + 1}: ${formatLocaleNumber(d.mean_pred, locale, 1)}% vs Biplane ${formatLocaleNumber(d.mean_obs, locale, 1)}%`}</title>
        </circle>
      ))}
      <text x={padL + pw / 2} y={h - 8} textAnchor="middle" fontSize="10.2" fontWeight="600" fill={NAVY}>
        {id ? "Rerata LVEF Estimasi per Desil (%)" : "Mean Estimated LVEF per Decile (%)"}
      </text>
      <text x="15" y={padT + ph / 2} textAnchor="middle" fontSize="10.2" fontWeight="600" fill={NAVY} transform={`rotate(-90 15 ${padT + ph / 2})`}>
        {id ? "Rerata LVEF Biplane Teramati (%)" : "Mean Observed Biplane LVEF (%)"}
      </text>
      <g transform={`translate(${padL + 12}, ${padT + 10})`} fontSize="9.2" fill={NAVY}>
        <rect x="-6" y="-6" width="230" height="44" fill="#FFFFFFEE" stroke={GRID} rx="4" />
        <line x1="0" x2="18" y1="6" y2="6" stroke={TEAL} strokeWidth="2.4" />
        <text x="24" y="9.5">{id ? "LVEF Terkalibrasi Ridge (slope 0,976)" : "Ridge Calibrated (slope 0.976)"}</text>
        <line x1="0" x2="18" y1="24" y2="24" stroke={SLATE} strokeWidth="2" strokeDasharray="5 3" />
        <text x="24" y="27.5">{id ? "Teichholz Awal (slope 0,862)" : "Uncalibrated Teichholz (slope 0.862)"}</text>
      </g>
    </svg>
  );
}

/** Study 3: Communality (Shared Variance h²) vs Unique Variance (1 - h²) */
export function CommunalityBarChart({
  rows,
  locale = "en",
}: {
  rows: Array<{ label: string; h2: number }>;
  locale?: Locale;
}) {
  const id = locale === "id";
  const sorted = [...rows].sort((a, b) => b.h2 - a.h2);
  const w = 660, rowH = 26, padL = 265, padR = 55, padT = 30, padB = 34;
  const h = padT + sorted.length * rowH + padB;
  const pw = w - padL - padR;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={id ? "Grafik Komunalitas Empat Faktor" : "Four-Factor Communality Chart"}>
      <g transform={`translate(${padL}, 8)`} fontSize="9.5" fill={NAVY}>
        <rect x="0" y="0" width="11" height="11" fill={TEAL} rx="2" />
        <text x="16" y="9.5">{id ? "Komunalitas / Varians Bersama (h²)" : "Communality / Shared Variance (h²)"}</text>
        <rect x="215" y="0" width="11" height="11" fill="#E2E8F0" rx="2" />
        <text x="231" y="9.5">{id ? "Varians Unik (1 − h²)" : "Unique Variance (1 − h²)"}</text>
      </g>
      {sorted.map((r, i) => {
        const y = padT + i * rowH + 4;
        const bw = r.h2 * pw;
        const low = r.h2 < 0.25;
        return (
          <g key={r.label}>
            <text x={padL - 8} y={y + 13} textAnchor="end" fontSize="9.3" fill={low ? AMBER : NAVY} fontWeight={low ? "700" : "500"}>
              {r.label}
            </text>
            <rect x={padL} y={y + 2} width={pw} height="15" rx="3" fill="#E2E8F0" />
            <rect x={padL} y={y + 2} width={bw} height="15" rx="3" fill={low ? AMBER : TEAL} />
            <text x={padL + pw + 8} y={y + 13} fontSize="9.3" fontFamily="monospace" fontWeight="700" fill={low ? AMBER : NAVY}>
              {formatLocaleNumber(r.h2, locale, 3)}
            </text>
          </g>
        );
      })}
      {[0, 0.25, 0.5, 0.75, 1.0].map((v) => (
        <text key={v} x={padL + v * pw} y={h - 12} textAnchor="middle" fontSize="9.2" fill={MUTED}>
          {formatLocaleNumber(v, locale, 2)}
        </text>
      ))}
    </svg>
  );
}

/** Study 3: Clinical Target Discrimination Comparison (LVEF+WMSI vs PCA-4 vs Varimax-4) */
export function ClinicalTargetDiscriminationChart({
  rows,
  locale = "en",
}: {
  rows: Array<{ label: string; base: number; pca: number; efa: number }>;
  locale?: Locale;
}) {
  const id = locale === "id";
  const w = 680, rowH = 34, padL = 265, padR = 50, padT = 32, padB = 34;
  const h = padT + rows.length * rowH + padB;
  const pw = w - padL - padR;
  const minX = 0.4, maxX = 1.0;
  const toX = (v: number) => padL + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * pw;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fn-svg-chart" role="img" aria-label={id ? "Grafik Diskriminasi Target Klinis" : "Clinical Target Discrimination Chart"}>
      <g transform={`translate(${padL}, 8)`} fontSize="9.4" fill={NAVY}>
        <rect x="0" y="0" width="10" height="10" fill={SLATE} rx="2" /><text x="14" y="9">LVEF + WMSI</text>
        <rect x="108" y="0" width="10" height="10" fill={AMBER} rx="2" /><text x="122" y="9">{id ? "PCA 4 Komponen" : "4-Component PCA"}</text>
        <rect x="235" y="0" width="10" height="10" fill={TEAL} rx="2" /><text x="249" y="9">{id ? "EFA Varimax 4 Faktor" : "4-Factor Varimax EFA"}</text>
      </g>
      {[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map((v) => (
        <g key={v}>
          <line x1={toX(v)} x2={toX(v)} y1={padT} y2={h - padB} stroke={v === 0.5 ? AMBER : GRID} strokeDasharray={v === 0.5 ? "4 3" : "2 2"} />
          <text x={toX(v)} y={h - 14} textAnchor="middle" fontSize="9.2" fill={MUTED}>{formatLocaleNumber(v, locale, 1)}</text>
        </g>
      ))}
      <text x={padL + pw / 2} y={h - 2} textAnchor="middle" fontSize="9.8" fontWeight="600" fill={NAVY}>
        {id ? "AUROC Evaluasi Temporal (2025–2026)" : "Temporal Evaluation AUROC (2025–2026)"}
      </text>
      {rows.map((r, i) => {
        const y = padT + i * rowH + 4;
        return (
          <g key={r.label}>
            {i % 2 === 1 && <rect x="0" y={y - 2} width={w} height={rowH} fill="#F8FAFC" />}
            <text x={padL - 8} y={y + 18} textAnchor="end" fontSize="9.1" fill={NAVY}>{r.label}</text>
            <rect x={padL} y={y + 2} width={Math.max(2, toX(r.base) - padL)} height="7" rx="1.5" fill={SLATE} />
            <rect x={padL} y={y + 11} width={Math.max(2, toX(r.pca) - padL)} height="7" rx="1.5" fill={AMBER} />
            <rect x={padL} y={y + 20} width={Math.max(2, toX(r.efa) - padL)} height="7" rx="1.5" fill={TEAL} />
            <text x={w - padR + 6} y={y + 26} fontSize="8.8" fontFamily="monospace" fontWeight="700" fill={TEAL}>
              {formatLocaleNumber(r.efa, locale, 3)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
