import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'gu';
export type FontScale = 'sm' | 'md' | 'lg';

interface CivicContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
  toggleLanguage: () => void;
  t: (en: string, gu: string) => string;
}

const CivicContext = createContext<CivicContextType | undefined>(undefined);

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('nagarsanchalan_lang') as Language) || 'en';
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    return (localStorage.getItem('nagarsanchalan_font_scale') as FontScale) || 'md';
  });

  useEffect(() => {
    localStorage.setItem('nagarsanchalan_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('nagarsanchalan_font_scale', fontScale);
    const root = document.documentElement;
    root.classList.remove('font-scale-sm', 'font-scale-md', 'font-scale-lg');
    root.classList.add(`font-scale-${fontScale}`);
  }, [fontScale]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'gu' : 'en'));
  };

  const t = (en: string, gu: string) => {
    return language === 'gu' ? gu : en;
  };

  return (
    <CivicContext.Provider
      value={{
        language,
        setLanguage,
        fontScale,
        setFontScale,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
};

export const useCivic = () => {
  const context = useContext(CivicContext);
  if (!context) {
    throw new Error('useCivic must be used within a CivicProvider');
  }
  return context;
};
