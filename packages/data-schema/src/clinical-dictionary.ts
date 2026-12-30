import type { Locale, WallMotionProvenance } from "./index";
import { SEGMENT_DEFINITIONS_17 } from "./index";

export interface ClinicalParameterMeta {
  code: string;
  aliases?: string[];
  nameEn: string;
  nameId: string;
  shortEn: string;
  shortId: string;
  unitEn: string;
  unitId: string;
  domainEn: string;
  domainId: string;
  definitionEn: string;
  definitionId: string;
  roleEn: string;
  roleId: string;
  limitationEn?: string;
  limitationId?: string;
}

/**
 * Authoritative bilingual clinical parameter dictionary aligned with the locked
 * echocardiographic schema and statistical models.
 * Used across all UI labels, forms, charts, tooltips, tables, and PDF reports
 * so internal programming identifiers never serve as primary reader-facing labels.
 */
export const CLINICAL_PARAMETER_DICTIONARY: readonly ClinicalParameterMeta[] = [
  {
    code: "age_years",
    nameEn: "Age",
    nameId: "Usia",
    shortEn: "Age",
    shortId: "Usia",
    unitEn: "years",
    unitId: "tahun",
    domainEn: "Demographics",
    domainId: "Demografi",
    definitionEn: "Patient chronological age at the time of transthoracic echocardiography (adult analytical range: 18–110 years).",
    definitionId: "Usia kronologis pasien pada saat pemeriksaan ekokardiografi transtorakal (rentang analitik dewasa: 18–110 tahun).",
    roleEn: "Covariate in LVEF calibration (Component I) and multidomain mitral regurgitation characterization (Component II).",
    roleId: "Kovariat pada kalibrasi LVEF (Komponen I) dan karakterisasi regurgitasi mitral multidomain (Komponen II).",
  },
  {
    code: "sex_M",
    nameEn: "Biological Sex",
    nameId: "Jenis Kelamin",
    shortEn: "Sex",
    shortId: "Jenis Kelamin",
    unitEn: "categorical",
    unitId: "kategorik",
    domainEn: "Demographics",
    domainId: "Demografi",
    definitionEn: "Documented biological sex (male or female); missing values remain explicitly recorded as unknown and are never assigned to either category.",
    definitionId: "Jenis kelamin biologis yang terdokumentasi (laki-laki atau perempuan); nilai hilang dipertahankan secara eksplisit sebagai tidak diketahui.",
    roleEn: "Demographic adjustment variable in Components I and II.",
    roleId: "Variabel penyesuaian demografis pada Komponen I dan II.",
  },
  {
    code: "lvef_teich_pct_clean",
    aliases: ["lvef_teich_pct"],
    nameEn: "Left Ventricular Ejection Fraction (Teichholz Method)",
    nameId: "Fraksi Ejeksi Ventrikel Kiri Metode Teichholz",
    shortEn: "LVEF Teichholz",
    shortId: "LVEF Teichholz",
    unitEn: "%",
    unitId: "%",
    domainEn: "Left Ventricular Systolic Function",
    domainId: "Fungsi Sistolik Ventrikel Kiri",
    definitionEn: "Linear ejection fraction estimated from basal parasternal long-axis end-diastolic and end-systolic diameters under an ellipsoid volume assumption.",
    definitionId: "Fraksi ejeksi linear yang diestimasi dari diameter akhir diastol dan akhir sistol parasternal sumbu panjang basal berdasarkan asumsi geometri elipsoid.",
    roleEn: "Primary baseline systolic input calibrated in Component I.",
    roleId: "Masukan sistolik awal utama yang dikalibrasi pada Komponen I.",
    limitationEn: "Overestimates systolic function when apical or mid-ventricular regional wall-motion abnormalities coexist with preserved basal contraction.",
    limitationId: "Cenderung menaksir fungsi sistolik lebih tinggi ketika gangguan gerak dinding apikal atau tengah terjadi bersamaan dengan kontraksi basal yang masih baik.",
  },
  {
    code: "lvef_biplane_pct_clean",
    aliases: ["lvef_biplane_pct"],
    nameEn: "Left Ventricular Ejection Fraction (Biplane Simpson Method)",
    nameId: "Fraksi Ejeksi Ventrikel Kiri Metode Biplane Simpson",
    shortEn: "LVEF Biplane Simpson",
    shortId: "LVEF Biplane Simpson",
    unitEn: "%",
    unitId: "%",
    domainEn: "Left Ventricular Systolic Function",
    domainId: "Fungsi Sistolik Ventrikel Kiri",
    definitionEn: "Volumetric ejection fraction calculated by summing orthogonal endocardial discs across apical four-chamber and two-chamber views.",
    definitionId: "Fraksi ejeksi volumetrik yang dihitung melalui penjumlahan cakram endokardial ortogonal pada pandangan apikal empat ruang dan dua ruang.",
    roleEn: "Clinical reference comparator in Component I (never treated as an error-free biological gold standard).",
    roleId: "Pembanding referensi klinis pada Komponen I (bukan baku emas biologis tanpa galat).",
  },
  {
    code: "lvef_primary_pct",
    nameEn: "Recorded Primary Left Ventricular Ejection Fraction",
    nameId: "Fraksi Ejeksi Ventrikel Kiri Primer Tercatat",
    shortEn: "Primary LVEF",
    shortId: "LVEF Primer",
    unitEn: "%",
    unitId: "%",
    domainEn: "Left Ventricular Systolic Function",
    domainId: "Fungsi Sistolik Ventrikel Kiri",
    definitionEn: "Primary clinical LVEF recorded in the routine echocardiographic report (Biplane Simpson when available, otherwise Teichholz), kept independent from Component I calibrated output.",
    definitionId: "Nilai LVEF klinis utama yang tercatat pada laporan ekokardiografi rutin (Biplane Simpson bila tersedia, selain itu Teichholz), dijaga independen dari hasil kalibrasi Komponen I.",
    roleEn: "Global systolic predictor in Component II and primary systolic loading indicator on Factor 1 in Component III.",
    roleId: "Prediktor sistolik global pada Komponen II dan indikator utama pada Faktor 1 di Komponen III.",
  },
  {
    code: "lvidd_mm_clean",
    aliases: ["lvidd_mm"],
    nameEn: "Left Ventricular Internal End-Diastolic Diameter (LVIDd)",
    nameId: "Diameter Internal Ventrikel Kiri Akhir Diastol (LVIDd)",
    shortEn: "LV End-Diastolic Diameter (LVIDd)",
    shortId: "Diameter Akhir Diastol LV (LVIDd)",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Left Ventricular Geometry and Remodeling",
    domainId: "Geometri dan Remodeling Ventrikel Kiri",
    definitionEn: "Linear internal diameter of the left ventricular cavity at end-diastole measured at the basal minor axis.",
    definitionId: "Diameter internal rongga ventrikel kiri pada akhir diastol yang diukur pada sumbu pendek basal.",
    roleEn: "Core structural dilation parameter across Components I, II, and III (loads positively on Factor 2 and negatively on Factor 3).",
    roleId: "Parameter dilatasi struktural inti pada Komponen I, II, dan III (bermuatan positif pada Faktor 2 dan negatif pada Faktor 3).",
  },
  {
    code: "lvids_mm_clean",
    aliases: ["lvids_mm"],
    nameEn: "Left Ventricular Internal End-Systolic Diameter (LVIDs)",
    nameId: "Diameter Internal Ventrikel Kiri Akhir Sistol (LVIDs)",
    shortEn: "LV End-Systolic Diameter (LVIDs)",
    shortId: "Diameter Akhir Sistol LV (LVIDs)",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Left Ventricular Geometry and Remodeling",
    domainId: "Geometri dan Remodeling Ventrikel Kiri",
    definitionEn: "Linear internal diameter of the left ventricular cavity at end-systole, physiologically constrained to remain smaller than LVIDd.",
    definitionId: "Diameter internal rongga ventrikel kiri pada akhir sistol, secara fisiologis dibatasi harus lebih kecil dari LVIDd.",
    roleEn: "Systolic cavity dimension predictor in Components I and II.",
    roleId: "Prediktor dimensi rongga sistolik pada Komponen I dan II.",
  },
  {
    code: "ivsd_mm_clean",
    aliases: ["ivsd_mm"],
    nameEn: "Interventricular Septal End-Diastolic Thickness (IVSd)",
    nameId: "Ketebalan Septum Interventrikular Akhir Diastol (IVSd)",
    shortEn: "Septal Thickness (IVSd)",
    shortId: "Ketebalan Septum (IVSd)",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Left Ventricular Wall Thickness",
    domainId: "Ketebalan Dinding Ventrikel Kiri",
    definitionEn: "End-diastolic thickness of the basal interventricular septum measured perpendicular to the left ventricular long axis.",
    definitionId: "Ketebalan septum interventrikular basal pada akhir diastol yang diukur tegak lurus terhadap sumbu panjang ventrikel kiri.",
    roleEn: "Wall-thickness structural parameter in Components I and II.",
    roleId: "Parameter struktural ketebalan dinding pada Komponen I dan II.",
  },
  {
    code: "lvpwd_mm_clean",
    aliases: ["lvpwd_mm"],
    nameEn: "Left Ventricular Posterior Wall End-Diastolic Thickness (LVPWd)",
    nameId: "Ketebalan Dinding Posterior Ventrikel Kiri Akhir Diastol (LVPWd)",
    shortEn: "Posterior Wall Thickness (LVPWd)",
    shortId: "Ketebalan Dinding Posterior (LVPWd)",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Left Ventricular Wall Thickness",
    domainId: "Ketebalan Dinding Ventrikel Kiri",
    definitionEn: "End-diastolic thickness of the basal inferolateral (posterior) left ventricular wall.",
    definitionId: "Ketebalan dinding inferolateral (posterior) basal ventrikel kiri pada akhir diastol.",
    roleEn: "Wall-thickness parameter in Components I and II and theoretical component of relative wall thickness.",
    roleId: "Parameter ketebalan dinding pada Komponen I dan II serta komponen teoretis ketebalan dinding relatif.",
  },
  {
    code: "lvmi_g_m2_clean",
    aliases: ["lvmi_g_m2"],
    nameEn: "Left Ventricular Mass Index (LVMI)",
    nameId: "Indeks Massa Ventrikel Kiri (LVMI)",
    shortEn: "LV Mass Index (LVMI)",
    shortId: "Indeks Massa LV (LVMI)",
    unitEn: "g/m²",
    unitId: "g/m²",
    domainEn: "Left Ventricular Geometry and Remodeling",
    domainId: "Geometri dan Remodeling Ventrikel Kiri",
    definitionEn: "Workstation-recorded left ventricular mass indexed to body surface area, retained after physiological range quality checks.",
    definitionId: "Massa ventrikel kiri terindeks luas permukaan tubuh yang tercatat dari mesin ekokardiografi setelah pemeriksaan rentang fisiologis.",
    roleEn: "Hypertrophy and remodeling parameter in Components I, II, and III (primary positive anchor of Factor 2).",
    roleId: "Parameter hipertrofi dan remodeling pada Komponen I, II, dan III (jangkar positif utama Faktor 2).",
    limitationEn: "Raw patient height, weight, and body surface area were unavailable in the source hospital archive, so workstation-recorded LVMI values could not be independently recalculated from anthropometry.",
    limitationId: "Data tinggi badan, berat badan, dan luas permukaan tubuh mentah tidak tersedia pada arsip rumah sakit sehingga nilai LVMI tercatat tidak dapat dihitung ulang secara independen dari antropometri.",
  },
  {
    code: "rwt_clean",
    aliases: ["rwt"],
    nameEn: "Relative Wall Thickness (RWT)",
    nameId: "Ketebalan Dinding Relatif (RWT)",
    shortEn: "Relative Wall Thickness (RWT)",
    shortId: "Ketebalan Dinding Relatif (RWT)",
    unitEn: "ratio",
    unitId: "rasio",
    domainEn: "Left Ventricular Geometry and Remodeling",
    domainId: "Geometri dan Remodeling Ventrikel Kiri",
    definitionEn: "Dimensionless index (theoretically 2 × LVPWd / LVIDd) differentiating concentric remodeling or hypertrophy from eccentric dilation.",
    definitionId: "Indeks tanpa satuan (secara teoretis 2 × LVPWd / LVIDd) untuk membedakan remodeling atau hipertrofi konsentrik dari dilatasi eksentrik.",
    roleEn: "Geometric predictor in Components I and II and primary positive anchor of Factor 3 in Component III.",
    roleId: "Prediktor geometri pada Komponen I dan II serta jangkar positif utama Faktor 3 pada Komponen III.",
  },
  {
    code: "la_dim_mm_clean",
    aliases: ["la_dim_mm"],
    nameEn: "Left Atrial Anteroposterior Dimension (LA)",
    nameId: "Dimensi Anteroposterior Atrium Kiri (LA)",
    shortEn: "Left Atrial Dimension (LA)",
    shortId: "Dimensi Atrium Kiri (LA)",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Left Atrial Remodeling",
    domainId: "Remodeling Atrium Kiri",
    definitionEn: "End-systolic anteroposterior linear diameter of the left atrium reflecting chronic volume overload or elevated left ventricular filling pressure.",
    definitionId: "Diameter linear anteroposterior atrium kiri pada akhir sistol yang mencerminkan beban volume kronis atau peningkatan tekanan pengisian ventrikel kiri.",
    roleEn: "Major structural correlate in Component II MR characterization and positive contributor to Factors 2 and 4 in Component III.",
    roleId: "Korelat struktural utama dalam karakterisasi MR Komponen II serta kontributor positif pada Faktor 2 dan Faktor 4 di Komponen III.",
  },
  {
    code: "la_ao_ratio_clean",
    aliases: ["la_ao_ratio"],
    nameEn: "Left Atrium to Aortic Root Ratio (LA/Ao)",
    nameId: "Rasio Atrium Kiri terhadap Akar Aorta (LA/Ao)",
    shortEn: "LA/Ao Ratio",
    shortId: "Rasio LA/Ao",
    unitEn: "ratio",
    unitId: "rasio",
    domainEn: "Left Atrial Remodeling",
    domainId: "Remodeling Atrium Kiri",
    definitionEn: "Dimensionless ratio of left atrial anteroposterior diameter to aortic root diameter.",
    definitionId: "Rasio tanpa satuan antara diameter anteroposterior atrium kiri dan diameter akar aorta.",
    roleEn: "Relative left atrial enlargement parameter in Component II.",
    roleId: "Parameter pembesaran atrium kiri relatif pada Komponen II.",
  },
  {
    code: "e_a_ratio",
    nameEn: "Mitral Inflow E/A Velocity Ratio",
    nameId: "Rasio Kecepatan Aliran Mitral E/A",
    shortEn: "Mitral E/A Ratio",
    shortId: "Rasio E/A Mitral",
    unitEn: "ratio",
    unitId: "rasio",
    domainEn: "Diastolic Filling",
    domainId: "Pengisian Diastolik",
    definitionEn: "Ratio of early rapid filling velocity (E wave) to late atrial contraction velocity (A wave) on pulsed-wave mitral Doppler.",
    definitionId: "Rasio kecepatan pengisian dini cepat (gelombang E) terhadap kontraksi atrium akhir (gelombang A) pada Doppler mitral gelombang berdenyut.",
    roleEn: "Diastolic filling indicator in Components II and III (loads positively on Factor 4).",
    roleId: "Indikator pengisian diastolik pada Komponen II dan III (bermuatan positif pada Faktor 4).",
    limitationEn: "Absent in atrial fibrillation due to loss of organized atrial contraction (A wave).",
    limitationId: "Tidak terukur pada fibrilasi atrium karena hilangnya kontraksi atrium yang terorganisasi (gelombang A).",
  },
  {
    code: "e_e_prime_ratio",
    nameEn: "Mitral E/e′ Ratio",
    nameId: "Rasio E/e′ Mitral",
    shortEn: "Mitral E/e′ Ratio",
    shortId: "Rasio E/e′",
    unitEn: "ratio",
    unitId: "rasio",
    domainEn: "Diastolic Filling",
    domainId: "Pengisian Diastolik",
    definitionEn: "Ratio of early mitral inflow velocity (E) to early diastolic mitral annular tissue Doppler velocity (e′), a noninvasive surrogate of left ventricular filling pressure.",
    definitionId: "Rasio kecepatan aliran masuk mitral dini (E) terhadap kecepatan Doppler jaringan anulus mitral diastolik dini (e′) sebagai indikator noninvasif tekanan pengisian ventrikel kiri.",
    roleEn: "Filling-pressure parameter in Components II and III (strongest loading on Factor 4).",
    roleId: "Parameter tekanan pengisian pada Komponen II dan III (muatan terkuat pada Faktor 4).",
  },
  {
    code: "dt_ms",
    nameEn: "Mitral E-Wave Deceleration Time (DT)",
    nameId: "Waktu Deselerasi Gelombang E Mitral (DT)",
    shortEn: "Deceleration Time (DT)",
    shortId: "Waktu Deselerasi E (DT)",
    unitEn: "ms",
    unitId: "mdtk",
    domainEn: "Diastolic Filling",
    domainId: "Pengisian Diastolik",
    definitionEn: "Time interval from peak early mitral inflow velocity (E wave) to baseline extrapolation; shortened values reflect elevated chamber stiffness and rapid pressure equalization.",
    definitionId: "Selang waktu dari puncak kecepatan aliran masuk mitral dini (gelombang E) hingga garis dasar; pemendekan mencerminkan kekakuan ruang dan ekualisasi tekanan cepat.",
    roleEn: "Diastolic compliance parameter in Components II and III (low communality h² = 0.099 indicates substantial independent clinical variance).",
    roleId: "Parameter komplians diastolik pada Komponen II dan III (komunalitas rendah h² = 0,099 menunjukkan variasi klinis independen yang besar).",
  },
  {
    code: "tapse_cm_clean",
    aliases: ["tapse_cm"],
    nameEn: "Tricuspid Annular Plane Systolic Excursion (TAPSE)",
    nameId: "Ekskursi Sistolik Bidang Anulus Trikuspid (TAPSE)",
    shortEn: "TAPSE",
    shortId: "TAPSE",
    unitEn: "cm",
    unitId: "cm",
    domainEn: "Right Ventricular Function",
    domainId: "Fungsi Ventrikel Kanan",
    definitionEn: "M-mode longitudinal systolic displacement of the lateral tricuspid annulus representing right ventricular systolic function (millimeter recordings automatically harmonized to centimeters).",
    definitionId: "Perpindahan sistolik longitudinal anulus trikuspid lateral pada M-mode yang menggambarkan fungsi sistolik ventrikel kanan (satuan milimeter diselaraskan ke sentimeter).",
    roleEn: "Right-sided systolic parameter in Components II and III (low communality h² = 0.156 confirms right ventricular function must be evaluated separately beyond factor scores).",
    roleId: "Parameter sistolik jantung kanan pada Komponen II dan III (komunalitas rendah h² = 0,156 menegaskan fungsi ventrikel kanan tetap harus dinilai terpisah).",
  },
  {
    code: "rv_dim_mm_clean",
    aliases: ["rv_dim_mm"],
    nameEn: "Right Ventricular Basal Dimension (RV)",
    nameId: "Dimensi Basal Ventrikel Kanan (RV)",
    shortEn: "RV Basal Dimension",
    shortId: "Dimensi Basal RV",
    unitEn: "mm",
    unitId: "mm",
    domainEn: "Right Ventricular Function",
    domainId: "Fungsi Ventrikel Kanan",
    definitionEn: "Linear right ventricular dimension assessing right-sided chamber enlargement.",
    definitionId: "Dimensi linear ventrikel kanan untuk menilai pembesaran ruang jantung kanan.",
    roleEn: "Right-heart structural predictor in Component II.",
    roleId: "Prediktor struktural jantung kanan pada Komponen II.",
  },
  {
    code: "dx_arrhythmia_af",
    nameEn: "Documented Atrial Fibrillation",
    nameId: "Fibrilasi Atrium Terdokumentasi",
    shortEn: "Atrial Fibrillation",
    shortId: "Fibrilasi Atrium",
    unitEn: "binary",
    unitId: "biner",
    domainEn: "Rhythm and Clinical Context",
    domainId: "Irama dan Konteks Klinis",
    definitionEn: "Presence of documented atrial fibrillation in the clinical diagnosis or examination record.",
    definitionId: "Keberadaan fibrilasi atrium yang terdokumentasi pada diagnosis klinis atau catatan pemeriksaan.",
    roleEn: "Rhythm covariate in Component II capturing atrial-annular remodeling pathways associated with mitral regurgitation.",
    roleId: "Kovariat irama pada Komponen II yang menangkap jalur remodeling atrium dan anulus yang berkaitan dengan regurgitasi mitral.",
  },
  {
    code: "mr_severity_ord",
    nameEn: "Documented Mitral Regurgitation Severity Grade",
    nameId: "Derajat Regurgitasi Mitral Terdokumentasi",
    shortEn: "Mitral Regurgitation Grade",
    shortId: "Derajat Regurgitasi Mitral",
    unitEn: "grade 0–4",
    unitId: "derajat 0–4",
    domainEn: "Valvular Assessment",
    domainId: "Penilaian Katup",
    definitionEn: "Strict ordinal severity scale (0 = explicitly absent, 1 = trace/trivial, 2 = mild, 3 = moderate, 4 = severe). Unspecified or blank entries are preserved as missing and never assigned to zero.",
    definitionId: "Skala keparahan ordinal ketat (0 = absen eksplisit, 1 = minimal/trivial, 2 = ringan, 3 = sedang, 4 = berat). Entri tidak spesifik atau kosong dipertahankan hilang dan tidak pernah dijadikan nol.",
    roleEn: "Target outcome in Component II (strictly excluded from predictors) and loading indicator on Factor 4 in Component III.",
    roleId: "Target analisis pada Komponen II (dikeluarkan ketat dari prediktor) serta indikator muatan pada Faktor 4 di Komponen III.",
  },
  {
    code: "tr_severity_ord",
    nameEn: "Documented Tricuspid Regurgitation Severity Grade",
    nameId: "Derajat Regurgitasi Trikuspid Terdokumentasi",
    shortEn: "Tricuspid Regurgitation Grade",
    shortId: "Derajat Regurgitasi Trikuspid",
    unitEn: "grade 0–4",
    unitId: "derajat 0–4",
    domainEn: "Valvular Assessment",
    domainId: "Penilaian Katup",
    definitionEn: "Strict ordinal tricuspid regurgitation severity scale (0 = explicitly absent to 4 = severe), reflecting secondary right-sided hemodynamic load.",
    definitionId: "Skala keparahan ordinal ketat regurgitasi trikuspid (0 = absen eksplisit hingga 4 = berat) yang mencerminkan beban hemodinamika jantung kanan sekunder.",
    roleEn: "Strongest right-sided cross-sectional correlate in Component II and prominent positive loading indicator on Factor 4 in Component III.",
    roleId: "Korelat lintas-seksional jantung kanan terkuat pada Komponen II serta indikator muatan positif utama pada Faktor 4 di Komponen III.",
  },
  {
    code: "wmsi_17seg",
    nameEn: "Left Ventricular Wall Motion Score Index (17-Segment WMSI)",
    nameId: "Indeks Skor Gerak Dinding Ventrikel Kiri (WMSI 17 Segmen)",
    shortEn: "Wall Motion Score Index (WMSI)",
    shortId: "Indeks Skor Gerak Dinding (WMSI)",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across M ≥ 12 validly visualized myocardial segments (1 = normal, 2 = hypokinetic, 3 = akinetic, 4 = dyskinetic, 5 = aneurysmal).",
    definitionId: "Rerata skor gerak dinding pada sekurang-kurangnya 12 dari 17 segmen miokardium yang tervisualisasi valid (1 = normal, 2 = hipokinetik, 3 = akinetik, 4 = diskinetik, 5 = aneurismal).",
    roleEn: "Core regional-to-global myocardial contractility index across Components I, II, and III (highest loading on Factor 1: +0.939).",
    roleId: "Indeks kontraktilitas miokardium inti pada Komponen I, II, dan III (muatan tertinggi pada Faktor 1: +0,939).",
  },
  {
    code: "wmsi_basal",
    nameEn: "Basal-Level Wall Motion Score Index",
    nameId: "Indeks Skor Gerak Dinding Tingkat Basal",
    shortEn: "Basal WMSI",
    shortId: "WMSI Basal",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across the six basal left ventricular segments (segments 1–6; requires ≥ 4 valid segments).",
    definitionId: "Rerata skor gerak dinding pada enam segmen basal ventrikel kiri (segmen 1–6; mensyaratkan minimal 4 segmen valid).",
    roleEn: "Regional longitudinal gradient predictor in Component I LVEF calibration.",
    roleId: "Prediktor gradien longitudinal regional pada kalibrasi LVEF Komponen I.",
  },
  {
    code: "wmsi_mid",
    nameEn: "Mid-Ventricular Wall Motion Score Index",
    nameId: "Indeks Skor Gerak Dinding Tingkat Tengah",
    shortEn: "Mid-Ventricular WMSI",
    shortId: "WMSI Tengah",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across the six mid-ventricular segments (segments 7–12; requires ≥ 4 valid segments).",
    definitionId: "Rerata skor gerak dinding pada enam segmen ventrikel tingkat tengah (segmen 7–12; mensyaratkan minimal 4 segmen valid).",
    roleEn: "Regional contractility predictor in Component I LVEF calibration.",
    roleId: "Prediktor kontraktilitas regional pada kalibrasi LVEF Komponen I.",
  },
  {
    code: "wmsi_apical",
    nameEn: "Apical-Level Wall Motion Score Index",
    nameId: "Indeks Skor Gerak Dinding Tingkat Apikal",
    shortEn: "Apical WMSI",
    shortId: "WMSI Apikal",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across the five apical segments including the apical cap (segments 13–17; requires ≥ 4 valid segments).",
    definitionId: "Rerata skor gerak dinding pada lima segmen apikal termasuk apeks (segmen 13–17; mensyaratkan minimal 4 segmen valid).",
    roleEn: "Captures apical contractile impairment missed by basal Teichholz measurements in Component I.",
    roleId: "Menangkap gangguan kontraktilitas apikal yang tidak terukur oleh metode Teichholz basal pada Komponen I.",
  },
  {
    code: "rwma_basal_plax_pair",
    nameEn: "Basal Parasternal Long-Axis Sampling-Plane Wall Score",
    nameId: "Skor Dinding Bidang Pengukuran Parasternal Basal (Segmen 2 dan 5)",
    shortEn: "Basal PLAX Wall Pair (Segs 2 & 5)",
    shortId: "Pasangan Dinding Basal PLAX (Segmen 2 & 5)",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score of basal anteroseptal (segment 2) and basal inferolateral/posterior (segment 5) walls sampled directly by linear M-mode Teichholz.",
    definitionId: "Rerata skor gerak dinding anteroseptal basal (segmen 2) dan inferolateral/posterior basal (segmen 5) yang diukur langsung oleh bidang M-mode Teichholz.",
    roleEn: "Mechanistic predictor in Component I isolating Teichholz geometric overestimation when basal walls move normally despite mid/apical akinesis.",
    roleId: "Prediktor mekanistik pada Komponen I untuk mengisolasi kelebihan taksir Teichholz saat dinding basal normal namun segmen tengah/apikal terganggu.",
  },
  {
    code: "wmsi_spatial_dispersion_sd",
    nameEn: "Spatial Wall-Motion Dispersion (Segment Standard Deviation)",
    nameId: "Dispersi Spasial Gerak Dinding (Simpangan Baku Segmen)",
    shortEn: "Spatial Wall-Motion Dispersion",
    shortId: "Dispersi Spasial Gerak Dinding",
    unitEn: "score units",
    unitId: "unit skor",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Population standard deviation (denominator M) of wall-motion scores across all visualized segments (M ≥ 12), quantifying regional contractile heterogeneity.",
    definitionId: "Simpangan baku populasi (penyebut M) dari skor gerak dinding pada seluruh segmen tervisualisasi (M ≥ 12) untuk mengukur heterogenitas kontraktilitas regional.",
    roleEn: "Regional heterogeneity index in Component III (loads strongly on Factor 1: +0.869).",
    roleId: "Indeks heterogenitas regional pada Komponen III (bermuatan kuat pada Faktor 1: +0,869).",
  },
  {
    code: "wmsi_pm_posteromedial",
    nameEn: "Posteromedial-Supporting Wall Segment Index (Segs 4, 5, 10, 11)",
    nameId: "Indeks Segmen Dinding Penyangga Posteromedial (Segmen 4, 5, 10, 11)",
    shortEn: "Posteromedial-Supporting Wall Index",
    shortId: "Indeks Dinding Penyangga Posteromedial",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across basal/mid inferior and basal/mid inferolateral segments supporting the posteromedial papillary muscle region (requires ≥ 3 valid segments).",
    definitionId: "Rerata skor gerak dinding pada segmen inferior dan inferolateral basal serta tengah yang menyangga wilayah otot papilaris posteromedial (minimal 3 segmen valid).",
    roleEn: "Regional anatomical proxy evaluated in Component II and loading indicator on Factor 1 in Component III.",
    roleId: "Proksi anatomis regional yang dievaluasi pada Komponen II serta indikator muatan pada Faktor 1 di Komponen III.",
    limitationEn: "Represents myocardial wall-segment motion rather than direct imaging or functional measurement of the papillary muscle itself.",
    limitationId: "Merepresentasikan gerak segmen dinding miokardium dan bukan pengukuran langsung anatomi maupun fungsi otot papilaris.",
  },
  {
    code: "wmsi_pm_anterolateral",
    nameEn: "Anterolateral-Supporting Wall Segment Index (Segs 1, 6, 7, 12)",
    nameId: "Indeks Segmen Dinding Penyangga Anterolateral (Segmen 1, 6, 7, 12)",
    shortEn: "Anterolateral-Supporting Wall Index",
    shortId: "Indeks Dinding Penyangga Anterolateral",
    unitEn: "index 1.0–5.0",
    unitId: "indeks 1,0–5,0",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Mean wall-motion score across basal/mid anterior and basal/mid anterolateral segments supporting the anterolateral papillary region.",
    definitionId: "Rerata skor gerak dinding pada segmen anterior dan anterolateral basal serta tengah yang menyangga wilayah papilaris anterolateral.",
    roleEn: "Comparator regional wall index in regional myocardial mechanics evaluation.",
    roleId: "Indeks dinding regional pembanding dalam evaluasi mekanika miokardium regional.",
  },
  {
    code: "seg_inf_m",
    nameEn: "Mid-Inferior Myocardial Segment (Segment 10)",
    nameId: "Segmen Miokardium Inferior Tengah (Segmen 10)",
    shortEn: "Mid-Inferior Segment (Seg. 10)",
    shortId: "Segmen Inferior Tengah (Seg. 10)",
    unitEn: "score 1–5",
    unitId: "skor 1–5",
    domainEn: "Regional Myocardial Mechanics",
    domainId: "Mekanika Miokardium Regional",
    definitionEn: "Individual mid-ventricular inferior myocardial segment in the right coronary artery territory (segment 10 in the AHA 17-segment model).",
    definitionId: "Segmen miokardium inferior tingkat tengah pada teritori arteri koroner kanan (segmen 10 pada model 17 segmen AHA).",
    roleEn: "Single individual segment retaining statistical significance after Benjamini–Hochberg false discovery rate adjustment in Component II (OR 1.462; q = 0.0166).",
    roleId: "Satu-satunya segmen individual yang tetap bermakna secara statistik pascakoreksi Benjamini–Hochberg FDR pada Komponen II (OR 1,462; q = 0,0166).",
  },
];

