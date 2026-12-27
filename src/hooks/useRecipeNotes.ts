import { useCallback, useState } from 'react';
import { recipes, type RecipeId } from '../data/recipes';

export const MAX_NOTE_LENGTH = 240;

const STORAGE_KEY = 'cafeAppNotes';
const VALID_RECIPE_IDS = new Set<string>(recipes.map((recipe) => recipe.id));

type NotesMap = Partial<Record<RecipeId, string>>;

function readStoredNotes(): NotesMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {};
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const result: NotesMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!VALID_RECIPE_IDS.has(key) || typeof value !== 'string') continue;
      const normalized = value.trim().slice(0, MAX_NOTE_LENGTH);
      if (normalized.length > 0) {
        result[key as RecipeId] = normalized;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function persistNotes(notes: NotesMap): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const sanitized: Record<string, string> = {};
    for (const [key, value] of Object.entries(notes)) {
      if (!VALID_RECIPE_IDS.has(key) || typeof value !== 'string') continue;
      const trimmed = value.trim().slice(0, MAX_NOTE_LENGTH);
      if (trimmed.length > 0) {
        sanitized[key] = trimmed;
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export interface UseRecipeNotesResult {
  getNote: (id: RecipeId) => string;
  hasNote: (id: RecipeId) => boolean;
  setNote: (id: RecipeId, value: string) => void;
  clearNote: (id: RecipeId) => void;
}

export function useRecipeNotes(): UseRecipeNotesResult {
  const [notes, setNotes] = useState<NotesMap>(readStoredNotes);

  const getNote = useCallback(
    (id: RecipeId) => notes[id] ?? '',
    [notes],
  );

  const hasNote = useCallback(
    (id: RecipeId) => Boolean(notes[id] && notes[id].trim().length > 0),
    [notes],
  );

  const setNote = useCallback((id: RecipeId, value: string) => {
    setNotes((prev) => {
      const sliced = value.slice(0, MAX_NOTE_LENGTH);
      const next: NotesMap = { ...prev };
      if (sliced.trim().length === 0) {
        delete next[id];
      } else {
        next[id] = sliced;
      }
      persistNotes(next);
      return next;
    });
  }, []);

  const clearNote = useCallback((id: RecipeId) => {
    setNotes((prev) => {
      if (!(id in prev)) return prev;
      const next: NotesMap = { ...prev };
      delete next[id];
      persistNotes(next);
      return next;
    });
  }, []);

  return {
    getNote,
    hasNote,
    setNote,
    clearNote,
  };
}
