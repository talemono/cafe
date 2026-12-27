import React, { useState, useRef, useEffect } from 'react';
import { useTranslation, type SupportedLanguage } from '../i18n/i18n';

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
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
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
        className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 bg-white dark:bg-[#2a1f1a] text-[#5a3e36] dark:text-[#f4ece4] border border-[#ddd0c0] dark:border-[#4a372e] rounded-full flex items-center justify-center gap-2 hover:bg-[#f0e8d9] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none sm:max-w-[140px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
      >
        <FlagIcon
          code={currentLang}
          className="w-5 h-3.5 sm:w-6 sm:h-4 rounded-[2px] ring-1 ring-black/15 dark:ring-white/15 shrink-0"
        />
        <span className="text-xs font-semibold uppercase sm:hidden">
          {displayLanguage.code}
        </span>
        <span className="text-sm font-medium truncate hidden sm:inline">
          {displayLanguage.name}
        </span>
      </button>

      {isOpen && (
        <ul
          id="language-selector-list"
          className="absolute right-0 mt-2 w-48 rounded-xl shadow-lg bg-white dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#4a372e] z-50 py-1 list-none"
        >
          {languages.map((language) => (
            <li key={language.code}>
              <button
                type="button"
                aria-current={currentLang === language.code ? 'true' : undefined}
                onClick={() => changeLanguage(language.code)}
                className={`flex items-center min-h-[44px] px-4 py-2 text-sm w-full text-left text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f4f0e8] dark:hover:bg-[#362822] touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:bg-[#f4f0e8] dark:focus-visible:bg-[#362822] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                  currentLang === language.code ? 'bg-[#f4f0e8] dark:bg-[#362822] font-semibold' : ''
                }`}
              >
                <FlagIcon
                  code={language.code}
                  className="w-6 h-4 rounded-[2px] ring-1 ring-black/15 dark:ring-white/15 inline-block mr-2.5 shrink-0"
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
