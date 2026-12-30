import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { MODEL_MANIFEST } from "@fenotipe/scientific-engine";
import { ResearchUseCallout, SectionHeader, StatusBadge } from "@fenotipe/ui";

const GLOSSARY = [
  { term: "LVEF (Teichholz vs Biplane Simpson)", def: "Left ventricular ejection fraction estimated from linear basal diameters (Teichholz) versus apical four- and two-chamber disc summation (Biplane Simpson, clinical reference comparator in FENOTIPE)." },
  { term: "WMSI & SD_WMSI", def: "Wall Motion Score Index (mean score across M ≥ 12 valid segments, 1–5 scale) and Spatial Wall-Motion Dispersion (population SD with denominator M, Eq. 3.5b)." },
  { term: "Posteromedial-Supporting Wall Proxy", def: "Composite mean wall-motion score of basal/mid inferior and inferolateral (posterior) segments (Segs 4, 5, 10, 11; ≥ 3 valid); anatomical proxy rather than direct papillary muscle measurement." },
  { term: "Tucker Congruence Coefficient (φ)", def: "Proportional cosine similarity between two factor loading vectors across resamples or temporal cohorts (φ ≥ 0.95 indicates virtual factor equivalence)." },
  { term: "Patient-Entity Linkage Tiers", def: "Tier 1: strict verified medical-record linkage (10,852 entities); Tier 2: single-field typo heuristic (289); Tier 3: unlinked or conflicted records (455) excluded from modeling." },
  { term: "Benjamini–Hochberg FDR (q-value)", def: "False discovery rate multiplicity adjustment controlling expected false-positive proportion across simultaneous regional association tests (α = 0.05)." },
];

const NOTATION = [
  { sym: "V, D", meaning: "Estimated LV chamber volume (mL) and linear internal diameter (cm)", unit: "mL, cm" },
  { sym: "WMSI, M", meaning: "Wall Motion Score Index across M ≥ 12 validly scored myocardial segments", unit: "unitless, count" },
  { sym: "SD_WMSI", meaning: "Spatial wall-motion dispersion using population SD denominator M (ddof = 0)", unit: "unitless" },
  { sym: "α, C", meaning: "Ridge L2 penalty (α = 1.0) and inverse L2 logistic penalty (C = 3.0 in C1; C = 0.03 in C2)", unit: "unitless" },
  { sym: "L₀, Ψ, P, S", meaning: "Unpermuted Varimax loading matrix (14×4), diagonal unique variance matrix, permutation P, sign matrix S", unit: "matrix" },
  { sym: "φ(l_a, l_b)", meaning: "Tucker congruence coefficient between factor loading vectors a and b", unit: "−1 to +1" },
  { sym: "ESS", meaning: "Effective sample size under stabilized IPW weighting (236.7 untrimmed in C1)", unit: "observations" },
];

