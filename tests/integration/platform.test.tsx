import React from "react";
import { describe, expect, it, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "../../apps/research-platform/src/App";
import LandingApp from "../../apps/research-platform/src/LandingApp";
import { LOCALE_STORAGE_KEY } from "@fenotipe/internationalization";
import {
  PUBLIC_SYNTHETIC_WORKSTATION_STATUS,
  WORKSTATION_OPERATIONAL_STATUS,
  WORKSTATION_FOUNDATION_METADATA,
  WORKSTATION_MODULES,
  PublicWorkstationApp,
  createWorkstationEngineAdapter,
  generateResearchReportCsv,
  generateResearchReportJson,
  generateResearchReportPdf,
  sanitizeCsvCell,
} from "../../apps/research-workstation/src/index";
import syntheticCases from "../../data/synthetic/synthetic-cases.json";

describe("FENOTIPE Research Platform — Bilingual UI & Scientific Integration (v0.4.1)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "#/";
    window.scrollTo = vi.fn();
  });

  it("renders verbatim English & Indonesian official dissertation titles, active Platform global nav, and non-clinical banner", () => {
    render(<App />);

    const globalNav = screen.getByRole("navigation", { name: /^Global FENOTIPE Research Navigation$/i });
    expect(within(globalNav).getByRole("link", { name: /Research Platform/i })).toHaveAttribute("aria-current", "page");
    expect(within(globalNav).getByRole("link", { name: /Home/i })).not.toHaveAttribute("aria-current");
    expect(within(globalNav).getByRole("link", { name: /Research Workstation/i })).not.toHaveAttribute("aria-current");

    expect(
      screen.getByText(
        /Development of a Machine Learning-Assisted Multidimensional Approach for Characterizing Cardiac Structure and Function Using Echocardiographic Data/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/dr\. Sri Murdiati/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/research and educational use only/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(
      screen.getByText(
        /Pengembangan Pendekatan Multidimensional Berbantuan Machine Learning untuk Karakterisasi Struktur dan Fungsi Jantung Berdasarkan Data Ekokardiografi/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/penelitian akademik dan pendidikan/i).length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("id");
  });

  it("navigates across all nine sections (A–I) without runtime errors", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });

    const navLabels = [
      "Scientific Framework",
      "Dataset & Population",
      "Methodology",
      "Research Findings",
      "Interactive Demonstration",
      "Synthesis & Novelty",
      "Validation & Limitations",
      "Research References",
      "Overview",
    ];

    for (const label of navLabels) {
      const btn = within(nav).getByRole("button", { name: new RegExp(label, "i") });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute("aria-current", "page");
    }
  });

  it("executes live synthetic evaluation in Interactive Demonstration and enforces Case 6 Study 3 complete-case safeguard", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /Interactive Demonstration/i }));

    const case6Btn = screen.getByRole("button", { name: /SYN-06/i });
    fireEvent.click(case6Btn);
    expect(screen.getAllByText(/INCOMPLETE PARAMETERS|Complete-Case Requirement Active/i).length).toBeGreaterThan(0);
  });

  it("renders Research Component Alignment Matrix (12 dimensions) and Research References without Verification Tier badges", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });

    fireEvent.click(within(nav).getByRole("button", { name: /Synthesis & Novelty/i }));
    expect(screen.getByText(/Research Component Alignment Matrix \(12 Dimensions\)/i)).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole("button", { name: /Research References/i }));
    expect(screen.queryByText(/FULL_TEXT_VERIFIED|ABSTRACT_VERIFIED|METADATA_DOI_VERIFIED|Verification Tier/i)).not.toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox", { name: /Search research references/i });
    fireEvent.change(searchInput, { target: { value: "Lang" } });
    expect(screen.getAllByText(/Lang/i).length).toBeGreaterThan(0);
  });
});

