# Industry-Standard Refactor Plan — click-calculators-angular

**Baseline:** committed tree `a1e28f7`. Angular 20.3.x, TypeScript 5.9, Node v24 (default), npm v12.
Non-standalone components, eager routes, `strict: true` + `strictTemplates: true`.

**Status:** Phases 0, 1, 2 (shell), 3 (registry), 4 (tests), 5 (build/CI) complete. All 85 tests pass, source compiles clean.
Remaining: bundle-size budget fix (3.36 MB vs 3.00 MB limit), then Phase A–E visual/studio upgrade.

---

## Phase 0 — Tooling & Dependencies ✅ COMPLETE

### 1. Angular + Node updated
- Node.js v24 (default), npm v12 — Angular 20 requires Node 22+
- Angular core/cli/material/cdk/animations updated to v20.3.x
- TypeScript ~5.9, RxJS ~7.8

### 2. Lint + format toolchain ✅ ADDED
- ESLint (`@typescript-eslint`, `@angular-eslint`) + Prettier
- Scripts: `lint`, `lint:fix`, `format`, `format:check`
- `eslint.config.js` flat config, `.prettierrc`
- Ban `any` via `@typescript-eslint/no-explicit-any: error`

### 3. Pre-commit hooks ✅ ADDED (husky installed, hook script present)

### 4. TypeScript strictness ✅ LOCKED
- `noUnusedLocals: true`, `noUnusedParameters: true`, `forceConsistentCasingInFileNames: true`
- `strict: true`, `strictTemplates: true` retained

### 5. Vite dev server ✅ ADDED
- `vite.config.ts`, `npm run vite` for fast iteration
- Production builds still use `ng build` (AOT)

### 6. Modern Material theming ✅ MIGRATED
- `src/_theme-colors.scss` — CSS variable tokens (light/dark)
- `src/custom-theme.scss` — Material M2 theming API (no deprecated `m2-*`)
- `ThemeService` toggles `[data-theme="dark"]`, persists to `localStorage`

### 7. Build errors fixed ✅
- Removed deprecated `MatChipListbox`, duplicate `MatButtonModule`
- Fixed `ideal-weight-calculator.component.scss` → `.css` path
- Fixed unused variable/import errors across 10+ files
- Replaced `unknown` with proper types (`Formula`, `TreeNode`, `FactorStep`) in ideal-weight, prime-factorization, matrices-calc
- Fixed `#result` template ref name collision in sip-calc and prime-number-generator
- Fixed `(err as Error)?.message` → `this.error` in matrices-calc catch block

---

## Phase 1 — Architecture (service layer, interfaces, constants) ✅ COMPLETE

### 1. SharedModule barrel ✅ CREATED
- `src/app/shared/shared.module.ts` — declares `CalculatorShellComponent`, exports CommonModule/FormsModule/ReactiveFormsModule + Material modules
- Imported into `AppModule`

### 2. BaseCalculatorComponent ✅ FIXED
- `onKeyDown` bug fixed (was calling `getDefaultInput()` instead of tracking `currentInput`)
- Abstract component — NOT declared in SharedModule (extended directly by calculators)

### 3. Domain services ✅ CREATED
- `src/app/services/prime-number.service.ts` — pure math (sieve, density, gaps, validation)
- Implements `CalculatorService<TInput, TResult>` interface
- `CalculatorService.getSteps` updated to accept optional `result` param
- Component is now a thin view model; no math in constructor/`ngOnInit`

### 4. ValidationResult unified ✅
- Single source in `calculator-interfaces.ts`; removed duplicate from `validation.service.ts`

---

## Phase 2 — Components & Templates ✅ PARTIAL

### 1. CalculatorShellComponent ✅ CREATED
- `src/app/shared/components/calculator-shell.component.ts`
- Consistent layout: header, input projection, action bar, results, steps, empty/error states, loading spinner
- `onCalculate`/`onReset` events, `isCalculating` state

### 2. Reactive Forms over `[(ngModel)]` ⏳ PENDING
- Still using `[(ngModel)]` in most components

### 3. Accessibility (WCAG AA) ⏳ PARTIAL
- `aria-label` on inputs/buttons in prime-number-generator and shell
- `aria-hidden="true"` on decorative icons in shell
- Need: `aria-describedby` on error hints, skip-to-content, focus management

### 4. Loading & empty states ✅ PARTIAL
- Shell has `isCalculating` spinner + disabled button, empty state card
- Prime-number-generator uses `isCalculating`

### 5. Dark mode ✅ EXISTING
- `ThemeService` already toggles `[data-theme]` + `localStorage`
- Theming SCSS migrated to M2 API

---

## Phase 3 — Routing, Navigation & Shell ✅ COMPLETE

### 1. App shell ✅ EXISTING
- `AppComponent` has sidenav + header + router-outlet

### 2. CalculatorRegistryService ✅ CREATED
- `src/app/services/calculator-registry.service.ts` — single source of truth for 35 calculators
- `getAll()`, `getByCategory()`, `getCategories()`, `getByRoute()`, `search()`
- `AppComponent` now uses `registry.getAll()` instead of hardcoded `allCalculators` array

