import { useCallback, useEffect, useMemo, useState } from 'react';
import { Grid, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RecipeCard from './components/RecipeCard';
import RecipeFilters from './components/RecipeFilters';
import LanguageSelector from './components/LanguageSelector';
import Footer from './components/Footer';
import { recipes } from './data/recipes';
import type { RecipeId } from './data/recipes';
import type { AlcoholFilter, RecipeTextKey, TemperatureFilter, ViewMode } from './types/recipe';
import { filterRecipes } from './utils/recipeFilters';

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
  const [activeRecipe, setActiveRecipe] = useState<RecipeId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [temperatureFilter, setTemperatureFilter] = useState<TemperatureFilter>('all');
  const [alcoholFilter, setAlcoholFilter] = useState<AlcoholFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>(getSavedViewMode);

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage || 'es';
    document.title = t('title');
  }, [i18n.resolvedLanguage, i18n.language, t]);

  const toggleViewMode = () => {
    const newMode = viewMode === 'grid' ? 'list' : 'grid';
    setViewMode(newMode);
    saveViewMode(newMode);
    setActiveRecipe(null);
  };

  const toggleRecipe = useCallback((recipeId: RecipeId) => {
    setActiveRecipe((currentRecipe) => currentRecipe === recipeId ? null : recipeId);
  }, []);

  const currentLanguage = i18n.resolvedLanguage || i18n.language || 'es';

  const getRecipeText = useCallback((recipeId: RecipeId, key: RecipeTextKey) => {
    const translatedText = i18n.t(`${recipeId}.${key}`, {
      ns: 'recipes',
      lng: currentLanguage,
      returnObjects: false,
      defaultValue: '',
    });

    return typeof translatedText === 'string' ? translatedText : '';
  }, [i18n, currentLanguage]);

  const filteredRecipes = useMemo(() => (
    filterRecipes(recipes, {
      searchQuery,
      temperatureFilter,
      alcoholFilter,
      locale: currentLanguage,
      getRecipeText,
    })
  ), [alcoholFilter, currentLanguage, getRecipeText, searchQuery, temperatureFilter]);

  return (
    <div className="min-h-screen bg-[#f4f0e8] p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap justify-between items-center gap-3 mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-[#5a3e36]">
            <span aria-hidden="true">☕</span> {t('title')}
          </h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleViewMode}
              className="px-3 py-2 bg-[#7b4e3d] text-white rounded-md flex items-center transition-all duration-300 motion-reduce:transition-none hover:bg-[#5a3e36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5a3e36] focus-visible:ring-offset-2"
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
            onSearchChange={setSearchQuery}
            onTemperatureChange={setTemperatureFilter}
            onAlcoholChange={setAlcoholFilter}
            t={t}
          />

          {filteredRecipes.length > 0 && (
            <div className={`transition-all duration-500 motion-reduce:transition-none transform ${
              viewMode === 'list'
                ? 'grid grid-cols-1 gap-6'
                : 'grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 w-full auto-rows-min'
            }`}>
              {filteredRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  isActive={activeRecipe === recipe.id}
                  viewMode={viewMode}
                  onToggle={toggleRecipe}
                  getRecipeText={getRecipeText}
                  t={t}
                />
              ))}
            </div>
          )}

          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={filteredRecipes.length === 0 ? 'py-12 text-center text-[#7b4e3d]' : 'sr-only'}
          >
            {filteredRecipes.length === 0 ? t('search.noResults') : ''}
          </p>
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default App;
