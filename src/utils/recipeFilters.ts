import type { Recipe, RecipeId } from '../data/recipes';
import type { AlcoholFilter, RecipeTextKey, TemperatureFilter } from '../types/recipe';

export const normalizeSearchText = (value: string, locale: string): string => (
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase(locale)
);

export interface IndexedRecipe {
  recipe: Recipe;
  searchText: string;
}

const buildRecipeSearchText = (
  recipeId: RecipeId,
  locale: string,
  getRecipeText: (recipeId: RecipeId, key: RecipeTextKey) => string,
): string => (
  normalizeSearchText(
    [
      getRecipeText(recipeId, 'title'),
      getRecipeText(recipeId, 'ingredients'),
      getRecipeText(recipeId, 'preparation'),
      getRecipeText(recipeId, 'proTip'),
    ].join(' '),
    locale,
  )
);

export const buildRecipeSearchIndex = (
  recipeList: readonly Recipe[],
  locale: string,
  getRecipeText: (recipeId: RecipeId, key: RecipeTextKey) => string,
): IndexedRecipe[] => (
  recipeList.map((recipe) => ({
    recipe,
    searchText: buildRecipeSearchText(recipe.id, locale, getRecipeText),
  }))
);

const capitalizeStep = (step: string, locale?: string): string => (
  step.replace(
    /^([\s"“‘«(¡¿]*)(\p{L})/u,
    (_match, prefix: string, firstLetter: string) => `${prefix}${firstLetter.toLocaleUpperCase(locale)}`,
  )
);

export const parsePreparationSteps = (preparation: string, locale?: string): string[] => (
  preparation
    .split('→')
    .map((step) => step.trim())
    .filter((step) => step.length > 0)
    .map((step) => capitalizeStep(step, locale))
);

export interface FilterRecipesOptions {
  searchQuery: string;
  temperatureFilter: TemperatureFilter;
  alcoholFilter: AlcoholFilter;
  favoritesOnly?: boolean;
  favoriteIds?: ReadonlySet<RecipeId>;
  locale: string;
  getRecipeText: (recipeId: RecipeId, key: RecipeTextKey) => string;
  searchIndex?: readonly IndexedRecipe[];
}

export const filterRecipes = (
  recipeList: readonly Recipe[],
  {
    searchQuery,
    temperatureFilter,
    alcoholFilter,
    favoritesOnly = false,
    favoriteIds,
    locale,
    getRecipeText,
    searchIndex,
  }: FilterRecipesOptions,
): Recipe[] => {
  const normalizedSearchQuery = normalizeSearchText(searchQuery.trim(), locale);
  const indexedTextById = normalizedSearchQuery && searchIndex
    ? new Map<RecipeId, string>(searchIndex.map((entry) => [entry.recipe.id, entry.searchText]))
    : null;

  return recipeList.filter((recipe) => {
    if (favoritesOnly && (!favoriteIds || !favoriteIds.has(recipe.id))) {
      return false;
    }

    if (
      temperatureFilter !== 'all' &&
      ((temperatureFilter === 'hot' && !recipe.isHot) ||
        (temperatureFilter === 'cold' && recipe.isHot))
    ) {
      return false;
    }

    const hasAlcohol = 'hasAlcohol' in recipe && Boolean(recipe.hasAlcohol);
    if (
      alcoholFilter !== 'all' &&
      ((alcoholFilter === 'with' && !hasAlcohol) ||
        (alcoholFilter === 'without' && hasAlcohol))
    ) {
      return false;
    }

    if (normalizedSearchQuery) {
      const searchableText = indexedTextById?.get(recipe.id)
        ?? buildRecipeSearchText(recipe.id, locale, getRecipeText);

      if (!searchableText.includes(normalizedSearchQuery)) {
        return false;
      }
    }

    return true;
  });
};
