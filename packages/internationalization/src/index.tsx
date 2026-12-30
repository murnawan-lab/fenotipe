import React, { createContext, useContext, useEffect, useState } from "react";
import type { Locale } from "@fenotipe/data-schema";

export const LOCALE_STORAGE_KEY = "fenotipe_research_locale";

function normalizeLocale(value: string | null | undefined): Locale | null {
  if (value === "en" || value === "id") return value;
  return null;
}

export function readStoredLocale(fallback: Locale = "en"): Locale {
  if (typeof window === "undefined") return fallback;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = normalizeLocale(params.get("lang")?.toLowerCase());
    if (fromQuery) {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, fromQuery);
      return fromQuery;
    }
    const fromStorage = normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore storage restrictions in hardened browsers
  }
  return fallback;
}

export function persistLocale(locale: Locale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage restrictions in hardened browsers
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (en: string, id: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  t: (en) => en,
});

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? readStoredLocale("en"));

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === LOCALE_STORAGE_KEY) {
        const next = normalizeLocale(ev.newValue);
        if (next) setLocaleState(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const t = (en: string, id: string) => (locale === "id" ? id : en);
  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function getEcosystemUrls(rawBasePath?: string) {
  const base = rawBasePath && rawBasePath.length > 0 ? rawBasePath : "/";
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return {
    home: normalized,
    platform: `${normalized}platform/`,
    platformOverview: `${normalized}platform/#/overview`,
    platformDataset: `${normalized}platform/#/dataset`,
    platformFindings: `${normalized}platform/#/findings`,
    platformLab: `${normalized}platform/#/lab`,
    platformLibrary: `${normalized}platform/#/library`,
    workstation: `${normalized}workstation/`,
  } as const;
}

export function useDocumentTitle(enTitle: string, idTitle: string) {
  const { locale } = useI18n();
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = locale === "id" ? idTitle : enTitle;
    }
  }, [locale, enTitle, idTitle]);
}

export const GLOBAL_NAV_LABELS = {
  home: { en: "Home", id: "Beranda" },
  platform: { en: "Research Platform", id: "Platform Riset" },
  workstation: { en: "Research Workstation", id: "Workstation Riset" },
} as const;

export const NAV_LABELS = {
  overview: { en: "Overview", id: "Ringkasan" },
  framework: { en: "Scientific Framework", id: "Kerangka Ilmiah" },
  dataset: { en: "Dataset & Population", id: "Data & Populasi" },
  methodology: { en: "Research Methodology", id: "Metodologi Penelitian" },
  findings: { en: "Research Findings", id: "Hasil Penelitian" },
  lab: { en: "Interactive Demonstration", id: "Demonstrasi Interaktif" },
  synthesis: { en: "Synthesis & Novelty", id: "Sintesis & Kebaruan" },
  validation: { en: "Validation & Limitations", id: "Validasi & Keterbatasan" },
  library: { en: "Research References", id: "Daftar Pustaka" },
} as const;

export const RESEARCH_USE_BANNER_TEXT = {
  en: "For academic research and educational use only. Not intended for clinical diagnosis, treatment decisions, or replacement of standard echocardiographic assessment.",
  id: "Hanya untuk tujuan penelitian akademik dan pendidikan. Tidak dimaksudkan untuk diagnosis klinis, keputusan terapi, atau pengganti pemeriksaan ekokardiografi standar.",
} as const;

