import i18n from 'i18next';
import type { BackendModule, ResourceKey } from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Idioma de respaldo cargado sincrónicamente para evitar demoras en el primer render
import translationES from './locales/es.json';
import recipesES from './locales/recipes/es.json';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'pt', 'ko', 'fr'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

type LocaleLoader = () => Promise<{ default: Record<string, unknown> }>;

const translationLoaders: Partial<Record<SupportedLanguage, LocaleLoader>> = {
  en: () => import('./locales/en.json'),
  pt: () => import('./locales/pt.json'),
  ko: () => import('./locales/ko.json'),
  fr: () => import('./locales/fr.json'),
};

const recipeLoaders: Partial<Record<SupportedLanguage, LocaleLoader>> = {
  en: () => import('./locales/recipes/en.json'),
  pt: () => import('./locales/recipes/pt.json'),
  ko: () => import('./locales/recipes/ko.json'),
  fr: () => import('./locales/recipes/fr.json'),
};

const lazyLocaleBackend: BackendModule = {
  type: 'backend',
  init: () => {},
  read(language, namespace, callback) {
    const lang = language.split('-')[0] as SupportedLanguage;
    const loader = namespace === 'recipes'
      ? recipeLoaders[lang]
      : translationLoaders[lang];

    if (!loader) {
      callback(null, {});
      return;
    }

    loader()
      .then((module) => {
        const data = namespace === 'recipes'
          ? module.default
          : (module.default.translation as ResourceKey);
        callback(null, data);
      })
      .catch((error: Error) => {
        callback(error, null);
      });
  },
};

const resources = {
  es: {
    translation: translationES.translation,
    recipes: recipesES,
  },
};

const languageDetectorOptions = {
  order: ['localStorage', 'navigator'],
  lookupLocalStorage: 'cafeAppLanguage',
};

i18n
  .use(lazyLocaleBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    partialBundledLanguages: true,
    ns: ['translation', 'recipes'],
    defaultNS: 'translation',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'es',
    detection: languageDetectorOptions,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
