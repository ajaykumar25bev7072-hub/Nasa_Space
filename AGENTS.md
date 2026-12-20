# AGENTS.md — Analog Site Finder (NASA Space Apps Challenge 2026)

> Note: the connected workspace folder is `D:\Nasa\.freebuff`; the app lives one level up in `D:\Nasa`. All paths below are relative to `D:\Nasa`.

## 1. Project Summary & Core Goal

**Problem:** Mission planners need Earth sites that best mimic the Moon or Mars for astronaut training, rover tests, and technology trials.

**Solution:** A production-style planetary analog mission control dashboard. It ranks 12 real analog sites by weighted scientific criteria, shows them on a world map, and produces a printable NASA technical brief dossier per site.

**Target user flow:**
1. Land on the hero (offline-safe local planet visuals) and click **Start Exploration**.
2. Switch target between Moon and Mars. The whole dashboard atmosphere shifts between lunar cyan and martian amber.
3. Pick a mission preset (Balanced Baseline, Rover Mobility & Navigation, Astrobiology & Sample Return, Human Habitat & ISRU) or tune 8 normalized weight sliders manually.
4. Search, filter (minimum match) and sort sites by Best Match or Confidence in the sidebar.
5. Select a site from the keyboard-accessible ranked list, map marker, or popup.
6. Read the dossier: score, confidence, radar chart vs the other body, criterion breakdown, strengths/challenges, Scientific Rationale, heritage and references.
7. Press **Compare Site** in the dossier to pin a baseline. Selecting another site then overlays the baseline on the radar and shows per-criterion delta badges (+12% / -5%).
8. Use **Global Reset** on the map (or Reset in the sidebar) to return to defaults. Use **Export Report** to print the active site as a NASA technical brief.

## 2. Tech Stack & Dependencies

| Area | What is used |
|---|---|
| Framework | React 19.3, plain JSX (no TypeScript) |
| Build | Vite 8.3 + `@vitejs/plugin-react` (Oxc), dev port 5199 |
| Icons | `lucide-react` |
| Styling | `src/index.css`: CSS variables, glass HUD panels with reticle corners, target-body themes, responsive breakpoints, print stylesheet |
| Animation | `framer-motion` 14 (wrapped in `MotionConfig reducedMotion="user"`), CSS keyframes, canvas starfield |
| Map | `leaflet` 1.9 + `react-leaflet` 5, Esri World Dark Gray tiles (external, only runtime network need besides Google Fonts) |
| Charts | `recharts` 3 (RadarChart with custom dark-glass tooltip) |
| Data | Static local `src/data/sites.json`. No backend, no fetch. |
| Typography | Google Fonts in `index.html`: Space Grotesk (display), Inter (UI), JetBrains Mono (telemetry). System fallbacks are defined. |
| Local media | `public/earth-surface.svg`, `public/hero-backdrop.svg` (hero works offline), `public/favicon.svg` (orbital emblem) |
| Lint | `oxlint`, 0 errors, 0 warnings |

## 3. File-by-File Map

**Entry points / config**
- `index.html` — Fonts, theme-color, meta description, custom title, favicon, `#root`.
- `src/main.jsx` — React root mount in StrictMode + global CSS.
- `package.json` — Scripts (`dev`, `build`, `lint`, `preview`); dependencies include `lucide-react`.
- `vite.config.js` — React plugin, port 5199, manual chunk splitting (react-vendor, leaflet-vendor, charts-vendor).
- `.oxlintrc.json` — React + Oxc lint rules.
- `README.md` — Project overview, scientific weighting methodology, tech stack, and setup.
- `DESIGN_SYSTEM.md` — Earlier design notes; partly superseded by this file.
- `RESEARCH.md` — Science sources, gap analysis, added criteria, confidence definition.
- `.gitignore` — Ignores `node_modules`, `dist`, logs, editor files.

**App & state**
- `src/App.jsx` — Single state owner: `target`, `weights`, `presetId`, `selectedId`, `compareId`, methodology modal, search `query`, `minScore`, `sortBy`, `resetNonce`. Computes `ranked`, `selected`, `compareSite`, `visibleSites`; handles presets, weight reset, global reset, Escape-to-close modal; lazy-loads `MapView` with a `Suspense` skeleton; wraps map and dossier in `ErrorBoundary`; passes `weights` to `DetailsPanel`.

