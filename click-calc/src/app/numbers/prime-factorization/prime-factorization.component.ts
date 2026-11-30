import { Component, OnInit } from '@angular/core';

interface FactorStep {
  value: number;
  divisor?: number;
}

@Component({
  selector: 'app-prime-factorization',
  standalone: false,
  templateUrl: './prime-factorization.component.html',
  styleUrl: './prime-factorization.component.css',
})
export class PrimeFactorizationComponent implements OnInit {
  inputNumber = 360;
  primeFactors: number[] = [];
  exponentialForm = '';
  primeTree: FactorStep[] = [];
  showPrimeIndex = false;
  primeIndex = 0;
  primeValue = 0;
  inputError?: string;

  readonly formulaTex = 'n = p_1^{e_1} \\cdot p_2^{e_2} \\cdots p_k^{e_k}';
  substitutedTex = '';
  copyText = '';

  ngOnInit(): void {
    this.calculatePrimeFactors();
  }

  applyPreset(n: number): void {
    this.inputNumber = n;
    this.calculatePrimeFactors();
  }

  reset(): void {
    this.applyPreset(360);
  }

  calculatePrimeFactors(): void {
    if (!this.inputNumber || this.inputNumber < 2 || !Number.isInteger(this.inputNumber)) {
      this.inputError = 'Please enter an integer greater than or equal to 2.';
      this.primeFactors = [];
      this.primeTree = [];
      return;
    }

    if (this.inputNumber > 10_000_000_000_000) {
      this.inputError = 'Number exceeds 10 trillion. Please input a smaller integer.';
      return;
    }

    this.inputError = undefined;
    this.primeFactors = this.getPrimeFactors(this.inputNumber);
    this.exponentialForm = this.getExponentialForm(this.primeFactors);
    this.primeTree = this.buildPrimeTree(this.inputNumber, this.primeFactors);

    if (this.inputNumber <= 2000) {
      this.showPrimeIndex = true;
      this.primeIndex = this.inputNumber;
      this.primeValue = this.getNthPrime(this.primeIndex);
    } else {
      this.showPrimeIndex = false;
    }

    this.substitutedTex = `${this.inputNumber} = ${this.exponentialForm.replace(/×/g, '\\cdot')}`;
    this.copyText = `${this.inputNumber} = ${this.exponentialForm} (Factors: ${this.primeFactors.join(', ')})`;
  }

  getPrimeFactors(num: number): number[] {
    const factors: number[] = [];
    let divisor = 2;
    let remaining = num;
    while (remaining >= 2 && divisor * divisor <= remaining) {
      if (remaining % divisor === 0) {
        factors.push(divisor);
        remaining = remaining / divisor;
      } else {
        divisor++;
      }
    }
    if (remaining > 1) {
      factors.push(remaining);
    }
    return factors;
  }

  getExponentialForm(factors: number[]): string {
    const counts: Record<number, number> = factors.reduce((acc: Record<number, number>, factor: number) => {
      acc[factor] = (acc[factor] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([factor, count]) => (count > 1 ? `${factor}^{${count}}` : `${factor}`))
      .join(' × ');
  }

  buildPrimeTree(num: number, factors: number[]): FactorStep[] {
    const tree: FactorStep[] = [];
    let current = num;
    for (const factor of factors) {
      tree.push({ value: current, divisor: factor });
      current = current / factor;
    }
    tree.push({ value: 1 });
    return tree;
  }

  getNthPrime(n: number): number {
    if (n <= 0) return -1;
    const primes: number[] = [];
    let candidate = 2;
    while (primes.length < n) {
      if (this.isPrime(candidate)) {
        primes.push(candidate);
      }
      candidate++;
    }
    return primes[n - 1];
  }

  isPrime(num: number): boolean {
    if (num < 2) return false;
    for (let i = 2, sqrt = Math.sqrt(num); i <= sqrt; i++) {
      if (num % i === 0) return false;
    }
    return true;
  }
}
