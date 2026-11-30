import { Component } from '@angular/core';

@Component({
  selector: 'app-permutation-combination-calc',
  standalone: false,
  templateUrl: './permutation-combination-calc.component.html',
  styleUrl: './permutation-combination-calc.component.css',
})
export class PermutationCombinationCalcComponent {
  n: number | null = 5;
  r: number | null = 4;
  nPr: string | null = null;
  nCr: string | null = null;
  errorMessage = '';
  steps: string[] = [];

  constructor() {
    this.calculate();
  }

  factorialMy(n: number): string {
    if (n < 0 || !Number.isInteger(n) || n > 1000) return '—';
    let res = 1n;
    for (let i = 2; i <= n; i++) {
      res *= BigInt(i);
    }
    return res.toString();
  }

  calculate(): void {
    this.errorMessage = '';
    this.steps = [];
    this.nPr = null;
    this.nCr = null;

    if (this.n === null || this.r === null) {
      this.errorMessage = 'Please enter values for both n and r.';
      return;
    }

    if (!Number.isInteger(this.n) || !Number.isInteger(this.r) || this.n < 0 || this.r < 0) {
      this.errorMessage = 'n and r must be non-negative integers.';
      return;
    }

    if (this.n > 1000) {
      this.errorMessage = 'n must be ≤ 1000.';
      return;
    }

    if (this.n < this.r) {
      this.errorMessage = 'n must be greater than or equal to r.';
      return;
    }

    // Multiplicative BigInt computation avoids factorial overflow
    let perm = 1n;
    for (let i = 0; i < this.r; i++) {
      perm *= BigInt(this.n - i);
    }

    const k = Math.min(this.r, this.n - this.r);
    let comb = 1n;
    for (let i = 1; i <= k; i++) {
      comb = (comb * BigInt(this.n - k + i)) / BigInt(i);
    }

    this.nPr = perm.toString();
    this.nCr = comb.toString();

    this.steps.push(`P(${this.n}, ${this.r}) = ${this.n}! / (${this.n} - ${this.r})! = ${this.nPr}`);
    this.steps.push(`C(${this.n}, ${this.r}) = P(${this.n}, ${this.r}) / ${this.r}! = ${this.nCr}`);
  }
}
