import React, { useMemo, useState } from "react";
import { useI18n } from "@fenotipe/internationalization";
import { AGGREGATE_EVIDENCE, RESEARCH_IDENTITY } from "@fenotipe/research-evidence";
import { MODEL_MANIFEST } from "@fenotipe/scientific-engine";
import { CLINICAL_PARAMETER_DICTIONARY } from "@fenotipe/data-schema";
import { PageToc, ResearchUseCallout, SectionHeader } from "@fenotipe/ui";

type ThemeKey =
  | "ALL"
  | "GUIDELINES_CHAMBER"
  | "LVEF_MECHANICS"
  | "MITRAL_VALVE"
  | "PHENOMAPPING_FACTORS"
  | "ML_STATISTICS_EPI";

interface ReferenceItem {
  number: number;
  record_id: string;
  tag: string;
  lead_author: string;
  year: number;
  journal: string;
  doi: string;
  pmid: string;
  vancouver: string;
}

function classifyReferenceTheme(ref: ReferenceItem): Exclude<ThemeKey, "ALL"> {
  const hay = `${ref.tag} ${ref.vancouver} ${ref.journal}`.toLowerCase();
  if (
    hay.includes("mitral") ||
    hay.includes("papillary") ||
    hay.includes("regurgitation") ||
    hay.includes("pisa") ||
    hay.includes("coapt") ||
    hay.includes("rheumatic") ||
    hay.includes("valvular") ||
    hay.includes("tricuspid")
  ) {
    return "MITRAL_VALVE";
  }
  if (
    hay.includes("phenomap") ||
    hay.includes("cluster") ||
    hay.includes("factor analysis") ||
    hay.includes("varimax") ||
    hay.includes("parallel analysis") ||
    hay.includes("congruence") ||
    hay.includes("hopkins") ||
    hay.includes("silhouette") ||
    hay.includes("latent") ||
    hay.includes("horn") ||
    hay.includes("tucker") ||
    hay.includes("kaiser")
  ) {
    return "PHENOMAPPING_FACTORS";
  }
  if (
    hay.includes("teichholz") ||
    hay.includes("simpson") ||
    hay.includes("biplane") ||
    hay.includes("ejection fraction") ||
    hay.includes("wall motion") ||
    hay.includes("wmsi") ||
    hay.includes("17-segment") ||
    hay.includes("17 segment") ||
    hay.includes("bland") ||
    hay.includes("strain") ||
    hay.includes("myocardial")
  ) {
    return "LVEF_MECHANICS";
  }
  if (
    hay.includes("guideline") ||
    hay.includes("recommendations") ||
    hay.includes("quantification") ||
    hay.includes("diastolic") ||
    hay.includes("chamber") ||
    hay.includes("esc ") ||
    hay.includes("ase ") ||
    hay.includes("eacvi")
  ) {
    return "GUIDELINES_CHAMBER";
  }
  return "ML_STATISTICS_EPI";
}

const THEME_LABELS: Record<ThemeKey, { en: string; id: string }> = {
  ALL: { en: "All References", id: "Seluruh Pustaka" },
  GUIDELINES_CHAMBER: { en: "Echocardiography Guidelines & Chamber Quantification", id: "Pedoman Ekokardiografi & Kuantifikasi Ruang" },
  LVEF_MECHANICS: { en: "LVEF Measurement, Agreement & Regional Mechanics", id: "Pengukuran LVEF, Kesepakatan & Mekanika Regional" },
  MITRAL_VALVE: { en: "Mitral Regurgitation & Valvular Pathophysiology", id: "Regurgitasi Mitral & Patofisiologi Katup" },
  PHENOMAPPING_FACTORS: { en: "Phenomapping, Factor Analysis & Clusterability", id: "Fenomapping, Analisis Faktor & Klasterisasi" },
  ML_STATISTICS_EPI: { en: "Machine Learning, Validation, Statistics & Epidemiology", id: "Machine Learning, Validasi, Statistika & Epidemiologi" },
};

