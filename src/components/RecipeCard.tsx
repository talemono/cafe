import { memo } from 'react';
import type { TFunction } from 'i18next';
import type { Recipe, RecipeId } from '../data/recipes';
import type { RecipeTextKey, ViewMode } from '../types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  isActive: boolean;
  viewMode: ViewMode;
  onToggle: (id: RecipeId) => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
}

const RecipeCard = memo(({
  recipe,
  isActive,
  viewMode,
  onToggle,
  getRecipeText,
  t,
}: RecipeCardProps) => {
  const isGridExpanded = isActive && viewMode === 'grid';
  const contentId = `recipe-content-${recipe.id}`;

  return (
    <article
      className={`bg-[#fff8f0] rounded-lg shadow-md hover:shadow-xl transition-all duration-300 motion-reduce:transition-none overflow-hidden transform ${
        isGridExpanded
          ? 'col-span-2 row-span-2 scale-105 z-10 relative'
          : viewMode === 'grid'
            ? 'hover:scale-[1.02]'
            : 'hover:scale-105'
      }`}
    >
      <h2 className="w-full">
        <button
          type="button"
          onClick={() => onToggle(recipe.id)}
          aria-expanded={isActive}
          aria-controls={contentId}
          className={`w-full text-center cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] focus-visible:ring-inset ${
            isGridExpanded
              ? 'p-4 sm:p-6 pb-2 sm:pb-3'
              : viewMode === 'grid'
                ? 'p-2 sm:p-3'
                : 'p-4 sm:p-6'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex items-center justify-center ${
              isGridExpanded
                ? 'mb-4 text-4xl'
                : viewMode === 'grid'
                  ? 'mb-1 text-xl xs:text-2xl sm:text-3xl'
                  : 'mb-4 text-4xl'
            }`}
          >
            {recipe.emoji}
          </span>
          <span
            className={`block font-semibold text-[#7b4e3d] text-center ${
              isGridExpanded
                ? 'text-xl mb-2'
                : viewMode === 'grid'
                  ? 'text-xs xs:text-sm sm:text-base'
                  : 'text-xl'
            }`}
          >
            {getRecipeText(recipe.id, 'title')}
          </span>
        </button>
      </h2>

      <div
        id={contentId}
        aria-hidden={!isActive}
        className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${
          isActive ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`space-y-1 sm:space-y-2 text-[#5a3e36] ${
              isGridExpanded
                ? 'px-4 sm:px-6 pb-4 sm:pb-6 text-sm sm:text-base'
                : viewMode === 'grid'
                  ? 'px-2 sm:px-3 pb-2 sm:pb-3 text-[10px] xs:text-xs sm:text-sm'
                  : 'px-4 sm:px-6 pb-4 sm:pb-6 text-sm sm:text-base'
            }`}
          >
            <p><strong>{t('recipe.ingredients')}:</strong> {getRecipeText(recipe.id, 'ingredients')}</p>
            <p><strong>{t('recipe.coffeeGrams')}:</strong> {getRecipeText(recipe.id, 'grams')}</p>
            <p><strong>{t('recipe.proportions')}:</strong> {getRecipeText(recipe.id, 'proportions')}</p>
            <p><strong>{t('recipe.preparation')}:</strong> {getRecipeText(recipe.id, 'preparation')}</p>
            <p className="italic"><strong>{t('recipe.proTip')}:</strong> {getRecipeText(recipe.id, 'proTip')}</p>
          </div>
        </div>
      </div>
    </article>
  );
});

export default RecipeCard;