const PARAM_LOOKUP = new Map<string, ClinicalParameterMeta>();
for (const meta of CLINICAL_PARAMETER_DICTIONARY) {
  PARAM_LOOKUP.set(meta.code, meta);
  if (meta.aliases) {
    for (const a of meta.aliases) PARAM_LOOKUP.set(a, meta);
  }
}

export function getClinicalParamMeta(code: string): ClinicalParameterMeta | undefined {
  return PARAM_LOOKUP.get(code);
}

export function getClinicalParamLabel(
  code: string,
  locale: Locale,
  options?: { short?: boolean; includeUnit?: boolean },
): string {
  const meta = PARAM_LOOKUP.get(code);
  if (meta) {
    const base = options?.short
      ? locale === "id" ? meta.shortId : meta.shortEn
      : locale === "id" ? meta.nameId : meta.nameEn;
    if (options?.includeUnit) {
      const unit = locale === "id" ? meta.unitId : meta.unitEn;
      if (unit && unit !== "categorical" && unit !== "kategorik" && unit !== "binary" && unit !== "biner") {
        return `${base} (${unit})`;
      }
    }
    return base;
  }
  const seg = SEGMENT_DEFINITIONS_17.find((s) => s.key === code);
  if (seg) {
    return locale === "id"
      ? `Segmen ${seg.id}: ${seg.nameId}`
      : `Segment ${seg.id}: ${seg.nameEn}`;
  }
  return code;
}

