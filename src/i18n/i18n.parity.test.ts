import { describe, expect, it } from 'vitest';
import { recipes } from '../data/recipes';
import { recipeSpecs } from '../data/recipeSpecs';
import type { RecipeTextKey } from '../types/recipe';

import uiEN from './locales/en.json';
import uiES from './locales/es.json';
import uiFR from './locales/fr.json';
import uiKO from './locales/ko.json';
import uiPT from './locales/pt.json';

import recipesEN from './locales/recipes/en.json';
import recipesES from './locales/recipes/es.json';
import recipesFR from './locales/recipes/fr.json';
import recipesKO from './locales/recipes/ko.json';
import recipesPT from './locales/recipes/pt.json';

const uiLocales = { en: uiEN, es: uiES, fr: uiFR, ko: uiKO, pt: uiPT };
const recipeLocales = {
  en: recipesEN,
  es: recipesES,
  fr: recipesFR,
  ko: recipesKO,
  pt: recipesPT,
};

const requiredRecipeFields: readonly RecipeTextKey[] = [
  'title',
  'ingredients',
  'grams',
  'proportions',
  'preparation',
  'proTip',
];

const flattenKeys = (obj: Record<string, unknown>, prefix = ''): string[] => (
  Object.entries(obj).flatMap(([key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return flattenKeys(value as Record<string, unknown>, nextKey);
    }
    return [nextKey];
  })
);

describe('i18n parity', () => {
  it('keeps identical UI translation keys across all 5 locales', () => {
    const expectedKeys = flattenKeys(uiES).sort();

    for (const [lang, resource] of Object.entries(uiLocales)) {
      const actualKeys = flattenKeys(resource).sort();
      expect(actualKeys, `UI key mismatch in locale "${lang}"`).toEqual(expectedKeys);
    }
  });

  it('has 31 unique recipes with unique emojis', () => {
    expect(recipes).toHaveLength(31);
    const emojis = recipes.map((recipe) => recipe.emoji);
    expect(new Set(emojis).size).toBe(recipes.length);
  });

  it('matches src/data/recipes.ts IDs and non-empty fields across all 5 recipe locales', () => {
    const recipeIds = recipes.map((recipe) => recipe.id);
    expect(new Set(recipeIds).size).toBe(recipeIds.length);
    const sortedRecipeIds = [...recipeIds].sort();

    for (const [lang, localeRecipes] of Object.entries(recipeLocales)) {
      const localeIds = Object.keys(localeRecipes).sort();
      expect(localeIds, `Recipe ID mismatch in locale "${lang}"`).toEqual(sortedRecipeIds);

      for (const id of recipeIds) {
        const entry = localeRecipes[id] as Record<string, string>;
        for (const field of requiredRecipeFields) {
          expect(
            typeof entry[field] === 'string' && entry[field].trim().length > 0,
            `Missing or empty "${id}.${field}" in locale "${lang}"`,
          ).toBe(true);
        }
      }
    }
  });

  it('has valid recipeSpecs entries for all 31 recipes', () => {
    const recipeIds = recipes.map((recipe) => recipe.id);
    expect(Object.keys(recipeSpecs).sort()).toEqual([...recipeIds].sort());

    for (const id of recipeIds) {
      const spec = recipeSpecs[id];
      expect(spec, `Missing recipeSpec for "${id}"`).toBeDefined();
      expect(spec.layers.length, `Empty layers for "${id}"`).toBeGreaterThan(0);

      for (const layer of spec.layers) {
        expect(layer.ratio, `Non-positive layer ratio for "${id}.${layer.kind}"`).toBeGreaterThan(0);
      }

      if (spec.timerStages) {
        expect(spec.timerStages.length, `Empty timerStages for "${id}"`).toBeGreaterThan(0);
        for (const stage of spec.timerStages) {
          expect(stage.seconds, `Non-positive timer seconds for "${id}.${stage.labelKey}"`).toBeGreaterThan(0);
        }
      }
    }
  });
});
