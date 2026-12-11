"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "si";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
});

const STORAGE_KEY = "methum_lang_pref";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "si" || saved === "en") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access failures
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "si" : "en");

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      <div className={lang === "si" ? "font-sinhala" : ""}>{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
