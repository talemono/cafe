import React from 'react';
import { useTranslation } from '../i18n/i18n';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const githubUrl = 'https://github.com/talemono';
  const twitterUrl = 'https://x.com/ChaloMorann';
  const patreonUrl = 'https://patreon.com/dpto';
  const cafecitoUrl = 'https://cafecito.app/dpto';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full max-w-7xl mx-auto text-center py-6 mt-10 pb-safe">
      <hr className="border-t border-[#ddd0c0] dark:border-[#3d2e26] mb-4" />
      <div className="mb-3 flex flex-wrap justify-center items-center gap-x-4 gap-y-2">
        <a
          href={cafecitoUrl}
          rel="noopener noreferrer"
          target="_blank"
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#43a1f7] dark:bg-[#2a7ac4] text-white text-sm font-semibold shadow-sm hover:bg-[#328ee2] dark:hover:bg-[#328ee2] touch-manipulation active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-4 h-4 shrink-0"
          >
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <path d="M6 2v3" />
            <path d="M10 2v3" />
            <path d="M14 2v3" />
          </svg>
          <span>{t('footer.buyMeACoffee')}</span>
        </a>
        <a
          href={patreonUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-2 inline-flex items-center text-sm text-[#7b4e3d] dark:text-[#d49a6a] hover:text-[#5a3e36] dark:hover:text-[#f4ece4] underline touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] rounded"
        >
          Patreon
        </a>
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-2 inline-flex items-center text-sm text-[#7b4e3d] dark:text-[#d49a6a] hover:text-[#5a3e36] dark:hover:text-[#f4ece4] underline touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] rounded"
        >
          {t('footer.github')}
        </a>
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-2 inline-flex items-center text-sm text-[#7b4e3d] dark:text-[#d49a6a] hover:text-[#5a3e36] dark:hover:text-[#f4ece4] underline touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] rounded"
        >
          {t('footer.twitter')}
        </a>
        <a
          href="mailto:dpto9b@gmail.com"
          className="min-h-[44px] px-2 inline-flex items-center text-sm text-[#7b4e3d] dark:text-[#d49a6a] hover:text-[#5a3e36] dark:hover:text-[#f4ece4] underline touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] rounded"
        >
          {t('footer.contact')}
        </a>
      </div>
      <p className="text-xs text-[#7a6458] dark:text-[#b89f8d] mt-2">
        &copy; {currentYear}. {t('footer.copyright')}
      </p>
    </footer>
  );
};

export default Footer;
