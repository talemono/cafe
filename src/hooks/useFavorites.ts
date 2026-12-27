import { useCallback, useState } from 'react';
import { recipes, type RecipeId } from '../data/recipes';

const STORAGE_KEY = 'cafeAppFavorites';
const VALID_RECIPE_IDS = new Set<string>(recipes.map((recipe) => recipe.id));

function readStoredFavorites(): Set<RecipeId> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return new Set();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    const valid = new Set<RecipeId>();
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_RECIPE_IDS.has(item)) {
        valid.add(item as RecipeId);
      }
    }
    return valid;
  } catch {
    return new Set();
  }
}

function persistFavorites(ids: ReadonlySet<RecipeId>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export interface UseFavoritesResult {
  favoriteIds: ReadonlySet<RecipeId>;
  isFavorite: (id: RecipeId) => boolean;
  toggleFavorite: (id: RecipeId) => void;
  favoritesCount: number;
}

export function useFavorites(): UseFavoritesResult {
  const [favoriteIds, setFavoriteIds] = useState<Set<RecipeId>>(readStoredFavorites);

  const isFavorite = useCallback(
    (id: RecipeId) => favoriteIds.has(id),
    [favoriteIds],
  );

  const toggleFavorite = useCallback((id: RecipeId) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      persistFavorites(next);
      return next;
    });
  }, []);

  return {
    favoriteIds,
    isFavorite,
    toggleFavorite,
    favoritesCount: favoriteIds.size,
  };
}
