import type { Recipe, RecipeId } from '../data/recipes';
import { recipeSpecs } from '../data/recipeSpecs';
import type {
  AlcoholFilter,
  CupLayerSpec,
  EquipmentFilter,
  RecipeSpec,
  RecipeTextKey,
  ServingMultiplier,
  TemperatureFilter,
} from '../types/recipe';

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
  equipmentFilter?: EquipmentFilter;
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
    equipmentFilter = 'all',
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

    if (equipmentFilter !== 'all') {
      const method = recipeSpecs[recipe.id].method;
      if (equipmentFilter === 'no-espresso') {
        if (method === 'espresso') return false;
      } else if (method !== equipmentFilter) {
        return false;
      }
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

export function formatScaledDose(
  doseGrams: RecipeSpec['doseGrams'],
  multiplier: ServingMultiplier,
): string | null {
  if (doseGrams === undefined) return null;
  if (typeof doseGrams === 'number') {
    return `${doseGrams * multiplier}g`;
  }
  return `${doseGrams[0] * multiplier}-${doseGrams[1] * multiplier}g`;
}

export function formatLayerAmount(
  layer: CupLayerSpec,
  multiplier: ServingMultiplier,
): string | null {
  if (layer.amountRangeMl) {
    return `${layer.amountRangeMl[0] * multiplier}-${layer.amountRangeMl[1] * multiplier}ml`;
  }
  if (layer.amountMl !== undefined) {
    return `${layer.amountMl * multiplier}ml`;
  }
  if (layer.amountGrams !== undefined) {
    return `${layer.amountGrams * multiplier}g`;
  }
  return null;
}

const PROPORTION_QUANTITY_REGEX =
  /(?<![:\d/.-])(\d+)(?:\s*-\s*(\d+))?(\s*)(ml|g|shots?|샷)(?![a-zA-Z\u00C0-\u024F])/gi;

function pluralizeUnit(unit: string, maxValue: number): string {
  const lower = unit.toLowerCase();
  if (lower === 'shot' && maxValue > 1) {
    if (unit === 'SHOT') return 'SHOTS';
    if (unit === 'Shot') return 'Shots';
    return 'shots';
  }
  return unit;
}

export function scaleProportionText(
  text: string,
  multiplier: ServingMultiplier,
): string {
  if (multiplier === 1) return text;

  return text.replace(
    PROPORTION_QUANTITY_REGEX,
    (
      _match,
      startRaw: string,
      endRaw: string | undefined,
      spacing: string,
      unit: string,
    ) => {
      const start = Number(startRaw) * multiplier;
      if (endRaw !== undefined) {
        const end = Number(endRaw) * multiplier;
        return `${start}-${end}${spacing}${pluralizeUnit(unit, end)}`;
      }
      return `${start}${spacing}${pluralizeUnit(unit, start)}`;
    },
  );
}
