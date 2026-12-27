import { useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react';
import {
  Check,
  Coffee,
  Lightbulb,
  Share2,
  Star,
  StickyNote,
  Sun,
  SunDim,
  Trash2,
  X,
} from 'lucide-react';
import type { Recipe, RecipeId } from '../data/recipes';
import { recipeSpecs } from '../data/recipeSpecs';
import type { RecipeTextKey, ServingMultiplier } from '../types/recipe';
import type { TFunction } from '../i18n/i18n';
import {
  formatScaledDose,
  parsePreparationSteps,
  scaleProportionText,
} from '../utils/recipeFilters';
import { MAX_NOTE_LENGTH } from '../hooks/useRecipeNotes';
import { CoffeeCupDiagram } from './CoffeeCupDiagram';
import { BrewTimer } from './BrewTimer';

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
  note: string;
  onToggleFavorite: (id: RecipeId) => void;
  onSaveNote: (id: RecipeId, value: string) => void;
  onClearNote: (id: RecipeId) => void;
  onClose: () => void;
  onTimerRunningChange?: (isRunning: boolean) => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
  titleId: string;
}

const SERVING_OPTIONS: ReadonlyArray<{ value: ServingMultiplier; labelKey: string }> = [
  { value: 1, labelKey: 'servings.one' },
  { value: 2, labelKey: 'servings.two' },
  { value: 3, labelKey: 'servings.three' },
];

type ShareStatus = 'idle' | 'copied' | 'failed';

