import { useEffect, useId, useState } from 'react';
import { Minus, Plus, Scale, X } from 'lucide-react';
import type { TFunction } from '../i18n/i18n';

export interface RatioCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TFunction;
}

interface RatioPreset {
  id: string;
  labelKey: string;
  coffeeGrams: number;
  ratio: number;
}

const PRESETS: readonly RatioPreset[] = [
  { id: 'espresso', labelKey: 'calculator.presetEspresso', coffeeGrams: 18, ratio: 2 },
  { id: 'moka', labelKey: 'calculator.presetMoka', coffeeGrams: 15, ratio: 7 },
  { id: 'french-press', labelKey: 'calculator.presetFrenchPress', coffeeGrams: 20, ratio: 15 },
  { id: 'filter', labelKey: 'calculator.presetFilter', coffeeGrams: 15, ratio: 16 },
  { id: 'cold-brew', labelKey: 'calculator.presetColdBrew', coffeeGrams: 50, ratio: 5 },
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function RatioCalculatorModal({
  isOpen,
  onClose,
  t,
}: RatioCalculatorModalProps) {
  const titleId = useId();
  const coffeeId = useId();
  const waterId = useId();
  const ratioId = useId();

  const [coffeeGrams, setCoffeeGrams] = useState(15);
  const [ratio, setRatio] = useState(16);
  const [waterMl, setWaterMl] = useState(240);
  const [activePresetId, setActivePresetId] = useState<string | null>('filter');

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyPreset = (preset: RatioPreset) => {
    setCoffeeGrams(preset.coffeeGrams);
    setRatio(preset.ratio);
    setWaterMl(Math.round(preset.coffeeGrams * preset.ratio));
    setActivePresetId(preset.id);
  };

  const handleCoffeeChange = (nextCoffee: number) => {
    if (!Number.isFinite(nextCoffee)) return;
    const clamped = clamp(roundOneDecimal(nextCoffee), 1, 200);
    setCoffeeGrams(clamped);
    setWaterMl(Math.round(clamped * ratio));
    setActivePresetId(null);
  };

  const handleWaterChange = (nextWater: number) => {
    if (!Number.isFinite(nextWater)) return;
    const clamped = clamp(Math.round(nextWater), 10, 2000);
    setWaterMl(clamped);
    setCoffeeGrams(clamp(roundOneDecimal(clamped / ratio), 1, 200));
    setActivePresetId(null);
  };

  const handleRatioChange = (nextRatio: number) => {
    if (!Number.isFinite(nextRatio)) return;
    const clamped = clamp(roundOneDecimal(nextRatio), 1, 25);
    setRatio(clamped);
    setWaterMl(Math.round(coffeeGrams * clamped));
    setActivePresetId(null);
  };

  const approxCups = roundOneDecimal(waterMl / 240);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 dark:bg-black/65 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#faf6f0] dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#4a372e] shadow-2xl p-5 pb-safe animate-sheet-up space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#f2e8dc] dark:bg-[#362822] flex items-center justify-center shrink-0">
              <Scale className="w-4.5 h-4.5 text-[#7b4e3d] dark:text-[#d49a6a]" aria-hidden="true" />
            </span>
            <h2
              id={titleId}
              className="text-lg font-bold text-[#5a3e36] dark:text-[#f4ece4] truncate"
            >
              {t('calculator.title')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('calculator.close')}
            title={t('calculator.close')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#7b4e3d] dark:text-[#d6c5b8] hover:bg-[#f2e8dc] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.94] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8c6d5a] dark:text-[#b89f8d]">
            {t('calculator.presets')}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => applyPreset(preset)}
                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold touch-manipulation select-none active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                    isSelected
                      ? 'bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411]'
                      : 'bg-[#f2e8dc] dark:bg-[#362822] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#e8dac8] dark:hover:bg-[#44332b]'
                  }`}
                >
                  {t(preset.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          {/* Coffee (g) */}
          <div className="rounded-2xl bg-[#f4ece2]/80 dark:bg-[#221814] border border-[#e6d9c9] dark:border-[#3d2e26] p-3 flex items-center justify-between gap-3">
            <label htmlFor={coffeeId} className="text-sm font-semibold text-[#5a3e36] dark:text-[#f4ece4]">
              {t('calculator.coffeeGrams')}
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`${t('calculator.coffeeGrams')} −`}
                onClick={() => handleCoffeeChange(coffeeGrams - 1)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                id={coffeeId}
                type="number"
                inputMode="decimal"
                min={1}
                max={200}
                step="0.5"
                value={coffeeGrams}
                onChange={(e) => handleCoffeeChange(Number(e.target.value))}
                className="w-20 min-h-[44px] rounded-xl bg-white dark:bg-[#1c1411] border border-[#e3d5c3] dark:border-[#4a372e] text-center text-base font-bold tabular-nums text-[#5a3e36] dark:text-[#f4ece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              />
              <button
                type="button"
                aria-label={`${t('calculator.coffeeGrams')} +`}
                onClick={() => handleCoffeeChange(coffeeGrams + 1)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Water (ml) */}
          <div className="rounded-2xl bg-[#f4ece2]/80 dark:bg-[#221814] border border-[#e6d9c9] dark:border-[#3d2e26] p-3 flex items-center justify-between gap-3">
            <label htmlFor={waterId} className="text-sm font-semibold text-[#5a3e36] dark:text-[#f4ece4]">
              {t('calculator.waterMl')}
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`${t('calculator.waterMl')} −`}
                onClick={() => handleWaterChange(waterMl - 10)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                id={waterId}
                type="number"
                inputMode="numeric"
                min={10}
                max={2000}
                step="10"
                value={waterMl}
                onChange={(e) => handleWaterChange(Number(e.target.value))}
                className="w-20 min-h-[44px] rounded-xl bg-white dark:bg-[#1c1411] border border-[#e3d5c3] dark:border-[#4a372e] text-center text-base font-bold tabular-nums text-[#5a3e36] dark:text-[#f4ece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              />
              <button
                type="button"
                aria-label={`${t('calculator.waterMl')} +`}
                onClick={() => handleWaterChange(waterMl + 10)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Ratio (1:N) */}
          <div className="rounded-2xl bg-[#f4ece2]/80 dark:bg-[#221814] border border-[#e6d9c9] dark:border-[#3d2e26] p-3 flex items-center justify-between gap-3">
            <label htmlFor={ratioId} className="text-sm font-semibold text-[#5a3e36] dark:text-[#f4ece4]">
              {t('calculator.ratio')}
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`${t('calculator.ratio')} −`}
                onClick={() => handleRatioChange(ratio - 1)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="flex items-center rounded-xl bg-white dark:bg-[#1c1411] border border-[#e3d5c3] dark:border-[#4a372e] px-2 min-h-[44px] focus-within:ring-2 focus-within:ring-[#7b4e3d] dark:focus-within:ring-[#d49a6a]">
                <span className="text-sm font-bold text-[#8c6d5a] dark:text-[#b89f8d] select-none">1:</span>
                <input
                  id={ratioId}
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={25}
                  step="1"
                  value={ratio}
                  onChange={(e) => handleRatioChange(Number(e.target.value))}
                  className="w-14 text-center text-base font-bold tabular-nums bg-transparent text-[#5a3e36] dark:text-[#f4ece4] focus:outline-none"
                />
              </div>
              <button
                type="button"
                aria-label={`${t('calculator.ratio')} +`}
                onClick={() => handleRatioChange(ratio + 1)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#362822] border border-[#e3d5c3] dark:border-[#4a372e] text-[#5a3e36] dark:text-[#f4ece4] hover:bg-[#f2e8dc] dark:hover:bg-[#44332b] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#f2e8dc] dark:bg-[#362822] px-4 py-2.5 text-sm font-semibold text-[#5a3e36] dark:text-[#f4ece4]">
          <span aria-hidden="true">☕</span>
          <span className="tabular-nums">
            {approxCups === 1
              ? t('calculator.approxCupsSingle')
              : t('calculator.approxCups', { cups: approxCups })}
          </span>
        </div>
      </div>
    </div>
  );
}
