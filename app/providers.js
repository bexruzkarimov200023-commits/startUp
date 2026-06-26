'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { createContext, useContext, useEffect, useState } from 'react';
import { translations, LANGS } from '@/lib/i18n';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } }
});

const I18nContext = createContext({ lang: 'uz', setLang: () => {}, t: translations.uz });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState('uz');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('fermer_lang') : null;
    if (saved && LANGS.includes(saved)) setLangState(saved);
  }, []);

  const setLang = (l) => {
    setLangState(l);
    if (typeof window !== 'undefined') localStorage.setItem('fermer_lang', l);
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);

export function Providers({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <I18nProvider>{children}</I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