function RecipeDetailBody({
  recipe,
  isFavorite,
  wakeLock,
  note,
  onToggleFavorite,
  onSaveNote,
  onClearNote,
  onClose,
  onTimerRunningChange,
  getRecipeText,
  t,
  titleId,
}: SharedDetailProps) {
  const [multiplier, setMultiplier] = useState<ServingMultiplier>(1);
  const [checkedSteps, setCheckedSteps] = useState<ReadonlySet<number>>(() => new Set());
  const [shareStatus, setShareStatus] = useState<ShareStatus>('idle');
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);

  const shareTimeoutRef = useRef<number | null>(null);
  const noteTextareaRef = useRef<HTMLTextAreaElement>(null);
  const shouldFocusNoteRef = useRef(false);

  const title = getRecipeText(recipe.id, 'title');
  const ingredients = getRecipeText(recipe.id, 'ingredients');
  const grams = getRecipeText(recipe.id, 'grams');
  const proportions = getRecipeText(recipe.id, 'proportions');
  const preparation = getRecipeText(recipe.id, 'preparation');
  const proTip = getRecipeText(recipe.id, 'proTip');
  const steps = parsePreparationSteps(preparation);

  const spec = recipeSpecs[recipe.id];
  const scaledDose = spec.doseGrams ? formatScaledDose(spec.doseGrams, multiplier) : null;
  const doseText = scaledDose ?? grams;
  const scaledProportions = scaleProportionText(proportions, multiplier);

  const isWakeLockOn = wakeLock.isEnabled && wakeLock.isActive;
  const wakeLockLabel = isWakeLockOn ? t('recipe.screenAwakeOn') : t('recipe.keepAwake');
  const hasAlcohol = 'hasAlcohol' in recipe && Boolean(recipe.hasAlcohol);
  const hasNoteContent = note.trim().length > 0;
  const showNoteEditor = isNoteExpanded || hasNoteContent;
  const allStepsCompleted = steps.length > 1 && checkedSteps.size === steps.length;

  useEffect(() => {
    return () => {
      if (shareTimeoutRef.current !== null) {
        window.clearTimeout(shareTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (shouldFocusNoteRef.current && showNoteEditor) {
      shouldFocusNoteRef.current = false;
      noteTextareaRef.current?.focus();
    }
  }, [showNoteEditor]);

  const scheduleShareReset = () => {
    if (shareTimeoutRef.current !== null) {
      window.clearTimeout(shareTimeoutRef.current);
    }
    shareTimeoutRef.current = window.setTimeout(() => {
      setShareStatus('idle');
      shareTimeoutRef.current = null;
    }, 2000);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `${title} — ${proportions}`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: shareText, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        // Fall through to clipboard fallback if native share fails for another reason
      }
    }

    try {
      if (!navigator.clipboard?.writeText) {
        setShareStatus('failed');
        scheduleShareReset();
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setShareStatus('copied');
      scheduleShareReset();
    } catch {
      setShareStatus('failed');
      scheduleShareReset();
    }
  };

  const toggleStep = (stepIndex: number) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepIndex)) {
        next.delete(stepIndex);
      } else {
        next.add(stepIndex);
      }
      return next;
    });
  };

  const handleExpandNote = () => {
    shouldFocusNoteRef.current = true;
    setIsNoteExpanded(true);
  };

  const handleClearNote = () => {
    onClearNote(recipe.id);
    setIsNoteExpanded(false);
  };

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

            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label={t('share.button')}
              title={t('share.button')}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full touch-manipulation select-none active:scale-[0.94] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                shareStatus === 'copied'
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'text-[#8c6d5a] dark:text-[#b89f8d] hover:bg-[#f2e8dc] dark:hover:bg-[#362822]'
              }`}
            >
              {shareStatus === 'copied' ? (
                <Check className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Share2 className="w-5 h-5" aria-hidden="true" />
              )}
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

        <div className="flex items-start justify-between gap-2">
          <h2
            id={titleId}
            className="text-xl sm:text-2xl font-bold text-[#5a3e36] dark:text-[#f4ece4] leading-tight min-w-0"
          >
            {title}
          </h2>

          <span
            role="status"
            aria-live="polite"
            className={
              shareStatus !== 'idle'
                ? `inline-flex items-center gap-1 shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    shareStatus === 'copied'
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300'
                  }`
                : 'sr-only'
            }
          >
            {shareStatus === 'copied'
              ? t('share.copied')
              : shareStatus === 'failed'
                ? t('share.failed')
                : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {doseText && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2e8dc] dark:bg-[#362822] px-3 py-1 text-xs font-medium text-[#5a3e36] dark:text-[#f4ece4] tabular-nums">
              <span aria-hidden="true">⚖️</span>
              <span>{doseText}</span>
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

        <div
          role="group"
          aria-label={t('servings.label')}
          className="inline-flex items-center rounded-full bg-[#efe5d8] dark:bg-[#362822] p-0.5 border border-[#e2d3c1] dark:border-[#4a372e] shrink-0"
        >
          {SERVING_OPTIONS.map(({ value, labelKey }) => {
            const isSelected = multiplier === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setMultiplier(value)}
                className={`min-h-[40px] min-w-[40px] px-2.5 rounded-full text-xs font-semibold tabular-nums touch-manipulation select-none transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                  isSelected
                    ? 'bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] shadow-sm'
                    : 'text-[#5a3e36] dark:text-[#d6c5b8] hover:text-[#3e2a23] dark:hover:text-[#f4ece4]'
                }`}
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      <CoffeeCupDiagram
        recipeId={recipe.id}
        recipeTitle={title}
        isHot={recipe.isHot}
        multiplier={multiplier}
        t={t}
      />

      {spec.timerStages && spec.timerStages.length > 0 ? (
        <BrewTimer
          key={recipe.id}
          recipeId={recipe.id}
          stages={spec.timerStages}
          expandedByDefault={spec.timerExpandedByDefault}
          onRunningChange={onTimerRunningChange}
          t={t}
        />
      ) : spec.steepNote ? (
        <div className="inline-flex items-center gap-2 rounded-full bg-[#f4ece2] dark:bg-[#362822] border border-[#e6d9c9] dark:border-[#4a372e] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#5a3e36] dark:text-[#f4ece4]">
          <span aria-hidden="true">⏳</span>
          <span>
            {t('timer.steepTime')}: {spec.steepNote}
          </span>
        </div>
      ) : null}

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
          <p>{scaledProportions}</p>
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a]">
              {t('recipe.preparation')}
            </h3>
            {allStepsCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                <span aria-hidden="true">☕</span>
                <span>{t('checklist.completed')}</span>
              </span>
            ) : steps.length > 1 ? (
              <span className="text-[11px] text-[#8c6d5a] dark:text-[#b89f8d]">
                {t('checklist.hint')}
              </span>
            ) : null}
          </div>

          {steps.length > 1 ? (
            <ol className="space-y-1.5 list-none">
              {steps.map((step, index) => {
                const isDone = checkedSteps.has(index);
                return (
                  <li key={`${recipe.id}-step-${index}`}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      aria-pressed={isDone}
                      aria-label={`${isDone ? t('checklist.markUndone') : t('checklist.markDone')}: ${step}`}
                      className="w-full min-h-[44px] flex items-start gap-2.5 text-left rounded-xl px-2 py-1.5 -mx-2 hover:bg-[#f4ece2]/80 dark:hover:bg-[#362822]/70 touch-manipulation active:scale-[0.99] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 mt-0.5 tabular-nums transition-colors duration-150 motion-reduce:transition-none ${
                          isDone
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-[#1c1411]'
                            : 'bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411]'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : index + 1}
                      </span>
                      <span
                        className={`flex-1 min-w-0 transition-opacity duration-150 motion-reduce:transition-none ${
                          isDone ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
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

        <section className="pt-1">
          {showNoteEditor ? (
            <div className="rounded-xl bg-[#f4ece2]/80 dark:bg-[#362822]/80 border border-[#e6d9c9] dark:border-[#4a372e] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`recipe-note-${titleId}`}
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#7b4e3d] dark:text-[#d49a6a]"
                >
                  <StickyNote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('notes.title')}</span>
                </label>
                {hasNoteContent && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    {t('notes.saved')}
                  </span>
                )}
              </div>

              <textarea
                ref={noteTextareaRef}
                id={`recipe-note-${titleId}`}
                rows={3}
                maxLength={MAX_NOTE_LENGTH}
                value={note}
                onChange={(event) => onSaveNote(recipe.id, event.target.value)}
                placeholder={t('notes.placeholder')}
                className="w-full rounded-lg bg-white dark:bg-[#2a1f1a] border border-[#ddd0c0] dark:border-[#4a372e] px-3 py-2 text-sm text-[#5a3e36] dark:text-[#f4ece4] placeholder:text-[#9c7d6b] dark:placeholder:text-[#a8907e] focus:outline-none focus:ring-2 focus:ring-[#7b4e3d] dark:focus:ring-[#d49a6a] resize-y"
              />

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#8c6d5a] dark:text-[#b89f8d] tabular-nums">
                  {note.length}/{MAX_NOTE_LENGTH}
                </span>

                {note.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearNote}
                    className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-full text-xs font-medium text-[#7b4e3d] dark:text-[#d49a6a] hover:bg-[#e9dccb] dark:hover:bg-[#46342c] touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('notes.clear')}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleExpandNote}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs sm:text-sm font-medium border border-dashed border-[#c9b39d] dark:border-[#5a4337] text-[#7b4e3d] dark:text-[#d49a6a] hover:bg-[#f4ece2] dark:hover:bg-[#362822] touch-manipulation active:scale-[0.98] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
            >
              <StickyNote className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('notes.add')}</span>
            </button>
          )}
        </section>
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
    const target = event.target as HTMLElement | null;
    if (target?.closest('textarea, input')) {
      canDragRef.current = false;
      return;
    }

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
          <RecipeDetailBody key={recipe.id} {...props} titleId={titleId} />
        </div>
      </div>
    </div>
  );
}