const SCIENTIFIC_GLOSSARY = [
  {
    termEn: "Left Ventricular Ejection Fraction (Teichholz vs Biplane Simpson)",
    termId: "Fraksi Ejeksi Ventrikel Kiri (Teichholz vs Biplane Simpson)",
    defEn: "Linear ejection fraction estimated from basal end-diastolic and end-systolic diameters (Teichholz) compared against orthogonal apical four- and two-chamber disc summation (Biplane Simpson, used as the clinical reference comparator in Component I).",
    defId: "Fraksi ejeksi linear yang diestimasi dari diameter basal akhir diastol dan akhir sistol (Teichholz) dibandingkan dengan penjumlahan cakram ortogonal pada pandangan apikal empat ruang dan dua ruang (Biplane Simpson, digunakan sebagai pembanding referensi klinis pada Komponen I).",
  },
  {
    termEn: "Wall Motion Score Index (WMSI) and Spatial Dispersion",
    termId: "Indeks Skor Gerak Dinding (WMSI) dan Dispersi Spasial",
    defEn: "Mean wall-motion score across at least 12 of 17 validly visualized myocardial segments (1 = normal to 5 = aneurysmal), accompanied by population standard deviation across visualized segments to quantify regional contractile heterogeneity.",
    defId: "Rerata skor gerak dinding pada sekurang-kurangnya 12 dari 17 segmen miokardium yang tervisualisasi valid (1 = normal hingga 5 = aneurismal), dilengkapi simpangan baku populasi antarsegmen untuk mengukur heterogenitas kontraktilitas regional.",
  },
  {
    termEn: "Posteromedial-Supporting Wall Proxy",
    termId: "Proksi Dinding Penyangga Otot Papilaris Posteromedial",
    defEn: "Composite mean wall-motion score across basal and mid inferior and inferolateral segments (Segments 4, 5, 10, and 11; at least 3 valid segments). Serves as a segmental anatomical proxy rather than direct mechanical measurement of the papillary muscle.",
    defId: "Rerata komposit skor gerak dinding pada segmen basal dan tengah inferior serta inferolateral (Segmen 4, 5, 10, dan 11; minimal 3 segmen valid). Berfungsi sebagai proksi anatomis segmental, bukan pengukuran mekanis langsung otot papilaris.",
  },
  {
    termEn: "Tucker Congruence Coefficient (φ)",
    termId: "Koefisien Kongruensi Tucker (φ)",
    defEn: "Proportional cosine similarity between two factor loading vectors across bootstrap resamples or temporal cohorts; values of 0.95 or higher denote virtual structural equivalence.",
    defId: "Kesamaan kosinus proporsional antara dua vektor muatan faktor lintas ulangan bootstrap atau kohort temporal; nilai 0,95 atau lebih menandakan ekuivalensi struktural yang sangat kuat.",
  },
  {
    termEn: "Patient-Entity Linkage Tiers",
    termId: "Tingkatan Penautan Entitas Pasien",
    defEn: "Three-tier deduplication framework preserving patient-level separation: verified exact linkage (10,852 entities), conservative single-field typo resolution (289 entities), and unlinked or conflicted entries (455 entities) excluded from modeling.",
    defId: "Kerangka deduplikasi tiga tingkat untuk menjaga pemisahan tingkat pasien: penautan terverifikasi eksak (10.852 entitas), resolusi konservatif kesalahan ketik tunggal (289 entitas), serta catatan konflik atau tak tertaut (455 entitas) yang dikecualikan dari pemodelan.",
  },
  {
    termEn: "Benjamini–Hochberg False Discovery Rate (q-value)",
    termId: "Pengendalian False Discovery Rate Benjamini–Hochberg (Nilai q)",
    defEn: "Multiplicity adjustment controlling the expected proportion of false-positive discoveries across simultaneous segmental association tests at the 0.05 significance level.",
    defId: "Penyesuaian pengujian jamak yang mengendalikan proporsi harapan temuan positif palsu pada pengujian asosiasi segmental serentak pada taraf signifikansi 0,05.",
  },
];

