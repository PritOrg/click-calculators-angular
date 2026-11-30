import { Component, OnInit } from '@angular/core';
import { ValidationService } from '../../shared/services/validation.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { 
  BaseCalculationResult, 
  ValidationResult, 
  CalculationStep 
} from '../../shared/interfaces/calculator-interfaces';

// Prime Number Generator specific interfaces
export interface PrimeNumberInput {
  startRange: number;
  endRange: number;
  showCount: boolean;
  showDensity: boolean;
}

export interface PrimeNumberResult extends BaseCalculationResult {
  primes: number[];
  totalCount: number;
  density: number;
  largestPrime: number;
  smallestPrime: number;
  gaps: { gap: number, startPrime: number, endPrime: number }[];
  executionTime: number;
}

@Component({
  selector: 'app-prime-number-generator',
  standalone: false,
  templateUrl: './prime-number-generator.component.html',
  styleUrl: './prime-number-generator.component.css'
})
export class PrimeNumberGeneratorComponent implements OnInit {
  // Input properties
  startRange: number = 1;
  endRange: number = 100;
  showCount: boolean = true;
  showDensity: boolean = true;
  showGaps: boolean = false;

  // Output properties
  result: PrimeNumberResult | null = null;
  isCalculating: boolean = false;
  error: string | null = null;
  steps: CalculationStep[] = [];

  // UI properties
  maxRange = 1000000; // 1 million
  minRange = 1;

  constructor(
    private validationService: ValidationService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.generatePrimes();
  }

  /**
   * Main prime generation method
   */
  generatePrimes() {
    this.error = null;
    this.isCalculating = true;
    
    // Add delay for UX
    setTimeout(() => {
      try {
        const validation = this.validateInput();
        if (!validation.valid) {
          throw new Error(validation.error!);
        }

        const startTime = performance.now();
        const primes = this.sieveOfEratosthenes(this.startRange, this.endRange);
        const endTime = performance.now();

        this.result = {
          isValid: true,
          hasError: false,
          timestamp: new Date(),
          primes,
          totalCount: primes.length,
          density: this.calculateDensity(primes.length, this.startRange, this.endRange),
          largestPrime: primes.length > 0 ? primes[primes.length - 1] : 0,
          smallestPrime: primes.length > 0 ? primes[0] : 0,
          gaps: this.showGaps ? this.calculatePrimeGaps(primes) : [],
          executionTime: endTime - startTime
        };

        this.generateSteps();
        this.validationService.showSuccess(`Found ${primes.length} prime numbers!`);

      } catch (err: any) {
        this.error = err.message;
        this.result = null;
        this.validationService.showError(err.message);
      } finally {
        this.isCalculating = false;
      }
    }, 100);
  }

  /**
   * Efficient Sieve of Eratosthenes algorithm
   */
  private sieveOfEratosthenes(start: number, end: number): number[] {
    if (end < 2) return [];

    // Create a boolean array and initialize all entries as true
    const prime: boolean[] = new Array(end + 1).fill(true);
    prime[0] = prime[1] = false;

    for (let p = 2; p * p <= end; p++) {
      if (prime[p]) {
        // Update all multiples of p
        for (let i = p * p; i <= end; i += p) {
          prime[i] = false;
        }
      }
    }

    // Collect primes in the range
    const primes: number[] = [];
    for (let i = Math.max(2, start); i <= end; i++) {
      if (prime[i]) {
        primes.push(i);
      }
    }

    return primes;
  }

  /**
   * Calculate prime density percentage
   */
  private calculateDensity(primeCount: number, start: number, end: number): number {
    const totalNumbers = end - start + 1;
    return totalNumbers > 0 ? (primeCount / totalNumbers) * 100 : 0;
  }

  /**
   * Calculate gaps between consecutive primes
   */
  private calculatePrimeGaps(primes: number[]): { gap: number, startPrime: number, endPrime: number }[] {
    const gaps = [];
    for (let i = 1; i < primes.length; i++) {
      const gap = primes[i] - primes[i - 1];
      gaps.push({
        gap,
        startPrime: primes[i - 1],
        endPrime: primes[i]
      });
    }
    return gaps.sort((a, b) => b.gap - a.gap).slice(0, 10); // Top 10 largest gaps
  }

