"use client";

import { useContext } from 'react';
import { I18nContext } from '@/contexts/i18n-context';
import en from '@/locales/en.json';
import ar from '@/locales/ar.json';

const translations = { en, ar };

// A little trick to make sure all keys are present in both files
type TranslationKey = keyof typeof en & keyof typeof ar;

export function useTranslation() {
  const { lang } = useContext(I18nContext);

  const t = (key: TranslationKey) => {
    return translations[lang][key] || key;
  };

  return { t, lang };
}
