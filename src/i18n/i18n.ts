import { useCallback, useSyncExternalStore } from 'react';
import translationES from './locales/es.json';
import recipesES from './locales/recipes/es.json';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'pt', 'ko', 'fr'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export interface TranslateOptions {
  ns?: 'translation' | 'recipes';
  lng?: string;
  defaultValue?: string;
  count?: number;
  [key: string]: unknown;
}

export type TFunction = (key: string, options?: TranslateOptions) => string;

export interface I18nInstance {
  language: SupportedLanguage;
  resolvedLanguage: SupportedLanguage;
  changeLanguage: (lng: SupportedLanguage) => Promise<void>;
  t: TFunction;
  subscribe: (listener: () => void) => () => void;
}

type LocaleRecord = Record<string, unknown>;
type Namespace = 'translation' | 'recipes';
type LanguageResources = Record<Namespace, LocaleRecord>;
type LocaleLoader = () => Promise<{ default: LocaleRecord }>;

const STORAGE_KEY = 'cafeAppLanguage';
const FALLBACK_LANGUAGE: SupportedLanguage = 'es';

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

const resourceCache: Partial<Record<SupportedLanguage, LanguageResources>> = {
  es: {
    translation: translationES.translation as LocaleRecord,
    recipes: recipesES as LocaleRecord,
  },
};

const inFlightLoads: Partial<Record<SupportedLanguage, Promise<LanguageResources>>> = {};

const listeners = new Set<() => void>();
let currentLanguage: SupportedLanguage = FALLBACK_LANGUAGE;
let version = 0;
let activeChangeId = 0;

function normalizeLanguage(raw: string | null | undefined): SupportedLanguage | null {
  if (!raw) return null;
  const base = raw.trim().toLowerCase().split('-')[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(base)
    ? (base as SupportedLanguage)
    : null;
}

function readStoredLanguage(): SupportedLanguage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return normalizeLanguage(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function persistLanguage(lng: SupportedLanguage): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function detectInitialLanguage(): SupportedLanguage {
  const stored = readStoredLanguage();
  if (stored) return stored;

  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      for (const candidate of navigator.languages) {
        const matched = normalizeLanguage(candidate);
        if (matched) return matched;
      }
    }
    const navMatch = normalizeLanguage(navigator.language);
    if (navMatch) return navMatch;
  }

  return FALLBACK_LANGUAGE;
}

function notifyListeners(): void {
  version += 1;
  for (const listener of listeners) {
    listener();
  }
}

async function loadLanguageResources(lng: SupportedLanguage): Promise<LanguageResources> {
  const cached = resourceCache[lng];
  if (cached) return cached;

  const existingPromise = inFlightLoads[lng];
  if (existingPromise) return existingPromise;

  const translationLoader = translationLoaders[lng];
  const recipeLoader = recipeLoaders[lng];

  if (!translationLoader || !recipeLoader) {
    return resourceCache[FALLBACK_LANGUAGE] as LanguageResources;
  }

  const loadPromise = Promise.all([translationLoader(), recipeLoader()])
    .then(([uiModule, recipesModule]) => {
      const uiRoot = uiModule.default;
      const translationData =
        uiRoot && typeof uiRoot.translation === 'object' && uiRoot.translation !== null
          ? (uiRoot.translation as LocaleRecord)
          : uiRoot;

      const loaded: LanguageResources = {
        translation: translationData,
        recipes: recipesModule.default,
      };
      resourceCache[lng] = loaded;
      delete inFlightLoads[lng];
      return loaded;
    })
    .catch((error) => {
      delete inFlightLoads[lng];
      throw error;
    });

  inFlightLoads[lng] = loadPromise;
  return loadPromise;
}

function getByDotPath(obj: LocaleRecord | undefined, key: string): unknown {
  if (!obj) return undefined;
  const parts = key.split('.');
  let cursor: unknown = obj;

  for (const part of parts) {
    if (cursor && typeof cursor === 'object' && !Array.isArray(cursor)) {
      cursor = (cursor as LocaleRecord)[part];
    } else {
      return undefined;
    }
  }

  return cursor;
}

function interpolate(template: string, options?: TranslateOptions): string {
  if (!options) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, token: string) => {
    const value = options[token];
    if (value === undefined || value === null) return match;
    return String(value);
  });
}

const translate: TFunction = (key, options) => {
  const ns: Namespace = options?.ns === 'recipes' ? 'recipes' : 'translation';
  const requestedLng = options?.lng ? normalizeLanguage(options.lng) : null;
  const targetLng = requestedLng ?? currentLanguage;

  const primaryValue = getByDotPath(resourceCache[targetLng]?.[ns], key);
  if (typeof primaryValue === 'string') {
    return interpolate(primaryValue, options);
  }

  if (targetLng !== FALLBACK_LANGUAGE) {
    const fallbackValue = getByDotPath(resourceCache[FALLBACK_LANGUAGE]?.[ns], key);
    if (typeof fallbackValue === 'string') {
      return interpolate(fallbackValue, options);
    }
  }

  if (typeof options?.defaultValue === 'string') {
    return interpolate(options.defaultValue, options);
  }

  return key;
};

async function changeLanguage(lng: SupportedLanguage): Promise<void> {
  const normalized = normalizeLanguage(lng) ?? FALLBACK_LANGUAGE;
  const requestId = ++activeChangeId;

  persistLanguage(normalized);

  if (!resourceCache[normalized]) {
    try {
      await loadLanguageResources(normalized);
    } catch {
      if (requestId === activeChangeId && currentLanguage !== FALLBACK_LANGUAGE) {
        currentLanguage = FALLBACK_LANGUAGE;
        notifyListeners();
      }
      return;
    }
  }

  if (requestId !== activeChangeId) return;

  if (currentLanguage !== normalized) {
    currentLanguage = normalized;
    notifyListeners();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): number {
  return version;
}

export const i18n: I18nInstance = {
  get language() {
    return currentLanguage;
  },
  get resolvedLanguage() {
    return currentLanguage;
  },
  changeLanguage,
  t: translate,
  subscribe,
};

export async function initI18n(): Promise<SupportedLanguage> {
  const detected = detectInitialLanguage();
  const requestId = ++activeChangeId;

  if (detected !== FALLBACK_LANGUAGE) {
    try {
      await loadLanguageResources(detected);
    } catch {
      if (requestId === activeChangeId) {
        currentLanguage = FALLBACK_LANGUAGE;
        notifyListeners();
      }
      return currentLanguage;
    }
  }

  if (requestId !== activeChangeId) {
    return currentLanguage;
  }

  currentLanguage = detected;
  notifyListeners();
  return currentLanguage;
}

export function useTranslation(): { t: TFunction; i18n: I18nInstance } {
  const currentVersion = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const t = useCallback<TFunction>(
    (key, options) => {
      void currentVersion;
      return translate(key, options);
    },
    [currentVersion],
  );

  return { t, i18n };
}

export default i18n;
