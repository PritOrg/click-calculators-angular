import { Component } from '@angular/core';

@Component({
  selector: 'app-factorial-calculator',
  standalone: false,
  templateUrl: './factorial-calculator.component.html',
  styleUrl: './factorial-calculator.component.css',
})
export class FactorialCalculatorComponent {
  n: number | null = 5;
  factorial: string | null = null;
  formattedFactorial = '';
  steps: string[] = [];
  errorMessage?: string;

  constructor() {
    this.calculateFactorial();
  }

  calculateFactorial(): void {
    this.errorMessage = undefined;
    if (this.n === null || this.n < 0 || !Number.isInteger(this.n)) {
      this.factorial = null;
      this.formattedFactorial = '';
      this.steps = [];
      return;
    }

    if (this.n > 5000) {
      this.errorMessage = 'Please enter n ≤ 5000 for responsive calculation.';
      return;
    }

    let result = 1n;
    this.steps = [];
    for (let i = 1; i <= this.n; i++) {
      result *= BigInt(i);
      if (i <= 50) {
        this.steps.push(`${i}! = ${result.toString()}`);
      }
    }

    this.factorial = result.toString();
    this.formattedFactorial = this.formatLargeNumber(result);
  }

  formatLargeNumber(num: bigint): string {
    const s = num.toString();
    if (s.length <= 12) return s;
    return `${s[0]}.${s.slice(1, 7)} × 10^${s.length - 1} (approx)`;
  }

  copyToClipboard(): void {
    if (!this.factorial || typeof navigator === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard.writeText(this.factorial);
  }
}
