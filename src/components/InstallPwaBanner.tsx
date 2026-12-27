import { Download, X } from 'lucide-react';
import type { TFunction } from '../i18n/i18n';

export interface InstallPwaBannerProps {
  canInstallPrompt: boolean;
  showIosTip: boolean;
  isVisible: boolean;
  onInstall: () => void;
  onDismiss: () => void;
  t: TFunction;
}

export function InstallPwaBanner({
  canInstallPrompt,
  showIosTip,
  isVisible,
  onInstall,
  onDismiss,
  t,
}: InstallPwaBannerProps) {
  if (!isVisible) return null;

  return (
    <aside
      aria-label={t('install.title')}
      className="mx-auto max-w-6xl px-4 pb-3"
    >
      <div className="rounded-2xl bg-[#faf6f0] dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#4a372e] shadow-sm p-3.5 sm:p-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#f2e8dc] dark:bg-[#362822] flex items-center justify-center shrink-0">
          <Download className="w-5 h-5 text-[#7b4e3d] dark:text-[#d49a6a]" aria-hidden="true" />
        </span>

        <div className="flex-1 min-w-0 space-y-0.5">
          <h3 className="text-sm font-bold text-[#5a3e36] dark:text-[#f4ece4]">
            {t('install.title')}
          </h3>
          {canInstallPrompt ? (
            <p className="text-xs text-[#7b4e3d] dark:text-[#d6c5b8]">
              {t('install.body')}
            </p>
          ) : showIosTip ? (
            <p className="text-xs text-[#7b4e3d] dark:text-[#d6c5b8]">
              {t('install.iosTip')}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canInstallPrompt && (
            <button
              type="button"
              onClick={onInstall}
              className="min-h-[44px] rounded-xl bg-[#7b4e3d] dark:bg-[#d49a6a] hover:bg-[#6a4132] dark:hover:bg-[#dfaa7e] px-3.5 text-xs font-semibold text-white dark:text-[#1c1411] touch-manipulation select-none active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
            >
              {t('install.button')}
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t('install.dismiss')}
            title={t('install.dismiss')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#8c6d5a] dark:text-[#b89f8d] hover:bg-[#f2e8dc] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
