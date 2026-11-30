import { Component, OnInit } from '@angular/core';
import { ChartConfiguration } from 'chart.js/auto';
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
  startRange = 1;
  endRange = 100;
  showCount = true;
  showDensity = true;
  showGaps = true;

  result: PrimeNumberResult | null = null;
  isCalculating = false;
  error: string | null = null;
  steps: CalculationStep[] = [];

  maxRange = 1000000;
  minRange = 1;

  chartConfig?: ChartConfiguration;
  readonly formulaTex = '\\pi(n) \\approx \\frac{n}{\\ln(n)}';
  substitutedTex = '';
  copyText = '';

  constructor(
    private validationService: ValidationService,
    private primeService: PrimeNumberService
  ) {}

  ngOnInit(): void {
    this.generatePrimes();
  }

  generatePrimes(): void {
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
          throw new Error(validation.error || 'Invalid range');
        }

        this.result = this.primeService.calculate(input);
        this.steps = this.primeService.getSteps(input, this.result);
        this.buildChart();

        const approx = this.endRange > 2 ? Math.round(this.endRange / Math.log(this.endRange)) : 0;
        this.substitutedTex = `\\pi(${this.endRange}) \\approx \\frac{${this.endRange}}{\\ln(${this.endRange})} \\approx ${approx}, \\quad \\text{Actual} = ${this.result.totalCount}`;
        this.copyText = this.result.primes.slice(0, 200).join(', ');
      } catch (err: unknown) {
        this.error = (err as Error)?.message || 'Calculation failed';
        this.result = null;
      } finally {
        this.isCalculating = false;
      }
    }, 30);
  }

  private buildChart(): void {
    if (!this.result || this.result.primes.length < 2) {
      this.chartConfig = undefined;
      return;
    }
    const primes = this.result.primes.slice(0, 80);
    const labels: string[] = [];
    const gaps: number[] = [];
    for (let i = 1; i < primes.length; i++) {
      labels.push(`${primes[i - 1]}→${primes[i]}`);
      gaps.push(primes[i] - primes[i - 1]);
    }
    this.chartConfig = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Prime Gap (pᵢ₊₁ − pᵢ)',
            data: gaps,
            backgroundColor: '#0ea5e9',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
      },
    };
  }

  onInputChange(): void {
    this.error = null;
    this.generatePrimes();
  }

  setPreset(preset: 'small' | 'medium' | 'large' | 'first-100-primes'): void {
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
        this.startRange = 2;
        this.endRange = 541;
        break;
    }
    this.generatePrimes();
  }

  get sieveGridNumbers(): number[] {
    const start = Math.max(2, this.startRange);
    const end = Math.min(this.endRange, start + 200);
    const nums: number[] = [];
    for (let i = start; i <= end; i++) {
      nums.push(i);
    }
    return nums;
  }

  isPrimeInResult(n: number): boolean {
    return this.result?.primes.includes(n) ?? false;
  }

  reset(): void {
    this.startRange = 1;
    this.endRange = 100;
    this.showCount = true;
    this.showDensity = true;
    this.showGaps = true;
    this.error = null;
    this.validationService.showSuccess('Calculator reset');
    this.generatePrimes();
  }
}