/** Locale-consistent decimal formatter: "2.84" in EN, "2,84" in ID */
export function formatLocaleNumber(value: number, locale: Locale, digits = 2, signed = false): string {
  if (!Number.isFinite(value)) return "—";
  const prefix = signed && value > 0 ? "+" : "";
  const formatted = value.toFixed(digits);
  if (locale === "id") {
    return `${prefix}${formatted.replace(".", ",").replace("-", "−")}`;
  }
  return `${prefix}${formatted.replace("-", "−")}`;
}

/** Locale-consistent integer formatter: "13,745" in EN, "13.745" in ID */
export function formatLocaleInt(value: number, locale: Locale): string {
  if (!Number.isFinite(value)) return "—";
  return Math.round(value).toLocaleString(locale === "id" ? "id-ID" : "en-US");
}

/** Localizes numeric strings coming from aggregate tables ("58.3 [50.2, 65.8]" -> "58,3 [50,2; 65,8]") */
export function formatAggregateCell(raw: string, locale: Locale): string {
  if (locale === "en") return raw;
  // Convert English thousands commas and decimal dots inside cohort tables safely
  return raw
    .replace(/(\d),(\d{3})\b/g, "$1.$2")
    .replace(/(\d)\.(\d)/g, "$1,$2")
    .replace(/,\s+/g, "; ");
}

