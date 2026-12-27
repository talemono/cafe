import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Dices, Search, X } from 'lucide-react';
import type { TFunction } from '../i18n/i18n';
import type { AlcoholFilter, EquipmentFilter, TemperatureFilter } from '../types/recipe';

interface RecipeFiltersProps {
  searchQuery: string;
  temperatureFilter: TemperatureFilter;
  alcoholFilter: AlcoholFilter;
  equipmentFilter: EquipmentFilter;
  favoritesOnly: boolean;
  favoritesCount: number;
  resultsCount: number;
  onSearchChange: (query: string) => void;
  onTemperatureChange: (filter: TemperatureFilter) => void;
  onAlcoholChange: (filter: AlcoholFilter) => void;
  onEquipmentChange: (filter: EquipmentFilter) => void;
  onToggleFavoritesOnly: () => void;
  onPickRandom: () => void;
  onClearAll: () => void;
  t: TFunction;
}

const EQUIPMENT_OPTIONS: ReadonlyArray<{ value: EquipmentFilter; labelKey: string }> = [
  { value: 'all', labelKey: 'equipment.all' },
  { value: 'no-espresso', labelKey: 'equipment.noEspresso' },
  { value: 'espresso', labelKey: 'equipment.espresso' },
  { value: 'filter', labelKey: 'equipment.filter' },
  { value: 'french-press', labelKey: 'equipment.frenchPress' },
  { value: 'moka', labelKey: 'equipment.moka' },
];

const getChipClass = (isActive: boolean) => (
  `inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] px-3.5 rounded-full text-sm font-medium border touch-manipulation select-none active:scale-[0.97] transition-[background-color,color,border-color,transform] duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-1 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411] ${
    isActive
      ? 'bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] border-[#7b4e3d] dark:border-[#d49a6a] shadow-sm'
      : 'bg-[#fff8f0] dark:bg-[#2a1f1a] text-[#5a3e36] dark:text-[#f4ece4] border-[#ddd0c0] dark:border-[#4a372e] hover:bg-[#efe5d8] dark:hover:bg-[#362822]'
  }`
);