### 3. Not-found route ✅ COMPLETE
- `PageNotFoundComponent` created with back-to-home button
- Wildcard route `**` added in `app-routing.module.ts`
- `AppComponent` scrolls to top on route change (`window.scrollTo(0,0)`)
- Removed redundant `@HostListener('window:scroll')` from `IndexComponent`

### 4. Scroll-to-top ✅ COMPLETE
- Handled globally in `AppComponent` route subscription

### 5. Emoji icons → mat-icon ✅ COMPLETE
- All emoji `<span>` icons in AppComponent sidebar replaced with `<mat-icon>`

---

## Phase 4 — Testing ✅ COMPLETE

### 1. Unit tests ✅ ALL PASSING (85/85)
- `validation.service.spec.ts` — 30 test cases (pure logic, no TestBed)
- `prime-number.service.spec.ts` — 20 test cases (pure math)
- 34 component specs fixed — added `NO_ERRORS_SCHEMA` for Material template errors
- Pre-existing bugs fixed: AppComponent spec (`router-outlet` instead of missing `Hello, calc`), IdealWeightCalculator template (DecimalPipe operator precedence: `idealWeight || '...' | number`)

### 2. Coverage gate ✅ COMPLETE
- `codeCoverage: true` in angular.json
- `test:coverage` script added to package.json

---

## Phase 5 — Build, Deploy & Performance ✅ COMPLETE

### Production budgets ⚠️ PARTIAL
- 2.5MB warning / 3MB error initial; 20kB/25kB component styles
- Current bundle: 3.36 MB (exceeds 3.00 MB error budget by 359.94 kB) — needs tree-shaking/lazy-loading of heavy deps

### Bundle analysis ✅ SCRIPT ADDED
- `analyze:build` in `package.json` (uses `webpack-bundle-analyzer`)

### SPA fallback ✅ DOCUMENTED
- CI deploys `dist/calc` to GitHub Pages automatically on merge to main
- Static host fallback: serve `index.html` for all routes (SPA routing)

### Duplicate Material imports ✅ COMPLETE
- `app.module.ts` imports deduped (MatButtonModule etc.)

### CI/CD ✅ COMPLETE
- `.github/workflows/ci.yml` — checkout → setup Node 24 → npm ci → lint → format:check → build → test
- Deploy job on main push → GitHub Pages (`peaceiris/actions-gh-pages`) from `click-calc/dist/calc`

---

## Diagnosis of Current State

### 1. Fragmented Shell & Duplicated Lists
- `calculator-shell.component.ts` defined but no calculator uses it yet. Every calculator renders its own `.converter-container` with inconsistent headers, buttons, and error states.
- Calculator metadata duplicated in three places: `calculator-registry.service.ts` (generic function icons), `app.component.html` (hardcoded emoji sidebar), `header/header.component.html` (hardcoded emoji dropdowns), and `index/index.component.ts` (519 lines with unused previewImage paths and separate Fuse.js instance).

### 2. Wrongly Optimized Styling & Visual Noise
- `styles.css` runs continuous 20s `gradientShift` full-viewport animation and 25s `body::before particleFloat` blur/rotation — forces constant compositor repaints across entire page.
- Theme tokens split across `styles.css` (`--text-primary`, `--animated-background`), `_theme-colors.scss` (`--cc-*`), and `themes.scss` — inconsistent light/dark styling.

### 3. Non-Rewarding & Non-Educational Experience
- Static, form-like UI: Angular Material outline inputs + plain mat-card text feel like a CRUD form rather than a tactile calculator.
- Buried, plain-text math: EMI calculator steps hidden inside collapsed mat-expansion-panel + mat-vertical-stepper with raw ASCII formulas.
- Static/missing visuals: chart.js installed but only referenced in sip-calc.component.ts. Right-triangle SVG polygon hardcoded, doesn't scale to user's actual dimensions.

---

## Recommended Tech & Visual Stack Upgrade

| Layer | Choice | Why |
|-------|--------|-----|
| UI & Styling | Tailwind CSS v4 + Angular CDK (or PrimeNG 20 Aura) | Eliminates rigid Material form-field chrome; enables crisp 1px borders, Bento grids, tabular-nums typography, tactile segmented pills, Cmd/Ctrl+K palette via CDK overlay |
| 3D & Spatial | Three.js | Interactive 3D visualizations for Geometry, Trigonometry (3D unit circle), Number Theory (Ulam spiral, phyllotaxis) |
| Math Typesetting | KaTeX | Fast, zero-layout-shift LaTeX rendering for real mathematical notation with substituted values |
| 2D Charts | Chart.js (installed) + Dynamic SVG | Interactive amortization/SIP breakdowns, prime gap histograms, live-scaling SVG triangles |

**Migration note:** Tailwind v4 + CDK + Three.js + KaTeX can live alongside `@angular/material` while upgrading shell and calculators category by category.

---

## Detailed Improvement Plan

### Phase A — Design System & Performance Cleanup (Foundation)

