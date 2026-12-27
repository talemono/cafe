# ☕ Café Recipe Book

[![CI](https://github.com/talemono/cafe/actions/workflows/ci.yml/badge.svg)](https://github.com/talemono/cafe/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-orange.svg)](LICENSE)

A fast, cozy, mobile- and tablet-first coffee recipe book built with React, TypeScript, Tailwind CSS v4, and Vite. Browse 31 classic and specialty coffee recipes in 5 languages—online or offline as an installable Progressive Web App (PWA).

---

## Features

- **31 Coffee Recipes:** Classic espresso drinks, manual brews, iced coffees, Argentine specialties (*Submarino*, *Cortado Argentino*), and coffee cocktails—each with a unique emoji identifier.
- **Mobile & Tablet-First UX:** Opens recipes in a swipe-to-dismiss Bottom Sheet on mobile, switches to a sticky Master-Detail split view on tablet and desktop, enforces accessible `44×44px` touch targets, supports iOS/iPadOS `safe-area` insets, and offers Grid & List views (persisted in `localStorage` with safe fallbacks).
- **Scannable Recipe View:** Displays quick badges for grams, temperature, and alcohol content, an interactive **layered SVG cup diagram** across 5 vessel types (`demitasse`, `mug`, `tall-glass`, `footed-glass`, `rocks-glass`) with animated steam, garnishes, and synchronized legend, splits preparation instructions into an interactive **checkable step checklist**, highlights *Pro Tips*, and supports the **Screen Wake Lock API** while reading or running a timer.
- **Barista Toolkit (100% Client-Side):**
  - **Serving Multiplier (`1× / 2× / 3×`):** Safely scales coffee dose badges, cup diagram legend quantities, and proportion amounts without altering ratios (`1:16`), percentages, or temperatures.
  - **Multi-Stage Brew Timer:** Drift-free timestamp countdown (e.g., V60 bloom → pour) with optional Web Audio chime, mute toggle, haptic vibration feedback, and Cold Brew steep-time notes.
  - **Ratio Calculator Modal:** Bidirectional coffee/water/ratio converter with one-tap presets (`Espresso 1:2`, `Moka 1:7`, `French Press 1:15`, `V60 1:16`, `Cold Brew 1:5`) and approximate cup yield.
  - **Native Share & Personal Notes:** One-tap Web Share API with clipboard fallback and `aria-live` confirmation, plus private per-recipe notes persisted in `localStorage` with card indicator badges.
- **Instant Pre-Indexed Search:** Accent-insensitive search across titles, ingredients, preparation steps, and *Pro Tips* (e.g., `v60`, `chemex`, `cafe`, `azucar`).
- **Sticky Filter Bar, Equipment Filter & Random Picker:** Compact sticky search bar with filter chips (Favorites with count badge, Equipment popover — no espresso machine, espresso, filter, French press, moka — Surprise Me random picker, Hot/Cold, With/Without alcohol, and quick Clear) plus a live results counter.
- **Shareable URLs & Native Back Navigation:** Syncs the open recipe with `?recipe=<id>` via the History API so you can share direct links and close recipes with the browser/device Back button.
- **Espresso Dark Mode:** Warm low-light theme that respects system preference, persists in `localStorage`, updates `<meta name="theme-color">`, and matches `html`/`body` backgrounds to prevent white overscroll flashes on iOS.
- **Lightweight Multi-Language (i18n):** Custom dependency-free i18n engine that detects the browser locale (`es-AR`, `en-US`, `pt-BR`, etc.), resolves the initial language before first paint (zero flash), lazy-loads non-Spanish chunks, and runtime-caches them (`CacheFirst`) via Workbox.
- **100% Offline-First PWA + Install Prompt:** Deduplicated precached assets, dedicated Android *maskable* icon, non-intrusive install banner (`beforeinstallprompt` + iOS Safari tip), inline SVG flags, and a local inline SVG Cafecito button (no external image or font CDN dependencies).
- **Accessible by Design:** Semantic landmarks, keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`), `role="dialog"`/`aria-modal` support, `aria-live` result announcements, visible focus rings, and `prefers-reduced-motion` support.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Build & PWA | Vite 7 + `vite-plugin-pwa` (Workbox) |
| Internationalization | Lightweight custom dependency-free i18n |
| Icons | `lucide-react` + inline SVG flags & badges |
| Testing | Vitest + Testing Library (`jsdom`) — unit, integration, and i18n parity tests |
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
├── public/                    # Favicon, standard, and maskable PWA icons
└── src/
    ├── components/            # BrewTimer, CoffeeCupDiagram, Footer, InstallPwaBanner, LanguageSelector, RatioCalculatorModal, RecipeCard, RecipeDetail, RecipeFilters
    ├── data/
    │   ├── recipes.ts         # Canonical list of 31 recipe IDs & metadata
    │   └── recipeSpecs.ts     # Structured brew method, vessel, layer, dose & timer specs
    ├── hooks/                 # useFavorites, useMediaQuery, usePwaInstall, useRecipeNotes, useRecipeUrlSync, useTheme, useWakeLock
    ├── i18n/
    │   ├── i18n.ts            # Lightweight i18n module with lazy-loaded locales
    │   ├── i18n.parity.test.ts# Automated parity, spec & emoji uniqueness test across all 5 languages
    │   └── locales/           # UI strings & per-language recipe JSON files
    ├── test/setup.ts          # Vitest & Testing Library setup
    ├── types/recipe.ts        # Shared TypeScript types
    ├── utils/                 # brewAudio (Web Audio + haptics) & pure filtering/scaling helpers + unit tests
    ├── App.test.tsx           # Integration & accessibility tests
    ├── App.tsx                # Main application shell
    └── main.tsx               # Entry point (theme/i18n bootstrap + Vercel Analytics & Speed Insights)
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

1. Add the recipe metadata entry (`id`, unique `emoji`, `isHot`, optional `hasAlcohol`) to `src/data/recipes.ts`.
2. Add the matching visual and brew specification (`method`, `vessel`, `layers`, optional `doseGrams`, `hasIce`, `garnish`, `timerStages`, `steepNote`) to `src/data/recipeSpecs.ts`.
3. Add the matching key with all 6 required fields (`title`, `ingredients`, `grams`, `proportions`, `preparation`, `proTip`) to every file under `src/i18n/locales/recipes/`. Use `→` in `preparation` to separate steps—each step is automatically numbered and capitalized in the UI.
4. Run `npm test` — `i18n.parity.test.ts` automatically verifies `recipeSpecs` coverage, emoji uniqueness, and 100% parity across all 5 languages.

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

- `Content-Security-Policy` (strict policy with no inline scripts, restricted to `'self'` and Vercel Analytics/Speed Insights endpoints)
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