function RecipeFilters({
  searchQuery,
  temperatureFilter,
  alcoholFilter,
  equipmentFilter,
  favoritesOnly,
  favoritesCount,
  resultsCount,
  onSearchChange,
  onTemperatureChange,
  onAlcoholChange,
  onEquipmentChange,
  onToggleFavoritesOnly,
  onPickRandom,
  onClearAll,
  t,
}: RecipeFiltersProps) {
  const [isEquipmentOpen, setIsEquipmentOpen] = useState(false);
  const equipmentButtonRef = useRef<HTMLButtonElement>(null);
  const equipmentMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isEquipmentOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !equipmentButtonRef.current?.contains(target)
        && !equipmentMenuRef.current?.contains(target)
      ) {
        setIsEquipmentOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsEquipmentOpen(false);
        equipmentButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEquipmentOpen]);

  const hasActiveFilters = (
    searchQuery.trim().length > 0
    || temperatureFilter !== 'all'
    || alcoholFilter !== 'all'
    || equipmentFilter !== 'all'
    || favoritesOnly
  );

  const toggleTemperature = (target: Exclude<TemperatureFilter, 'all'>) => {
    onTemperatureChange(temperatureFilter === target ? 'all' : target);
  };

  const toggleAlcohol = (target: Exclude<AlcoholFilter, 'all'>) => {
    onAlcoholChange(alcoholFilter === target ? 'all' : target);
  };

  const activeEquipmentOption = EQUIPMENT_OPTIONS.find((opt) => opt.value === equipmentFilter);
  const equipmentTriggerLabel = equipmentFilter === 'all'
    ? t('equipment.label')
    : t(activeEquipmentOption?.labelKey ?? 'equipment.label');

  const resultsLabel = resultsCount === 1
    ? t('search.resultsCountSingle')
    : t('search.resultsCount', { count: resultsCount });

  return (
    <section
      aria-label={t('search.label')}
      className="sticky top-0 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2.5 mb-3 sm:mb-4 bg-[#f4f0e8]/92 dark:bg-[#1c1411]/92 backdrop-blur-md border-b border-[#e4d8ca]/80 dark:border-[#3d2e26]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        <div className="relative flex-1 min-w-0">
          <label className="block">
            <span className="sr-only">{t('search.label')}</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8c6d5a] dark:text-[#b89f8d]"
            />
            <input
              type="search"
              enterKeyHint="search"
              inputMode="search"
              autoComplete="off"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={t('search.placeholder')}
              className="w-full min-h-[44px] rounded-full bg-white dark:bg-[#2a1f1a] pl-10 pr-12 py-2.5 text-sm sm:text-base text-[#5a3e36] dark:text-[#f4ece4] shadow-sm outline-none ring-1 ring-[#d7c8ba] dark:ring-[#4a372e] transition-[box-shadow,background-color,color] duration-150 motion-reduce:transition-none placeholder:text-[#9c7d6b] dark:placeholder:text-[#a8907e] focus:ring-2 focus:ring-[#7b4e3d] dark:focus:ring-[#d49a6a] [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t('search.clear')}
              title={t('search.clear')}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#7b4e3d] dark:text-[#d6c5b8] hover:bg-[#f0e8d9] dark:hover:bg-[#362822] touch-manipulation active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="hidden sm:block text-xs font-medium text-[#7b4e3d]/85 dark:text-[#d6c5b8]/85 whitespace-nowrap tabular-nums shrink-0">
          {resultsLabel}
        </p>
      </div>

      <div className="mt-2 flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <button
          type="button"
          aria-pressed={favoritesOnly}
          onClick={onToggleFavoritesOnly}
          className={getChipClass(favoritesOnly)}
        >
          <span aria-hidden="true">⭐</span>
          <span>{t('filters.favorites')}</span>
          {favoritesCount > 0 && (
            <span
              className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold tabular-nums ${
                favoritesOnly
                  ? 'bg-white/25 dark:bg-[#1c1411]/20 text-white dark:text-[#1c1411]'
                  : 'bg-[#efe5d8] dark:bg-[#362822] text-[#7b4e3d] dark:text-[#d49a6a]'
              }`}
            >
              {favoritesCount}
            </span>
          )}
        </button>

        <button
          ref={equipmentButtonRef}
          type="button"
          aria-expanded={isEquipmentOpen}
          aria-controls="equipment-filter-menu"
          onClick={() => setIsEquipmentOpen((open) => !open)}
          className={getChipClass(equipmentFilter !== 'all')}
        >
          <span aria-hidden="true">🫖</span>
          <span>{equipmentTriggerLabel}</span>
          <ChevronDown
            aria-hidden="true"
            className={`w-3.5 h-3.5 transition-transform duration-150 motion-reduce:transition-none ${
              isEquipmentOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onPickRandom}
          disabled={resultsCount === 0}
          aria-label={t('random.ariaLabel')}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] px-3.5 rounded-full text-sm font-medium border bg-[#fff8f0] dark:bg-[#2a1f1a] text-[#5a3e36] dark:text-[#f4ece4] border-[#ddd0c0] dark:border-[#4a372e] hover:bg-[#efe5d8] dark:hover:bg-[#362822] disabled:opacity-45 disabled:cursor-not-allowed touch-manipulation select-none active:scale-[0.97] transition-[background-color,color,border-color,transform] duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-1 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
        >
          <Dices className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('random.button')}</span>
        </button>

        <button
          type="button"
          aria-pressed={temperatureFilter === 'hot'}
          onClick={() => toggleTemperature('hot')}
          className={getChipClass(temperatureFilter === 'hot')}
        >
          <span aria-hidden="true">🔥</span>
          <span>{t('filters.hot')}</span>
        </button>

        <button
          type="button"
          aria-pressed={temperatureFilter === 'cold'}
          onClick={() => toggleTemperature('cold')}
          className={getChipClass(temperatureFilter === 'cold')}
        >
          <span aria-hidden="true">❄️</span>
          <span>{t('filters.cold')}</span>
        </button>

        <button
          type="button"
          aria-pressed={alcoholFilter === 'with'}
          onClick={() => toggleAlcohol('with')}
          className={getChipClass(alcoholFilter === 'with')}
        >
          <span aria-hidden="true">🍸</span>
          <span>{t('filters.withAlcohol')}</span>
        </button>

        <button
          type="button"
          aria-pressed={alcoholFilter === 'without'}
          onClick={() => toggleAlcohol('without')}
          className={getChipClass(alcoholFilter === 'without')}
        >
          <span aria-hidden="true">🍵</span>
          <span>{t('filters.withoutAlcohol')}</span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[40px] px-3.5 rounded-full text-sm font-medium border border-dashed border-[#b89b86] dark:border-[#6e5243] text-[#7b4e3d] dark:text-[#d49a6a] hover:bg-[#efe5d8] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('filters.clear')}</span>
          </button>
        )}

        <span className="sm:hidden ml-auto pl-2 text-xs font-medium text-[#7b4e3d]/80 dark:text-[#d6c5b8]/80 whitespace-nowrap tabular-nums shrink-0">
          {resultsLabel}
        </span>
      </div>

      {isEquipmentOpen && (
        <div
          ref={equipmentMenuRef}
          id="equipment-filter-menu"
          role="group"
          aria-label={t('equipment.label')}
          className="absolute left-4 sm:left-6 top-full mt-1 z-40 w-[min(280px,calc(100vw-2rem))] rounded-2xl bg-[#fff8f0] dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#4a372e] shadow-xl py-1.5"
        >
          {EQUIPMENT_OPTIONS.map((option) => {
            const isSelected = equipmentFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onEquipmentChange(option.value);
                  setIsEquipmentOpen(false);
                }}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-4 py-2 text-sm text-left touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:bg-[#f4ece2] dark:focus-visible:bg-[#362822] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                  isSelected
                    ? 'bg-[#f4ece2] dark:bg-[#362822] font-semibold text-[#5a3e36] dark:text-[#f4ece4]'
                    : 'text-[#5a3e36] dark:text-[#d6c5b8] hover:bg-[#f4ece2] dark:hover:bg-[#362822]'
                }`}
              >
                <span>{t(option.labelKey)}</span>
                {isSelected && (
                  <Check
                    className="w-4 h-4 shrink-0 text-[#7b4e3d] dark:text-[#d49a6a]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RecipeFilters;
