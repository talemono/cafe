import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLanguage } from '../i18n/i18n';

const languages: ReadonlyArray<{ code: SupportedLanguage; name: string }> = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt', name: 'Português' },
  { code: 'ko', name: '한국어' },
  { code: 'fr', name: 'Français' },
];

const FlagIcon: React.FC<{ code: string; className?: string }> = ({ code, className }) => {
  switch (code) {
    case 'en':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={className}>
          <rect width="24" height="16" fill="#fff" />
          <path d="M0 0h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0z" fill="#b22234" />
          <rect width="10" height="8" fill="#3c3b6e" />
        </svg>
      );
    case 'pt':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={className}>
          <rect width="24" height="16" fill="#009b3a" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#ffdf00" />
          <circle cx="12" cy="8" r="3.2" fill="#002776" />
        </svg>
      );
    case 'ko':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={className}>
          <rect width="24" height="16" fill="#fff" />
          <circle cx="12" cy="8" r="4" fill="#cd2e3a" />
          <path d="M8 8a4 4 0 0 0 8 0 2 2 0 0 1-4 0 2 2 0 0 0-4 0z" fill="#0047a0" />
        </svg>
      );
    case 'fr':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={className}>
          <rect width="8" height="16" fill="#002395" />
          <rect x="8" width="8" height="16" fill="#fff" />
          <rect x="16" width="8" height="16" fill="#ed2939" />
        </svg>
      );
    case 'es':
    default:
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={className}>
          <rect width="24" height="5.33" fill="#75aadb" />
          <rect y="5.33" width="24" height="5.34" fill="#fff" />
          <rect y="10.67" width="24" height="5.33" fill="#75aadb" />
          <circle cx="12" cy="8" r="1.6" fill="#f6b40e" />
        </svg>
      );
  }
};

const LanguageSelector: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentLang = (i18n.resolvedLanguage || i18n.language.split('-')[0]).split('-')[0];

  const changeLanguage = (lng: SupportedLanguage) => {
    i18n.changeLanguage(lng)
      .then(() => {
        try {
          localStorage.setItem('cafeAppLanguage', lng);
        } catch {
          // Ignore storage errors in restricted environments
        }
        setIsOpen(false);
      })
      .catch((err) => console.error('Error al cambiar idioma:', err));
  };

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

  const displayLanguage = languages.find((lang) => lang.code === currentLang) || languages[1];

  return (
    <div ref={dropdownRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={t('language.languageSelector')}
        aria-expanded={isOpen}
        aria-controls="language-selector-list"
        className="w-[44px] h-[44px] sm:w-auto sm:h-auto sm:px-4 py-2 bg-white text-[#7b4e3d] rounded-full flex items-center justify-center sm:justify-start hover:bg-[#f0e8d9] transition-all duration-300 motion-reduce:transition-none sm:max-w-[130px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] focus-visible:ring-offset-2"
      >
        <span aria-hidden="true" className="sm:hidden text-xl">🌐</span>
        <FlagIcon
          code={currentLang}
          className="w-6 h-4 rounded-[2px] ring-1 ring-black/10 flex-shrink-0 hidden sm:block"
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
                className={`flex items-center px-4 py-2 text-sm w-full text-left hover:bg-[#f4f0e8] focus-visible:outline-none focus-visible:bg-[#f4f0e8] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b4e3d] ${
                  currentLang === language.code ? 'bg-[#f4f0e8] font-medium' : ''
                }`}
              >
                <FlagIcon
                  code={language.code}
                  className="w-6 h-4 rounded-[2px] ring-1 ring-black/10 inline-block mr-2 flex-shrink-0"
                />
                <span>{language.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageSelector;
