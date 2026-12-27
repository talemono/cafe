import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import type { RecipeId } from '../data/recipes';
import type { TFunction } from '../i18n/i18n';
import type { BrewTimerStage } from '../types/recipe';
import { playFinishChime, playStageChime, triggerHaptic } from '../utils/brewAudio';

export interface BrewTimerProps {
  recipeId: RecipeId;
  stages: readonly BrewTimerStage[];
  expandedByDefault?: boolean;
  onRunningChange?: (isRunning: boolean) => void;
  t: TFunction;
}

const MUTE_STORAGE_KEY = 'cafeAppTimerMuted';

function readStoredMuted(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function persistMuted(muted: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function formatClock(totalMs: number): string {
  const safeSeconds = Math.max(0, Math.ceil(totalMs / 1000));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatCompactClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function BrewTimer({
  recipeId,
  stages,
  expandedByDefault = false,
  onRunningChange,
  t,
}: BrewTimerProps) {
  const totalSeconds = useMemo(
    () => stages.reduce((sum, stage) => sum + stage.seconds, 0),
    [stages],
  );
  const firstStageMs = (stages[0]?.seconds ?? 0) * 1000;

  const [isExpanded, setIsExpanded] = useState(expandedByDefault);
  const [stageIndex, setStageIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(firstStageMs);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(readStoredMuted);
  const [trackedRecipeId, setTrackedRecipeId] = useState<RecipeId>(recipeId);

  const stageEndRef = useRef<number>(0);
  const mutedRef = useRef<boolean>(isMuted);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  if (trackedRecipeId !== recipeId) {
    setTrackedRecipeId(recipeId);
    setIsExpanded(expandedByDefault);
    setStageIndex(0);
    setRemainingMs(firstStageMs);
    setIsRunning(false);
    setIsDone(false);
  }

  useEffect(() => {
    onRunningChange?.(isRunning);
  }, [isRunning, onRunningChange]);

  useEffect(() => {
    return () => {
      onRunningChange?.(false);
    };
  }, [onRunningChange]);

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      const nextRemaining = stageEndRef.current - Date.now();
      if (nextRemaining > 0) {
        setRemainingMs(nextRemaining);
        return;
      }

      const nextStageIndex = stageIndex + 1;
      if (nextStageIndex < stages.length) {
        const nextStageMs = stages[nextStageIndex].seconds * 1000;
        stageEndRef.current = Date.now() + nextStageMs;
        setStageIndex(nextStageIndex);
        setRemainingMs(nextStageMs);
        if (!mutedRef.current) {
          playStageChime();
        }
        triggerHaptic([80]);
      } else {
        setRemainingMs(0);
        setIsRunning(false);
        setIsDone(true);
        if (!mutedRef.current) {
          playFinishChime();
        }
        triggerHaptic([140, 70, 140]);
      }
    };

    const intervalId = window.setInterval(tick, 120);
    return () => window.clearInterval(intervalId);
  }, [isRunning, stageIndex, stages]);

  const currentStage = stages[stageIndex] ?? stages[0];
  if (!currentStage) return null;

  const currentStageTotalMs = currentStage.seconds * 1000;
  const elapsedTotalMs =
    stages
      .slice(0, stageIndex)
      .reduce((sum, stage) => sum + stage.seconds * 1000, 0) +
    (currentStageTotalMs - remainingMs);
  const progress =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, isDone ? 1 : elapsedTotalMs / (totalSeconds * 1000)))
      : 0;

  const handleExpandAndStart = () => {
    setIsExpanded(true);
    setStageIndex(0);
    setRemainingMs(firstStageMs);
    setIsDone(false);
    stageEndRef.current = Date.now() + firstStageMs;
    setIsRunning(true);
  };

  const handleToggleRun = () => {
    if (isRunning) {
      setRemainingMs(Math.max(0, stageEndRef.current - Date.now()));
      setIsRunning(false);
      return;
    }

    if (isDone) {
      setStageIndex(0);
      setRemainingMs(firstStageMs);
      setIsDone(false);
      stageEndRef.current = Date.now() + firstStageMs;
      setIsRunning(true);
      return;
    }

    stageEndRef.current = Date.now() + remainingMs;
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsDone(false);
    setStageIndex(0);
    setRemainingMs(firstStageMs);
    stageEndRef.current = 0;
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      persistMuted(next);
      return next;
    });
  };

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={handleExpandAndStart}
        className="inline-flex items-center gap-2 min-h-[40px] rounded-full bg-[#f2e8dc] dark:bg-[#362822] hover:bg-[#e8dac8] dark:hover:bg-[#44332b] border border-[#e3d5c3] dark:border-[#4a372e] px-3.5 py-1.5 text-xs font-semibold text-[#5a3e36] dark:text-[#f4ece4] touch-manipulation select-none active:scale-[0.98] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
      >
        <Timer className="w-3.5 h-3.5 text-[#7b4e3d] dark:text-[#d49a6a]" aria-hidden="true" />
        <span className="tabular-nums">{t('timer.openChip', { time: formatCompactClock(totalSeconds) })}</span>
        <span aria-hidden="true" className="opacity-50">·</span>
        <span>{t('timer.start')}</span>
      </button>
    );
  }

  const stageLabel = t(`timer.stages.${currentStage.labelKey}`);
  const hasStarted = isRunning || isDone || stageIndex > 0 || remainingMs < firstStageMs;
  const primaryLabel = isRunning
    ? t('timer.pause')
    : isDone
      ? t('timer.start')
      : hasStarted
        ? t('timer.resume')
        : t('timer.start');

  return (
    <section
      aria-label={t('timer.title')}
      className="rounded-2xl bg-[#f4ece2]/80 dark:bg-[#221814] border border-[#e6d9c9] dark:border-[#3d2e26] p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Timer className="w-4 h-4 text-[#7b4e3d] dark:text-[#d49a6a] shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8c6d5a] dark:text-[#b89f8d] truncate">
            {t('timer.title')}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8dccb] dark:bg-[#362822] px-2.5 py-0.5 text-[11px] font-semibold text-[#5a3e36] dark:text-[#f4ece4] shrink-0">
          {stages.length > 1 && (
            <span className="tabular-nums">
              {t('timer.stageProgress', { current: stageIndex + 1, total: stages.length })} ·
            </span>
          )}
          <span>{stageLabel}</span>
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div
            aria-live="off"
            className="text-3xl font-bold tabular-nums tracking-tight text-[#5a3e36] dark:text-[#f4ece4] leading-none"
          >
            {formatClock(remainingMs)}
          </div>
          {isDone && (
            <p
              aria-live="polite"
              className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
            >
              {t('timer.done')}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleToggleRun}
            aria-label={primaryLabel}
            title={primaryLabel}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#7b4e3d] dark:bg-[#d49a6a] text-white dark:text-[#1c1411] hover:bg-[#6a4132] dark:hover:bg-[#dfaa7e] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
          >
            {isRunning ? (
              <Pause className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 translate-x-[1px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label={t('timer.reset')}
            title={t('timer.reset')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#7b4e3d] dark:text-[#d6c5b8] hover:bg-[#e8dccb] dark:hover:bg-[#362822] touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? t('timer.unmute') : t('timer.mute')}
            title={isMuted ? t('timer.unmute') : t('timer.mute')}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full touch-manipulation select-none active:scale-[0.95] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
              isMuted
                ? 'text-[#8c6d5a] dark:text-[#b89f8d] hover:bg-[#e8dccb] dark:hover:bg-[#362822]'
                : 'text-[#7b4e3d] dark:text-[#d49a6a] hover:bg-[#e8dccb] dark:hover:bg-[#362822]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-[#e3d5c3] dark:bg-[#362822] overflow-hidden">
        <div
          className={`h-full w-full origin-left rounded-full transition-transform duration-150 motion-reduce:transition-none ${
            isDone
              ? 'bg-emerald-600 dark:bg-emerald-400'
              : 'bg-[#7b4e3d] dark:bg-[#d49a6a]'
          }`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </section>
  );
}
