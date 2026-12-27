import { describe, expect, it } from 'vitest';
import { recipes } from '../data/recipes';
import type { RecipeId } from '../data/recipes';
import type { RecipeTextKey } from '../types/recipe';
import recipesES from '../i18n/locales/recipes/es.json';
import {
  buildRecipeSearchIndex,
  filterRecipes,
  normalizeSearchText,
  parsePreparationSteps,
} from './recipeFilters';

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

describe('parsePreparationSteps', () => {
  it('splits steps on arrows, trims whitespace, drops empties, and capitalizes each step', () => {
    expect(parsePreparationSteps('  Espresso → leche  →  → latte art ')).toEqual([
      'Espresso',
      'Leche',
      'Latte art',
    ]);
    expect(parsePreparationSteps('añade café → "manchar" con espuma → 30ml de agua', 'es')).toEqual([
      'Añade café',
      '"Manchar" con espuma',
      '30ml de agua',
    ]);
    expect(parsePreparationSteps('extraer en 25-30 segundos')).toEqual([
      'Extraer en 25-30 segundos',
    ]);
    expect(parsePreparationSteps('   →  ')).toEqual([]);
  });
});

describe('buildRecipeSearchIndex', () => {
  it('indexes title, ingredients, preparation, and proTip', () => {
    const searchIndex = buildRecipeSearchIndex(recipes, 'es', getSpanishText);
    expect(searchIndex).toHaveLength(recipes.length);

    const filtrado = searchIndex.find((entry) => entry.recipe.id === 'filtrado-manual');
    expect(filtrado).toBeDefined();
    expect(filtrado?.searchText).toContain('filtrado manual');
    expect(filtrado?.searchText).toContain('pre-infusion');
    expect(filtrado?.searchText).toContain('v60');
    expect(filtrado?.searchText).toContain('chemex');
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
    expect(byIngredient.map((r) => r.id)).toContain('cafe-irlandes');
  });

  it('matches brewing methods in proTip via searchIndex and fallback', () => {
    const searchIndex = buildRecipeSearchIndex(recipes, 'es', getSpanishText);

    const v60Indexed = filterRecipes(recipes, {
      searchQuery: 'v60',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      locale: 'es',
      getRecipeText: getSpanishText,
      searchIndex,
    });
    expect(v60Indexed.map((r) => r.id)).toContain('filtrado-manual');

    const chemexFallback = filterRecipes(recipes, {
      searchQuery: 'chemex',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      locale: 'es',
      getRecipeText: getSpanishText,
    });
    expect(chemexFallback.map((r) => r.id)).toContain('filtrado-manual');
  });

  it('filters by favoritesOnly when favoriteIds are provided', () => {
    const favoriteIds = new Set<RecipeId>(['espresso', 'cold-brew']);
    const result = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      favoritesOnly: true,
      favoriteIds,
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(result.map((r) => r.id)).toEqual(['espresso', 'cold-brew']);

    const coldFavorites = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'cold',
      alcoholFilter: 'all',
      favoritesOnly: true,
      favoriteIds,
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(coldFavorites.map((r) => r.id)).toEqual(['cold-brew']);

    const noFavorites = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      favoritesOnly: true,
      locale: 'es',
      getRecipeText: getSpanishText,
    });

    expect(noFavorites).toEqual([]);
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