describe("FENOTIPE Unified Landing Page & Global Navigation (v0.4.1)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "";
    window.scrollTo = vi.fn();
  });

  it("renders unified Landing Page with verbatim EN/ID titles, Promovendus, operational Workstation card, previews, and Shared Engine", () => {
    render(<LandingApp />);

    const globalNav = screen.getByRole("navigation", { name: /^Global FENOTIPE Research Navigation$/i });
    expect(screen.getByRole("link", { name: /Skip to main content/i })).toHaveAttribute("href", "#main-content");
    expect(within(globalNav).getByRole("link", { name: /Home/i })).toHaveAttribute("aria-current", "page");
    expect(within(globalNav).getByRole("link", { name: /Research Platform/i })).toHaveAttribute("href", expect.stringMatching(/\/platform\/$/));
    expect(within(globalNav).getByRole("link", { name: /Research Workstation/i })).toHaveAttribute("href", expect.stringMatching(/\/workstation\/$/));

    expect(
      screen.getByText(
        /Development of a Machine Learning-Assisted Multidimensional Approach for Characterizing Cardiac Structure and Function Using Echocardiographic Data/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Pengembangan Pendekatan Multidimensional Berbantuan Machine Learning untuk Karakterisasi Struktur dan Fungsi Jantung Berdasarkan Data Ekokardiografi/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/dr\. Sri Murdiati, Sp\.JP\(K\), FIHA, FAsCC/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Universitas Syiah Kuala/i).length).toBeGreaterThan(0);

    expect(screen.getByRole("heading", { name: /FENOTIPE Research Platform/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /FENOTIPE Research Workstation/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Public Synthetic/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Research Platform preview/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Research Workstation preview/i)).toBeInTheDocument();
    expect(screen.getByText(/One Shared Scientific Computation Core/i)).toBeInTheDocument();
    expect(screen.queryByText(/Bilingual Research Abstract/i)).not.toBeInTheDocument();
  });

  it("persists language preference consistently across Home -> Research Platform -> Operational Public Research Workstation", () => {
    const { unmount } = render(<LandingApp />);
    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("id");
    expect(screen.getByText(/Dua Aplikasi Akademik yang Saling Melengkapi/i)).toBeInTheDocument();
    unmount();

    const plat = render(<App />);
    const platNav = screen.getByRole("navigation", { name: /^Navigasi Global Riset FENOTIPE$/i });
    expect(within(platNav).getByRole("link", { name: /Platform Riset/i })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "ID" })).toHaveAttribute("aria-pressed", "true");
    plat.unmount();

    const ws = render(<PublicWorkstationApp />);
    const wsNav = screen.getByRole("navigation", { name: /^Navigasi Global Riset FENOTIPE$/i });
    expect(within(wsNav).getByRole("link", { name: /Workstation Riset/i })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByText(/MODE DEMONSTRASI SINTETIS PUBLIK/i).length).toBeGreaterThan(0);
    ws.unmount();
  });
});

