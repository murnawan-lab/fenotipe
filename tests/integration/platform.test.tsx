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

describe("FENOTIPE Research Platform — Bilingual UI & Scientific Integration", () => {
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
    expect(screen.getAllByText(/penelitian dan pendidikan/i).length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("id");
  });

  it("navigates across all nine sections (A–I) without runtime errors", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });

    const navLabels = [
      "Scientific Framework",
      "Research Dataset",
      "Methodology",
      "Research Findings",
      "Interactive Research Lab",
      "Integrated Synthesis",
      "Validation & Reproducibility",
      "Research Library",
      "Overview",
    ];

    for (const label of navLabels) {
      const btn = within(nav).getByRole("button", { name: new RegExp(label, "i") });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute("aria-current", "page");
    }
  });

  it("executes live synthetic evaluation in Interactive Research Lab and enforces Case 6 Study 3 ineligibility", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /Interactive Research Lab/i }));

    const case6Btn = screen.getByRole("button", { name: /SYN-06/i });
    fireEvent.click(case6Btn);
    expect(screen.getAllByText(/Ineligible|Complete-case requirement not met/i).length).toBeGreaterThan(0);
  });

  it("filters the 95 verified Vancouver references in Research Library", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Primary Research Navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /Research Library/i }));

    const searchInput = screen.getByRole("searchbox", { name: /Search references/i });
    fireEvent.change(searchInput, { target: { value: "Lang" } });
    expect(screen.getAllByText(/Lang/i).length).toBeGreaterThan(0);
  });
});

describe("FENOTIPE Unified Landing Page & Global Navigation (v0.3.0)", () => {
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
    expect(screen.getByText(/Shared Full-Precision Scientific Inference Engine/i)).toBeInTheDocument();
    expect(screen.queryByText(/Bilingual Research Abstract/i)).not.toBeInTheDocument();
  });

  it("persists language preference consistently across Home -> Research Platform -> Operational Public Research Workstation", () => {
    const { unmount } = render(<LandingApp />);
    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("id");
    expect(screen.getByText(/Dua Aplikasi Saling Melengkapi/i)).toBeInTheDocument();
    unmount();

    const plat = render(<App />);
    const platNav = screen.getByRole("navigation", { name: /^Navigasi Global Riset FENOTIPE$/i });
    expect(within(platNav).getByRole("link", { name: /Platform Riset/i })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "ID" })).toHaveAttribute("aria-pressed", "true");
    plat.unmount();

    const ws = render(<PublicWorkstationApp />);
    const wsNav = screen.getByRole("navigation", { name: /^Navigasi Global Riset FENOTIPE$/i });
    expect(within(wsNav).getByRole("link", { name: /Workstation Riset/i })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByText(/MODE RISET SINTETIS PUBLIK/i).length).toBeGreaterThan(0);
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
    expect(WORKSTATION_FOUNDATION_METADATA.releaseVersion).toBe("0.3.1-release-candidate");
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

    // Click every single public module button (M01 -> M02 -> M03 -> M04 -> M05 -> M06 -> M07 -> M09 -> M11)
    for (const btn of modButtons) {
      fireEvent.click(btn);
      expect(btn).toHaveAttribute("aria-current", "page");
    }

    // Load SYN-06 via M01 Dashboard synthetic case loader (incomplete boundary case -> Study 3 ineligible)
    fireEvent.click(within(wsNav).getByRole("button", { name: /M01/i }));
    fireEvent.click(screen.getByRole("button", { name: /SYN-06/i }));
    fireEvent.click(within(wsNav).getByRole("button", { name: /M06/i }));
    expect(screen.getAllByText(/INELIGIBLE|Complete-Case Requirement/i).length).toBeGreaterThan(0);

    // Check M05 explicit B0_Global aggregate disclosure (never fabricating individual B0 probability)
    fireEvent.click(within(wsNav).getByRole("button", { name: /M05/i }));
    expect(screen.getAllByText(/0\.7539/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0\.8863/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/unavailable|not included|not fabricated/i).length).toBeGreaterThan(0);

    // Check M07 Equal-WMSI SYN-02 vs SYN-03 comparison
    fireEvent.click(within(wsNav).getByRole("button", { name: /M07/i }));
    expect(screen.getAllByText(/SYN-02/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SYN-03/i).length).toBeGreaterThan(0);

    // Return to M01 Dashboard, Clear all inputs -> Study 1/2/3 ineligible, then reselect SYN-03 -> all 3 eligible
    fireEvent.click(within(wsNav).getByRole("button", { name: /M01/i }));
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(screen.getAllByText(/Ineligible/i).length).toBeGreaterThanOrEqual(3);
    fireEvent.click(screen.getAllByRole("button", { name: /SYN-03/i })[0]);
    expect(screen.queryAllByText(/Ineligible/i).length).toBe(0);
    expect(screen.getAllByText(/38\.4%|38\.35%/).length).toBeGreaterThan(0);
  });

  it("generates exact-reproducibility local A4 PDF, OWASP-sanitized CSV, and full-precision JSON reports without external APIs", () => {
    const adapter = createWorkstationEngineAdapter();
    const syn03 = syntheticCases.find((c) => c.id === "SYN-03")!;
    const evalRes = adapter.evaluateSingleExamination(syn03.input as never);

    const ctx = {
      examOrCaseId: syn03.id,
      caseLabel: syn03.titleEn,
      operatingMode: "public_synthetic" as const,
      locale: "en" as const,
      generatedUtc: "2026-12-27T17:00:00.000Z",
      observedBiplaneComparatorPct: 41.5,
      input: syn03.input as never,
      assessment: evalRes,
    };

    const jsonText = generateResearchReportJson(ctx);
    const parsed = JSON.parse(jsonText);
    expect(parsed.baseline_version).toBe("FENOTIPE-LOCKED-v3.0-2026-12-26");
    expect(parsed.release_version).toBe("0.3.1-release-candidate");
    expect(parsed.computed_assessment.study1.calibratedLvefPct).toBe(evalRes.study1.calibratedLvefPct);
    expect(parsed.computed_assessment.study2.probMrGe3).toBe(evalRes.study2.probMrGe3);
    expect(parsed.computed_assessment.study3.scores.F1_LV_Systolic_Regional_Burden).toBe(
      evalRes.study3.scores?.F1_LV_Systolic_Regional_Burden,
    );

    const csvText = generateResearchReportCsv(ctx);
    expect(csvText).toContain("FENOTIPE-LOCKED-v3.0-2026-12-26");
    expect(csvText).toContain("c1_calibrated_lvef_pct");
    expect(csvText).toContain(String(evalRes.study1.calibratedLvefPct));

    // OWASP formula-injection guard check
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+1+1")).toBe("'+1+1");
    expect(sanitizeCsvCell("@SUM(A1:A5)")).toBe("'@SUM(A1:A5)");
    expect(sanitizeCsvCell("-42.5")).toBe("-42.5");
    expect(sanitizeCsvCell("-CMD()")).toBe("'-CMD()");

    const pdfBytes = generateResearchReportPdf(ctx);
    const pdfHeader = new TextDecoder("latin1").decode(pdfBytes.slice(0, 12));
    const pdfTrailer = new TextDecoder("latin1").decode(pdfBytes.slice(-32));
    expect(pdfHeader.startsWith("%PDF-1.4")).toBe(true);
    expect(pdfTrailer).toContain("%%EOF");
    expect(pdfBytes.length).toBeGreaterThan(2500);
  });
});