const COHORT_ROW_LABELS: Record<string, { en: string; id: string }> = {
  "Examinations, n": { en: "Examinations, n", id: "Jumlah pemeriksaan, n" },
  "Unique patients, n": { en: "Unique patient entities, n", id: "Jumlah entitas pasien unik, n" },
  "Age, years, med [IQR]": { en: "Age, years, median [IQR]", id: "Usia, tahun, median [IQR]" },
  "Male sex, n (% known)": { en: "Male sex, n (% known)", id: "Laki-laki, n (% diketahui)" },
  "LVEF primary, %, med [IQR]": { en: "Primary LVEF, %, median [IQR]", id: "LVEF primer, %, median [IQR]" },
  "LVEF Teichholz, %, med [IQR]": { en: "Teichholz LVEF, %, median [IQR]", id: "LVEF Teichholz, %, median [IQR]" },
  "LVEF Biplane, %, med [IQR]": { en: "Biplane Simpson LVEF, %, median [IQR]", id: "LVEF Biplane Simpson, %, median [IQR]" },
  "WMSI (>=12/17 seg), med [IQR]": { en: "Wall Motion Score Index (≥12 segments), median [IQR]", id: "Indeks Skor Gerak Dinding (≥12 segmen), median [IQR]" },
  "LVIDd, mm, med [IQR]": { en: "LV end-diastolic diameter (LVIDd), mm, median [IQR]", id: "Diameter akhir diastol LV (LVIDd), mm, median [IQR]" },
  "LVIDs, mm, med [IQR]": { en: "LV end-systolic diameter (LVIDs), mm, median [IQR]", id: "Diameter akhir sistol LV (LVIDs), mm, median [IQR]" },
  "LVMI, g/m2, med [IQR]": { en: "LV mass index (LVMI), g/m², median [IQR]", id: "Indeks massa LV (LVMI), g/m², median [IQR]" },
  "RWT, ratio, med [IQR]": { en: "Relative wall thickness (RWT), median [IQR]", id: "Ketebalan dinding relatif (RWT), median [IQR]" },
  "LA dim, mm, med [IQR]": { en: "Left atrial dimension (LA), mm, median [IQR]", id: "Dimensi atrium kiri (LA), mm, median [IQR]" },
  "TAPSE, cm, med [IQR]": { en: "TAPSE, cm, median [IQR]", id: "TAPSE, cm, median [IQR]" },
  "E/e' ratio, med [IQR]": { en: "Mitral E/e′ ratio, median [IQR]", id: "Rasio E/e′ mitral, median [IQR]" },
  "E/A ratio, med [IQR]": { en: "Mitral E/A ratio, median [IQR]", id: "Rasio E/A mitral, median [IQR]" },
  "DT, ms, med [IQR]": { en: "E-wave deceleration time (DT), ms, median [IQR]", id: "Waktu deselerasi gelombang E (DT), mdtk, median [IQR]" },
  "MR>=3 (mod-sev/sev), n (% known)": { en: "Mitral regurgitation ≥ grade 3, n (% known)", id: "Regurgitasi mitral ≥ derajat 3, n (% diketahui)" },
  "MR>=2 (mild+), n (% known)": { en: "Mitral regurgitation ≥ grade 2, n (% known)", id: "Regurgitasi mitral ≥ derajat 2, n (% diketahui)" },
  "TR>=2 (mild+), n (% known)": { en: "Tricuspid regurgitation ≥ grade 2, n (% known)", id: "Regurgitasi trikuspid ≥ derajat 2, n (% diketahui)" },
  "CAD/ACS dx, n (%)": { en: "Coronary artery disease / ACS diagnosis, n (%)", id: "Diagnosis penyakit jantung koroner / SKA, n (%)" },
  "HF dx, n (%)": { en: "Heart failure diagnosis, n (%)", id: "Diagnosis gagal jantung, n (%)" },
  "HHD/HTN dx, n (%)": { en: "Hypertensive heart disease / hypertension, n (%)", id: "Diagnosis penyakit jantung hipertensi / hipertensi, n (%)" },
  "AF dx, n (%)": { en: "Atrial fibrillation diagnosis, n (%)", id: "Diagnosis fibrilasi atrium, n (%)" },
};

