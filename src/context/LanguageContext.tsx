import { basePath, isEnglish, localPath } from './paths'
import React, { createContext, useCallback, useContext, useEffect, useState, useMemo } from 'react';
import type { Language, LocalizedString } from '@/types/content';

interface LanguageContextType {
  language: Language;
  href: (path: string) => string;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (item: LocalizedString | string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode; initialPath?: string }> = ({ children, initialPath }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const path = initialPath ?? (typeof window === 'undefined' ? '/' : window.location.pathname)
    return isEnglish(path) ? 'en' : 'pt'
  });

  useEffect(() => {
    const sync = () => setLanguageState(isEnglish(location.pathname) ? 'en' : 'pt')
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    const path = localPath(basePath(location.pathname), lang)
    history.replaceState(history.state, '', path + location.search + location.hash)
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'pt' ? 'en' : 'pt');
  }, [language, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

  const t = useMemo(() => {
    return (item: LocalizedString | string): string => {
      if (!item) return '';
      if (typeof item === 'string') return item;
      return language === 'en' ? item.en : item.pt;
    };
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      href: (path: string) => localPath(path, language),
      setLanguage,
      toggleLanguage,
      t,
    }),
    [language, setLanguage, toggleLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
