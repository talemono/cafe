import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import './i18n/i18n';
import i18n from './i18n/i18n';
import App from './App';

describe('App integration & accessibility', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('es');
  });

  it('renders recipes and toggles card expansion via accessible button', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Recetario de Café');

    const espressoButton = screen.getByRole('button', { name: /Espresso$/i });
    expect(espressoButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(espressoButton);
    expect(espressoButton).toHaveAttribute('aria-expanded', 'true');

    await user.click(espressoButton);
    expect(espressoButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports accent-insensitive search and announces empty results in an always-mounted live region', async () => {
    const user = userEvent.setup();
    render(<App />);

    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveTextContent('');

    const searchInput = screen.getByRole('searchbox', { name: /Buscar recetas/i });
    await user.type(searchInput, 'irlandes');
    expect(screen.getByRole('button', { name: /Café Irlandés/i })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'receta-que-no-existe');
    expect(statusRegion).toHaveTextContent('No se encontraron recetas');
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
