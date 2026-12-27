import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { i18n, initI18n } from './i18n/i18n';
import App from './App';

describe('App integration & accessibility', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    window.history.replaceState({}, '', '/');
    await initI18n();
    await i18n.changeLanguage('es');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('opens and closes a recipe in the mobile bottom sheet dialog and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Recetario de Café');

    const espressoButton = screen.getByRole('button', { name: /^Espresso\s+7-9g$/i });
    expect(espressoButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(espressoButton);
    expect(espressoButton).toHaveAttribute('aria-pressed', 'true');

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('heading', { level: 2, name: /Espresso/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(espressoButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('syncs ?recipe=cremaet from URL and closes on popstate', async () => {
    window.history.replaceState({}, '', '/?recipe=cremaet');
    render(<App />);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { level: 2, name: /Cremaet/i })).toBeInTheDocument();

    act(() => {
      window.history.replaceState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('supports accent-insensitive search, method search (v60), and Clear filters on empty results', async () => {
    const user = userEvent.setup();
    render(<App />);

    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveTextContent('');

    const searchInput = screen.getByRole('searchbox', { name: /Buscar recetas/i });
    await user.type(searchInput, 'irlandes');
    expect(screen.getByRole('button', { name: /Café Irlandés/i })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'v60');
    expect(screen.getByRole('button', { name: /Filtrado Manual/i })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'receta-que-no-existe');
    expect(statusRegion).toHaveTextContent('No se encontraron recetas');

    const clearButtons = screen.getAllByRole('button', { name: /Limpiar/i });
    await user.click(clearButtons[clearButtons.length - 1]);
    expect(searchInput).toHaveValue('');
    expect(screen.getByRole('button', { name: /^Espresso\s+7-9g$/i })).toBeInTheDocument();
  });

  it('toggles favorites, persists them in localStorage, and filters by Favorites chip', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const espressoArticle = screen.getByRole('button', { name: /^Espresso\s+7-9g$/i }).closest('article');
    expect(espressoArticle).not.toBeNull();

    const favButton = within(espressoArticle!).getByRole('button', { name: /Agregar a favoritos/i });
    await user.click(favButton);

    expect(within(espressoArticle!).getByRole('button', { name: /Quitar de favoritos/i })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('cafeAppFavorites') || '[]')).toContain('espresso');

    const favChip = screen.getByRole('button', { name: /^Favoritos/i });
    await user.click(favChip);
    expect(favChip).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^Espresso\s+7-9g$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cremaet/i })).not.toBeInTheDocument();

    unmount();
    render(<App />);
    const persistedArticle = screen.getByRole('button', { name: /^Espresso\s+7-9g$/i }).closest('article');
    expect(within(persistedArticle!).getByRole('button', { name: /Quitar de favoritos/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles Espresso dark mode class on documentElement', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);

    const themeButton = screen.getByRole('button', { name: /Activar modo oscuro/i });
    await user.click(themeButton);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const lightButton = screen.getByRole('button', { name: /Activar modo claro/i });
    await user.click(lightButton);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('lazy-loads French on language switch, updates document lang/title, and closes selector on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const selectorButton = screen.getByRole('button', { name: /Seleccionar idioma/i });
    await user.click(selectorButton);
    expect(selectorButton).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(selectorButton).toHaveAttribute('aria-expanded', 'false');
    expect(selectorButton).toHaveFocus();

    await user.click(selectorButton);
    await user.click(screen.getByRole('button', { name: 'Français' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Livre de Recettes de Café');
    });
    expect(document.documentElement.lang).toBe('fr');
    expect(document.title).toBe('Livre de Recettes de Café');
  });

  it('renders the SVG cup diagram with legend and scales dose & proportions across 1×/2×/3×', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Espresso\s+7-9g$/i }));
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByRole('img', { name: /Capas de Espresso/i })).toBeInTheDocument();
    expect(within(dialog).getByText('Capas en taza')).toBeInTheDocument();
    expect(within(dialog).getByText('7-9g')).toBeInTheDocument();
    expect(within(dialog).getByText('7-9g de café / 25-30ml de agua')).toBeInTheDocument();

    const servingsGroup = within(dialog).getByRole('group', { name: /Porciones/i });
    const twoXButton = within(servingsGroup).getByRole('button', { name: '2×' });
    const threeXButton = within(servingsGroup).getByRole('button', { name: '3×' });

    await user.click(twoXButton);
    expect(twoXButton).toHaveAttribute('aria-pressed', 'true');
    expect(within(dialog).getByText('14-18g')).toBeInTheDocument();
    expect(within(dialog).getByText('14-18g de café / 50-60ml de agua')).toBeInTheDocument();

    await user.click(threeXButton);
    expect(threeXButton).toHaveAttribute('aria-pressed', 'true');
    expect(within(dialog).getByText('21-27g')).toBeInTheDocument();
    expect(within(dialog).getByText('21-27g de café / 75-90ml de agua')).toBeInTheDocument();
  });

  it('toggles preparation checklist steps and displays completed badge when all steps are checked', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Cappuccino/i }));
    const dialog = screen.getByRole('dialog');

    const stepButtons = within(dialog).getAllByRole('button', { name: /Marcar paso como completado/i });
    expect(stepButtons.length).toBeGreaterThan(1);

    for (const stepBtn of stepButtons) {
      expect(stepBtn).toHaveAttribute('aria-pressed', 'false');
      await user.click(stepBtn);
      expect(stepBtn).toHaveAttribute('aria-pressed', 'true');
    }

    expect(within(dialog).getByText('Completados')).toBeInTheDocument();
  });

  it('expands, starts, pauses, and resets the brew timer', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Cappuccino/i }));
    const dialog = screen.getByRole('dialog');

    const openChip = within(dialog).getByRole('button', { name: /Temporizador 0:28/i });
    await user.click(openChip);

    const pauseBtn = within(dialog).getByRole('button', { name: 'Pausar' });
    expect(pauseBtn).toBeInTheDocument();

    await user.click(pauseBtn);
    expect(within(dialog).getByRole('button', { name: /^(Iniciar|Reanudar)$/i })).toBeInTheDocument();

    const resetBtn = within(dialog).getByRole('button', { name: 'Reiniciar' });
    await user.click(resetBtn);
    expect(within(dialog).getByText('00:28')).toBeInTheDocument();
  });

  it('copies recipe URL via clipboard fallback and announces copied status', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const originalShare = navigator.share;
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    try {
      window.history.replaceState({}, '', '/?recipe=espresso');
      render(<App />);
      const dialog = screen.getByRole('dialog');

      await user.click(within(dialog).getByRole('button', { name: 'Compartir' }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith(window.location.href);
      });
      expect(within(dialog).getByRole('status')).toHaveTextContent('Enlace copiado');
    } finally {
      Object.defineProperty(navigator, 'share', {
        value: originalShare,
        configurable: true,
      });
    }
  });

  it('saves personal notes to localStorage and displays note indicator on recipe card', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: /^Espresso\s+7-9g$/i }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: /Agregar nota/i }));
    const textarea = within(dialog).getByRole('textbox', { name: /Mis notas/i });
    await user.type(textarea, 'Molienda 14');

    expect(JSON.parse(localStorage.getItem('cafeAppNotes') || '{}')).toEqual({
      espresso: 'Molienda 14',
    });
    expect(within(dialog).getByText('Guardada')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    unmount();

    render(<App />);
    const espressoArticle = screen.getByRole('button', { name: /^Espresso\s+7-9g/i }).closest('article');
    expect(espressoArticle).not.toBeNull();
    expect(within(espressoArticle!).getByRole('img', { name: 'Tiene nota' })).toBeInTheDocument();
  });

  it('opens equipment filter popover, filters no-espresso recipes, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const equipmentTrigger = screen.getByRole('button', { name: /Método/i });
    await user.click(equipmentTrigger);
    expect(equipmentTrigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(equipmentTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(equipmentTrigger).toHaveFocus();

    await user.click(equipmentTrigger);
    const menu = screen.getByRole('group', { name: /Método/i });
    await user.click(within(menu).getByRole('button', { name: 'Sin espresso' }));

    expect(equipmentTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: /Filtrado Manual/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Espresso\s+7-9g$/i })).not.toBeInTheDocument();
  });

  it('picks a random recipe from the filtered list when pressing Sorprendeme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Elegir una receta al azar/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('opens ratio calculator modal, switches preset, recalculates water, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Calculadora' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { level: 2, name: /Calculadora de proporción/i })).toBeInTheDocument();

    const waterInput = within(dialog).getByRole('spinbutton', { name: /^Agua \(ml\)$/i });
    expect(waterInput).toHaveValue(240);

    await user.click(within(dialog).getByRole('button', { name: 'Espresso' }));
    expect(waterInput).toHaveValue(36);

    await user.click(within(dialog).getByRole('button', { name: /Café \(g\) \+/i }));
    expect(waterInput).toHaveValue(38);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