export function formatCohortCharacteristic(raw: string, locale: Locale): string {
  const m = COHORT_ROW_LABELS[raw];
  return m ? m[locale] : raw;
}

export function formatLongitudinalPath(path: string, locale: Locale): string {
  const map: Record<string, { en: string; id: string }> = {
    "TEICHHOLZ->TEICHHOLZ": { en: "Teichholz → Teichholz (Same Method)", id: "Teichholz → Teichholz (Metode Sama)" },
    "BIPLANE->BIPLANE": { en: "Biplane → Biplane (Same Method)", id: "Biplane → Biplane (Metode Sama)" },
    "TEICHHOLZ->BIPLANE": { en: "Teichholz → Biplane (Method Switch)", id: "Teichholz → Biplane (Pergantian Metode)" },
    "BIPLANE->TEICHHOLZ": { en: "Biplane → Teichholz (Method Switch)", id: "Biplane → Teichholz (Pergantian Metode)" },
  };
  return map[path]?.[locale] ?? path;
}

export function formatSubgroupLabel(groupType: string, subgroup: string, locale: Locale): { group: string; name: string } {
  const gMap: Record<string, { en: string; id: string }> = {
    Overall: { en: "Overall", id: "Keseluruhan" },
    DB_Newness: { en: "Patient Novelty in Archive", id: "Kebaruan Pasien pada Arsip" },
    Discordance: { en: "Teichholz Formula Consistency", id: "Konsistensi Rumus Teichholz" },
    Completeness: { en: "17-Segment Completeness", id: "Kelengkapan 17 Segmen" },
    Sex: { en: "Biological Sex", id: "Jenis Kelamin" },
    Age_Group: { en: "Age Group", id: "Kelompok Usia" },
    RWMA_Pattern: { en: "Regional Wall-Motion Pattern", id: "Pola Gerak Dinding Regional" },
    Biplane_Band: { en: "Biplane LVEF Category", id: "Kategori LVEF Biplane" },
    Exam_Year: { en: "Evaluation Year", id: "Tahun Evaluasi" },
  };
  const sMap: Record<string, { en: string; id: string }> = {
    All_Eval_New_Paired: { en: "All Temporal Evaluation Pairs", id: "Seluruh Pasangan Evaluasi Temporal" },
    Genuinely_New_Full_DB: { en: "Genuinely New Patients (Zero Prior Echo)", id: "Pasien Baru Murni (Nol Pemeriksaan Sebelumnya)" },
    Prior_Pre2025_Unpaired_Echo: { en: "Prior Unpaired Pre-2025 Echo", id: "Memiliki Ekokardiografi Tak Berpasangan Pra-2025" },
    Excl_Teich_Formula_Disc: { en: "Formula-Consistent Teichholz", id: "Teichholz Konsisten Rumus" },
    Only_Teich_Formula_Disc: { en: "Formula-Discordant Teichholz (>10 pp)", id: "Teichholz Diskordan Rumus (>10 pp)" },
    Complete_17seg_Only: { en: "Complete 17/17 Segments", id: "Lengkap 17/17 Segmen" },
    M: { en: "Male", id: "Laki-laki" },
    F: { en: "Female", id: "Perempuan" },
    "18-39": { en: "18–39 years", id: "18–39 tahun" },
    "40-59": { en: "40–59 years", id: "40–59 tahun" },
    "60-74": { en: "60–74 years", id: "60–74 tahun" },
    ">=75": { en: "≥ 75 years", id: "≥ 75 tahun" },
    No_RWMA: { en: "No Regional Wall-Motion Abnormality", id: "Tanpa Gangguan Gerak Dinding Regional" },
    Apical_predominant: { en: "Apical-Predominant Dysfunction", id: "Disfungsi Dominan Apikal" },
    Basal_predominant: { en: "Basal-Predominant Dysfunction", id: "Disfungsi Dominan Basal" },
    "PLAX_normal_RWMA+": { en: "Normal Basal PLAX with Mid/Apical RWMA", id: "Basal PLAX Normal disertai RWMA Tengah/Apikal" },
    Diffuse_or_Mid: { en: "Diffuse or Mid-Ventricular Dysfunction", id: "Disfungsi Difus atau Tingkat Tengah" },
    WMSI_lt12_or_Missing: { en: "Incomplete (<12 Segments) or Missing WMSI", id: "Segmen Tidak Lengkap (<12) atau WMSI Hilang" },
    "Biplane<40": { en: "Biplane LVEF < 40%", id: "LVEF Biplane < 40%" },
    Biplane_40_49: { en: "Biplane LVEF 40–<50%", id: "LVEF Biplane 40–<50%" },
    "Biplane>=50": { en: "Biplane LVEF ≥ 50%", id: "LVEF Biplane ≥ 50%" },
    "2025": { en: "Year 2025", id: "Tahun 2025" },
    "2026": { en: "Year 2026", id: "Tahun 2026" },
  };
  return {
    group: gMap[groupType]?.[locale] ?? groupType,
    name: sMap[subgroup]?.[locale] ?? subgroup,
  };
}

