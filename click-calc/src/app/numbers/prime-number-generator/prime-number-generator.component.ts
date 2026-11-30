import { Component, OnInit } from '@angular/core';
import { ValidationService } from '../../shared/services/validation.service';
import { PrimeNumberService, PrimeNumberInput, PrimeNumberResult } from '../../services/prime-number.service';
import { CalculationStep } from '../../shared/interfaces/calculator-interfaces';

@Component({
  selector: 'app-prime-number-generator',
  standalone: false,
  templateUrl: './prime-number-generator.component.html',
  styleUrl: './prime-number-generator.component.css',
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
  maxRange = 1000000;
  minRange = 1;

  constructor(
    private validationService: ValidationService,
    private primeService: PrimeNumberService
  ) {}

  ngOnInit() {
    this.generatePrimes();
  }

  generatePrimes() {
    this.error = null;
    this.isCalculating = true;

    setTimeout(() => {
      try {
        const input: PrimeNumberInput = {
          startRange: this.startRange,
          endRange: this.endRange,
          showCount: this.showCount,
          showDensity: this.showDensity,
        };

        const validation = this.primeService.validate(input);
        if (!validation.valid) {
          throw new Error(validation.error!);
        }

        this.result = this.primeService.calculate(input);
        this.steps = this.primeService.getSteps(input, this.result);

        this.validationService.showSuccess(
          `Found ${this.result.totalCount} prime numbers!`
        );
      } catch (err: any) {
        this.error = err.message;
        this.result = null;
        this.validationService.showError(err.message);
      } finally {
        this.isCalculating = false;
      }
    }, 100);
  }

  onInputChange() {
    this.error = null;
    this.generatePrimes();
  }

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
        index > 0 ? (prime - this.result!.primes[index - 1]).toString() : '0',
      ])
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `primes_${this.startRange}_to_${this.endRange}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    this.validationService.showSuccess('CSV exported successfully!');
  }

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
        this.startRange = 1;
        this.endRange = 541;
        break;
    }
    this.generatePrimes();
  }

  checkSinglePrime(number: number): boolean {
    return this.primeService.checkSinglePrime(number);
  }

  nextPrime(number: number): number {
    return this.primeService.nextPrime(number);
  }
}