const MATH_NOTATION = [
  { sym: "V, D", en: "Estimated left ventricular volume (mL) and internal linear diameter (cm)", id: "Estimasi volume ventrikel kiri (mL) dan diameter internal linear (cm)", unitEn: "mL, cm", unitId: "mL, cm" },
  { sym: "WMSI, M", en: "Wall Motion Score Index computed across M ≥ 12 validly scored segments", id: "Indeks Skor Gerak Dinding pada M ≥ 12 segmen terskor valid", unitEn: "index, count", unitId: "indeks, jumlah" },
  { sym: "σ_WMSI", en: "Spatial wall-motion dispersion (population standard deviation with denominator M)", id: "Dispersi spasial gerak dinding (simpangan baku populasi berpenyebut M)", unitEn: "index", unitId: "indeks" },
  { sym: "α, C", en: "L2 regularization strength in Ridge calibration (α = 1.0) and inverse L2 penalty in logistic models (C = 3.0; C = 0.03)", id: "Kekuatan regularisasi L2 pada kalibrasi Ridge (α = 1,0) serta invers penalti L2 pada model logistik (C = 3,0; C = 0,03)", unitEn: "unitless", unitId: "tanpa satuan" },
  { sym: "L₀, Ψ, P, S", en: "Varimax loading matrix (14 × 4), unique variance matrix, factor permutation P, and sign alignment S", id: "Matriks muatan Varimax (14 × 4), matriks varians unik, permutasi faktor P, dan penyelarasan tanda S", unitEn: "matrix", unitId: "matriks" },
  { sym: "φ(a, b)", en: "Tucker congruence coefficient comparing factor loading vectors a and b", id: "Koefisien kongruensi Tucker pembanding vektor muatan faktor a dan b", unitEn: "−1 to +1", unitId: "−1 hingga +1" },
  { sym: "ESS", en: "Effective sample size under stabilized inverse probability weighting", id: "Ukuran sampel efektif di bawah pembobotan probabilitas invers terstabilkan", unitEn: "observations", unitId: "observasi" },
];