export function formatScenarioLabel(scenario: string, locale: Locale): string {
  const map: Record<string, { en: string; id: string }> = {
    Primary_Upper_KnownMR: { en: "Primary Analysis (MR ≥ 3 Upper Bound)", id: "Analisis Utama (MR ≥ 3 Batas Atas)" },
    Compound_LowerBound_KnownMR: { en: "Compound Grade Lower Bound", id: "Sensitivitas Derajat Gabungan (Batas Bawah)" },
    Compound_Excluded_KnownMR: { en: "Compound Grades Excluded", id: "Eksklusi Derajat Gabungan" },
    NonOrg_KnownMR: { en: "Organic Valve Descriptors Excluded", id: "Eksklusi Deskriptor Kelainan Katup Organik" },
    Complete_17seg_Only: { en: "Complete 17/17 Segments Only", id: "Khusus Pemeriksaan 17/17 Segmen Lengkap" },
    AF_DxKlinisOnly_NoKes: { en: "Clinical Diagnosis AF Only", id: "Fibrilasi Atrium dari Diagnosis Klinis Saja" },
    Excl_Fallback_MR_Grades: { en: "Structured Valve Field Only", id: "Hanya Bidang Katup Terstruktur" },
    PISA_EROA_ge_0_20_NotDefinitiveGrade: { en: "Quantitative PISA EROA ≥ 0.20 cm²", id: "PISA Kuantitatif EROA ≥ 0,20 cm²" },
    PISA_RegVol_ge_30_NotDefinitiveGrade: { en: "Quantitative PISA Regurgitant Volume ≥ 30 mL", id: "PISA Kuantitatif Volume Regurgitasi ≥ 30 mL" },
  };
  return map[scenario]?.[locale] ?? scenario;
}

