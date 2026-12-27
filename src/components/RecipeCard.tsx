import { memo } from 'react';
import { Star, StickyNote } from 'lucide-react';
import type { TFunction } from '../i18n/i18n';
import type { Recipe, RecipeId } from '../data/recipes';
import type { RecipeTextKey, ViewMode } from '../types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  isActive: boolean;
  isFavorite: boolean;
  hasNote?: boolean;
  viewMode: ViewMode;
  onSelect: (id: RecipeId) => void;
  onToggleFavorite: (id: RecipeId) => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
}

const RecipeCard = memo(({
  recipe,
  isActive,
  isFavorite,
  hasNote = false,
  viewMode,
  onSelect,
  onToggleFavorite,
  getRecipeText,
  t,
}: RecipeCardProps) => {
  const title = getRecipeText(recipe.id, 'title');
  const grams = getRecipeText(recipe.id, 'grams');
  const isGrid = viewMode === 'grid';
  const hasAlcohol = 'hasAlcohol' in recipe && Boolean(recipe.hasAlcohol);

  return (
    <article
      className={`relative rounded-xl bg-[#fff8f0] dark:bg-[#2a1f1a] border select-none transition-[background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none ${
        isActive
          ? 'border-[#7b4e3d] dark:border-[#d49a6a] ring-2 ring-[#7b4e3d] dark:ring-[#d49a6a] shadow-md'
          : 'border-[#e6d9c9] dark:border-[#3d2e26] shadow-sm hover:border-[#cbb59f] dark:hover:border-[#5a4337] hover:shadow-md'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(recipe.id)}
        aria-pressed={isActive}
        className={`w-full h-full rounded-xl cursor-pointer touch-manipulation active:scale-[0.97] transition-transform duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
          isGrid
            ? 'flex flex-col items-start text-left p-3 pt-2.5 min-h-[116px]'
            : 'flex items-center gap-3.5 text-left p-3 pr-14 min-h-[72px]'
        }`}
      >
        <span
          aria-hidden="true"
          className={
            isGrid
              ? 'flex items-center min-h-[36px] pr-11 whitespace-nowrap text-xl sm:text-2xl leading-none mb-2'
              : 'flex items-center justify-center min-w-[44px] h-11 shrink-0 whitespace-nowrap text-2xl sm:text-3xl leading-none'
          }
        >
          {recipe.emoji}
        </span>

        <span className={`flex flex-col min-w-0 ${isGrid ? 'w-full mt-auto' : 'flex-1'}`}>
          <span
            className={`font-semibold text-[#5a3e36] dark:text-[#f4ece4] leading-snug ${
              isGrid ? 'text-sm sm:text-[15px] mb-1.5 line-clamp-2' : 'text-base mb-1 truncate'
            }`}
          >
            {title}
          </span>
          {' '}
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] sm:text-xs font-medium text-[#7b4e3d] dark:text-[#d6c5b8]">
            {grams && (
              <span className="truncate max-w-full rounded bg-[#f2e8dc] dark:bg-[#362822] px-1.5 py-0.5 leading-tight">
                {grams}
              </span>
            )}
            <span
              aria-hidden="true"
              className="inline-flex items-center leading-none"
            >
              {recipe.isHot ? '🔥' : '❄️'}
            </span>
            {hasAlcohol && (
              <span
                aria-hidden="true"
                className="inline-flex items-center leading-none"
              >
                🍸
              </span>
            )}
            {hasNote && (
              <span
                role="img"
                aria-label={t('notes.hasNote')}
                title={t('notes.hasNote')}
                className="inline-flex items-center leading-none text-[#b07a4f] dark:text-[#d49a6a]"
              >
                <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onToggleFavorite(recipe.id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? t('recipe.removeFavorite') : t('recipe.addFavorite')}
        title={isFavorite ? t('recipe.removeFavorite') : t('recipe.addFavorite')}
        className={`absolute right-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full touch-manipulation select-none active:scale-[0.94] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] hover:bg-[#f2e8dc] dark:hover:bg-[#362822] ${
          isGrid ? 'top-1' : 'top-1/2 -translate-y-1/2'
        }`}
      >
        <Star
          aria-hidden="true"
          className={`w-5 h-5 transition-colors duration-150 motion-reduce:transition-none ${
            isFavorite
              ? 'fill-current text-amber-500 dark:text-amber-400'
              : 'text-[#a38470] dark:text-[#a8907e]'
          }`}
        />
      </button>
    </article>
  );
});

export default RecipeCard;
