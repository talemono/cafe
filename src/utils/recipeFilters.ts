import type { Recipe, RecipeId } from '../data/recipes';
import type { AlcoholFilter, RecipeTextKey, TemperatureFilter } from '../types/recipe';

export const normalizeSearchText = (value: string, locale: string): string => (
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase(locale)
);

export interface FilterRecipesOptions {
  searchQuery: string;
  temperatureFilter: TemperatureFilter;
  alcoholFilter: AlcoholFilter;
  locale: string;
  getRecipeText: (recipeId: RecipeId, key: RecipeTextKey) => string;
}

export const filterRecipes = (
  recipeList: readonly Recipe[],
  {
    searchQuery,
    temperatureFilter,
    alcoholFilter,
    locale,
    getRecipeText,
  }: FilterRecipesOptions,
): Recipe[] => {
  const normalizedSearchQuery = normalizeSearchText(searchQuery.trim(), locale);

  return recipeList.filter((recipe) => {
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
      const searchableText = normalizeSearchText(
        [
          getRecipeText(recipe.id, 'title'),
          getRecipeText(recipe.id, 'ingredients'),
        ].join(' '),
        locale,
      );

      if (!searchableText.includes(normalizedSearchQuery)) {
        return false;
      }
    }

    return true;
  });
};