export function formatTargetLabel(target: string, featureSet: string, locale: Locale): { targetName: string; exclusionNote: string } {
  const tMap: Record<string, { en: string; id: string }> = {
    dx_cad_acs: { en: "Coronary Artery Disease / Acute Coronary Syndrome", id: "Penyakit Jantung Koroner / Sindrom Koroner Akut" },
    dx_cad_acs_dx_only: { en: "Coronary Artery Disease / ACS (Diagnosis Field Only)", id: "Penyakit Jantung Koroner / SKA (Bidang Diagnosis Saja)" },
    dx_hf: { en: "Heart Failure", id: "Gagal Jantung" },
    dx_hf_dx_only: { en: "Heart Failure (Diagnosis Field Only)", id: "Gagal Jantung (Bidang Diagnosis Saja)" },
    dx_hhd_htn: { en: "Hypertensive Heart Disease / Hypertension", id: "Penyakit Jantung Hipertensi / Hipertensi" },
    dx_rhd_valvular: { en: "Rheumatic / Primary Valvular Heart Disease", id: "Penyakit Jantung Rematik / Katup Primer" },
    dx_arrhythmia_af_dx_only: { en: "Atrial Fibrillation (Diagnosis Field Only)", id: "Fibrilasi Atrium (Bidang Diagnosis Saja)" },
    mr_mod_sev_ge3: { en: "Documented Mitral Regurgitation ≥ Grade 3", id: "Regurgitasi Mitral Terdokumentasi ≥ Derajat 3" },
  };
  const fMap: Record<string, { en: string; id: string }> = {
    VARS_14: { en: "14 core parameters", id: "14 parameter inti" },
    VARS_14_dx_only: { en: "14 core parameters (clinical diagnosis only)", id: "14 parameter inti (diagnosis klinis saja)" },
    VARS_12_no_valve: { en: "12 parameters (valve grades excluded)", id: "12 parameter (tanpa derajat katup)" },
    VARS_13_no_MR: { en: "13 parameters (MR grade excluded)", id: "13 parameter (tanpa derajat MR)" },
  };
  return {
    targetName: tMap[target]?.[locale] ?? target,
    exclusionNote: fMap[featureSet]?.[locale] ?? featureSet,
  };
}

