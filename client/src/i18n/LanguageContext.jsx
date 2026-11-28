import { createContext, useContext, useState } from 'react';
import { UI_STRINGS } from './translations';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: UI_STRINGS.en
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('shaddi_lang') || 'en');

  const updateLang = (next) => {
    setLang(next);
    localStorage.setItem('shaddi_lang', next);
  };

  const toggleLang = () => updateLang(lang === 'en' ? 'hi' : 'en');

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang: updateLang,
        toggleLang,
        t: UI_STRINGS[lang] || UI_STRINGS.en
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
