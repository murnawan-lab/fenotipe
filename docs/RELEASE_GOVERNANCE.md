# Release Governance & Unresolved Publication Decisions

## 1. Current Release Posture

- **Release Package Candidate:** `v0.3.1-release-candidate` (Operational Bilingual FENOTIPE Research Workstation with compile-time Public Synthetic vs Local/Restricted separation integrated with Unified Portal and accepted Research Platform `v0.1.2-icr-corrected`; prior `v0.1.1-drive-handoff`, `v0.1.2-icr-corrected`, and `v0.2.0-unified-portal` archived unchanged; GitHub publication suspended pending independent review)
- **Target GitHub Repository (Manual Upload by PI):** `murnawan-lab/fenotipe` (intended public static entry points: `https://murnawan-lab.github.io/fenotipe/`, `https://murnawan-lab.github.io/fenotipe/platform/`, `https://murnawan-lab.github.io/fenotipe/workstation/` — Public Synthetic Mode only; Local/Restricted Workstation distributed separately as `FENOTIPE_LOCAL_WORKSTATION.zip`)
- **GitHub Pages Deployment:** Workflow prepared (`.github/workflows/deploy-pages.yml`) as **manual `workflow_dispatch` only** (`APPROVED_BY_PI` gate) — automatic public deployment is disabled.

## 2. Explicitly Unresolved Decisions (Pending PI, Promoter & Institutional Sign-Off)

The following governance decisions are intentionally left **open** rather than assumed:

1. **Software License Selection:** No open-source license (`MIT`, `Apache-2.0`, `BSD-3-Clause`, `GPL`, or institutional academic license) has been applied. A formal `LICENSE` file must be selected by the Principal Investigator and Universitas Syiah Kuala prior to any public release.
2. **Institutional Endorsement & Branding:** Affiliation text states the academic department and university of the doctoral candidate factually. No official institutional logo or endorsement seal is included without formal institutional clearance.
3. **Public Repository & GitHub Pages Publication Timing:** Switching the repository from private to public and triggering `.github/workflows/deploy-pages.yml` requires explicit approval from the PI, doctoral promoters, and Independent Computational & Scientific Reviewer (ICR) aligned with doctoral defense and journal manuscript embargo timelines.
4. **Blinded Clinical Adjudication (`n = 229` Stratified Sample):** Human cardiologist adjudication of MR grading, organic morphology, ambiguous free-text reports, and PISA discordance remains deferred to the authorized local institutional phase.
5. **External Multicenter Validation:** All models remain single-center retrospective research instruments until prospectively or externally validated across independent clinical centers.

## 3. Pre-Publication Release Gate Checklist

Before any future transition from private review to public academic release:

- [ ] PI & promoter approval of verbatim Indonesian and English dissertation titles and author credits.
- [ ] ICR review of `FENOTIPE_VERIFICATION_REPORT.pdf`, `ICR_CORRECTION_CLOSURE_MATRIX.csv`, and `tests/parity/parity_verification_report.json`.
- [ ] Selection and addition of approved `LICENSE` file.
- [ ] Passing `pnpm verify:all` (including `security:check` confirming zero sensitive artifacts or network egress).
- [ ] Explicit PI sign-off to switch GitHub repository visibility and manually dispatch `deploy-pages.yml`.