export function LibraryPage() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");

  const refs = AGGREGATE_EVIDENCE.references;
  const filteredRefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return refs.filter((r) => {
      if (tierFilter !== "ALL" && r.verification_tier !== tierFilter) return false;
      if (!q) return true;
      return (
        r.vancouver.toLowerCase().includes(q) ||
        r.lead_author.toLowerCase().includes(q) ||
        String(r.year).includes(q) ||
        r.journal.toLowerCase().includes(q) ||
        r.doi.toLowerCase().includes(q)
      );
    });
  }, [refs, query, tierFilter]);

  const basePath = import.meta.env.BASE_URL;

  return (
    <article>
      <SectionHeader
        code={t("SECTION I · RESEARCH LIBRARY", "BAGIAN I · PUSTAKA & DOKUMENTASI")}
        title={t("Verified References, Glossary, Mathematical Notation, Model Cards, and Approved Downloads", "Referensi Terverifikasi, Glosarium, Notasi Matematis, Model Card, dan Unduhan Resmi")}
        subtitle={t(
          "Publicly shareable research metadata and documentation. Complete unpublished dissertation files, restricted archives, and copyrighted full-text PDFs are excluded pending formal release authorization.",
          "Metadata dan dokumentasi riset yang diizinkan berbagi publik. Naskah disertasi lengkap yang belum diterbitkan, arsip terbatas, serta PDF artikel berhak cipta dikecualikan sampai ada otorisasi rilis resmi."
        )}
      />

      {/* Approved Downloads & Citation Guidance */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Approved Downloadable Research Materials", "Materi Penelitian yang Diizinkan Diunduh")}</h2>
          <ul>
            <li>
              <a href={`${basePath}downloads/fenotipe_references_v3.ris`} download>
                <strong>FENOTIPE Verified Bibliography (RIS, 95 references)</strong>
              </a>{" "}
              — Strictly ordered Vancouver [1]–[95] with verified DOIs and synced PMIDs.
            </li>
            <li>
              <a href={`${basePath}downloads/fenotipe_references_v3.bib`} download>
                <strong>FENOTIPE Verified Bibliography (BibTeX, 95 references)</strong>
              </a>{" "}
              — Ready for LaTeX / reference managers.
            </li>
            <li>
              <a href={`${basePath}downloads/fenotipe_v3_model_manifest.json`} download>
                <strong>Authoritative Model Manifest (JSON)</strong>
              </a>{" "}
              — Full provenance, feature order, resolved hyperparameters, and SHA-256 digests of locked V3 artifacts.
            </li>
          </ul>
          <ResearchUseCallout
            variant="navy"
            title={t("Release Boundary Notice", "Pemberitahuan Batas Rilis")}
            text={t(
              "The complete unpublished doctoral dissertation manuscript, patient-level data, source ACCDB files, clinical narratives, and copyrighted journal full-text articles are intentionally NOT published here.",
              "Naskah disertasi lengkap yang belum dipublikasikan, data tingkat pasien, berkas ACCDB asli, narasi klinis, dan artikel jurnal berhak cipta sengaja TIDAK dipublikasikan di sini."
            )}
          />
        </section>

        <section className="fn-panel">
          <h2>{t("Citation Guidance", "Panduan Sitasi")}</h2>
          <p style={{ fontSize: 13 }}>
            <strong>APA / Academic Citation (Working Doctoral Research Reference):</strong>
          </p>
          <pre
            style={{
              background: "var(--slate-100)",
              border: "1px solid var(--slate-200)",
              padding: "12px",
              borderRadius: "4px",
              fontSize: "12px",
              whiteSpace: "pre-wrap",
              fontFamily: "var(--font-mono)",
            }}
          >
            {`Murdiati, S. (2026). ${RESEARCH_IDENTITY.titleEn} [Doctoral Dissertation Research, ${RESEARCH_IDENTITY.departmentEn}, ${RESEARCH_IDENTITY.location}]. Baseline: ${RESEARCH_IDENTITY.baselineVersion}.`}
          </pre>
          <p style={{ fontSize: 12.5, color: "var(--slate-600)" }}>
            {t(
              "Note: Software licensing and formal institutional public-release terms remain under review by the Principal Investigator and Universitas Syiah Kuala.",
              "Catatan: Lisensi perangkat lunak dan ketentuan rilis publik institusional masih dalam peninjauan Peneliti Utama dan Universitas Syiah Kuala."
            )}
          </p>
        </section>
      </div>

      {/* Model Cards Summary */}
      <section className="fn-panel">
        <h2>{t("Locked Model Documentation & Provenance", "Dokumentasi & Provenans Model Terkunci")}</h2>
        <div className="fn-table-scroll">
          <table className="fn-table">
            <thead>
              <tr>
                <th>Model ID</th>
                <th>Comp.</th>
                <th>Features</th>
                <th>Verified Hyperparameters</th>
                <th>Eligibility &amp; Provenance SHA-256 (first 16)</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_MANIFEST.models.map((m) => (
                <tr key={m.id}>
                  <td><code>{m.id}</code></td>
                  <td>C{m.component}</td>
                  <td>{m.n_features}</td>
                  <td><code>{JSON.stringify(m.verified_hyperparameters)}</code></td>
                  <td style={{ fontSize: 12 }}>
                    {m.eligibility} <br />
                    <code>source .joblib sha256: {m.source_joblib_sha256.slice(0, 16)}…</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Glossary & Mathematical Notation */}
      <div className="fn-two-col">
        <section className="fn-panel">
          <h2>{t("Scientific Glossary", "Glosarium Ilmiah")}</h2>
          <dl style={{ margin: 0 }}>
            {GLOSSARY.map((g) => (
              <div key={g.term} style={{ marginBottom: 10 }}>
                <dt style={{ fontWeight: 700, color: "var(--navy-900)", fontSize: 13.5 }}>{g.term}</dt>
                <dd style={{ margin: "2px 0 0", fontSize: 13, color: "var(--slate-700)" }}>{g.def}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="fn-panel">
          <h2>{t("Mathematical Notation", "Daftar Lambang Matematis")}</h2>
          <div className="fn-table-scroll">
            <table className="fn-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Definition</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {NOTATION.map((n) => (
                  <tr key={n.sym}>
                    <td><code>{n.sym}</code></td>
                    <td>{n.meaning}</td>
                    <td>{n.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Searchable 95 Verified Dissertation References */}
      <section className="fn-panel">
        <h2>{t(`Verified Dissertation References (${filteredRefs.length} of ${refs.length})`, `Daftar Pustaka Terverifikasi (${filteredRefs.length} dari ${refs.length})`)}</h2>
        <div className="fn-search-bar">
          <input
            type="search"
            aria-label="Search references"
            placeholder={t("Search by author, title, journal, year, or DOI...", "Cari penulis, judul, jurnal, tahun, atau DOI...")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select aria-label="Filter verification tier" value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
            <option value="ALL">All Verification Tiers (95)</option>
            <option value="FULL_TEXT_VERIFIED">FULL_TEXT_VERIFIED (9)</option>
            <option value="ABSTRACT_VERIFIED">ABSTRACT_VERIFIED (42)</option>
            <option value="METADATA_DOI_VERIFIED">METADATA_DOI_VERIFIED (44)</option>
          </select>
        </div>

        <div className="fn-table-scroll" style={{ maxHeight: 540, overflowY: "auto" }}>
          <table className="fn-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Vancouver Citation (First-Appearance Order)</th>
                <th>Verification Tier</th>
              </tr>
            </thead>
            <tbody>
              {filteredRefs.map((r) => (
                <tr key={r.record_id}>
                  <td className="fn-num">[{r.number}]</td>
                  <td style={{ fontSize: 12.5 }}>
                    {r.vancouver}{" "}
                    {r.doi && (
                      <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer">
                        DOI ↗
                      </a>
                    )}
                  </td>
                  <td>
                    <StatusBadge
                      status={r.verification_tier === "FULL_TEXT_VERIFIED" ? "verified" : r.verification_tier === "ABSTRACT_VERIFIED" ? "info" : "pending"}
                      text={r.verification_tier}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
