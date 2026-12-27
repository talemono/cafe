import { useCallback, useEffect, useMemo, useState } from 'react';
import { Grid, List, Moon, Scale, Sun, X } from 'lucide-react';
import { useTranslation } from './i18n/i18n';
import RecipeCard from './components/RecipeCard';
import RecipeFilters from './components/RecipeFilters';
import { RecipeDetailPanel, RecipeDetailSheet } from './components/RecipeDetail';
import LanguageSelector from './components/LanguageSelector';
import { RatioCalculatorModal } from './components/RatioCalculatorModal';
import { InstallPwaBanner } from './components/InstallPwaBanner';
import Footer from './components/Footer';
import { recipes } from './data/recipes';
import type { RecipeId } from './data/recipes';
import type {
  AlcoholFilter,
  EquipmentFilter,
  RecipeTextKey,
  TemperatureFilter,
  ViewMode,
} from './types/recipe';
import { buildRecipeSearchIndex, filterRecipes } from './utils/recipeFilters';
import { useFavorites } from './hooks/useFavorites';
import { useRecipeNotes } from './hooks/useRecipeNotes';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useTheme } from './hooks/useTheme';
import { useWakeLock } from './hooks/useWakeLock';
import { getInitialRecipeFromUrl, useRecipeUrlSync } from './hooks/useRecipeUrlSync';
import { useMediaQuery } from './hooks/useMediaQuery';

const getSavedViewMode = (): ViewMode => {
  try {
    const savedViewMode = localStorage.getItem('viewMode');
    return savedViewMode === 'grid' || savedViewMode === 'list' ? savedViewMode : 'grid';
  } catch {
    return 'grid';
  }
};

const saveViewMode = (mode: ViewMode) => {
  try {
    localStorage.setItem('viewMode', mode);
  } catch {
    // Ignore storage errors in restricted environments
  }
};

