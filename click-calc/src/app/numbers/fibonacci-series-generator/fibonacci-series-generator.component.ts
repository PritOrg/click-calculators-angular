import { Component, OnInit } from '@angular/core';
import { ValidationService } from '../../shared/services/validation.service';
import { CalculationStep, FibonacciResult } from '../../shared/interfaces/calculator-interfaces';

/**
 * Fibonacci Series Generator Component
 *
 * Features:
 * - Generate Fibonacci series with specified number of terms
 * - Standard (0,1) or Alternative (1,1) starting values
 * - Linear or reversed display modes
 * - Golden ratio convergence analysis
 * - Visual representation and sum calculation
 * - Export functionality for the series
 *
 * Mathematical Background:
 * F(n) = F(n-1) + F(n-2), where F(0)=0, F(1)=1 (standard)
 * Golden Ratio = lim(F(n+1)/F(n)) as n approaches infinity ≈ 1.6180339887...
 */
@Component({
  selector: 'app-fibonacci-series-generator',
  standalone: false,
  templateUrl: './fibonacci-series-generator.component.html',
  styleUrl: './fibonacci-series-generator.component.css',
})
export class FibonacciSeriesGeneratorComponent implements OnInit {
  // Input Properties
  numberOfTerms: number = 10;
  startOption: 'standard' | 'alternative' = 'standard';
  displayMode: 'linear' | 'reversed' = 'linear';
  showGoldenRatio: boolean = true;
  showSum: boolean = true;
  showGraph: boolean = true;

  // Configuration Constants
  readonly minTerms = 1;
  readonly maxTerms = 1000;
  readonly goldenRatio = (1 + Math.sqrt(5)) / 2; // φ ≈ 1.6180339887...

  // Template helpers
  readonly Math = Math;

  // State Management
  result: FibonacciResult | null = null;
  steps: CalculationStep[] = [];
  isCalculating = false;
  error: string | null = null;

  // Golden Ratio Preset
  goldenRatioPresets = [
    { terms: 5, label: 'Quick Demo' },
    { terms: 10, label: 'Basic Series' },
    { terms: 20, label: 'Golden Ratio' },
    { terms: 50, label: 'High Precision' },
  ];

  constructor(private validationService: ValidationService) {}

  ngOnInit(): void {
    // Initialize with default calculation
    this.generateFibonacci();
  }

  /**
   * Handle input changes with real-time validation and calculation
   */
  onInputChange(): void {
    this.clearError();
    if (this.validateInputs()) {
      this.generateFibonacci();
    }
  }

  /**
   * Set preset values for quick testing
   */
  setPreset(preset: string): void {
    switch (preset) {
      case 'quick':
        this.numberOfTerms = 5;
        this.startOption = 'standard';
        this.displayMode = 'linear';
        break;
      case 'basic':
        this.numberOfTerms = 10;
        this.startOption = 'standard';
        this.displayMode = 'linear';
        break;
      case 'golden-ratio':
        this.numberOfTerms = 20;
        this.startOption = 'standard';
        this.displayMode = 'linear';
        this.showGoldenRatio = true;
        break;
      case 'high-precision':
        this.numberOfTerms = 50;
        this.startOption = 'standard';
        this.displayMode = 'linear';
        this.showGoldenRatio = true;
        break;
      case 'alternative-start':
        this.numberOfTerms = 10;
        this.startOption = 'alternative';
        this.displayMode = 'linear';
        break;
    }
    this.generateFibonacci();
  }