  /**
   * Generate calculation steps
   */
  private generateSteps() {
    if (!this.result) return;

    this.steps = [
      {
        stepNumber: 1,
        title: 'Range Validation',
        description: `Checking range: ${this.startRange} to ${this.endRange}`,
        result: `Range contains ${this.endRange - this.startRange + 1} numbers`,
        explanation: 'First, we validate the input range and count total numbers to check'
      },
      {
        stepNumber: 2,
        title: 'Sieve of Eratosthenes',
        description: 'Apply efficient prime-finding algorithm',
        result: `Algorithm marked ${this.result.totalCount} numbers as prime`,
        explanation: 'The Sieve of Eratosthenes systematically eliminates composite numbers by marking multiples of each prime'
      },
      {
        stepNumber: 3,
        title: 'Prime Collection',
        description: 'Collect all unmarked numbers as primes',
        result: `Found primes: ${this.result.primes.slice(0, 10).join(', ')}${this.result.primes.length > 10 ? '...' : ''}`,
        explanation: 'Numbers not marked as composite are prime numbers'
      },
      {
        stepNumber: 4,
        title: 'Statistical Analysis',
        description: 'Calculate prime density and distribution',
        result: `Density: ${this.result.density.toFixed(2)}%, Execution time: ${this.result.executionTime.toFixed(2)}ms`,
        explanation: 'Prime density decreases as numbers get larger (Prime Number Theorem)'
      }
    ];

    if (this.showGaps && this.result.gaps.length > 0) {
      this.steps.push({
        stepNumber: 5,
        title: 'Prime Gap Analysis',
        description: 'Analyze gaps between consecutive primes',
        result: `Largest gap: ${this.result.gaps[0].gap} (between ${this.result.gaps[0].startPrime} and ${this.result.gaps[0].endPrime})`,
        explanation: 'Prime gaps tend to increase as numbers get larger, though irregularly'
      });
    }
  }

  /**
   * Input validation
   */
  private validateInput(): ValidationResult {
    if (this.startRange < this.minRange) {
      return { valid: false, error: `Start range must be at least ${this.minRange}` };
    }

    if (this.endRange > this.maxRange) {
      return { valid: false, error: `End range cannot exceed ${this.maxRange.toLocaleString()}` };
    }

    if (this.startRange >= this.endRange) {
      return { valid: false, error: 'Start range must be less than end range' };
    }

    if (this.endRange - this.startRange > 100000) {
      return { valid: false, warning: 'Large ranges may take longer to compute' };
    }

    return { valid: true };
  }

  /**
   * Real-time input change handler
   */
  onInputChange() {
    this.error = null;
    this.generatePrimes();
  }

  /**
   * Reset to default values
   */
  reset() {
    this.startRange = 1;
    this.endRange = 100;
    this.showCount = true;
    this.showDensity = true;
    this.showGaps = false;
    this.error = null;
    this.result = null;
    this.steps = [];
    this.validationService.showSuccess('Calculator reset successfully');
    this.generatePrimes();
  }

  /**
   * Copy primes to clipboard
   */
  async copyPrimes() {
    if (!this.result || this.result.primes.length === 0) {
      this.validationService.showError('No primes to copy');
      return;
    }

    try {
      const primesText = this.result.primes.join(', ');
      await navigator.clipboard.writeText(primesText);
      this.validationService.showSuccess('Primes copied to clipboard!');
    } catch (error) {
      this.validationService.showError('Failed to copy to clipboard');
    }
  }

  /**
   * Export primes as CSV
   */
  exportCSV() {
    if (!this.result || this.result.primes.length === 0) {
      this.validationService.showError('No data to export');
      return;
    }

    const csvData = [
      ['Index', 'Prime Number', 'Gap (from previous)'],
      ...this.result.primes.map((prime, index) => [
        (index + 1).toString(),
        prime.toString(),
        index > 0 ? (prime - this.result!.primes[index - 1]).toString() : '0'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `primes_${this.startRange}_to_${this.endRange}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    this.validationService.showSuccess('CSV exported successfully!');
  }

  /**
   * Quick preset ranges
   */
  setPreset(preset: string) {
    switch (preset) {
      case 'small':
        this.startRange = 1;
        this.endRange = 100;
        break;
      case 'medium':
        this.startRange = 1;
        this.endRange = 1000;
        break;
      case 'large':
        this.startRange = 1;
        this.endRange = 10000;
        break;
      case 'first-100-primes':
        // This will need a different approach - generate until we have 100 primes
        this.startRange = 1;
        this.endRange = 541; // 100th prime
        break;
    }
    this.generatePrimes();
  }

  /**
   * Check if a specific number is prime (for educational purposes)
   */
  checkSinglePrime(number: number): boolean {
    if (number < 2) return false;
    if (number === 2) return true;
    if (number % 2 === 0) return false;
    
    for (let i = 3; i * i <= number; i += 2) {
      if (number % i === 0) return false;
    }
    return true;
  }

  /**
   * Generate next prime after given number
   */
  nextPrime(number: number): number {
    let candidate = number + 1;
    while (!this.checkSinglePrime(candidate)) {
      candidate++;
    }
    return candidate;
  }
}