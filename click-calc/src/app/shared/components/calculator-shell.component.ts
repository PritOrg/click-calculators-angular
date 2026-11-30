import { Component, ContentChild, EventEmitter, Output, TemplateRef } from '@angular/core';

/**
 * CalculatorShellComponent — shared UI shell for all calculators.
 *
 * Provides a consistent layout: header, input projection, action bar,
 * result display, step-by-step expansion, and loading/empty states.
 *
 * Calculators project their input form via <ng-container *calcShellInput>
 * and their result via <ng-container *calcShellResult>.
 */
@Component({
  selector: 'calc-shell',
  standalone: false,
  template: `
    <div class="calculator-shell">
      <!-- Header -->
      <div class="shell-header">
        <div class="header-content">
          <div class="icon-wrapper">
            <mat-icon>{{ icon }}</mat-icon>
          </div>
          <div class="title-info">
            <h1>{{ title }}</h1>
            <p class="subtitle">{{ subtitle }}</p>
          </div>
        </div>
        <div class="header-actions">
          <button
            mat-icon-button
            color="primary"
            (click)="onReset.emit()"
            aria-label="Reset calculator"
          >
            <mat-icon>refresh</mat-icon>
          </button>
        </div>
      </div>

      <!-- Description (optional) -->
      <div class="shell-description" *ngIf="description">
        <p>{{ description }}</p>
      </div>

      <!-- Input section (projected by child) -->
      <div class="shell-input-section" *ngIf="inputTemplate">
        <ng-container [ngTemplateOutlet]="inputTemplate"></ng-container>
      </div>

      <!-- Action bar -->
      <div class="shell-action-bar">
        <button
          mat-raised-button
          color="primary"
          (click)="onCalculate.emit()"
          [disabled]="isCalculating"
          class="calc-btn"
          aria-label="Calculate"
        >
          <mat-spinner *ngIf="isCalculating" diameter="20" class="inline-spinner"></mat-spinner>
          <mat-icon *ngIf="!isCalculating">play_arrow</mat-icon>
          {{ isCalculating ? 'Calculating...' : 'Calculate' }}
        </button>
        <button
          mat-stroked-button
          color="accent"
          (click)="onReset.emit()"
          class="reset-btn"
          aria-label="Reset"
        >
          <mat-icon>refresh</mat-icon>
          Reset
        </button>
      </div>

      <!-- Error state -->
      <div class="shell-error" *ngIf="errorMessage">
        <mat-card class="error-card">
          <mat-card-content>
            <mat-icon>error_outline</mat-icon>
            <span>{{ errorMessage }}</span>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Empty state -->
      <div class="shell-empty" *ngIf="!isCalculating && !errorMessage && !hasResult">
        <mat-card class="empty-card">
          <mat-card-content>
            <mat-icon>info_outline</mat-icon>
            <p>Enter values and click Calculate to see results.</p>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Result section (projected by child) -->
      <div class="shell-result-section" *ngIf="hasResult && resultTemplate">
        <ng-container [ngTemplateOutlet]="resultTemplate"></ng-container>
      </div>

      <!-- Steps section -->
      <div class="shell-steps" *ngIf="showSteps && stepsTemplate">
        <mat-expansion-panel>
          <mat-expansion-panel-header>
            <mat-panel-title>Step-by-Step Solution</mat-panel-title>
          </mat-expansion-panel-header>
          <ng-container [ngTemplateOutlet]="stepsTemplate"></ng-container>
        </mat-expansion-panel>
      </div>
    </div>
  `,
  styles: [`
    .calculator-shell {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      max-width: 900px;
      margin: 0 auto;
      padding: 1.5rem;
    }

    .shell-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border-radius: 12px;
      background: var(--cc-bg-surface);
      border: 1px solid var(--cc-border);
    }

    .icon-wrapper {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: var(--cc-bg-card);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: var(--cc-shadow);
    }

    .icon-wrapper mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      color: var(--cc-primary);
    }

    .title-info h1 {
      margin: 0;
      font-size: 1.5rem;
      color: var(--cc-text-primary);
    }

    .subtitle {
      margin: 0.25rem 0 0;
      font-size: 0.95rem;
      color: var(--cc-text-secondary);
    }

    .header-actions {
      margin-left: auto;
    }

    .shell-description {
      padding: 0 1rem;
      color: var(--cc-text-secondary);
      font-size: 0.95rem;
    }

    .shell-input-section {
      background: var(--cc-bg-surface);
      border: 1px solid var(--cc-border);
      border-radius: 12px;
      padding: 1.5rem;
    }

    .shell-action-bar {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
      padding: 1rem 0;
    }

    .calc-btn {
      height: 48px;
      min-width: 140px;
    }

    .reset-btn {
      height: 48px;
    }

    .inline-spinner {
      margin-right: 0.5rem;
    }

    .shell-error {
      margin: 0 1rem;
    }

    .error-card {
      background: #fdecea;
      border: 1px solid #ffcdd2;
      color: #c62828;
    }

    .error-card mat-icon {
      color: #c62828;
      margin-right: 0.75rem;
      vertical-align: middle;
    }

    .error-card mat-card-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .shell-empty {
      margin: 2rem 1rem;
      display: flex;
      justify-content: center;
    }

    .empty-card {
      text-align: center;
      padding: 2rem;
      color: var(--cc-text-secondary);
    }

    .empty-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 1rem;
      color: var(--cc-text-secondary);
    }

    .shell-result-section {
      background: var(--cc-bg-surface);
      border: 1px solid var(--cc-border);
      border-radius: 12px;
      padding: 1.5rem;
    }

    .shell-steps {
      margin: 0 1rem;
    }

    mat-icon {
      color: var(--cc-text-primary);
    }
  `],
})
export class CalculatorShellComponent {
  /** @input title — calculator name */
  title = '';

  /** @input subtitle — short description */
  subtitle = '';

  /** @input description — optional longer description */
  description?: string;

  /** @input icon — material icon name */
  icon = 'calculate';

  /** @input isCalculating — loading state */
  isCalculating = false;

  /** @input errorMessage — error text to display */
  errorMessage?: string;

  /** @input hasResult — whether results are available */
  hasResult = false;

  /** @input showSteps — whether to show step-by-step panel */
  showSteps = false;

  /** Content: input form template */
  @ContentChild(TemplateRef, { static: false }) inputTemplate?: TemplateRef<any>;

  /** Content: result template */
  @ContentChild('result', { static: false }) resultTemplate?: TemplateRef<any>;

  /** Content: steps template */
  @ContentChild('steps', { static: false }) stepsTemplate?: TemplateRef<any>;

  /** Output: calculate triggered */
  @Output() onCalculate = new EventEmitter<void>();

  /** Output: reset triggered */
  @Output() onReset = new EventEmitter<void>();
}
