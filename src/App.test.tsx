import { beforeEach, describe, expect, it } from 'vitest';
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
});
