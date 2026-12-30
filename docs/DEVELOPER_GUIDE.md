# Developer Guide — FENOTIPE Research Monorepository

## 1. Prerequisites

- **Node.js:** `>= 22.x`
- **pnpm:** `>= 10.x` (managed via `packageManager` field)
- **Python:** `>= 3.12` (with `numpy` for CI fixture parity; `scikit-learn` + `joblib` only inside authorized local research environments holding locked `.joblib` artifacts)

## 2. Core Commands

| Command | Purpose |
|---|---|
| `pnpm install --frozen-lockfile` | Install exact locked dependencies across all workspace packages |
| `pnpm dev` | Launch Vite dev server for `apps/research-platform` |
| `pnpm typecheck` | Run strict `tsc --noEmit` across all apps and packages |
| `pnpm test` | Run Vitest unit (`tests/unit`) and React integration (`tests/integration`) tests |
| `pnpm test:parity` | Execute cross-language Python vs TypeScript parity suite |
| `pnpm build` | Build production static bundle for `apps/research-platform` |
| `pnpm security:check` | Run automated zero-patient-data, forbidden-artifact, and zero-telemetry scanner |
| `pnpm verify:all` | Run complete verification pipeline end to end |

## 3. Subpath Hosting & GitHub Pages Compatibility

`apps/research-platform/vite.config.ts` respects `VITE_BASE_PATH` (defaulting to `/fenotipe/` in production builds unless explicitly overridden). Static assets inside `apps/research-platform/public/` (approved static figure and RIS/BibTeX/manifest downloads) are resolved using `import.meta.env.BASE_URL` so both local static previews and the intended GitHub Pages subpath (`https://murnawan-lab.github.io/fenotipe/`, pending manual PI deployment) work cleanly without broken links.

## 4. Maintaining Locked Model Integrity

- **Never hand-edit** JSON files inside `models/release-approved/` or `data/aggregate/`.
- Any authorized future baseline update must regenerate JSON artifacts via `scripts/extract_locked_v3_artifacts.py`, update `models/manifests/fenotipe-v3-model-manifest.json`, and achieve `100% PASS` on `pnpm test:parity` with `max |Δ| <= 1e-8`.
- **Never commit** `.accdb`, `.joblib`, raw patient CSVs, or `.env` secrets — `.gitignore` and `scripts/verify_security_boundaries.mjs` enforce this boundary.