export function LibraryPage() {
  const { locale, t } = useI18n();
  const isId = locale === "id";
  const [query, setQuery] = useState("");
  const [themeFilter, setThemeFilter] = useState<ThemeKey>("ALL");

  const refs = AGGREGATE_EVIDENCE.references as ReferenceItem[];

  const themedRefs = useMemo(
    () => refs.map((r) => ({ ...r, theme: classifyReferenceTheme(r) })),
    [refs],
  );

  const themeCounts = useMemo(() => {
    const counts: Record<ThemeKey, number> = {
      ALL: themedRefs.length,
      GUIDELINES_CHAMBER: 0,
      LVEF_MECHANICS: 0,
      MITRAL_VALVE: 0,
      PHENOMAPPING_FACTORS: 0,
      ML_STATISTICS_EPI: 0,
    };
    for (const r of themedRefs) counts[r.theme] += 1;
    return counts;
  }, [themedRefs]);

  const filteredRefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return themedRefs.filter((r) => {
      if (themeFilter !== "ALL" && r.theme !== themeFilter) return false;
      if (!q) return true;
      return (
        r.vancouver.toLowerCase().includes(q) ||
        r.lead_author.toLowerCase().includes(q) ||
        String(r.year).includes(q) ||
        r.journal.toLowerCase().includes(q) ||
        r.doi.toLowerCase().includes(q)
      );
    });
  }, [themedRefs, query, themeFilter]);

  const basePath = import.meta.env.BASE_URL;

  return (
    <article>
      <SectionHeader
        code={t("SECTION I · RESEARCH REFERENCES & RESOURCES", "BAGIAN I · DAFTAR PUSTAKA & SUMBER ILMIAH")}
        title={t(
          "Research References, Clinical Parameter Dictionary, Glossary, and Downloads",
          "Daftar Pustaka Penelitian, Kamus Parameter Klinis, Glosarium, dan Unduhan",
        )}
        subtitle={t(
          "Complete dissertation bibliography ordered strictly by Vancouver first-appearance numbering [1]–[95], accompanied by bilingual clinical definitions, mathematical notation, and approved downloadable metadata.",
          "Daftar pustaka lengkap disertasi yang disusun ketat menurut urutan kemunculan pertama Vancouver [1]–[95], dilengkapi definisi klinis dwibahasa, lambang matematis, serta metadata penelitian yang dapat diunduh.",
        )}
      />

      <PageToc
        label={t("On this page", "Pada halaman ini")}
        items={[
          { id: "references-list", label: t("Research References (95)", "Daftar Pustaka (95)") },
          { id: "downloads-citation", label: t("Downloads & Citation", "Unduhan & Sitasi") },
          { id: "glossary-notation", label: t("Glossary & Notation", "Glosarium & Notasi") },
          { id: "parameter-dictionary", label: t("Clinical Parameters", "Parameter Klinis") },
        ]}
      />

      {/* 1. Searchable 95 Dissertation References (Zero Verification Tier Badges/Columns!) */}
      <section className="fn-panel" id="references-list">
        <h2>
          {t(
            `Research References (${filteredRefs.length} of ${refs.length} references)`,
            `Daftar Pustaka Penelitian (${filteredRefs.length} dari ${refs.length} pustaka)`,
          )}
        </h2>
        <p style={{ fontSize: 13.3 }}>
          {t(
            "All 95 scientific references are preserved in exact Vancouver citation order [1]–[95] matching the doctoral dissertation manuscript, with active DOI links where published. Use the search box or thematic filter to browse by clinical or methodological domain.",
            "Seluruh 95 pustaka ilmiah dipertahankan dalam urutan sitasi Vancouver [1]–[95] yang selaras dengan naskah disertasi doktoral, disertai tautan DOI aktif apabila tersedia. Pencarian kata kunci maupun penyaring tema dapat digunakan untuk menelusuri pustaka menurut domain klinis atau metodologis.",
          )}
        </p>
        <div className="fn-search-bar">
          <input
            type="search"
            aria-label={t("Search research references", "Cari daftar pustaka penelitian")}
            placeholder={t(
              "Search by author, title, journal, year, or DOI...",
              "Cari berdasarkan penulis, judul, jurnal, tahun, atau DOI...",
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label={t("Filter by thematic group", "Saring menurut kelompok tema")}
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value as ThemeKey)}
          >
            {(Object.keys(THEME_LABELS) as ThemeKey[]).map((key) => (
              <option key={key} value={key}>
                {isId ? THEME_LABELS[key].id : THEME_LABELS[key].en} ({themeCounts[key]})
              </option>
            ))}
          </select>
        </div>

        <div className="fn-table-scroll" style={{ maxHeight: 540, overflowY: "auto" }}>
          <table className="fn-table">
            <thead>
              <tr>
                <th style={{ width: 54 }}>#</th>
                <th>{t("Vancouver Citation (First-Appearance Order)", "Sitasi Vancouver (Urutan Kemunculan Pertama)")}</th>
                <th style={{ minWidth: 185 }}>{t("Thematic Domain", "Domain Tema")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRefs.map((r) => (
                <tr key={r.record_id}>
                  <td className="fn-num">[{r.number}]</td>
                  <td style={{ fontSize: 12.6 }}>
                    {r.vancouver}{" "}
                    {r.doi && (
                      <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer">
                        DOI ↗
                      </a>
                    )}
                  </td>
                  <td style={{ fontSize: 11.8, color: "var(--slate-600)" }}>
                    {isId ? THEME_LABELS[r.theme].id : THEME_LABELS[r.theme].en}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Approved Downloads & Citation Guidance */}
      <div className="fn-two-col" id="downloads-citation">
        <section className="fn-panel">
          <h2>{t("Approved Downloadable Research Files", "Berkas Penelitian yang Dapat Diunduh")}</h2>
          <ul>
            <li>
              <a href={`${basePath}downloads/fenotipe_references_v3.ris`} download>
                <strong>{t("Dissertation Bibliography (RIS, 95 references)", "Daftar Pustaka Disertasi (RIS, 95 pustaka)")}</strong>
              </a>{" "}
              <br />
              <span style={{ fontSize: 12.6, color: "var(--slate-600)" }}>
                {t(
                  "Ordered Vancouver [1]–[95] with DOI and PubMed metadata for Zotero, Mendeley, or EndNote.",
                  "Tersusun rapi dalam urutan Vancouver [1]–[95] dengan metadata DOI dan PubMed untuk Zotero, Mendeley, atau EndNote.",
                )}
              </span>
            </li>
            <li style={{ marginTop: 8 }}>
              <a href={`${basePath}downloads/fenotipe_references_v3.bib`} download>
                <strong>{t("Dissertation Bibliography (BibTeX, 95 references)", "Daftar Pustaka Disertasi (BibTeX, 95 pustaka)")}</strong>
              </a>{" "}
              <br />
              <span style={{ fontSize: 12.6, color: "var(--slate-600)" }}>
                {t(
                  "Structured BibTeX export ready for academic typesetting and reference managers.",
                  "Ekspor BibTeX terstruktur untuk penyusunan naskah ilmiah dan pengelola referensi.",
                )}
              </span>
            </li>
            <li style={{ marginTop: 8 }}>
              <a href={`${basePath}downloads/fenotipe_v3_model_manifest.json`} download>
                <strong>{t("Analytical Model Specification Manifest (JSON)", "Manifes Spesifikasi Model Analitik (JSON)")}</strong>
              </a>{" "}
              <br />
              <span style={{ fontSize: 12.6, color: "var(--slate-600)" }}>
                {t(
                  "Complete feature ordering, resolved regularization parameters, and cryptographic digests for independent reproducibility.",
                  "Urutan fitur lengkap, parameter regularisasi final, serta ringkasan kriptografis untuk reproduksibilitas independen.",
                )}
              </span>
            </li>
          </ul>
          <ResearchUseCallout
            variant="navy"
            title={t("Public Release Boundary", "Batas Publikasi Umum")}
            text={t(
              "The complete unpublished doctoral dissertation manuscript, patient-level echocardiographic tables, raw clinical narratives, and copyrighted journal full-text PDFs are intentionally excluded from public download.",
              "Naskah disertasi lengkap yang belum diterbitkan, tabel ekokardiografi tingkat pasien, narasi klinis mentah, serta berkas PDF artikel jurnal berhak cipta secara sengaja tidak disertakan dalam unduhan publik.",
            )}
          />
        </section>

        <section className="fn-panel">
          <h2>{t("Academic Citation Guidance", "Panduan Sitasi Akademik")}</h2>
          <p style={{ fontSize: 13 }}>
            <strong>{t("Recommended Doctoral Research Reference:", "Rujukan Penelitian Doktoral yang Dianjurkan:")}</strong>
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
            {isId
              ? `Murdiati, S. (2026). ${RESEARCH_IDENTITY.titleId} [Penelitian Disertasi Doktor, ${RESEARCH_IDENTITY.programId}, ${RESEARCH_IDENTITY.location}].`
              : `Murdiati, S. (2026). ${RESEARCH_IDENTITY.titleEn} [Doctoral Dissertation Research, ${RESEARCH_IDENTITY.programEn}, ${RESEARCH_IDENTITY.location}].`}
          </pre>
          <p style={{ fontSize: 12.6, color: "var(--slate-600)" }}>
            {t(
              "Note: Final dissertation defense records, journal publications, and formal software licensing terms remain under institutional review by the Principal Investigator and Universitas Syiah Kuala.",
              "Catatan: Catatan ujian disertasi final, publikasi jurnal, serta ketentuan lisensi perangkat lunak formal masih berada dalam peninjauan institusional Peneliti Utama dan Universitas Syiah Kuala.",
            )}
          </p>
        </section>
      </div>

      {/* 3. Bilingual Scientific Glossary & Mathematical Notation */}
      <div className="fn-two-col" id="glossary-notation">
        <section className="fn-panel">
          <h2>{t("Scientific Glossary", "Glosarium Ilmiah")}</h2>
          <dl style={{ margin: 0 }}>
            {SCIENTIFIC_GLOSSARY.map((g) => (
              <div key={g.termEn} style={{ marginBottom: 11 }}>
                <dt style={{ fontWeight: 700, color: "var(--navy-900)", fontSize: 13.4 }}>
                  {isId ? g.termId : g.termEn}
                </dt>
                <dd style={{ margin: "2px 0 0", fontSize: 12.9, color: "var(--slate-700)" }}>
                  {isId ? g.defId : g.defEn}
                </dd>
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
                  <th>{t("Symbol", "Lambang")}</th>
                  <th>{t("Scientific Meaning", "Makna Ilmiah")}</th>
                  <th>{t("Unit", "Satuan")}</th>
                </tr>
              </thead>
              <tbody>
                {MATH_NOTATION.map((n) => (
                  <tr key={n.sym}>
                    <td><code>{n.sym}</code></td>
                    <td style={{ fontSize: 12.6 }}>{isId ? n.id : n.en}</td>
                    <td style={{ fontSize: 12.4 }}>{isId ? n.unitId : n.unitEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 4. Bilingual Clinical Parameter Dictionary (Accessible Reference) */}
      <section className="fn-panel" id="parameter-dictionary">
        <h2>{t("Clinical Parameter Reference Dictionary", "Kamus Referensi Parameter Klinis")}</h2>
        <p style={{ fontSize: 13.2 }}>
          {t(
            "Complete clinical definitions, units, echocardiographic domains, and analytical roles of all primary echocardiographic parameters used across Components I, II, and III.",
            "Definisi klinis lengkap, satuan pengukuran, domain ekokardiografi, serta peran analitik seluruh parameter utama yang digunakan pada Komponen I, II, dan III.",
          )}
        </p>
        <div className="fn-table-scroll" style={{ maxHeight: 420, overflowY: "auto" }}>
          <table className="fn-table">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>{t("Clinical Parameter", "Parameter Klinis")}</th>
                <th style={{ minWidth: 110 }}>{t("Domain", "Domain")}</th>
                <th style={{ minWidth: 80 }}>{t("Unit", "Satuan")}</th>
                <th>{t("Clinical Definition & Analytical Role", "Definisi Klinis dan Peran Analitik")}</th>
              </tr>
            </thead>
            <tbody>
              {CLINICAL_PARAMETER_DICTIONARY.map((p) => (
                <tr key={p.code}>
                  <td><strong>{isId ? p.nameId : p.nameEn}</strong></td>
                  <td style={{ fontSize: 12.2 }}>{isId ? p.domainId : p.domainEn}</td>
                  <td style={{ fontSize: 12.2 }}>{isId ? p.unitId : p.unitEn}</td>
                  <td style={{ fontSize: 12.4 }}>
                    {isId ? p.definitionId : p.definitionEn}{" "}
                    <span style={{ color: "var(--teal-700)" }}>{isId ? p.roleId : p.roleEn}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <details className="fn-details-academic" style={{ marginTop: 16 }}>
          <summary>
            {t(
              "Technical Model Artifact Summary (For Computational Reviewers)",
              "Ringkasan Teknis Artefak Model (Untuk Penelaah Komputasional)",
            )}
          </summary>
          <div className="fn-table-scroll" style={{ marginTop: 12 }}>
            <table className="fn-table">
              <thead>
                <tr>
                  <th>{t("Component", "Komponen")}</th>
                  <th>{t("Artifact Identifier", "Pengenal Artefak")}</th>
                  <th className="fn-num">{t("Predictors", "Prediktor")}</th>
                  <th>{t("Verified Hyperparameters", "Hiperparameter Terverifikasi")}</th>
                  <th>{t("Artifact Digest (SHA-256 prefix)", "Ringkasan Artefak (Awalan SHA-256)")}</th>
                </tr>
              </thead>
              <tbody>
                {MODEL_MANIFEST.models.map((m) => (
                  <tr key={m.id}>
                    <td>{t(`Component ${m.component}`, `Komponen ${m.component}`)}</td>
                    <td><code>{m.id}</code></td>
                    <td className="fn-num">{m.n_features}</td>
                    <td><code>{JSON.stringify(m.verified_hyperparameters)}</code></td>
                    <td><code>{m.source_joblib_sha256.slice(0, 16)}…</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </article>
  );
}