  /**
   * Main calculation method for generating Fibonacci series
   */
  generateFibonacci(): void {
    if (!this.validateInputs()) {
      return;
    }

    this.isCalculating = true;
    this.error = null;
    this.steps = [];

    try {
      const startTime = performance.now();

      // Initialize the series based on start option
      const series: number[] = [];
      let a = this.startOption === 'standard' ? 0 : 1;
      let b = 1;

      this.addStep(
        1,
        'Initialize Series',
        `Starting with ${this.startOption} sequence: F(0)=${a}, F(1)=${b}`,
        `First two terms: ${a}, ${b}`
      );

      // Generate the series
      series.push(a);
      if (this.numberOfTerms > 1) {
        series.push(b);
      }

      for (let i = 2; i < this.numberOfTerms; i++) {
        const next = a + b;
        series.push(next);

        if (i < 6) {
          // Show first few steps
          this.addStep(
            i + 1,
            `Calculate F(${i})`,
            `F(${i}) = F(${i - 1}) + F(${i - 2}) = ${a} + ${b} = ${next}`,
            `Term ${i + 1}: ${next}`
          );
        }

        a = b;
        b = next;
      }

      // Apply display mode
      const displaySeries = this.displayMode === 'reversed' ? [...series].reverse() : series;

      // Calculate additional properties
      const sum = series.reduce((acc, val) => acc + val, 0);
      const ratios = this.calculateGoldenRatios(series);
      const convergenceAnalysis = this.analyzeConvergence(ratios);

      // Performance metrics
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      // Prepare result
      this.result = {
        series: displaySeries,
        originalSeries: series,
        sum,
        ratios,
        convergenceValue: ratios.length > 0 ? ratios[ratios.length - 1] : 0,
        convergenceError: ratios.length > 0 ? Math.abs(ratios[ratios.length - 1] - this.goldenRatio) : 0,
        convergenceAnalysis,
        executionTime,
        largestTerm: Math.max(...series),
        averageValue: sum / series.length,
        startOption: this.startOption,
        displayMode: this.displayMode,
        isValid: true,
        hasError: false,
        timestamp: new Date(),
      };

      // Add summary steps
      this.addStep(
        this.steps.length + 1,
        'Calculate Sum',
        `Sum = ${series.join(' + ')} = ${sum}`,
        `Total sum: ${sum.toLocaleString()}`
      );

      if (this.showGoldenRatio && ratios.length > 0) {
        const finalRatio = ratios[ratios.length - 1];
        this.addStep(
          this.steps.length + 1,
          'Golden Ratio Analysis',
          `Final ratio F(${series.length})/F(${series.length - 1}) = ${series[series.length - 1]}/${series[series.length - 2]} = ${finalRatio.toFixed(10)}`,
          `Convergence: ${finalRatio.toFixed(10)} (Error: ${this.result.convergenceError.toFixed(10)})`
        );
      }
    } catch (error) {
      this.error = `Failed to generate Fibonacci series: ${error}`;
    } finally {
      this.isCalculating = false;
    }
  }

  /**
   * Calculate ratios between consecutive Fibonacci numbers
   */
  private calculateGoldenRatios(series: number[]): number[] {
    const ratios: number[] = [];

    for (let i = 1; i < series.length; i++) {
      if (series[i - 1] !== 0) {
        ratios.push(series[i] / series[i - 1]);
      }
    }

    return ratios;
  }

  /**
   * Analyze convergence to golden ratio
   */
  private analyzeConvergence(ratios: number[]): {
    isConverging: boolean;
    convergenceRate: number;
    stabilityIndex: number;
  } {
    if (ratios.length < 3) {
      return { isConverging: false, convergenceRate: 0, stabilityIndex: 0 };
    }

    // Check if ratios are getting closer to golden ratio
    const errors = ratios.map((ratio) => Math.abs(ratio - this.goldenRatio));
    const recentErrors = errors.slice(-5); // Last 5 ratios

    const isConverging = recentErrors.length > 1 && recentErrors[recentErrors.length - 1] < recentErrors[0];

    // Calculate convergence rate
    const convergenceRate = errors.length > 1 ? ((errors[0] - errors[errors.length - 1]) / errors[0]) * 100 : 0;

    // Stability index (how stable are recent ratios)
    const stabilityIndex = recentErrors.length > 0 ? 1 - (Math.max(...recentErrors) - Math.min(...recentErrors)) : 0;

    return { isConverging, convergenceRate, stabilityIndex };
  }

  /**
   * Input validation
   */
  private validateInputs(): boolean {
    // Validate number of terms
    const termsValidation = this.validationService.validateRange(
      this.numberOfTerms,
      this.minTerms,
      this.maxTerms,
      'Number of terms'
    );

    if (!termsValidation.valid) {
      this.error = termsValidation.error || 'Invalid input';
      return false;
    }

    // Additional validation for practical limits
    if (this.numberOfTerms > 100 && this.showGraph) {
      this.error = 'Graph display is disabled for series with more than 100 terms for performance reasons.';
      this.showGraph = false;
    }

    return true;
  }

  /**
   * Add calculation step for display
   */
  private addStep(stepNumber: number, title: string, description: string, result: string, explanation?: string): void {
    this.steps.push({
      stepNumber,
      title,
      description,
      result,
      explanation,
    });
  }

