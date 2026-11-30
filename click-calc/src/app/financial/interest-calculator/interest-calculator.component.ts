import { Component, OnInit } from '@angular/core';
import { ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-interest-calculator',
  standalone: false,
  templateUrl: './interest-calculator.component.html',
  styleUrl: './interest-calculator.component.css',
})
export class InterestCalculatorComponent implements OnInit {
  principal = 10000;
  rate = 8;
  time = 10;
  frequency = 1;

  simpleInterest = 0;
  totalSimpleAmount = 0;
  compoundInterest = 0;
  totalCompoundAmount = 0;
  continuousAmount = 0;
  ruleOf72Years = 0;
  resultsAvailable = false;
  errorMessage?: string;

  chartConfig?: ChartConfiguration;
  readonly formulaTex = 'A_{CI} = P\\left(1 + \\frac{r}{n}\\right)^{nt}, \\quad A_{SI} = P(1 + rt)';
  substitutedTex = '';
  copyText = '';

  ngOnInit(): void {
    this.calculateInterest();
  }

  reset(): void {
    this.principal = 10000;
    this.rate = 8;
    this.time = 10;
    this.frequency = 1;
    this.calculateInterest();
  }

  calculateInterest(): void {
    if (!this.principal || this.principal <= 0 || !this.rate || this.rate < 0 || !this.time || this.time <= 0) {
      this.resultsAvailable = false;
      this.errorMessage = 'Please enter positive principal and time, and a non-negative interest rate.';
      return;
    }

    this.errorMessage = undefined;
    this.simpleInterest = (this.principal * this.rate * this.time) / 100;
    this.totalSimpleAmount = this.principal + this.simpleInterest;

    const ratePerPeriod = this.rate / (this.frequency * 100);
    const exponent = this.frequency * this.time;
    this.totalCompoundAmount = this.principal * Math.pow(1 + ratePerPeriod, exponent);
    this.compoundInterest = this.totalCompoundAmount - this.principal;
    this.continuousAmount = this.principal * Math.exp((this.rate / 100) * this.time);
    this.ruleOf72Years = this.rate > 0 ? 72 / this.rate : 0;
    this.resultsAvailable = true;

    const rDec = (this.rate / 100).toFixed(3);
    this.substitutedTex = `A_{CI} = ${this.principal.toLocaleString()}\\left(1 + \\frac{${rDec}}{${this.frequency}}\\right)^{${this.frequency}\\cdot${this.time}} = ${this.totalCompoundAmount.toFixed(2)}`;
    this.copyText = `Simple Total: ₹${this.totalSimpleAmount.toFixed(2)} | Compound Total: ₹${this.totalCompoundAmount.toFixed(2)}`;

    const labels: string[] = [];
    const siSeries: number[] = [];
    const ciSeries: number[] = [];
    for (let y = 0; y <= this.time; y++) {
      labels.push(`Yr ${y}`);
      siSeries.push(Math.round(this.principal + (this.principal * this.rate * y) / 100));
      ciSeries.push(Math.round(this.principal * Math.pow(1 + ratePerPeriod, this.frequency * y)));
    }

    this.chartConfig = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Compound Interest Total',
            data: ciSeries,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            fill: true,
            tension: 0.25,
          },
          {
            label: 'Simple Interest Total',
            data: siSeries,
            borderColor: '#0ea5e9',
            borderDash: [5, 5],
            tension: 0,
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
}