export function formatProvenanceLabel(provenance: WallMotionProvenance, locale: Locale): string {
  if (provenance === "DERIVED_FROM_17_SEGMENTS") {
    return locale === "id" ? "Dihitung dari 17 Segmen (M ≥ 12)" : "Derived from 17-Segment Scoring (M ≥ 12)";
  }
  if (provenance === "UNVERIFIED_DIRECT_OVERRIDE") {
    return locale === "id" ? "Nilai Langsung Tanpa 17 Segmen (Perlu Verifikasi)" : "Direct Index Override (Without 17 Segments)";
  }
  return locale === "id" ? "Segmen Tidak Memadai (< 12) atau Kosong" : "Insufficient (< 12 Segments) or Missing";
}

export function formatCompletenessBandLabel(band: string, locale: Locale): string {
  const map: Record<string, { en: string; id: string }> = {
    "17_complete": { en: "All 17 segments scored", id: "Seluruh 17 segmen terskor" },
    "12_to_16_partial": { en: "12–16 segments scored (valid)", id: "12–16 segmen terskor (valid)" },
    "1_to_11_insufficient": { en: "1–11 segments (insufficient for WMSI)", id: "1–11 segmen (tidak memadai untuk WMSI)" },
    "0_none": { en: "No segments recorded", id: "Belum ada segmen tercatat" },
  };
  return map[band]?.[locale] ?? band;
}

export function formatValidationFlag(flag: string, locale: Locale): string {
  const map: Record<string, { en: string; id: string }> = {
    UNIT_CM_TO_MM: { en: "Unit harmonized from cm to mm", id: "Satuan diselaraskan dari cm ke mm" },
    UNIT_MM_TO_CM: { en: "Unit harmonized from mm to cm", id: "Satuan diselaraskan dari mm ke cm" },
    UNIT_FRAC_TO_PCT: { en: "Unit harmonized from decimal fraction to %", id: "Satuan diselaraskan dari fraksi desimal ke %" },
    OUT_OF_RANGE_NA: { en: "Outside physiological range (retained as missing)", id: "Di luar rentang fisiologis (dipertahankan hilang)" },
    LVIDS_GE_LVIDD_NA: { en: "End-systolic diameter ≥ end-diastolic diameter (invalid)", id: "Diameter akhir sistol ≥ akhir diastol (tidak valid)" },
  };
  return map[flag]?.[locale] ?? flag;
}