interface RecipeDetailPanelProps {
  recipe: Recipe | null;
  isFavorite: boolean;
  wakeLock: WakeLockControls;
  note: string;
  onToggleFavorite: (id: RecipeId) => void;
  onSaveNote: (id: RecipeId, value: string) => void;
  onClearNote: (id: RecipeId) => void;
  onClose: () => void;
  onTimerRunningChange?: (isRunning: boolean) => void;
  getRecipeText: (id: RecipeId, key: RecipeTextKey) => string;
  t: TFunction;
}

export function RecipeDetailPanel({
  recipe,
  isFavorite,
  wakeLock,
  note,
  onToggleFavorite,
  onSaveNote,
  onClearNote,
  onClose,
  onTimerRunningChange,
  getRecipeText,
  t,
}: RecipeDetailPanelProps) {
  return (
    <aside className="sticky top-[132px] max-h-[calc(100vh-156px)] overflow-y-auto rounded-2xl bg-[#fff8f0] dark:bg-[#2a1f1a] border border-[#e6d9c9] dark:border-[#3d2e26] shadow-sm p-5">
      {recipe ? (
        <RecipeDetailBody
          key={recipe.id}
          recipe={recipe}
          isFavorite={isFavorite}
          wakeLock={wakeLock}
          note={note}
          onToggleFavorite={onToggleFavorite}
          onSaveNote={onSaveNote}
          onClearNote={onClearNote}
          onClose={onClose}
          onTimerRunningChange={onTimerRunningChange}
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