function App() {
  const { t, i18n } = useTranslation();
  const [activeRecipe, setActiveRecipe] = useState<RecipeId | null>(getInitialRecipeFromUrl);
  const [searchQuery, setSearchQuery] = useState('');
  const [temperatureFilter, setTemperatureFilter] = useState<TemperatureFilter>('all');
  const [alcoholFilter, setAlcoholFilter] = useState<AlcoholFilter>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentFilter>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(getSavedViewMode);
  const [isRatioCalcOpen, setIsRatioCalcOpen] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const { favoriteIds, isFavorite, toggleFavorite, favoritesCount } = useFavorites();
  const { getNote, hasNote, setNote, clearNote } = useRecipeNotes();
  const pwaInstall = usePwaInstall();
  const { isDark, toggleTheme } = useTheme();
  const effectiveTimerRunning = activeRecipe !== null && isTimerRunning;
  const wakeLock = useWakeLock(activeRecipe !== null || effectiveTimerRunning);
  const { openRecipe, closeRecipe } = useRecipeUrlSync(activeRecipe, setActiveRecipe);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage || 'es';
    document.title = t('title');
  }, [i18n.resolvedLanguage, i18n.language, t]);

  const toggleViewMode = () => {
    const newMode = viewMode === 'grid' ? 'list' : 'grid';
    setViewMode(newMode);
    saveViewMode(newMode);
  };

  const handleCloseRecipe = useCallback(() => {
    setIsTimerRunning(false);
    closeRecipe();
  }, [closeRecipe]);

  const handleSelectRecipe = useCallback((recipeId: RecipeId) => {
    if (activeRecipe === recipeId) {
      handleCloseRecipe();
    } else {
      setIsTimerRunning(false);
      openRecipe(recipeId);
    }
  }, [activeRecipe, handleCloseRecipe, openRecipe]);

  const handleClearAllFilters = useCallback(() => {
    setSearchQuery('');
    setTemperatureFilter('all');
    setAlcoholFilter('all');
    setEquipmentFilter('all');
    setFavoritesOnly(false);
  }, []);

  const currentLanguage = i18n.resolvedLanguage || i18n.language || 'es';

  const getRecipeText = useCallback((recipeId: RecipeId, key: RecipeTextKey) => {
    const translatedText = i18n.t(`${recipeId}.${key}`, {
      ns: 'recipes',
      lng: currentLanguage,
      defaultValue: '',
    });

    return typeof translatedText === 'string' ? translatedText : '';
  }, [i18n, currentLanguage]);

  const searchIndex = useMemo(() => (
    buildRecipeSearchIndex(recipes, currentLanguage, getRecipeText)
  ), [currentLanguage, getRecipeText]);

  const filteredRecipes = useMemo(() => (
    filterRecipes(recipes, {
      searchQuery,
      temperatureFilter,
      alcoholFilter,
      equipmentFilter,
      favoritesOnly,
      favoriteIds,
      locale: currentLanguage,
      getRecipeText,
      searchIndex,
    })
  ), [
    alcoholFilter,
    currentLanguage,
    equipmentFilter,
    favoriteIds,
    favoritesOnly,
    getRecipeText,
    searchIndex,
    searchQuery,
    temperatureFilter,
  ]);

  const handlePickRandom = useCallback(() => {
    if (filteredRecipes.length === 0) {
      return;
    }

    const candidates = filteredRecipes.length > 1 && activeRecipe
      ? filteredRecipes.filter((recipe) => recipe.id !== activeRecipe)
      : filteredRecipes;

    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? filteredRecipes[0];
    if (picked) {
      setIsTimerRunning(false);
      openRecipe(picked.id);
    }
  }, [activeRecipe, filteredRecipes, openRecipe]);

  const selectedRecipe = useMemo(() => (
    activeRecipe ? recipes.find((recipe) => recipe.id === activeRecipe) ?? null : null
  ), [activeRecipe]);

  const themeButtonLabel = isDark ? t('theme.switchToLight') : t('theme.switchToDark');

  const recipeGridClass = viewMode === 'list'
    ? 'grid grid-cols-1 gap-2.5'
    : isDesktop
      ? 'grid grid-cols-2 xl:grid-cols-3 gap-3 w-full'
      : 'grid grid-cols-2 xs:grid-cols-3 gap-2.5 w-full';

  const catalogContent = (
    <div className="min-w-0">
      {filteredRecipes.length > 0 && (
        <div className={recipeGridClass}>
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isActive={activeRecipe === recipe.id}
              isFavorite={isFavorite(recipe.id)}
              hasNote={hasNote(recipe.id)}
              viewMode={viewMode}
              onSelect={handleSelectRecipe}
              onToggleFavorite={toggleFavorite}
              getRecipeText={getRecipeText}
              t={t}
            />
          ))}
        </div>
      )}

      <div className={filteredRecipes.length === 0 ? 'py-12 flex flex-col items-center gap-4 text-center' : 'sr-only'}>
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={filteredRecipes.length === 0 ? 'text-[#7b4e3d] dark:text-[#d6c5b8] font-medium' : 'sr-only'}
        >
          {filteredRecipes.length === 0 ? t('search.noResults') : ''}
        </p>

        {filteredRecipes.length === 0 && (
          <button
            type="button"
            onClick={handleClearAllFilters}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] text-sm font-medium hover:bg-[#5a3e36] dark:hover:bg-[#b07a4f] touch-manipulation active:scale-[0.97] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t('filters.clear')}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f0e8] dark:bg-[#1c1411] text-[#5a3e36] dark:text-[#f4ece4] px-4 pt-4 sm:px-6 sm:pt-6 transition-colors duration-200 motion-reduce:transition-none">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap justify-between items-center gap-x-2 gap-y-2.5 mb-3 sm:mb-5">
          <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold text-[#5a3e36] dark:text-[#f4ece4]">
            <span aria-hidden="true">☕</span> {t('title')}
          </h1>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsRatioCalcOpen(true)}
              aria-label={t('calculator.open')}
              title={t('calculator.open')}
              className="min-w-[44px] min-h-[44px] bg-white dark:bg-[#2a1f1a] text-[#5a3e36] dark:text-[#d49a6a] border border-[#ddd0c0] dark:border-[#4a372e] rounded-full flex items-center justify-center hover:bg-[#f0e8d9] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
            >
              <Scale className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeButtonLabel}
              title={themeButtonLabel}
              aria-pressed={isDark}
              className="min-w-[44px] min-h-[44px] bg-white dark:bg-[#2a1f1a] text-[#5a3e36] dark:text-[#d49a6a] border border-[#ddd0c0] dark:border-[#4a372e] rounded-full flex items-center justify-center hover:bg-[#f0e8d9] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
            >
              {isDark ? (
                <Sun className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleViewMode}
              className="min-w-[44px] min-h-[44px] bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] rounded-full flex items-center justify-center hover:bg-[#5a3e36] dark:hover:bg-[#b07a4f] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f0e8] dark:focus-visible:ring-offset-[#1c1411]"
              aria-label={viewMode === 'list' ? t('viewMode.grid') : t('viewMode.list')}
              title={viewMode === 'list' ? t('viewMode.grid') : t('viewMode.list')}
            >
              {viewMode === 'list' ? (
                <Grid className="w-5 h-5" aria-hidden="true" />
              ) : (
                <List className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <LanguageSelector />
          </div>
        </header>

        <main>
          <RecipeFilters
            searchQuery={searchQuery}
            temperatureFilter={temperatureFilter}
            alcoholFilter={alcoholFilter}
            equipmentFilter={equipmentFilter}
            favoritesOnly={favoritesOnly}
            favoritesCount={favoritesCount}
            resultsCount={filteredRecipes.length}
            onSearchChange={setSearchQuery}
            onTemperatureChange={setTemperatureFilter}
            onAlcoholChange={setAlcoholFilter}
            onEquipmentChange={setEquipmentFilter}
            onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
            onPickRandom={handlePickRandom}
            onClearAll={handleClearAllFilters}
            t={t}
          />

          {isDesktop ? (
            <div className="grid md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
              {catalogContent}
              <RecipeDetailPanel
                recipe={selectedRecipe}
                isFavorite={selectedRecipe ? isFavorite(selectedRecipe.id) : false}
                wakeLock={wakeLock}
                note={selectedRecipe ? getNote(selectedRecipe.id) : ''}
                onToggleFavorite={toggleFavorite}
                onSaveNote={setNote}
                onClearNote={clearNote}
                onClose={handleCloseRecipe}
                onTimerRunningChange={setIsTimerRunning}
                getRecipeText={getRecipeText}
                t={t}
              />
            </div>
          ) : (
            <>
              {catalogContent}
              {selectedRecipe && (
                <RecipeDetailSheet
                  recipe={selectedRecipe}
                  isFavorite={isFavorite(selectedRecipe.id)}
                  wakeLock={wakeLock}
                  note={getNote(selectedRecipe.id)}
                  onToggleFavorite={toggleFavorite}
                  onSaveNote={setNote}
                  onClearNote={clearNote}
                  onClose={handleCloseRecipe}
                  onTimerRunningChange={setIsTimerRunning}
                  getRecipeText={getRecipeText}
                  t={t}
                />
              )}
            </>
          )}
        </main>
      </div>

      <InstallPwaBanner
        canInstallPrompt={pwaInstall.canInstallPrompt}
        showIosTip={pwaInstall.showIosTip}
        isVisible={pwaInstall.isVisible}
        onInstall={() => { void pwaInstall.promptInstall(); }}
        onDismiss={pwaInstall.dismiss}
        t={t}
      />

      <Footer />

      <RatioCalculatorModal
        isOpen={isRatioCalcOpen}
        onClose={() => setIsRatioCalcOpen(false)}
        t={t}
      />
    </div>
  );
}

export default App;
