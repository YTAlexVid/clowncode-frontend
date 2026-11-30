import { createContext, useContext, useEffect, useState } from 'react';
import { getLanguagePreference, saveLanguagePreference } from '../api/client';
import { messages } from './messages';

export const languages = { en: 'English', ru: 'Русский', be: 'Беларуская' };

function translator(language) {
  const index = ['ru', 'be'].indexOf(language);
  return (text, values = {}) => {
    const message = Object.hasOwn(messages, text) ? messages[text][index] : undefined;
    return (message || text).replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
  };
}

const LanguageContext = createContext({ language: 'en', t: translator('en') });
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [pending, setPending] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getLanguagePreference()
      .then(({ language }) => {
        if (active && Object.hasOwn(languages, language)) setLanguage(language);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setPending(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  async function selectLanguage(next) {
    if (pending || next === language) return;
    setPending(true);
    setError(false);
    try {
      await saveLanguagePreference(next);
      setLanguage(next);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <LanguageContext.Provider value={{ language, pending, error, selectLanguage, t: translator(language) }}>
      {children}
    </LanguageContext.Provider>
  );
}