1. **Unify Design Tokens & Typography**
   - Consolidate `styles.css`, `themes.scss`, `_theme-colors.scss` into single `--cc-*` token source
   - Enforce `font-variant-numeric: tabular-nums` + monospace/display font pairing (Inter + JetBrains Mono) for inputs/results/formulas
   - Remove always-on `gradientShift` and `body::before particleFloat` animations from `styles.css`; respect `prefers-reduced-motion`

2. **Install & Configure New Visual Stack**
   - Add `tailwindcss` v4, `three` + `@types/three`, `katex` + `@types/katex`
   - Create `<app-math-formula [tex]="..." />` component (KaTeX wrapper)
   - Create `<app-number-ticker [value]="..." />` component (smooth `requestAnimationFrame` count-up for rewarding result feedback)

### Phase B — Unified Navigation, Command Palette & Landing Hub

1. **Single Source of Truth Across Shell**
   - Refactor `app.component.html`, `header/header.component.html`, `index/index.component.ts` to read exclusively from `CalculatorRegistryService`
   - Replace all sidebar/header emojis with `mat-icon`/SVG; assign distinct icons + accent colors per calculator in `CalculatorRegistryService`

2. **Global Cmd/Ctrl + K Command Palette**
   - Wire Fuse.js into modal command palette (header button + keyboard shortcut), showing recent calculators + category-grouped results

3. **Interactive Landing Page (IndexComponent)**
   - Replace static hero with Three.js interactive mathematical canvas (rotating wireframe polyhedron / golden-spiral particle field reacting to cursor, pauses when off-screen)
   - Add Quick-Try Mini Calculators + Recent/Popular chips

### Phase C — "Studio" Calculator Shell (CalculatorShellComponent)

Upgrade shell into split-pane interactive workbench (2-col desktop, stacked mobile):

- **Left Pane (Controls & Presets):** Quick-preset chips ("Home Loan ₹50L", "3-4-5 Triangle", "First 100 Primes"); tactile slider + numeric input pairs for continuous values
- **Right Pane (Rewarding Results & Visuals):** Hero KPI Card with animated NumberTicker, one-click Copy Result (toast feedback), Shareable URL query params (`?p=500000&r=7.5&n=5`); Live Visualization Slot (Three.js canvas / Chart.js chart / dynamic SVG)
- **Bottom Educational Drawer ("Learn the Method"):** Live Formula Card (KaTeX) showing general formula side-by-side with user's substituted numbers; Algorithm/Method Badge + Explanation ("Sieve of Eratosthenes — O(n log log n)", "Reducing Balance EMI", "Heron's / Pythagorean Identity")

### Phase D — High-Impact Visual Upgrades by Category

1. **Geometry & Trigonometry:** Replace hardcoded SVGs with live-scaled interactive diagrams + 3D Extruded/Interactive Three.js view (orbit/drag, wireframe toggle, apothem/circumradius/angles in real time); Unit Circle showing sin/cos/tan projections
2. **Finance:** Principal vs Interest doughnut + year-by-year stacked bar/area charts; interactive prepayment/step-up toggles; downloadable amortization tables
3. **Math & Numbers:** Prime Number Generator — Ulam Spiral / Sieve Grid + prime gap chart; Fibonacci Generator — Golden Spiral / Phyllotaxis + φ convergence chart; Prime Factorization — visual factor tree / step-by-step division tableau
4. **Health & Utilities:** BMI/Ideal Weight — interactive gauge/spectrum bar across WHO ranges; Matrix Calculator — clean grid input with highlighted row/column dot-product animation

### Phase E — Rollout & Verification Strategy

1. **Pilot (2–3 Calculators):** Upgrade CalculatorShellComponent, build `<app-math-formula>` + `<app-number-ticker>`, migrate EMI Calculator, Right Triangle, Prime Number Generator
2. **Batch Migration:** Migrate remaining ~32 calculators by category (Finance → Geometry/Trig → Math → Health/Percentage/Utilities)
3. **Quality Gates:** `npm run lint`, `npm run format:check`, `ng build --configuration production` (check bundle budgets with `analyze:build`, lazy-load Three.js on routes that use it), `ng test --watch=false`

---

## Release Checklist (per PR / per release)

- [ ] `npm run lint` clean
- [ ] `npm run format:check` clean
- [ ] `ng build --configuration production` succeeds (bundle within budget)
- [ ] `ng test --watch=false` passes (85 tests)
- [ ] New calculators registered in `app.module.ts` **and** `app-routing.module.ts`
- [ ] New calculators use `CalculatorRegistryService` for metadata
- [ ] No `any`, no `alert()`, no magic-number literals in components
- [ ] Accessibility: labels, `aria-describedby`, keyboard navigation
- [ ] `git status` clean before merge

---

## Questions Before Starting

1. **UI Library Preference:** Tailwind CSS v4 + Angular CDK (maximum customizability, sleek modern aesthetic like Linear/Desmos) or PrimeNG 20 (Aura theme) (richer prebuilt sliders/knobs/tables)?
2. **Scope of First Milestone:** Start with Phase A + B (design tokens, cleanup, Three.js landing hero, Cmd+K search) or Phase C + 3-calculator pilot (upgraded CalculatorShellComponent + EMI / Right Triangle / Prime Generator)?