**Components (`src/components/`)**
- `Hero.jsx` — Full-screen intro with scroll parallax, satellite eyebrow, Start Exploration button.
- `EarthGlobe.jsx` — Presentational wrapper for the CSS-spun local-SVG Earth sphere.
- `Header.jsx` — Sticky bar with Orbit brand, Moon/Mars toggle (`aria-pressed`) and target icons.
- `Sidebar.jsx` — Mission preset pills, 8 sliders showing normalized % (sum 100%), Reset, search by name/country, min-match filter, Best Match/Confidence sort, keyboard-operable ranked list (`Enter`/`Space`) with region + confidence meta, empty-filter state.
- `MapView.jsx` — Leaflet map with stable `site.id` keys and one cached `DivIcon` per site (score text/color/selected ring updated in place, no remount flicker), popups closed when selection changes elsewhere, `FlyTo` selection + reset view, floating Global Reset button, live LAT/LON cursor HUD with selected-site elevation. Lazy-loaded in `App.jsx` with an aerospace HUD skeleton fallback.
- `RadarChartPanel.jsx` — Recharts radar visualization extracted for lazy loading; receives `data`, `currentLabel`, `otherLabel`, and `hasBaseline`.
- `DetailsPanel.jsx` — Dossier: hidden print header, Compare Site pin/unpin button, compare banner, lazy-loaded Recharts radar (`RadarChartPanel.jsx`), custom tooltip, criterion breakdown with delta badges, unified suitability/challenges, rationale with live `weights`, heritage with elevation, Mission Readiness & Comms Telemetry card, print-only NASA brief formatting.
- `ScientificRationale.jsx` — Collapsible evidence block; body always in DOM (CSS toggles visibility) so it always appears in print; uses `analyzeSite(site, target, weights)`.
- `DataQualityBadge.jsx` — Confidence pill (High/Moderate/Low + %).
- `ErrorBoundary.jsx` — Class error boundary with alert fallback + Retry; remounted by parent `key` when target/site/reset changes.
- `ScrollProgress.jsx` — Fixed 3px top scroll progress bar.
- `Starfield.jsx` — 180-star canvas; static when `prefers-reduced-motion`, pauses when tab is hidden.

**Logic**
- `src/utils/scoring.js` — `CRITERIA` (label + short axis label), `SIMILARITY_THRESHOLD = 0.6`, `DEFAULT_WEIGHTS`, `MISSION_PRESETS`, `normalizeWeights`, `scoreSite`, `confidenceScore`, `scoreColor`, `confidenceColor`, `rankSites`, `formatPercent`, `evaluateSite` (shared strengths/challenges), `analyzeSite` (uses `weights`, unified thresholds).

**Data / assets**
- `src/data/sites.json` — 12 sites with `coords`, `elevation` (m), `description`, `moon`/`mars` 8-criterion scores, `dataQuality`, references, mission history, features, limitations, `sources`.
- `src/index.css` — All styling: target themes, HUD panels/reticles, presets, filters, markers/HUD, radar/tooltip, breakdown, errors, responsive (1200px, 900px, 520px), reduced motion, print.
- `public/favicon.svg`, `public/earth-surface.svg`, `public/hero-backdrop.svg`.
- Removed: `public/icons.svg` and root `screenshot-*.png` artifacts.

## 4. Data Flow & Architecture

```
sites.json ──▶ App.jsx
  state: target, weights, presetId, selectedId, compareId, query, minScore, sortBy, resetNonce
    ├─ rankSites(sites, weights, target) → normalized weights × site[target] → score, confidence
    ├─ visibleSites = rankSites filtered by query/minScore, sorted by score or confidence
    ├─ Sidebar (visibleSites, weights, presetId, filter state) ──▶ onSelect / onPresetSelect / onWeightChange / filters
    ├─ MapView (visibleSites, selected, target, onReset) ──▶ onSelect
    └─ DetailsPanel (selected, target, weights, compareSite, isBaseline)
          ├─ evaluateSite(selected, target) → strengths/challenges (same 60% threshold everywhere)
          ├─ radar: current target vs other body OR vs compareSite[target]
          └─ ScientificRationale(selected, target, weights) → analyzeSite(..., weights)
```

- External runtime loads: Esri map tiles and Google Fonts. Both have fallbacks; the hero no longer uses external images.
- Reset flow: `handleGlobalReset` clears all state and bumps `resetNonce`; MapView uses it to `setView([15, 0], 2)`.
- Compare flow: `compareId` stores the baseline site id. If the user selects the baseline itself, `compareSite` is null and the button reads "Baseline". Selecting any other site shows the comparison overlay. Clear via banner X.

## 5. Frontend & UX Notes

- **Themes:** `.app[data-target="moon"]` uses cyan `#38bdf8`; `.app[data-target="mars"]` uses amber/orange `#f97316`. Both drive `--accent`, `--accent-soft`, and `--target-glow` across header, sliders, buttons, panel borders/reticles, radar, and map HUD.
- **Fonts:** Space Grotesk display, Inter body, JetBrains Mono for telemetry (scores, percents, coordinates, HUD, badges).
- **Radar:** short axis labels (Terrain, Aridity, Thermal, Isolation, Lithology, Radiation, Regolith, Volatiles), margins added to prevent clipping, custom tooltip with current/baseline values.
- **Accessibility:** modal has dialog roles + Escape close, target toggle has `aria-pressed`, ranked rows are keyboard operable, focus-visible outlines, reduced motion support in CSS, Starfield, and Framer `MotionConfig`.
- **Print:** `@media print` hides hero/header/sidebar/map/footer and renders a white technical brief from the details panel. The print header, radar, criterion breakdown, rationale, heritage, and references are visible; interactive controls are hidden.
- **Known limits:** map tiles still need network. Modal has no focus trap. `sources` in JSON is still unused. `DESIGN_SYSTEM.md` is not updated. The largest production chunk is ~355 kB (113 kB gzip) after manual chunk splitting, and `MapView`/`RadarChartPanel` are lazy-loaded.

## 6. Verification & Next Steps

- Commands: `npx oxlint` (0 warnings, 0 errors) and `npm run build` (passes with no chunk-size warning).
- Possible next steps: lazy-load MapView/DetailsPanel to cut the bundle, add focus trap to modal, add tile-error fallback, update README/DESIGN_SYSTEM.
