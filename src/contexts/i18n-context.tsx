"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

type Language = 'ar' | 'en';

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const I18nContext = createContext<I18nContextType>({
  lang: 'ar',
  setLang: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>('ar');

  useEffect(() => {
    const storedLang = localStorage.getItem('cobra-audio-lang') as Language;
    if (storedLang) {
      setLang(storedLang);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('cobra-audio-lang', lang);
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang }}>
      {children}
    </I18nContext.Provider>
  );
}
