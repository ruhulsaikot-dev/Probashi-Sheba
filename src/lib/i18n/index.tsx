'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import bn from './bn';
import en from './en';

type Lang = 'bn' | 'en';

interface I18nContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, fallback?: string) => string;
  isBn: boolean;
}

const translations: Record<Lang, Record<string, string>> = { bn, en };

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('bn'); // Default Bengali

  const t = useCallback((key: string, fallback?: string): string => {
    return translations[lang][key] || fallback || key;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t, isBn: lang === 'bn' }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}

// Helper to translate status values
export function translateText(text: string, t: (key: string, fallback?: string) => string): string {
  // Try status translations
  const statusKey = `status.${text.toLowerCase().replace(/ /g, '_')}`;
  const statusResult = t(statusKey);
  if (statusResult !== statusKey) return statusResult;

  // Try country translations
  const countryKey = `country.${text.toLowerCase().replace(/ /g, '_')}`;
  const countryResult = t(countryKey);
  if (countryResult !== countryKey) return countryResult;

  // Try category translations
  const catKey = `category.${text.toLowerCase().replace(/ /g, '_')}`;
  const catResult = t(catKey);
  if (catResult !== catKey) return catResult;

  // Try skill translations
  const skillKey = `skill.${text.toLowerCase().replace(/ /g, '_')}`;
  const skillResult = t(skillKey);
  if (skillResult !== skillKey) return skillResult;

  // Try specialty translations (healthcare)
  const specialtyKey = `specialty.${text.toLowerCase().replace(/ /g, '_')}`;
  const specialtyResult = t(specialtyKey);
  if (specialtyResult !== specialtyKey) return specialtyResult;

  // Try test category translations (healthcare)
  const testCatKey = `test_category.${text.toLowerCase().replace(/ /g, '_')}`;
  const testCatResult = t(testCatKey);
  if (testCatResult !== testCatKey) return testCatResult;

  // Try role translations
  const roleKey = `role.${text.toLowerCase().replace(/ /g, '_')}`;
  const roleResult = t(roleKey);
  if (roleResult !== roleKey) return roleResult;

  // Try relation translations (family members)
  const relationKey = `relation.${text.toLowerCase().replace(/ /g, '_')}`;
  const relationResult = t(relationKey);
  if (relationResult !== relationKey) return relationResult;

  // Try payment method translations
  const paymentKey = `payment.${text.toLowerCase().replace(/ /g, '_')}`;
  const paymentResult = t(paymentKey);
  if (paymentResult !== paymentKey) return paymentResult;

  // Try job role translations
  const jobRoleKey = `job_role.${text.toLowerCase().replace(/ /g, '_')}`;
  const jobRoleResult = t(jobRoleKey);
  if (jobRoleResult !== jobRoleKey) return jobRoleResult;

  return text;
}

export type { Lang };