describe("FENOTIPE Operational Public Synthetic Research Workstation (Compile-Time Separated)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "";
    window.scrollTo = vi.fn();
  });

  it("exposes operational metadata, all 9 public modules (M01-M07, M09, M11), and physically omits Local-Only M08 & M10", () => {
    expect(WORKSTATION_OPERATIONAL_STATUS).toBe(PUBLIC_SYNTHETIC_WORKSTATION_STATUS);
    expect(WORKSTATION_OPERATIONAL_STATUS).toBe("OPERATIONAL_PUBLIC_SYNTHETIC_ONLY");
    expect(WORKSTATION_FOUNDATION_METADATA.baselineVersion).toBe("FENOTIPE-LOCKED-v3.0-2026-12-26");
    expect(WORKSTATION_FOUNDATION_METADATA.releaseVersion).toBe("0.4.1-ui-refinement");
    expect(WORKSTATION_MODULES.length).toBe(11);

    render(<PublicWorkstationApp />);
    const wsNav = screen.getByRole("navigation", { name: /^Workstation Module Navigation$/i });
    expect(within(wsNav).getAllByRole("button").length).toBe(9);

    // Public Workstation MUST NOT render local-restricted M08 or M10
    expect(within(wsNav).queryByRole("button", { name: /Batch/i })).not.toBeInTheDocument();
    expect(within(wsNav).queryByRole("button", { name: /Adjudication/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(/PUBLIC SYNTHETIC RESEARCH MODE/i).length).toBeGreaterThan(0);
  });

  it("navigates across all 9 Public Workstation modules, supports synthetic switching, SYN-06 ineligibility, SYN-02 vs SYN-03 equal-WMSI comparison, and Clear/Reset", () => {
    render(<PublicWorkstationApp />);
    const wsNav = screen.getByRole("navigation", { name: /^Workstation Module Navigation$/i });

    const modButtons = within(wsNav).getAllByRole("button");
    expect(modButtons.length).toBe(9);

    for (const btn of modButtons) {
      fireEvent.click(btn);
      expect(btn).toHaveAttribute("aria-current", "page");
    }

    // Load SYN-06 via M01 Dashboard synthetic case loader (incomplete boundary case -> Study 3 incomplete)
    fireEvent.click(within(wsNav).getByRole("button", { name: /M01/i }));
    fireEvent.click(screen.getByRole("button", { name: /SYN-06/i }));
    fireEvent.click(within(wsNav).getByRole("button", { name: /M06/i }));
    expect(screen.getAllByText(/INCOMPLETE|Strict Complete-Case Requirement/i).length).toBeGreaterThan(0);

    // Check M05 explicit global-index aggregate benchmark disclosure (never fabricating individual global probability)
    fireEvent.click(within(wsNav).getByRole("button", { name: /M05/i }));
    expect(screen.getAllByText(/0\.7539/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0\.8863/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/never approximated|no separate individual-level/i).length).toBeGreaterThan(0);

    // Check M07 Equal-WMSI SYN-02 vs SYN-03 comparison
    fireEvent.click(within(wsNav).getByRole("button", { name: /M07/i }));
    expect(screen.getAllByText(/SYN-02/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SYN-03/i).length).toBeGreaterThan(0);

    // Return to M01 Dashboard, Clear all inputs -> Study 1/2/3 not eligible/incomplete, then reselect SYN-03 -> all 3 active
    fireEvent.click(within(wsNav).getByRole("button", { name: /M01/i }));
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(screen.getAllByText(/Not Eligible|Incomplete/i).length).toBeGreaterThanOrEqual(3);
    fireEvent.click(screen.getAllByRole("button", { name: /SYN-03/i })[0]);
    expect(screen.queryAllByText(/Not Eligible/i).length).toBe(0);
    expect(screen.getAllByText(/38\.4%|38\.35%/).length).toBeGreaterThan(0);
  });

  it("generates exact-reproducibility bilingual (EN & ID) A4 PDF, OWASP-sanitized CSV, and full-precision JSON reports without external APIs", () => {
    const adapter = createWorkstationEngineAdapter();
    const syn03 = syntheticCases.find((c) => c.id === "SYN-03")!;
    const evalRes = adapter.evaluateSingleExamination(syn03.input as never);

    const ctxEn = {
      examOrCaseId: syn03.id,
      caseLabel: syn03.labelEn,
      operatingMode: "public_synthetic" as const,
      locale: "en" as const,
      generatedUtc: "2026-12-30T13:00:00.000Z",
      observedBiplaneComparatorPct: 41.5,
      input: syn03.input as never,
      assessment: evalRes,
    };

    const jsonText = generateResearchReportJson(ctxEn);
    const parsed = JSON.parse(jsonText);
    expect(parsed.baseline_version).toBe("FENOTIPE-LOCKED-v3.0-2026-12-26");
    expect(parsed.release_version).toBe("0.4.1-ui-refinement");
    expect(parsed.computed_assessment.study1.calibratedLvefPct).toBe(evalRes.study1.calibratedLvefPct);
    expect(parsed.computed_assessment.study2.probMrGe3).toBe(evalRes.study2.probMrGe3);
    expect(parsed.computed_assessment.study3.scores.F1).toBe(evalRes.study3.scores?.F1);

    const csvText = generateResearchReportCsv(ctxEn);
    expect(csvText).toContain("FENOTIPE-LOCKED-v3.0-2026-12-26");
    expect(csvText).toContain("c1_calibrated_lvef_pct");
    expect(csvText).toContain(String(evalRes.study1.calibratedLvefPct));

    // OWASP formula-injection guard check
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+1+1")).toBe("'+1+1");
    expect(sanitizeCsvCell("@SUM(A1:A5)")).toBe("'@SUM(A1:A5)");
    expect(sanitizeCsvCell("-42.5")).toBe("-42.5");
    expect(sanitizeCsvCell("-CMD()")).toBe("'-CMD()");

    const pdfEn = generateResearchReportPdf(ctxEn);
    const pdfEnText = new TextDecoder("latin1").decode(pdfEn);
    expect(pdfEnText.startsWith("%PDF-1.4")).toBe(true);
    expect(pdfEnText.slice(-32)).toContain("%%EOF");
    expect(pdfEnText).toContain("COMPUTATIONAL RESEARCH SUMMARY REPORT");
    expect(pdfEn.length).toBeGreaterThan(2500);

    const pdfId = generateResearchReportPdf({ ...ctxEn, locale: "id", caseLabel: syn03.labelId });
    const pdfIdText = new TextDecoder("latin1").decode(pdfId);
    expect(pdfIdText.startsWith("%PDF-1.4")).toBe(true);
    expect(pdfIdText.slice(-32)).toContain("%%EOF");
    expect(pdfIdText).toContain("LAPORAN RINGKASAN PENELITIAN KOMPUTASIONAL");
    expect(pdfId.length).toBeGreaterThan(2500);
  });
});

