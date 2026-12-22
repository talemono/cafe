import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// URLs de imágenes de banderas para cada idioma
const flags: Record<string, string> = {
  en: 'https://flagcdn.com/w40/us.png',
  es: 'https://flagcdn.com/w40/ar.png',
  pt: 'https://flagcdn.com/w40/br.png',
  ko: 'https://flagcdn.com/w40/kr.png',
  fr: 'https://flagcdn.com/w40/fr.png'
};

// Nombres nativos de cada idioma
const nativeNames: Record<string, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  ko: '한국어',
  fr: 'Français'
};

// Lista de idiomas disponibles
const languages = [
  { code: 'en', name: nativeNames.en },
  { code: 'es', name: nativeNames.es },
  { code: 'pt', name: nativeNames.pt },
  { code: 'ko', name: nativeNames.ko },
  { code: 'fr', name: nativeNames.fr }
] as const;

const LanguageSelector: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentLang = (i18n.resolvedLanguage || i18n.language.split('-')[0]).split('-')[0];

  // Cambiar idioma
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
      .then(() => {
        // Guardar el idioma en localStorage manualmente para asegurar que se guarda
        try {
          localStorage.setItem('cafeAppLanguage', lng);
        } catch {
          // Ignore storage errors in restricted environments
        }
        setIsOpen(false);
      })
      .catch(err => console.error("Error al cambiar idioma:", err));
  };

  // Cerrar el dropdown cuando se hace clic fuera o se presiona Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Obtener el idioma actual o usar español como respaldo
  const displayLanguage = languages.find(lang => lang.code === currentLang) || languages[1];

  return (
    <div ref={dropdownRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t('language.languageSelector')}
        aria-expanded={isOpen}
        aria-controls="language-selector-list"
        className="w-[44px] h-[44px] sm:w-auto sm:h-auto sm:px-4 py-2 bg-white text-[#7b4e3d] rounded-full flex items-center justify-center sm:justify-start hover:bg-[#f0e8d9] transition-all duration-300 motion-reduce:transition-none sm:max-w-[120px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] focus-visible:ring-offset-2"
      >
        <span aria-hidden="true" className="sm:hidden text-xl">🌐</span>
        <img
          src={flags[currentLang] || flags.es}
          alt=""
          className="w-6 h-4 object-cover flex-shrink-0 hidden sm:block"
        />
        <span className="ml-2 truncate hidden sm:inline">{displayLanguage.name}</span>
      </button>

      {isOpen && (
        <ul
          id="language-selector-list"
          className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black/5 z-10 py-1 list-none"
        >
          {languages.map((language) => (
            <li key={language.code}>
              <button
                type="button"
                aria-current={currentLang === language.code ? 'true' : undefined}
                onClick={() => changeLanguage(language.code)}
                className={`block px-4 py-2 text-sm w-full text-left hover:bg-[#f4f0e8] focus-visible:outline-none focus-visible:bg-[#f4f0e8] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b4e3d] ${
                  currentLang === language.code ? 'bg-[#f4f0e8] font-medium' : ''
                }`}
              >
                <img
                  src={flags[language.code]}
                  alt=""
                  className="w-6 h-4 object-cover inline-block mr-2"
                />
                {language.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageSelector; 
