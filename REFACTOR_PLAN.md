# Industry-Standard Refactor Plan — click-calculators-angular

**Baseline:** committed tree `36368e8`. Angular 19.1.x, TypeScript 5.7, Karma+Jasmine. Non-standalone components, eager routes, `strict: true` + `strictTemplates: true`.

This plan fixes architecture, dependencies, tooling, UI/UX, and testing — calculator business logic stays as-is unless it breaks.

---

## Phase 0 — Tooling & Dependencies (do first, blocks everything)

### 1. Pin Angular to latest stable (19.x → current)
Run in `click-calc/`:
```bash
ng update @angular/core @angular/cli @angular/material @angular/cdk
ng update rxjs typescript
```
Then fix every breaking change Angular CLI reports (`ng build`, `ng test`).

Goal: latest Angular 19/20, TypeScript 5.x latest patch, RxJS 7.8 latest patch, Zone.js latest. Keep `zone.js` polyfill (Angular still needs it for change detection unless you opt into zoneless — defer zoneless to Phase 3).

### 2. Add a real lint + format toolchain (none exists today)
```bash
npm i -D eslint @angular-eslint/eslint-plugin @angular-eslint/eslint-plugin-template \
  @angular-eslint/template-parser @typescript-eslint/parser @typescript-eslint/eslint-plugin \
  prettier eslint-config-prettier eslint-plugin-prettier
```
Add scripts to `package.json`:
- `lint` → `eslint src --ext .ts,.html`
- `lint:fix` → `eslint src --ext .ts,.html --fix`
- `format` → `prettier --write "src/**/*.{ts,html,scss,css,json}"`
- `format:check` → `prettier --check "src/**/*.{ts,html,scss,css,json}"`

Wire into CI (Phase 6) and require `lint -> typecheck -> test` order locally.

### 3. Add pre-commit hooks
```bash
npm i -D husky lint-staged
npx husky init
```
`.husky/pre-commit`:
```
npx lint-staged
```
`package.json` lint-staged:
```json
"lint-staged": {
  "*.ts": ["eslint --fix", "prettier --write"],
  "*.html": ["eslint --fix", "prettier --write"],
  "*.{scss,css,json}": ["prettier --write"]
}
```

### 4. TypeScript strictness — enforce, don't weaken
`tsconfig.json` already has `strict: true`, `strictTemplates: true`. Keep them. Add:
- `noUnusedLocals: true`, `noUnusedParameters: true`, `forceConsistentCasingInFileNames: true`
- Ban `any` via ESLint `@typescript-eslint/no-explicit-any: error`

---

## Phase 1 — Architecture (service layer, interfaces, constants)

### What already exists (untracked/new dirs)
- `src/app/services/theme.service.ts`
- `src/app/shared/components/base-calculator.component.ts`
- `src/app/shared/constants/calculator-constants.ts`
- `src/app/shared/interfaces/calculator-interfaces.ts`
- `src/app/shared/services/validation.service.ts`

These are the right direction but unfinished. Finish them:

### 1. Shared interfaces (`shared/interfaces/calculator-interfaces.ts`)
Define once, reuse everywhere:
```ts
export interface CalculationInput { [key: string]: number | string | boolean; }
export interface BaseCalculationResult { success: boolean; error?: string; timestamp: number; }
export interface CalculationStep { label: string; value: string | number; }
export interface ValidationResult { valid: boolean; errors: string[]; }
export interface CalculatorMetadata { id: string; title: string; category: string; icon: string; route: string; description: string; }
```

### 2. Constants (`shared/constants/calculator-constants.ts`)
Centralize magic numbers: conversion factors (kg↔lbs, cm↔inches), defaults per calculator, validation ranges, max input limits. No literals inside components.

### 3. Validation service (`shared/services/validation.service.ts`)
One injectable service: `validatePositive`, `validateRange`, `validateFinite`, `validateNotZero`. Components call it; never duplicate `if (value <= 0)` logic.

### 4. Base calculator component (`shared/components/base-calculator.component.ts`)
Abstract class handling: `isCalculating`, `error`, `steps`, `result`, `calculate()` template method, `showSnackbar()`. Concrete calculators extend it and implement only `doCalculate()`. This removes ~70% of duplicated component boilerplate.

### 5. Move business logic to domain services (`src/app/services/`)
Each complex calculator gets a service: `PrimeFactorizationService`, `EmiService`, `IdealWeightService`, etc. Components are thin view models only. Math is pure, testable without TestBed.

Rule: **no math in a component constructor/`ngOnInit`**. Calculate on explicit user action (button click or debounced input).

---

## Phase 2 — Components & Templates (Material, consistency, accessibility)

### 1. One shared calculator shell
Create `shared/components/calculator-shell.component.ts`:
- Header with title/description/icon
- Input form section (`mat-form-field`, `mat-label`, `[(ngModel)]` or reactive forms)
- Calculate button (`mat-raised-button color="primary"`, disabled while `isCalculating`)
- Result section (`mat-card`, `*ngIf`, error via `MatSnackBar` — never `alert()`)
- Steps expansion panel (`MatExpansionPanel`)
- Copy-to-clipboard button with snackbar feedback

Every calculator uses this shell. No more inconsistent button styling or error display.

### 2. Reactive Forms over `[(ngModel)]`
Switch calculator inputs to `FormGroup` + `FormControl` with validators (`Validators.required`, `Validators.min`, `Validators.pattern`). Remove two-way binding spaghetti. Validation errors show via `mat-error`, not inline text or `alert()`.