  /**
   * Clear error state
   */
  private clearError(): void {
    this.error = null;
  }

  /**
   * Reset all inputs and results
   */
  reset(): void {
    this.numberOfTerms = 10;
    this.startOption = 'standard';
    this.displayMode = 'linear';
    this.showGoldenRatio = true;
    this.showSum = true;
    this.showGraph = true;
    this.result = null;
    this.steps = [];
    this.error = null;
    this.isCalculating = false;

    // Regenerate with default values
    this.generateFibonacci();
  }

  /**
   * Copy series to clipboard
   */
  copySeries(): void {
    if (!this.result) return;

    try {
      const seriesText = this.result.series.join(', ');
      navigator.clipboard.writeText(seriesText).then(() => {
        // Could add a toast notification here
        console.log('Fibonacci series copied to clipboard');
      });
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }

  /**
   * Export series as CSV
   */
  exportCSV(): void {
    if (!this.result) return;

    try {
      const headers = ['Term Number', 'Fibonacci Value', 'Ratio to Previous'];
      const rows = this.result.originalSeries.map((value: number, index: number) => {
        const ratio = index > 0 && this.result?.ratios[index - 1] ? this.result.ratios[index - 1].toFixed(10) : 'N/A';
        return [index + 1, value, ratio];
      });

      const csvContent = [headers.join(','), ...rows.map((row: (string | number)[]) => row.join(','))].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `fibonacci_series_${this.numberOfTerms}_terms_${this.startOption}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      this.error = 'Failed to export CSV file.';
    }
  }

  /**
   * Get graph data for visualization
   */
  getGraphData(): { labels: string[]; values: number[] } | null {
    if (!this.result || !this.showGraph) return null;

    return {
      labels: this.result.originalSeries.map((_: number, index: number) => `F(${index})`),
      values: this.result.originalSeries,
    };
  }

  /**
   * Get color class for fibonacci number display
   */
  getFibonacciNumberClass(index: number): string {
    if (index === 0) return 'fib-first';
    if (index === 1) return 'fib-second';
    if (index < 5) return 'fib-early';
    if (index < 10) return 'fib-middle';
    return 'fib-late';
  }

  /**
   * Format large numbers for display
   */
  formatNumber(num: number): string {
    if (num < 1000) return num.toString();
    if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
    if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
    return (num / 1000000000).toFixed(1) + 'B';
  }

  /**
   * Get convergence status text
   */
  getConvergenceStatus(): string {
    if (!this.result?.convergenceAnalysis) return 'Unknown';

    const { isConverging, convergenceRate, stabilityIndex } = this.result.convergenceAnalysis;

    if (!isConverging) return 'Not Converging';
    if (convergenceRate > 80) return 'Rapidly Converging';
    if (convergenceRate > 50) return 'Moderately Converging';
    if (stabilityIndex > 0.9) return 'Highly Stable';
    return 'Slowly Converging';
  }

  /**
   * Get convergence color for status display
   */
  get convergenceStatusColor(): string {
    return this.getConvergenceColor();
  }

  get phyllotaxisPoints(): { cx: number; cy: number; r: number; fill: string }[] {
    const count = Math.min(180, Math.max(12, this.numberOfTerms * 8));
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const pts: { cx: number; cy: number; r: number; fill: string }[] = [];
    for (let i = 0; i < count; i++) {
      const radius = 6.5 * Math.sqrt(i);
      const theta = i * goldenAngle;
      const cx = 130 + radius * Math.cos(theta);
      const cy = 130 + radius * Math.sin(theta);
      pts.push({
        cx,
        cy,
        r: 2.2 + (i / count) * 1.8,
        fill: i % 2 === 0 ? '#0ea5e9' : '#6366f1',
      });
    }
    return pts;
  }

  get fibFormulaTex(): string {
    return 'F_n = F_{n-1} + F_{n-2}, \\quad \\lim_{n\\to\\infty}\\frac{F_{n+1}}{F_n} = \\varphi \\approx 1.61803';
  }

  getConvergenceColor(): string {
    if (!this.result?.convergenceAnalysis) return '#6c757d';

    const { isConverging, convergenceRate } = this.result.convergenceAnalysis;

    if (!isConverging) return '#dc3545';
    if (convergenceRate > 80) return '#28a745';
    if (convergenceRate > 50) return '#ffc107';
    return '#17a2b8';
  }
}
