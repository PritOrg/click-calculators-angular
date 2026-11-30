import { Component, OnDestroy, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ValidationService, ValidationResult } from '../services/validation.service';
import { ThemeService } from '../../services/theme.service';
import { 
  BaseCalculationResult, 
  CalculationStep, 
  CalculatorUIState, 
  AccessibilityOptions,
  CalculatorConfig,
  CalculationHistory,
  ExportOptions,
  ExportResult
} from '../interfaces/calculator-interfaces';

/**
 * Abstract Base Calculator Component
 * Provides common functionality for all calculator components
 * 
 * Features:
 * - Input validation with debouncing
 * - Loading states management
 * - Error/success message handling
 * - Step-by-step calculation support
 * - Theme integration
 * - Accessibility features
 * - History management
 * - Export functionality
 */
@Component({
  template: '', // Abstract component - no template
  standalone: false
})
export abstract class BaseCalculatorComponent<TInput, TResult extends BaseCalculationResult> 
  implements OnInit, OnDestroy {

  // Services
  protected validationService = inject(ValidationService);
  protected themeService = inject(ThemeService);
  protected cdr = inject(ChangeDetectorRef);
  protected snackBar = inject(MatSnackBar);

  // Component destruction
  protected destroy$ = new Subject<void>();

  // UI State Management
  public uiState$ = new BehaviorSubject<CalculatorUIState>({
    isLoading: false,
    showSteps: false,
    showHistory: false,
    expandedSections: [],
    errors: [],
    warnings: []
  });

  // Input debouncing
  protected inputSubject$ = new Subject<TInput>();

  // Current input (tracked for keyboard actions)
  protected currentInput!: TInput;

  // Calculation results
  public result$ = new BehaviorSubject<TResult | null>(null);
  public steps$ = new BehaviorSubject<CalculationStep[]>([]);
  public isValid$ = new BehaviorSubject<boolean>(false);

  // History management
  private historyKey: string;
  public history$ = new BehaviorSubject<CalculationHistory[]>([]);

  // Accessibility
  public accessibilityOptions$ = new BehaviorSubject<AccessibilityOptions>({
    announceResults: true,
    useHighContrast: false,
    reduceMotion: false,
    fontSize: 'medium',
    keyboardNavigation: true
  });

  // Theme integration
  public isDarkMode$: Observable<boolean>;

  // Abstract methods that must be implemented
  protected abstract getCalculatorConfig(): CalculatorConfig;
  protected abstract performCalculation(input: TInput): TResult | Promise<TResult>;
  protected abstract validateInput(input: Partial<TInput>): ValidationResult;
  protected abstract getDefaultInput(): TInput;

  // Optional methods that can be overridden
  protected generateSteps?(input: TInput, result: TResult): CalculationStep[];
  protected formatResult?(result: TResult): string;
  protected getExportData?(result: TResult): any;

  constructor() {
    const config = this.getCalculatorConfig();
    this.historyKey = `calculator_history_${config.id}`;
    this.isDarkMode$ = this.themeService.isDarkMode$;
    
    this.setupInputDebouncing();
    this.loadHistory();
    this.loadAccessibilityPreferences();
  }

  ngOnInit(): void {
    // Initialize with default values
    const defaultInput = this.getDefaultInput();
    this.inputSubject$.next(defaultInput);

    // Load saved accessibility preferences
    this.loadAccessibilityPreferences();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Setup input debouncing to prevent excessive calculations
   */
  private setupInputDebouncing(): void {
    this.inputSubject$
      .pipe(
        debounceTime(300),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
        takeUntil(this.destroy$)
      )
      .subscribe(input => {
        this.handleInputChange(input);
      });
  }

  /**
   * Handle input changes with validation and calculation
   */
  private async handleInputChange(input: TInput): Promise<void> {
    try {
      // Update loading state
      this.updateUIState({ isLoading: true, errors: [], warnings: [] });

      // Validate input
      const validation = this.validateInput(input);
      
      if (!validation.valid) {
        this.updateUIState({ 
          isLoading: false, 
          errors: validation.error ? [validation.error] : [] 
        });
        this.isValid$.next(false);
        return;
      }

      // Show warning if present
      if (validation.warning) {
        this.updateUIState({ warnings: [validation.warning] });
        this.validationService.showWarning(validation.warning);
      }

      // Perform calculation
      const result = await this.performCalculation(input);

      // Generate steps if supported
      if (this.generateSteps && this.getCalculatorConfig().features.supportsStepByStep) {
        const steps = this.generateSteps(input, result);
        this.steps$.next(steps);
      }

      // Update result
      this.result$.next(result);
      this.isValid$.next(result.isValid);

      // Add to history
      if (this.getCalculatorConfig().features.supportsHistory) {
        this.addToHistory(input, result);
      }

      // Announce result for accessibility
      if (this.accessibilityOptions$.value.announceResults) {
        this.announceResult(result);
      }

      // Update UI state
      this.updateUIState({ isLoading: false });

      // Show success message
      if (result.isValid) {
        this.validationService.showSuccess('Calculation completed successfully');
      }

    } catch (error) {
      console.error('Calculation error:', error);
      this.handleCalculationError(error);
    }
  }

  /**
   * Update UI state
   */
  protected updateUIState(updates: Partial<CalculatorUIState>): void {
    const currentState = this.uiState$.value;
    this.uiState$.next({ ...currentState, ...updates });
    this.cdr.markForCheck();
  }

  /**
   * Trigger input change (to be called from template)
   */
  public onInputChange(input: TInput): void {
    this.currentInput = input;
    this.inputSubject$.next(input);
  }

  /**
   * Manual calculation trigger
   */
  public async calculate(input: TInput): Promise<void> {
    await this.handleInputChange(input);
  }

  /**
   * Toggle step-by-step view
   */
  public toggleSteps(): void {
    const currentState = this.uiState$.value;
    this.updateUIState({ showSteps: !currentState.showSteps });
  }

  /**
   * Toggle history view
   */
  public toggleHistory(): void {
    const currentState = this.uiState$.value;
    this.updateUIState({ showHistory: !currentState.showHistory });
  }

  /**
   * Expand/collapse sections
   */
  public toggleSection(sectionId: string): void {
    const currentState = this.uiState$.value;
    const expandedSections = [...currentState.expandedSections];
    
    if (expandedSections.includes(sectionId)) {
      expandedSections.splice(expandedSections.indexOf(sectionId), 1);
    } else {
      expandedSections.push(sectionId);
    }
    
    this.updateUIState({ expandedSections });
  }

  /**
   * Copy result to clipboard
   */
  public async copyToClipboard(text: string, message?: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.validationService.showSuccess(message || 'Copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      this.validationService.showError('Failed to copy to clipboard');
    }
  }

  /**
   * Reset calculator to default state
   */
  public reset(): void {
    const defaultInput = this.getDefaultInput();
    this.inputSubject$.next(defaultInput);
    this.result$.next(null);
    this.steps$.next([]);
    this.updateUIState({ 
      errors: [], 
      warnings: [], 
      expandedSections: [],
      showSteps: false
    });
  }

  /**
   * Clear history
   */
  public clearHistory(): void {
    this.history$.next([]);
    localStorage.removeItem(this.historyKey);
    this.validationService.showSuccess('History cleared');
  }

  /**
   * Export results
   */
  public async exportResults(options: ExportOptions): Promise<void> {
    if (!this.getCalculatorConfig().features.supportsExport) {
      this.validationService.showError('Export not supported for this calculator');
      return;
    }

    const result = this.result$.value;
    if (!result) {
      this.validationService.showError('No calculation results to export');
      return;
    }

    try {
      this.updateUIState({ isLoading: true });

      const exportResult = await this.generateExport(result, options);
      
      if (exportResult.success) {
        this.downloadFile(exportResult);
        this.validationService.showSuccess('Export completed successfully');
      } else {
        this.validationService.showError('Export failed');
      }
    } catch (error) {
      console.error('Export error:', error);
      this.validationService.showError('Export failed');
    } finally {
      this.updateUIState({ isLoading: false });
    }
  }

  /**
   * Handle calculation errors
   */
  private handleCalculationError(error: any): void {
    console.error('Calculation error:', error);
    
    let errorMessage = 'An error occurred during calculation';
    
    if (error?.message) {
      errorMessage = error.message;
    }

    this.updateUIState({ 
      isLoading: false, 
      errors: [errorMessage] 
    });
    
    this.validationService.showError(errorMessage);
    this.isValid$.next(false);
  }

  /**
   * Add calculation to history
   */
  private addToHistory(input: TInput, result: TResult): void {
    const historyItem: CalculationHistory = {
      id: this.generateId(),
      calculatorType: this.getCalculatorConfig().id,
      timestamp: new Date(),
      inputs: input as Record<string, any>,
      result,
      metadata: {
        userAgent: navigator.userAgent,
        sessionId: this.getSessionId()
      }
    };

    const currentHistory = this.history$.value;
    const updatedHistory = [historyItem, ...currentHistory.slice(0, 49)]; // Keep last 50
    
    this.history$.next(updatedHistory);
    this.saveHistory(updatedHistory);
  }

  /**
   * Load calculation history from localStorage
   */
  private loadHistory(): void {
    try {
      const savedHistory = localStorage.getItem(this.historyKey);
      if (savedHistory) {
        const history = JSON.parse(savedHistory);
        this.history$.next(history);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }

  /**
   * Save history to localStorage
   */
  private saveHistory(history: CalculationHistory[]): void {
    try {
      localStorage.setItem(this.historyKey, JSON.stringify(history));
    } catch (error) {
      console.error('Failed to save history:', error);
    }
  }

  /**
   * Load accessibility preferences
   */
  private loadAccessibilityPreferences(): void {
    try {
      const saved = localStorage.getItem('accessibility_preferences');
      if (saved) {
        const preferences = JSON.parse(saved);
        this.accessibilityOptions$.next({ 
          ...this.accessibilityOptions$.value, 
          ...preferences 
        });
      }
    } catch (error) {
      console.error('Failed to load accessibility preferences:', error);
    }
  }

  /**
   * Save accessibility preferences
   */
  public updateAccessibilityOptions(options: Partial<AccessibilityOptions>): void {
    const updated = { ...this.accessibilityOptions$.value, ...options };
    this.accessibilityOptions$.next(updated);
    
    try {
      localStorage.setItem('accessibility_preferences', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save accessibility preferences:', error);
    }
  }

  /**
   * Announce calculation result for screen readers
   */
  private announceResult(result: TResult): void {
    if (!result.isValid) return;

    const announcement = this.formatResult ? 
      this.formatResult(result) : 
      'Calculation completed';

    // Create a live region announcement
    const announcement_element = document.createElement('div');
    announcement_element.setAttribute('aria-live', 'polite');
    announcement_element.setAttribute('aria-atomic', 'true');
    announcement_element.style.position = 'absolute';
    announcement_element.style.left = '-10000px';
    announcement_element.textContent = announcement;
    
    document.body.appendChild(announcement_element);
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement_element);
    }, 1000);
  }

  /**
   * Generate export data
   */
  private async generateExport(result: TResult, options: ExportOptions): Promise<ExportResult> {
    const data = this.getExportData ? this.getExportData(result) : result;
    
    let exportData: string | Blob;
    let filename: string;

    switch (options.format) {
      case 'json':
        exportData = JSON.stringify(data, null, 2);
        filename = options.filename || `${this.getCalculatorConfig().id}-results.json`;
        break;
        
      case 'csv':
        exportData = this.convertToCSV(data);
        filename = options.filename || `${this.getCalculatorConfig().id}-results.csv`;
        break;
        
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }

    return {
      success: true,
      format: options.format,
      data: exportData,
      filename,
      size: typeof exportData === 'string' ? exportData.length : (exportData as Blob).size
    };
  }

  /**
   * Download generated file
   */
  private downloadFile(exportResult: ExportResult): void {
    const blob = exportResult.data instanceof Blob ? 
      exportResult.data : 
      new Blob([exportResult.data], { type: 'text/plain' });
      
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = exportResult.filename;
    link.click();
    
    URL.revokeObjectURL(url);
  }

  /**
   * Convert data to CSV format
   */
  private convertToCSV(data: any): string {
    // Simple CSV conversion - can be enhanced
    if (Array.isArray(data)) {
      const headers = Object.keys(data[0] || {});
      const csvRows = [headers.join(',')];
      
      for (const row of data) {
        const values = headers.map(header => {
          const val = row[header];
          return typeof val === 'string' ? `"${val}"` : val;
        });
        csvRows.push(values.join(','));
      }
      
      return csvRows.join('\n');
    } else {
      // Convert object to key-value CSV
      const rows = ['Key,Value'];
      for (const [key, value] of Object.entries(data)) {
        rows.push(`"${key}","${value}"`);
      }
      return rows.join('\n');
    }
  }

  /**
   * Utility methods
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('calculator_session_id');
    if (!sessionId) {
      sessionId = this.generateId();
      sessionStorage.setItem('calculator_session_id', sessionId);
    }
    return sessionId;
  }

  /**
   * Keyboard navigation support
   */
  public onKeyDown(event: KeyboardEvent, action: string): void {
    if (!this.accessibilityOptions$.value.keyboardNavigation) return;

    switch (event.key) {
      case 'Enter':
        if (action === 'calculate') {
          this.calculate(this.currentInput);
        }
        break;
        
      case 'Escape':
        if (action === 'reset') {
          this.reset();
        }
        break;
    }
  }

  /**
   * Check if a section is expanded
   */
  public isSectionExpanded(sectionId: string): boolean {
    return this.uiState$.value.expandedSections.includes(sectionId);
  }

  /**
   * Get current loading state
   */
  public isLoading(): boolean {
    return this.uiState$.value.isLoading;
  }

  /**
   * Get current errors
   */
  public getErrors(): string[] {
    return this.uiState$.value.errors;
  }

  /**
   * Get current warnings
   */
  public getWarnings(): string[] {
    return this.uiState$.value.warnings;
  }
}