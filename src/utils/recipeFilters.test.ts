import { describe, expect, it } from 'vitest';
import { recipes } from '../data/recipes';
import type { RecipeId } from '../data/recipes';
import { recipeSpecs } from '../data/recipeSpecs';
import type { RecipeTextKey } from '../types/recipe';
import recipesEN from '../i18n/locales/recipes/en.json';
import recipesES from '../i18n/locales/recipes/es.json';
import recipesFR from '../i18n/locales/recipes/fr.json';
import recipesKO from '../i18n/locales/recipes/ko.json';
import recipesPT from '../i18n/locales/recipes/pt.json';
import {
  buildRecipeSearchIndex,
  filterRecipes,
  formatLayerAmount,
  formatScaledDose,
  normalizeSearchText,
  parsePreparationSteps,
  scaleProportionText,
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

  it('filters by equipmentFilter using recipeSpecs method', () => {
    const noEspresso = filterRecipes(recipes, {
      searchQuery: '',
      temperatureFilter: 'all',
      alcoholFilter: 'all',
      equipmentFilter: 'no-espresso',
      locale: 'es',
      getRecipeText: getSpanishText,
    });
    expect(noEspresso.length).toBeGreaterThan(0);
    expect(noEspresso.every((r) => recipeSpecs[r.id].method !== 'espresso')).toBe(true);
    expect(noEspresso.map((r) => r.id)).toEqual(
      expect.arrayContaining(['moka-pot', 'french-press', 'filtrado-manual', 'cold-brew', 'nitro-cold-brew', 'submarino', 'cafe-irlandes']),
    );

    const exactMethods = ['espresso', 'filter', 'french-press', 'moka'] as const;
    for (const method of exactMethods) {
      const matched = filterRecipes(recipes, {
        searchQuery: '',
        temperatureFilter: 'all',
        alcoholFilter: 'all',
        equipmentFilter: method,
        locale: 'es',
        getRecipeText: getSpanishText,
      });
      expect(matched.length).toBeGreaterThan(0);
      expect(matched.every((r) => recipeSpecs[r.id].method === method)).toBe(true);
    }

    expect(
      filterRecipes(recipes, {
        searchQuery: '',
        temperatureFilter: 'all',
        alcoholFilter: 'all',
        equipmentFilter: 'filter',
        locale: 'es',
        getRecipeText: getSpanishText,
      }).map((r) => r.id),
    ).toEqual(['filtrado-manual', 'cafe-irlandes']);

    expect(
      filterRecipes(recipes, {
        searchQuery: '',
        temperatureFilter: 'all',
        alcoholFilter: 'all',
        equipmentFilter: 'french-press',
        locale: 'es',
        getRecipeText: getSpanishText,
      }).map((r) => r.id),
    ).toEqual(['french-press']);

    expect(
      filterRecipes(recipes, {
        searchQuery: '',
        temperatureFilter: 'all',
        alcoholFilter: 'all',
        equipmentFilter: 'moka',
        locale: 'es',
        getRecipeText: getSpanishText,
      }).map((r) => r.id),
    ).toEqual(['moka-pot']);
  });
});

describe('formatScaledDose', () => {
  it('formats single numbers, ranges, and undefined doses', () => {
    expect(formatScaledDose([7, 9], 1)).toBe('7-9g');
    expect(formatScaledDose([7, 9], 2)).toBe('14-18g');
    expect(formatScaledDose(15, 3)).toBe('45g');
    expect(formatScaledDose(undefined, 2)).toBeNull();
  });
});

describe('formatLayerAmount', () => {
  it('formats ml, ml ranges, grams, and empty amounts', () => {
    expect(formatLayerAmount({ kind: 'espresso', ratio: 30, amountMl: 30 }, 2)).toBe('60ml');
    expect(formatLayerAmount({ kind: 'milk', ratio: 70, amountRangeMl: [150, 180] }, 2)).toBe('300-360ml');
    expect(formatLayerAmount({ kind: 'chocolate', ratio: 18, amountGrams: 15 }, 2)).toBe('30g');
    expect(formatLayerAmount({ kind: 'foam', ratio: 12 }, 3)).toBeNull();
  });
});

