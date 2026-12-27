import { useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react';
import { Coffee, Lightbulb, Star, Sun, SunDim, X } from 'lucide-react';
import type { Recipe, RecipeId } from '../data/recipes';
import type { RecipeTextKey } from '../types/recipe';
import type { TFunction } from '../i18n/i18n';
import { parsePreparationSteps } from '../utils/recipeFilters';

export interface WakeLockControls {
  isSupported: boolean;
  isActive: boolean;
  isEnabled: boolean;
  toggleEnabled: () => void;
}

interface SharedDetailProps {
  recipe: Recipe;
  isFavorite: boolean;
  wakeLock: WakeLockControls;
  onToggleFavorite: (id: RecipeId) => void;
  onClose: () => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
  titleId: string;
}

function RecipeDetailBody({
  recipe,
  isFavorite,
  wakeLock,
  onToggleFavorite,
  onClose,
  getRecipeText,
  t,
  titleId,
}: SharedDetailProps) {
  const title = getRecipeText(recipe.id, 'title');
  const ingredients = getRecipeText(recipe.id, 'ingredients');
  const grams = getRecipeText(recipe.id, 'grams');
  const proportions = getRecipeText(recipe.id, 'proportions');
  const preparation = getRecipeText(recipe.id, 'preparation');
  const proTip = getRecipeText(recipe.id, 'proTip');
  const steps = parsePreparationSteps(preparation);

  const isWakeLockOn = wakeLock.isEnabled && wakeLock.isActive;
  const wakeLockLabel = isWakeLockOn ? t('recipe.screenAwakeOn') : t('recipe.keepAwake');
  const hasAlcohol = 'hasAlcohol' in recipe && Boolean(recipe.hasAlcohol);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <span aria-hidden="true" className="text-4xl leading-none whitespace-nowrap shrink-0 mt-0.5">
            {recipe.emoji}
          </span>

          <div className="flex items-center gap-0.5 shrink-0 -mr-1.5 -mt-1">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? t('recipe.removeFavorite') : t('recipe.addFavorite')}
              title={isFavorite ? t('recipe.removeFavorite') : t('recipe.addFavorite')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full touch-manipulation select-none active:scale-[0.94] hover:bg-[#f2e8dc] dark:hover:bg-[#362822] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
            >
              <Star
                aria-hidden="true"
                className={`w-5 h-5 ${
                  isFavorite
                    ? 'fill-current text-amber-500 dark:text-amber-400'
                    : 'text-[#8c6d5a] dark:text-[#b89f8d]'
                }`}
              />
            </button>

            {wakeLock.isSupported && (
              <button
                type="button"
                onClick={wakeLock.toggleEnabled}
                aria-pressed={isWakeLockOn}
                aria-label={wakeLockLabel}
                title={wakeLockLabel}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full touch-manipulation select-none active:scale-[0.94] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                  isWakeLockOn
                    ? 'text-[#b07a4f] dark:text-[#d49a6a] bg-[#f2e8dc] dark:bg-[#362822]'
                    : 'text-[#8c6d5a] dark:text-[#b89f8d] hover:bg-[#f2e8dc] dark:hover:bg-[#362822]'
                }`}
              >
                {isWakeLockOn ? (
                  <Sun className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <SunDim className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={t('recipe.close')}
              title={t('recipe.close')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#7b4e3d] dark:text-[#d6c5b8] touch-manipulation select-none active:scale-[0.94] hover:bg-[#f2e8dc] dark:hover:bg-[#362822] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h2
          id={titleId}
          className="text-xl sm:text-2xl font-bold text-[#5a3e36] dark:text-[#f4ece4] leading-tight"
        >
          {title}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {grams && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2e8dc] dark:bg-[#362822] px-3 py-1 text-xs font-medium text-[#5a3e36] dark:text-[#f4ece4]">
            <span aria-hidden="true">⚖️</span>
            <span>{grams}</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2e8dc] dark:bg-[#362822] px-3 py-1 text-xs font-medium text-[#5a3e36] dark:text-[#f4ece4]">
          <span aria-hidden="true">{recipe.isHot ? '🔥' : '❄️'}</span>
          <span>{recipe.isHot ? t('recipe.hotBadge') : t('recipe.coldBadge')}</span>
        </span>
        {hasAlcohol && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2e8dc] dark:bg-[#362822] px-3 py-1 text-xs font-medium text-[#5a3e36] dark:text-[#f4ece4]">
            <span aria-hidden="true">🍸</span>
            <span>{t('recipe.alcoholBadge')}</span>
          </span>
        )}
      </div>

      <div className="space-y-3.5 text-sm sm:text-[15px] text-[#5a3e36] dark:text-[#d6c5b8] leading-relaxed">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a] mb-1">
            {t('recipe.ingredients')}
          </h3>
          <p>{ingredients}</p>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a] mb-1">
            {t('recipe.proportions')}
          </h3>
          <p>{proportions}</p>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a] mb-2">
            {t('recipe.preparation')}
          </h3>
          {steps.length > 1 ? (
            <ol className="space-y-2.5 list-none">
              {steps.map((step, index) => (
                <li key={`${recipe.id}-step-${index}`} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] text-xs font-bold shrink-0 mt-0.5 tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span className="flex-1 min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p>{steps[0] ?? preparation}</p>
          )}
        </section>

        {proTip && (
          <aside className="rounded-r-xl border-l-4 border-[#7b4e3d] dark:border-[#d49a6a] bg-[#f4ece2] dark:bg-[#362822] p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a] mb-1">
              <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('recipe.proTip')}</span>
            </p>
            <p className="italic text-[#5a3e36] dark:text-[#f4ece4]">{proTip}</p>
          </aside>
        )}
      </div>
    </div>
  );
}

type RecipeDetailSheetProps = Omit<SharedDetailProps, 'titleId'>;

export function RecipeDetailSheet(props: RecipeDetailSheetProps) {
  const { onClose, recipe } = props;
  const titleId = `recipe-sheet-title-${recipe.id}`;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);
  const canDragRef = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
    canDragRef.current = scrollTop <= 0;
    touchStartYRef.current = event.touches[0]?.clientY ?? null;
    setIsDragging(false);
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!canDragRef.current || touchStartYRef.current === null) {
      return;
    }

    const currentY = event.touches[0]?.clientY ?? touchStartYRef.current;
    const deltaY = currentY - touchStartYRef.current;

    if (deltaY > 0) {
      setIsDragging(true);
      setDragOffset(deltaY);
    } else {
      setDragOffset(0);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset > 80) {
      setIsDragging(false);
      setDragOffset(0);
      touchStartYRef.current = null;
      onClose();
      return;
    }

    setIsDragging(false);
    setDragOffset(0);
    touchStartYRef.current = null;
    canDragRef.current = false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-200 motion-reduce:transition-none"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{
          transform: dragOffset > 0 ? `translateY(${dragOffset}px)` : undefined,
        }}
        className={`relative z-10 w-full max-w-lg max-h-[88dvh] flex flex-col rounded-t-3xl bg-[#fff8f0] dark:bg-[#2a1f1a] border-t border-[#e6d9c9] dark:border-[#4a372e] shadow-2xl animate-sheet-up pb-safe ${
          isDragging ? '' : 'transition-transform duration-200 motion-reduce:transition-none'
        }`}
      >
        <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-[#d4c2ae] dark:bg-[#5a4337]" />
        </div>

        <div
          ref={scrollContainerRef}
          className="overflow-y-auto overscroll-contain px-5 pt-2 pb-4"
        >
          <RecipeDetailBody {...props} titleId={titleId} />
        </div>
      </div>
    </div>
  );
}

interface RecipeDetailPanelProps {
  recipe: Recipe | null;
  isFavorite: boolean;
  wakeLock: WakeLockControls;
  onToggleFavorite: (id: RecipeId) => void;
  onClose: () => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
}

export function RecipeDetailPanel({
  recipe,
  isFavorite,
  wakeLock,
  onToggleFavorite,
  onClose,
  getRecipeText,
  t,
}: RecipeDetailPanelProps) {
  return (
    <aside className="sticky top-[132px] max-h-[calc(100vh-156px)] overflow-y-auto rounded-2xl bg-[#fff8f0] dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#3d2e26] shadow-sm p-5">
      {recipe ? (
        <RecipeDetailBody
          recipe={recipe}
          isFavorite={isFavorite}
          wakeLock={wakeLock}
          onToggleFavorite={onToggleFavorite}
          onClose={onClose}
          getRecipeText={getRecipeText}
          t={t}
          titleId={`recipe-panel-title-${recipe.id}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-12 px-4">
          <div className="w-14 h-14 rounded-full bg-[#f2e8dc] dark:bg-[#362822] flex items-center justify-center mb-4">
            <Coffee className="w-7 h-7 text-[#7b4e3d] dark:text-[#d49a6a]" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#5a3e36] dark:text-[#f4ece4] mb-1.5">
            {t('recipe.selectPromptTitle')}
          </h2>
          <p className="text-sm text-[#7b4e3d]/85 dark:text-[#d6c5b8]/85 max-w-[260px]">
            {t('recipe.selectPromptBody')}
          </p>
        </div>
      )}
    </aside>
  );
}
