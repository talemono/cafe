import { describe, expect, it } from 'vitest';
import { recipes } from '../data/recipes';
import type { RecipeId } from '../data/recipes';
import type { RecipeTextKey } from '../types/recipe';
import recipesES from '../i18n/locales/recipes/es.json';
import { filterRecipes, normalizeSearchText } from './recipeFilters';

const getSpanishText = (id: RecipeId, key: RecipeTextKey): string => (
  recipesES[id][key]
);

describe('normalizeSearchText', () => {
  it('strips Spanish, Portuguese, and French diacritics while lowercasing', () => {
    expect(normalizeSearchText('Café con Azúcar', 'es')).toBe('cafe con azucar');
    expect(normalizeSearchText('Crème Brûlée', 'fr')).toBe('creme brulee');
    expect(normalizeSearchText('Ação', 'pt')).toBe('acao');
  });
});

describe('filterRecipes', () => {
  it('returns all recipes when no filters or search are active', () => {
    const result = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(result).toHaveLength(recipes.length);
  });

  it('matches accented titles and ingredients when searching without accents', () => {
    const byTitle = filterRecipes(recipes, {
      searchQuery: 'cafe irlandes',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(byTitle.map((r) => r.id)).toContain('cafe-irlandes');

    const byIngredient = filterRecipes(recipes, {
      searchQuery: 'azucar',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(byIngredient.length).toBeGreaterThan(0);
    expect(byIngredient.map((r) => r.id)).toContain('irish-coffee');
  });

  it('combines temperature and alcohol filters accurately', () => {
    const coldWithAlcohol = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'cold',
      alcoholFilter: 'with',
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(coldWithAlcohol.length).toBeGreaterThan(0);
    expect(coldWithAlcohol.every((r) => !r.isHot && 'hasAlcohol' in r && r.hasAlcohol)).toBe(true);

    const hotWithoutAlcohol = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'hot',
      alcoholFilter: 'without',
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(hotWithoutAlcohol.length).toBeGreaterThan(0);
    expect(hotWithoutAlcohol.every((r) => r.isHot && !('hasAlcohol' in r && r.hasAlcohol))).toBe(true);
  });
});