### 3. Accessibility (WCAG AA baseline)
- Every `mat-form-field` gets a real `<mat-label>` + `aria-describedby` pointing to the error hint
- Every button has visible text or `aria-label`
- Icons get `aria-hidden="true"` unless labeled
- Color is never the only error indicator (pair red text with an error icon)
- Focus management: after calculation, move focus to the result region
- Skip-to-content link on the landing page

### 4. Loading & empty states
- `isCalculating` → spinner + disabled calculate button
- `*ngIf="!hasCalculated"` empty state shows an example, not a blank card
- Toast/snackbar on success ("Result copied") and error

### 5. Dark mode
Extend `src/_theme-colors.scss` + `custom-theme.scss` with a dark theme class. `theme.service.ts` toggles a `[data-theme]` attribute on `<html>` and persists to `localStorage`. Material `MatSnackBar`, `MatCard`, inputs must respect both themes.

---

## Phase 3 — Routing, Navigation & Shell

### 1. App shell
`AppComponent`: sidenav for mobile, persistent rail for desktop, header with search + theme toggle, router-outlet. Keep `HeaderComponent`/`FooterComponent` but unify under the shell.

### 2. Search (Fuse.js already a dependency)
Wire Fuse.js against the calculator metadata list on the landing page. Search filters routes client-side. Debounce 150ms.

### 3. Route guards / not-found
Add a `PageNotFoundComponent` and wildcard route `**`. Redirect `/` → `/index` (or keep index as home). No lazy loading yet (all eager is fine for 30 calculators), but keep routes alphabetical/grouped by category.

### 4. Scroll-to-top
On route change, scroll to top (remove the manual `@HostListener('window:scroll')` hack from `IndexComponent`).

---

## Phase 4 — Testing

### 1. Unit tests (Jasmine + Karma, already configured)
Target: every shared service + base calculator + 2–3 representative calculators first, then all.
- `ValidationService` — pure, no TestBed needed
- Calculation services — pure math, no TestBed needed (fast)
- Components — `TestBed` with `Schemas: [NO_ERRORS_SCHEMA]` or real Material imports; test `calculate()`, validation, error snackbar, loading state

### 2. Coverage gate
`karma-coverage` is already in devDeps. Add `coverage` threshold in `angular.json` test options and fail CI below 60% initially, 80% target.

### 3. No E2E framework yet
Defer Playwright/Cypress to Phase 5. Karma is enough for now.

---

## Phase 5 — Build, Deploy & Performance

### 1. Production budgets
Already in `angular.json` (2.5MB warning / 3MB error initial, 20kB/25kB component styles). Keep and enforce.

### 2. AOT + production build
`ng build` defaults to production AOT. Verify `dist/calc` output has hashed filenames (`outputHashing: all`).

### 3. SPA fallback
If deploying to GitHub Pages / static host, add a `404.html` redirector or configure the host to serve `index.html` for all routes. Document this.

### 4. Bundle analysis
```bash
npm i -D webpack-bundle-analyzer
```
Add script `analyze:build` to inspect `dist/calc` stats and drop unused Material modules (e.g., `MatChipListbox` is deprecated in favor of `MatChipsModule` — remove duplicates in `app.module.ts`).

---

## Phase 6 — CI/CD

Add `.github/workflows/ci.yml`:
1. Checkout
2. Setup Node 18+
3. `npm ci` in `click-calc/`
4. `npm run lint`
5. `npm run format:check`
6. `ng build --configuration production` (typecheck included)
7. `ng test --watch=false` (needs Chrome — use `browser-actions/setup-chrome` or `actions/setup-chrome`)

On merge to main: `ng build` → deploy `dist/calc` to GitHub Pages (`peaceiris/actions-gh-pages`) or Firebase Hosting.

---

## Phase 7 — Future (optional, post-release)

- Zoneless change detection (`provideExperimentalZonelessChangeDetection()`) for performance
- PWA (`ng add @angular/pwa`) for offline use
- Calculation history saved to `localStorage`
- Export results to CSV/JSON (already mentioned in README)
- Unit conversion reverse-direction toggle

---

## Dependency Update List (run `ng update`, then `npm outdated`)

| Package | Target | Notes |
|---|---|---|
| `@angular/core`, `cli`, `material`, `cdk`, `compiler-cli`, `devkit-build-angular` | latest 19.x/20.x | `ng update` |
| `rxjs` | 7.8.x latest patch | `ng update rxjs` |
| `typescript` | 5.x latest | `ng update typescript` |
| `zone.js` | latest | required polyfill |
| `chart.js` | 4.x latest | used by financial charts |
| `mathjs` | 14.x latest | math engine |
| `fuse.js` | 7.x latest | search |
| `jasmine-core`, `karma-*` | latest | test runner |

After updates, run `ng build`, `ng test`, fix deprecations, then commit.

---

## Release Checklist (per PR / per release)

- [ ] `npm run lint` clean
- [ ] `npm run format:check` clean
- [ ] `ng build --configuration production` succeeds
- [ ] `ng test --watch=false` passes, coverage ≥ threshold
- [ ] New calculators registered in `app.module.ts` **and** `app-routing.module.ts`
- [ ] New calculators extend `BaseCalculatorComponent` + use `ValidationService`
- [ ] No `any`, no `alert()`, no magic-number literals in components
- [ ] Accessibility: labels, aria-describedby, keyboard navigation on new inputs
- [ ] `git status` clean before merge
