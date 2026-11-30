import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef, inject } from '@angular/core';
import { LocaleConfig } from '../../shared/interfaces/locale.interfaces';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

/**
 * CalculatorShellComponent — Studio workbench shell for all calculators.
 *
 * Provides a split-pane layout on desktop (controls on left, live KPIs &
 * visualizations on right) plus an educational "Learn the Method" section
 * with KaTeX typeset formulas, live-substituted values, and step-by-step
 * breakdowns.
 *
 * Locale-aware: displays currency, number system, and measurement system
 * based on active locale. Generates shareable URLs with query params.
 */
@Component({
  selector: 'calc-shell',
  standalone: false,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <!-- Locale Bar (Indianized + Globalized indicator) -->
      <header class="studio-card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div class="flex items-center gap-2">
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-slate-500" aria-hidden="true">language</mat-icon>
          <span class="text-xs font-medium text-slate-600 dark:text-slate-400">
            {{ localeConfig.name }}
          </span>
          <span class="w-px h-3 bg-slate-300 dark:bg-slate-600 mx-1"></span>
          <span class="text-xs font-bold text-sky-600 dark:text-sky-400">
            {{ localeConfig.currency.symbol }}
          </span>
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
            {{ localeConfig.numberSystem === 'indian' ? 'Lakhs/Crores' : 'Millions/Billions' }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            *ngIf="hasResult && copyText"
            mat-stroked-button
            type="button"
            (click)="copySummary()"
            aria-label="Copy calculation result"
            class="text-xs"
          >
            <mat-icon class="!text-[14px] !w-[14px] !h-[14px]" aria-hidden="true">{{
              copied ? 'check' : 'content_copy'
            }}</mat-icon>
            <span>{{ copied ? 'Copied' : 'Copy' }}</span>
          </button>
          <button
            mat-stroked-button
            type="button"
            (click)="shareCalculation()"
            aria-label="Share calculation"
            class="text-xs"
          >
            <mat-icon class="!text-[14px] !w-[14px] !h-[14px]" aria-hidden="true">share</mat-icon>
            <span>Share</span>
          </button>
          <button
            mat-icon-button
            type="button"
            (click)="onReset.emit()"
            matTooltip="Reset inputs"
            aria-label="Reset calculator"
            class="text-xs p-1.5"
          >
            <mat-icon class="!text-[16px] !w-[16px] !h-[16px]" aria-hidden="true">refresh</mat-icon>
          </button>
        </div>
      </header>

      <!-- Studio Header -->
      <header class="studio-card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div class="flex items-center gap-4">
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400"
          >
            <mat-icon aria-hidden="true">{{ icon }}</mat-icon>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="m-0 text-xl font-bold tracking-tight sm:text-2xl">{{ title }}</h1>
              <span
                *ngIf="category"
                class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {{ category }}
              </span>
              <span
                *ngIf="methodName"
                class="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
              >
                {{ methodName }}
              </span>
            </div>
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">{{ subtitle }}</p>
          </div>
        </div>
      </header>

      <!-- Split-Pane Workbench -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Left Pane: Inputs & Controls -->
        <section class="studio-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div *ngIf="description" class="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {{ description }}
            </div>

            <div *ngIf="inputTemplate" class="space-y-4">
              <ng-container [ngTemplateOutlet]="inputTemplate"></ng-container>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700/70">
            <button
              mat-raised-button
              color="primary"
              type="button"
              (click)="onCalculate.emit()"
              [disabled]="isCalculating"
              class="flex-1"
              aria-label="Calculate"
            >
              <mat-spinner *ngIf="isCalculating" diameter="18" class="mr-2 inline-block"></mat-spinner>
              <mat-icon *ngIf="!isCalculating" aria-hidden="true">play_arrow</mat-icon>
              <span>{{ isCalculating ? 'Calculating...' : 'Calculate' }}</span>
            </button>
            <button mat-stroked-button type="button" (click)="onReset.emit()" aria-label="Reset">
              <mat-icon aria-hidden="true">refresh</mat-icon>
              <span>Reset</span>
            </button>
          </div>
        </section>

        <!-- Right Pane: Results, Live Visual & Feedback -->
        <section class="flex flex-col gap-6 lg:col-span-7" aria-live="polite">
          <!-- Error banner -->
          <div
            *ngIf="errorMessage"
            role="alert"
            class="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <mat-icon aria-hidden="true">error_outline</mat-icon>
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Reasonableness warning banner -->
          <div
            *ngIf="warningMessage && !errorMessage"
            role="status"
            class="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <mat-icon aria-hidden="true">warning_amber</mat-icon>
            <span>{{ warningMessage }}</span>
          </div>

          <!-- Empty state -->
          <div
            *ngIf="!isCalculating && !errorMessage && !hasResult"
            class="studio-card studio-grid-bg flex flex-col items-center justify-center p-10 text-center"
          >
            <div
              class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400"
            >
              <mat-icon aria-hidden="true">insights</mat-icon>
            </div>
            <h2 class="text-base font-semibold">Ready to compute</h2>
            <p class="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Adjust the inputs or pick a preset on the left to see live results, formulas, and visual breakdowns.
            </p>
          </div>

          <!-- Result card -->
          <div *ngIf="hasResult && resultTemplate" class="studio-card studio-enter p-5">
            <ng-container [ngTemplateOutlet]="resultTemplate"></ng-container>
          </div>

          <!-- Visual / Chart / 3D Canvas slot -->
          <div *ngIf="hasResult && visualTemplate" class="studio-card studio-enter overflow-hidden p-5">
            <ng-container [ngTemplateOutlet]="visualTemplate"></ng-container>
          </div>
        </section>
      </div>

      <!-- Educational "Learn the Method" Drawer -->
      <section
        *ngIf="formulaTex || methodExplanation || (showSteps && stepsTemplate) || commonMistake || realWorldExample"
        class="studio-card mt-6 p-5"
      >
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <mat-icon class="text-sky-600 dark:text-sky-400" aria-hidden="true">school</mat-icon>
            <h2 class="m-0 text-base font-semibold">Method &amp; Mathematical Breakdown</h2>
          </div>
          <span
            *ngIf="methodComplexity"
            class="mono-num rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {{ methodComplexity }}
          </span>
        </div>

        <div *ngIf="formulaTex || substitutedTex" class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            *ngIf="formulaTex"
            class="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/70 dark:bg-slate-900/40"
          >
            <div class="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">General Formula</div>
            <app-math-formula [tex]="formulaTex" [displayMode]="true"></app-math-formula>
          </div>
          <div
            *ngIf="substitutedTex && hasResult"
            class="rounded-xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-900/60 dark:bg-sky-950/30"
          >
            <div class="mb-1 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              With Your Values
            </div>
            <app-math-formula [tex]="substitutedTex" [displayMode]="true"></app-math-formula>
          </div>
        </div>

        <p *ngIf="methodExplanation" class="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {{ methodExplanation }}
        </p>

        <div *ngIf="commonMistake || realWorldExample" class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div
            *ngIf="commonMistake"
            class="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-200"
          >
            <div class="mb-1 flex items-center gap-1.5 font-semibold">
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px]" aria-hidden="true">report_problem</mat-icon>
              <span>Common Mistake to Avoid</span>
            </div>
            <p class="m-0">{{ commonMistake }}</p>
          </div>
          <div
            *ngIf="realWorldExample"
            class="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200"
          >
            <div class="mb-1 flex items-center gap-1.5 font-semibold">
              <mat-icon class="!text-[15px] !w-[15px] !h-[15px]" aria-hidden="true">lightbulb</mat-icon>
              <span>Real-World Example</span>
            </div>
            <p class="m-0">{{ realWorldExample }}</p>
          </div>
        </div>

        <mat-expansion-panel *ngIf="showSteps && stepsTemplate" [expanded]="true">
          <mat-expansion-panel-header>
            <mat-panel-title class="flex items-center gap-2 font-medium">
              <mat-icon aria-hidden="true">format_list_numbered</mat-icon>
              <span>Step-by-Step Walkthrough</span>
            </mat-panel-title>
          </mat-expansion-panel-header>
          <div class="pt-2">
            <ng-container [ngTemplateOutlet]="stepsTemplate"></ng-container>
          </div>
        </mat-expansion-panel>
      </section>
    </div>
  `,
})
export class CalculatorShellComponent {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);

  localeConfig: LocaleConfig = this.localeService.getLocale();

  @Input() title = '';
  @Input() subtitle = '';
  @Input() description?: string;
  @Input() icon = 'calculate';
  @Input() category?: string;
  @Input() methodName?: string;
  @Input() methodComplexity?: string;
  @Input() formulaTex?: string;
  @Input() substitutedTex?: string;
  @Input() methodExplanation?: string;
  @Input() commonMistake?: string;
  @Input() realWorldExample?: string;
  @Input() copyText?: string;
  @Input() shareUrl?: string; // pre-built shareable URL
  @Input() isCalculating = false;
  @Input() errorMessage?: string;
  @Input() warningMessage?: string;
  @Input() hasResult = false;
  @Input() showSteps = false;

  @ContentChild('shellInput', { static: false }) shellInputTemplate?: TemplateRef<unknown>;
  @ContentChild('input', { static: false }) namedInputTemplate?: TemplateRef<unknown>;
  @ContentChild(TemplateRef, { static: false }) fallbackInputTemplate?: TemplateRef<unknown>;
  @ContentChild('shellResult', { static: false }) shellResultTemplate?: TemplateRef<unknown>;
  @ContentChild('result', { static: false }) namedResultTemplate?: TemplateRef<unknown>;
  @ContentChild('shellVisual', { static: false }) shellVisualTemplate?: TemplateRef<unknown>;
  @ContentChild('visual', { static: false }) namedVisualTemplate?: TemplateRef<unknown>;
  @ContentChild('shellSteps', { static: false }) shellStepsTemplate?: TemplateRef<unknown>;
  @ContentChild('steps', { static: false }) namedStepsTemplate?: TemplateRef<unknown>;

  @Output() onCalculate = new EventEmitter<void>();
  @Output() onReset = new EventEmitter<void>();

  copied = false;

  get inputTemplate(): TemplateRef<unknown> | undefined {
    return this.shellInputTemplate ?? this.namedInputTemplate ?? this.fallbackInputTemplate;
  }

  get resultTemplate(): TemplateRef<unknown> | undefined {
    return this.shellResultTemplate ?? this.namedResultTemplate;
  }

  get visualTemplate(): TemplateRef<unknown> | undefined {
    return this.shellVisualTemplate ?? this.namedVisualTemplate;
  }

  get stepsTemplate(): TemplateRef<unknown> | undefined {
    return this.shellStepsTemplate ?? this.namedStepsTemplate;
  }

  copySummary(): void {
    if (!this.copyText || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(this.copyText).then(() => {
      this.copied = true;
      setTimeout(() => {
        this.copied = false;
      }, 1800);
    });
  }

  shareCalculation(): void {
    const url = this.shareUrl || window.location.href;
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: this.title, url }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 1800);
      });
    }
  }

  /** Format a number using the active locale's number system. */
  formatNumber(value: number, decimals: number = 0): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  /** Format currency using the active locale. */
  formatCurrency(value: number): string {
    return this.numberFormatter.formatCurrency(value);
  }

  /** Format a large number in lakhs/crores or millions/billions. */
  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  /** Build a shareable URL with query params from a params object. */
  buildShareUrl(params: Record<string, string | number>): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.localeConfig.code);
    for (const [key, value] of Object.entries(params)) {
      searchParams.set(key, String(value));
    }
    return `${base}?${searchParams.toString()}`;
  }
}