describe('scaleProportionText', () => {
  it('returns original text unchanged for multiplier 1', () => {
    const sample = '1 shot espresso (30ml) + 150-180ml leche + 1cm espuma';
    expect(scaleProportionText(sample, 1)).toBe(sample);
  });

  it('scales ml, g, shots, and optional whitespace safely', () => {
    expect(scaleProportionText('7-9g de café / 25-30ml de agua', 2)).toBe(
      '14-18g de café / 50-60ml de agua',
    );
    expect(scaleProportionText('1 shot espresso (30ml) + 150 ml leche', 2)).toBe(
      '2 shots espresso (60ml) + 300 ml leche',
    );
    expect(scaleProportionText('60-90ml agua caliente + 1-2 shots espresso (30-60ml)', 2)).toBe(
      '120-180ml agua caliente + 2-4 shots espresso (60-120ml)',
    );
    expect(scaleProportionText('2 shots espresso (60ml) + 15g chocolate', 3)).toBe(
      '6 shots espresso (180ml) + 45g chocolate',
    );
    expect(scaleProportionText('에스프레소 1샷(30ml) + 물 60-90ml', 2)).toBe(
      '에스프레소 2샷(60ml) + 물 120-180ml',
    );
  });

  it('never alters ratios, percentages, fractions, temperatures, or pot sizes across all 5 locales', () => {
    const allRecipeLocales = {
      es: recipesES,
      en: recipesEN,
      pt: recipesPT,
      fr: recipesFR,
      ko: recipesKO,
    };

    for (const [lang, localeData] of Object.entries(allRecipeLocales)) {
      const frenchPress2x = scaleProportionText(localeData['french-press'].proportions, 2);
      expect(frenchPress2x, `${lang} french-press ratio`).toContain('1:16');
      expect(frenchPress2x, `${lang} french-press scaled`).toContain('30g');
      expect(frenchPress2x, `${lang} french-press water`).toContain('500ml');

      const coldBrew2x = scaleProportionText(localeData['cold-brew'].proportions, 2);
      expect(coldBrew2x, `${lang} cold-brew ratio`).toContain('1:4');
      expect(coldBrew2x, `${lang} cold-brew coffee`).toContain('200g');
      expect(coldBrew2x, `${lang} cold-brew water`).toContain('800ml');

      const breve2x = scaleProportionText(localeData['cafe-breve'].proportions, 2);
      expect(breve2x, `${lang} cafe-breve 50/50`).toContain('50/50');
      expect(breve2x, `${lang} cafe-breve scaled`).toContain('60ml');
      expect(breve2x, `${lang} cafe-breve mix`).toContain('240ml');

      const cremaet2x = scaleProportionText(localeData.cremaet.proportions, 2);
      expect(cremaet2x, `${lang} cremaet fraction`).toContain('1/4');
      expect(cremaet2x, `${lang} cremaet espresso`).toContain('60ml');
      expect(cremaet2x, `${lang} cremaet spirit`).toContain('40ml');

      const moka2x = scaleProportionText(localeData['moka-pot'].proportions, 2);
      expect(moka2x, `${lang} moka coffee`).toContain('36-40g');
      expect(moka2x, `${lang} moka water`).toContain('240ml');
      expect(moka2x, `${lang} moka pot size`).toContain('3');

      expect(scaleProportionText('60-65°C', 2), `${lang} temp`).toBe('60-65°C');
    }

    expect(scaleProportionText(recipesES['moka-pot'].proportions, 2)).toContain('(cafetera 3 tazas)');
    expect(scaleProportionText(recipesEN['moka-pot'].proportions, 2)).toContain('(3-cup moka pot)');
  });
});