describe("FENOTIPE Targeted UI & Academic Presentation Refinements (v0.4.1-ui-refinement)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "#/";
    window.scrollTo = vi.fn();
  });

  it("preserves all 24 Cohort Characteristics rows, group subheaders, footnotes, and Expand Table modal on DatasetPage", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /Dataset & Population/i }));

    const tableSection = document.getElementById("ds-baseline");
    expect(tableSection).not.toBeNull();
    const tbody = tableSection!.querySelector("tbody");
    expect(tbody).not.toBeNull();
    // 24 data rows + 6 clinical group subheader rows = 30 rows
    const dataRows = Array.from(tbody!.querySelectorAll("tr")).filter((tr) => !tr.classList.contains("fn-table-group-row"));
    expect(dataRows.length).toBe(24);
    expect(tableSection!.textContent).toContain("Abbreviations and units:");

    // Open Expand Table modal and close via Escape
    const expandBtn = within(tableSection!).getByRole("button", { name: /Expand cohort characteristics table/i });
    fireEvent.click(expandBtn);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("removes Approved Downloadable Research Files on LibraryPage and Technical Provenance section on ValidationPage", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });

    fireEvent.click(within(nav).getByRole("button", { name: /Research References/i }));
    expect(screen.queryByText(/Approved Downloadable Research Files|Berkas Penelitian yang Dapat Diunduh/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Download RIS|Unduh RIS|Download BibTeX|Unduh BibTeX/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Academic Citation Guidance/i).length).toBeGreaterThan(0);

    fireEvent.click(within(nav).getByRole("button", { name: /Validation & Limitations/i }));
    expect(
      screen.queryByText(
        /Technical Provenance and Computational Reproducibility Information|Informasi Provenans Teknis dan Reproduksibilitas Komputasional/i,
      ),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText(/Validation Status Across Research Dimensions/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Methodological Limitations and Ethical Governance/i).length).toBeGreaterThan(0);
  });

  it("supports reusable InteractiveFigureViewer with Zoom In, Zoom Out, Reset, Fit, Fullscreen, and Escape close", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /Dataset & Population/i }));

    const openButtons = screen.getAllByRole("button", { name: /^Enlarge /i });
    expect(openButtons.length).toBeGreaterThan(0);
    fireEvent.click(openButtons[0]);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("100%")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Zoom in/i }));
    expect(within(dialog).getByText("125%")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Zoom out/i }));
    expect(within(dialog).getByText("100%")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Zoom in/i }));
    fireEvent.click(within(dialog).getByRole("button", { name: /Reset/i }));
    expect(within(dialog).getByText("100%")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Fit/i }));
    expect(within(dialog).getByText("100%")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Fullscreen/i }));
    expect(dialog.querySelector(".fn-lightbox-expanded")).not.toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders seven-part structured Core Mathematical Formulations in Workstation Module 11 (EN & ID)", () => {
    render(<PublicWorkstationApp />);
    const wsNav = screen.getByRole("navigation", { name: /^Workstation Module Navigation$/i });
    fireEvent.click(within(wsNav).getByRole("button", { name: /M11/i }));

    const eqSection = document.getElementById("ws-core-equations");
    expect(eqSection).not.toBeNull();
    const cards = eqSection!.querySelectorAll(".fn-eq-card");
    expect(cards.length).toBe(6);
    expect(eqSection!.textContent).toContain("A. Equation Name:");
    expect(eqSection!.textContent).toContain("B. Mathematical Equation");
    expect(eqSection!.textContent).toContain("C. Symbol Definitions");
    expect(eqSection!.textContent).toContain("D. Mathematical Explanation");
    expect(eqSection!.textContent).toContain("E. Clinical or Statistical Interpretation");
    expect(eqSection!.textContent).toContain("F. Role in the Research");
    expect(eqSection!.textContent).toContain("G. Assumptions and Limitations");

    // Switch to Bahasa Indonesia and verify Indonesian seven-part labels
    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(eqSection!.textContent).toContain("A. Nama Persamaan:");
    expect(eqSection!.textContent).toContain("B. Persamaan Matematis");
    expect(eqSection!.textContent).toContain("C. Definisi Simbol");
    expect(eqSection!.textContent).toContain("D. Penjelasan Matematis");
    expect(eqSection!.textContent).toContain("E. Interpretasi Klinis atau Statistik");
    expect(eqSection!.textContent).toContain("F. Peran dalam Penelitian");
    expect(eqSection!.textContent).toContain("G. Asumsi dan Keterbatasan");
  });
});
