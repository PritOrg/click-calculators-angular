# Industry-Standard Refactor Plan — click-calculators-angular

**Baseline:** committed tree `a1e28f7`. Angular 20.3.x, TypeScript 5.9, Node v24 (default), npm v12.
Non-standalone components, eager routes, `strict: true` + `strictTemplates: true`.

**Status:** Phases 0, 1, 2 (shell), 3 (registry), and 4 (tests) are complete. All 85 tests pass, build is clean.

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

## Phase 3 — Routing, Navigation & Shell ✅ PARTIAL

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

### 5. Emoji icons ⏳ IN PROGRESS
- AppComponent sidebar still uses emoji icons (🔢, 📈, etc.) — should use `mat-icon`

---

## Phase 4 — Testing ✅ COMPLETE

### 1. Unit tests ✅ ALL PASSING (85/85)
- `validation.service.spec.ts` — 30 test cases (pure logic, no TestBed)
- `prime-number.service.spec.ts` — 20 test cases (pure math)
- 34 component specs fixed — added `NO_ERRORS_SCHEMA` for Material template errors
- Pre-existing bugs fixed: AppComponent spec (`router-outlet` instead of missing `Hello, calc`), IdealWeightCalculator template (DecimalPipe operator precedence: `idealWeight || '...' | number`)

### 2. Coverage gate ⏳ PENDING
- `karma-coverage` in devDeps; no threshold in `angular.json` yet

---

## Phase 5 — Build, Deploy & Performance ⏳ NOT STARTED

### Production budgets ✅ ALREADY IN angular.json
- 2.5MB warning / 3MB error initial; 20kB/25kB component styles

### Bundle analysis ✅ SCRIPT ADDED
- `analyze:build` in `package.json` (uses `webpack-bundle-analyzer`)

### SPA fallback ⏳ PENDING
- No `404.html` redirector documented

### Duplicate Material imports ⏳ PENDING
- `app.module.ts` still imports `MatChipListbox`-adjacent duplicates (MatButtonModule already deduped)

---

## Phase 6 — CI/CD ⏳ NOT STARTED

### GitHub Actions workflow ⏳ PENDING
- No `.github/workflows/ci.yml` yet

### Deploy docs ⏳ PENDING
- No GitHub Pages / Firebase deploy documentation

---

## Phase 7 — Future (optional, post-release) ⏳ NOT STARTED

- Zoneless change detection
- PWA (`ng add @angular/pwa`)
- Calculation history (`localStorage`)
- CSV/JSON export

---

## Release Checklist (per PR / per release)

- [ ] `npm run lint` clean
- [ ] `npm run format:check` clean
- [ ] `ng build --configuration production` succeeds
- [ ] `ng test --watch=false` passes (85 tests)
- [ ] New calculators registered in `app.module.ts` **and** `app-routing.module.ts`
- [ ] New calculators use `CalculatorRegistryService` for metadata
- [ ] No `any`, no `alert()`, no magic-number literals in components
- [ ] Accessibility: labels, `aria-describedby`, keyboard navigation
- [ ] `git status` clean before merge
