import { useCallback, useEffect, useRef } from 'react';
import { recipes, type RecipeId } from '../data/recipes';

const VALID_RECIPE_IDS = new Set<string>(recipes.map((recipe) => recipe.id));
const QUERY_PARAM = 'recipe';

function parseValidRecipeId(raw: string | null): RecipeId | null {
  if (!raw || !VALID_RECIPE_IDS.has(raw)) return null;
  return raw as RecipeId;
}

export function getInitialRecipeFromUrl(): RecipeId | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    return parseValidRecipeId(params.get(QUERY_PARAM));
  } catch {
    return null;
  }
}

function buildRecipeUrl(recipeId: RecipeId | null): string {
  const url = new URL(window.location.href);
  if (recipeId) {
    url.searchParams.set(QUERY_PARAM, recipeId);
  } else {
    url.searchParams.delete(QUERY_PARAM);
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export interface UseRecipeUrlSyncResult {
  openRecipe: (id: RecipeId) => void;
  closeRecipe: () => void;
}

export function useRecipeUrlSync(
  activeRecipe: RecipeId | null,
  setActiveRecipe: (id: RecipeId | null) => void,
): UseRecipeUrlSyncResult {
  const hasPushedRef = useRef(false);
  const activeRecipeRef = useRef<RecipeId | null>(activeRecipe);

  useEffect(() => {
    activeRecipeRef.current = activeRecipe;
  }, [activeRecipe]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      const nextId = getInitialRecipeFromUrl();
      if (!nextId) {
        hasPushedRef.current = false;
      }
      setActiveRecipe(nextId);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [setActiveRecipe]);

  const openRecipe = useCallback(
    (id: RecipeId) => {
      if (typeof window !== 'undefined') {
        const nextUrl = buildRecipeUrl(id);
        if (activeRecipeRef.current === null) {
          window.history.pushState({ recipeModal: true }, '', nextUrl);
          hasPushedRef.current = true;
        } else {
          window.history.replaceState(window.history.state, '', nextUrl);
        }
      }
      activeRecipeRef.current = id;
      setActiveRecipe(id);
    },
    [setActiveRecipe],
  );

  const closeRecipe = useCallback(() => {
    if (typeof window !== 'undefined') {
      if (hasPushedRef.current) {
        hasPushedRef.current = false;
        activeRecipeRef.current = null;
        setActiveRecipe(null);
        window.history.back();
        return;
      }
      window.history.replaceState(window.history.state, '', buildRecipeUrl(null));
    }
    activeRecipeRef.current = null;
    setActiveRecipe(null);
  }, [setActiveRecipe]);

  return { openRecipe, closeRecipe };
}
