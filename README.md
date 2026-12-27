# ☕ Café Recipe Book

[![CI](https://github.com/talemono/cafe/actions/workflows/ci.yml/badge.svg)](https://github.com/talemono/cafe/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-orange.svg)](LICENSE)

A clean, fast, and cozy coffee recipe book built with React, TypeScript, Tailwind CSS v4, and Vite. Browse 31 classic and specialty coffee recipes in 5 languages—online or offline as an installable Progressive Web App (PWA).

---

## Features

- **31 Coffee Recipes:** Classic espresso drinks, manual brews, iced coffees, Argentine specialties (*Submarino*, *Cortado Argentino*), and coffee cocktails.
- **Instant Accent-Insensitive Search:** Search by title or ingredients without worrying about diacritics (e.g., `cafe` matches `Café`, `azucar` matches `Azúcar`).
- **Sticky Single-Row Filter Chips & Favorites:** Filter by temperature (Hot / Cold), alcohol content (With / Without alcohol), and saved favorites directly from a compact horizontal chip bar.
- **Mobile & Tablet UX:** Opens recipes in a native-feeling Bottom Sheet on mobile, switches to a Master-Detail split view on tablet/desktop, supports the Screen Wake Lock API while brewing, and offers Grid & List views (persisted locally in `localStorage` with safe fallbacks).
- **Espresso Dark Mode:** Warm dark theme designed for low-light brewing with zero overscroll flicker.
- **Multi-Language (i18n):** Lightweight, dependency-free i18n that auto-detects the browser locale (`es-AR`, `en-US`, `pt-BR`, etc.) and supports 5 languages with lazy-loaded, runtime-cached bundles for faster startup.
- **Offline-First PWA:** Deduplicated precached assets, dedicated maskable Android icon, inline SVG flag icons, and a 100% offline local Cafecito SVG button (no external CDN dependencies).
- **Accessible by Design:** Semantic landmarks, keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`), ARIA attributes, `aria-live` result announcements, visible focus rings, and `prefers-reduced-motion` support.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Build & PWA | Vite 7 + `vite-plugin-pwa` (Workbox) |
| Internationalization | Lightweight custom dependency-free i18n |
| Icons | `lucide-react` + inline SVG flags |
| Testing | Vitest + Testing Library (`jsdom`) |
| Linting | ESLint 9 + `typescript-eslint` |
| Hosting & Headers | Vercel (`vercel.json`) & Netlify (`netlify.toml`) |

---

## Getting Started

### Prerequisites

- **Node.js** 20 or higher (CI runs Node 22)
- **npm**

### Installation

```bash
git clone https://github.com/talemono/cafe.git
cd cafe
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Run TypeScript project build (`tsc -b`) and bundle for production |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript typechecking without emitting files |
| `npm run lint` | Lint source files with ESLint |
| `npm test` | Run the Vitest unit, integration, and i18n parity test suite |

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, typecheck, test, build)
├── netlify.toml               # Netlify build & HTTP security/cache headers
├── vercel.json                # Vercel HTTP security/cache headers
├── public/                    # Favicon and PWA icons
└── src/
    ├── components/            # Footer, LanguageSelector, RecipeCard, RecipeFilters
    ├── data/recipes.ts        # Canonical list of 31 recipe IDs & metadata
    ├── i18n/
    │   ├── i18n.ts            # Lightweight i18n module with lazy-loaded locales
    │   ├── i18n.parity.test.ts# Automated parity test across all 5 languages
    │   └── locales/           # UI strings & per-language recipe JSON files
    ├── test/setup.ts          # Vitest & Testing Library setup
    ├── types/recipe.ts        # Shared TypeScript types
    ├── utils/                 # Pure filtering/search helpers + unit tests
    ├── App.tsx                # Main application shell
    └── main.tsx               # Entry point (+ Vercel Analytics & Speed Insights)
```

---

## Internationalization (i18n)

Spanish (`es`) is bundled eagerly as the fallback language; the remaining locales are lazy-loaded on demand and runtime-cached (`CacheFirst`) by Workbox for offline use without bloating the initial precache.

| Code | Language | Native Name |
| --- | --- | --- |
| `es` | Spanish (fallback) | Español |
| `en` | English | English |
| `pt` | Portuguese | Português |
| `ko` | Korean | 한국어 |
| `fr` | French | Français |

### Adding a New Recipe

1. Add the recipe metadata entry (`id`, `emoji`, `isHot`, optional `hasAlcohol`) to `src/data/recipes.ts`.
2. Add the matching key with all 6 required fields (`title`, `ingredients`, `grams`, `proportions`, `preparation`, `proTip`) to every file under `src/i18n/locales/recipes/`.
3. Run `npm test` — `i18n.parity.test.ts` automatically verifies 100% parity across all 5 languages.

---

## Testing & CI

Every push and pull request targeting `main` runs the GitHub Actions workflow in `.github/workflows/ci.yml` with minimal read-only permissions (`contents: read`):

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test`
5. `npm run build`

---

## Security & Deployment

Both `vercel.json` and `netlify.toml` configure strict HTTP security headers:

- `Content-Security-Policy` (restricted to `'self'`, Vercel Analytics/Speed Insights, and Cafecito button assets)
- `Strict-Transport-Security` (HSTS)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`
- `Cache-Control: no-cache` for `/sw.js`

---

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/my-change`).
3. Make your changes and run the full check suite:
   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```
4. Commit your changes and open a Pull Request against `main`.

Please make sure any UI text or recipe changes maintain parity across all 5 supported locales.

---

## License

This project is **source-available** and licensed under the **PolyForm Noncommercial License 1.0.0** — see the [LICENSE](LICENSE) file for details.

Personal, educational, and noncommercial use is permitted. **Commercial use (including SaaS or paid products) is not permitted without prior written permission from the copyright holder.**

---

## Acknowledgements

Inspired by baristas and coffee lovers everywhere. If you enjoy the project, feel free to star the repo or share your favorite recipe via a Pull Request.
