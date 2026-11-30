import { Injectable } from '@angular/core';

import {
  BaseCalculationResult,
  CalculationStep,
  ValidationResult,
} from '../shared/interfaces/calculator-interfaces';
import { CalculatorService } from '../shared/interfaces/calculator-interfaces';

export interface PrimeNumberInput {
  startRange: number;
  endRange: number;
  showCount: boolean;
  showDensity: boolean;
  showGaps?: boolean;
}

export interface PrimeNumberResult extends BaseCalculationResult {
  primes: number[];
  totalCount: number;
  density: number;
  largestPrime: number;
  smallestPrime: number;
  gaps: { gap: number; startPrime: number; endPrime: number }[];
  executionTime: number;
}

@Injectable({
  providedIn: 'root',
})
export class PrimeNumberService
  implements CalculatorService<PrimeNumberInput, PrimeNumberResult>
{
  /**
   * Efficient Sieve of Eratosthenes algorithm
   */
  sieveOfEratosthenes(start: number, end: number): number[] {
    if (end < 2) return [];

    const prime: boolean[] = new Array(end + 1).fill(true);
    prime[0] = prime[1] = false;

    for (let p = 2; p * p <= end; p++) {
      if (prime[p]) {
        for (let i = p * p; i <= end; i += p) {
          prime[i] = false;
        }
      }
    }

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
  calculateDensity(primeCount: number, start: number, end: number): number {
    const totalNumbers = end - start + 1;
    return totalNumbers > 0 ? (primeCount / totalNumbers) * 100 : 0;
  }

  /**
   * Calculate gaps between consecutive primes
   */
  calculatePrimeGaps(primes: number[]): {
    gap: number;
    startPrime: number;
    endPrime: number;
  }[] {
    const gaps: { gap: number; startPrime: number; endPrime: number }[] = [];
    for (let i = 1; i < primes.length; i++) {
      gaps.push({
        gap: primes[i] - primes[i - 1],
        startPrime: primes[i - 1],
        endPrime: primes[i],
      });
    }
    return gaps.sort((a, b) => b.gap - a.gap).slice(0, 10);
  }

  /**
   * Check if a specific number is prime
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

  /**
   * Validate prime number input
   */
  validate(input: Partial<PrimeNumberInput>): ValidationResult {
    if (input.startRange === undefined || input.endRange === undefined) {
      return { valid: false, error: 'Start and end range are required' };
    }
    if (input.startRange < 1) {
      return { valid: false, error: 'Start range must be at least 1' };
    }
    if (input.endRange > 1000000) {
      return {
        valid: false,
        error: 'End range cannot exceed 1,000,000',
      };
    }
    if (input.startRange > input.endRange) {
      return { valid: false, error: 'Start range must be less than or equal to end range' };
    }
    if (input.endRange - input.startRange > 100000) {
      return {
        valid: true,
        warning: 'Large ranges may take longer to compute',
      };
    }
    return { valid: true };
  }

  /**
   * CalculatorService.calculate — pure calculation, no UI state
   */
  calculate(input: PrimeNumberInput): PrimeNumberResult {
    const validation = this.validate(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const startTime = performance.now();
    const primes = this.sieveOfEratosthenes(input.startRange, input.endRange);
    const endTime = performance.now();

    return {
      isValid: true,
      hasError: false,
      timestamp: new Date(),
      primes,
      totalCount: primes.length,
      density: this.calculateDensity(
        primes.length,
        input.startRange,
        input.endRange
      ),
      largestPrime: primes.length > 0 ? primes[primes.length - 1] : 0,
      smallestPrime: primes.length > 0 ? primes[0] : 0,
      gaps: input.showGaps ? this.calculatePrimeGaps(primes) : [],
      executionTime: endTime - startTime,
    };
  }

  /**
   * Generate step-by-step calculation steps
   */
  getSteps(input: PrimeNumberInput, result: PrimeNumberResult): CalculationStep[] {
    const steps: CalculationStep[] = [
      {
        stepNumber: 1,
        title: 'Range Validation',
        description: `Checking range: ${input.startRange} to ${input.endRange}`,
        result: `Range contains ${input.endRange - input.startRange + 1} numbers`,
        explanation:
          'First, we validate the input range and count total numbers to check',
      },
      {
        stepNumber: 2,
        title: 'Sieve of Eratosthenes',
        description: 'Apply efficient prime-finding algorithm',
        result: `Found ${result.totalCount} prime numbers`,
        explanation:
          'The Sieve of Eratosthenes systematically eliminates composite numbers by marking multiples of each prime',
      },
      {
        stepNumber: 3,
        title: 'Prime Collection',
        description: 'Collect all unmarked numbers as primes',
        result: `Found primes: ${result.primes
          .slice(0, 10)
          .join(', ')}${result.primes.length > 10 ? '...' : ''}`,
        explanation: 'Numbers not marked as composite are prime numbers',
      },
      {
        stepNumber: 4,
        title: 'Statistical Analysis',
        description: 'Calculate prime density and distribution',
        result: `Density: ${result.density.toFixed(2)}%, Execution time: ${result.executionTime.toFixed(2)}ms`,
        explanation:
          'Prime density decreases as numbers get larger (Prime Number Theorem)',
      },
    ];

    if (input.showGaps && result.gaps.length > 0) {
      steps.push({
        stepNumber: 5,
        title: 'Prime Gap Analysis',
        description: 'Analyze gaps between consecutive primes',
        result: `Largest gap: ${result.gaps[0].gap} (between ${result.gaps[0].startPrime} and ${result.gaps[0].endPrime})`,
        explanation:
          'Prime gaps tend to increase as numbers get larger, though irregularly',
      });
    }

    return steps;
  }
}
