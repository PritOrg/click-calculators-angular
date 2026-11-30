# AGENTS.md — click-calculators-angular

## Where commands run
The Angular app lives in `click-calc/`; the repo root contains only this subdirectory. Run all `npm`/`npx`/`ng` commands from `click-calc/`, not the repo root.

## Prerequisites
- Node.js (v18+) and npm. `node_modules` is already installed in `click-calc/`.
- Tests run via Karma + Jasmine + `karma-chrome-launcher`, so `ng test` launches a real Chrome/Chromium browser. A Chrome/Chromium binary must be available. For a one-shot (non-watch) test run use `ng test --watch=false`.

## Scripts (run in click-calc/)
- `npm start` → `ng serve`; dev server at http://localhost:4200 with live reload
- `npm run build` → `ng build`; output to `dist/calc` (production config by default)
- `npm run watch` → `ng build --watch --configuration development`
- `npm test` → `ng test` (Karma, watch mode by default)

## Angular version & strictness
- Angular 19.1.x, TypeScript ~5.7.
- `tsconfig.json` has `strict: true` and `strictTemplates: true` — type/template errors fail the build. Do not weaken them.

## Component conventions (easy to get wrong)
- New components are **non-standalone**: `angular.json` sets `standalone: false` for component/directive/pipe schematics. `ng g c` generates a non-standalone component.
- Creating a component requires **three manual steps**; `ng g c` only does step 1:
  1. `ng g c path/to/name` (from `click-calc/`)
  2. Register the component class in `src/app/app.module.ts` → `declarations` (and import any `Mat*Module` the template needs)
  3. Add a route in `src/app/app-routing.module.ts` → `Routes` array (import the component + add `{ path, component }`)
  Angular CLI does not wire steps 2–3 automatically in this project.
- All routes are eager (no lazy loading) and defined in `app-routing.module.ts`.
- Styles: `src/styles.css` global; per-component `.css` files; theme tokens in `src/_theme-colors.scss` and `src/custom-theme.scss`.

## Testing
- `.spec.ts` files exist but coverage is sparse (see `click-calc/BUGS_AND_IMPROVEMENTS.md`, "Testing Gaps"). There is no separate `karma.conf.js`; Karma options live in the `test` builder of `angular.json`.

## Repo state / gotchas
- Working tree is currently dirty: many modified files plus untracked new directories (`src/app/services/`, `src/app/shared/`, several `src/app/numbers/*` calculators) and new docs (`BUGS_AND_IMPROVEMENTS.md`, `ENHANCEMENT_ROADMAP.md`, `README_COMPREHENSIVE.md`). Run `git status` before assuming a clean baseline.
- No lint toolchain (no eslint/prettier config), no CI workflows, no pre-commit hooks, no `opencode.json`, and no existing `AGENTS.md`/`CLAUDE.md`.
- `dist/`, `node_modules/`, and `.angular/cache` are gitignored.
