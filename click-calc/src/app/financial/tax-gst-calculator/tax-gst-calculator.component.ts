import { Component } from '@angular/core';
import { ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-tax-gst-calculator',
  standalone: false,
  templateUrl: './tax-gst-calculator.component.html',
  styleUrl: './tax-gst-calculator.component.css',
})
export class TaxGstCalculatorComponent {
  amount = 10000;
  taxRate = 10;
  gstRate = 18;
  isInclusive = false;

  baseAmount = 10000;
  totalTax = 0;
  totalGST = 0;
  finalAmount = 0;
  hasResult = false;
  errorMessage?: string;

  chartConfig?: ChartConfiguration;
  readonly formulaTex =
    '\\text{Total} = \\text{Base} \\times \\left(1 + \\frac{r_{\\text{tax}} + r_{\\text{GST}}}{100}\\right)';
  substitutedTex = '';
  copyText = '';

  constructor() {
    this.calculateTaxGST();
  }

  applyGstSlab(gst: number): void {
    this.gstRate = gst;
    this.calculateTaxGST();
  }

  reset(): void {
    this.amount = 10000;
    this.taxRate = 10;
    this.gstRate = 18;
    this.isInclusive = false;
    this.calculateTaxGST();
  }

  calculateTaxGST(): void {
    if (!this.amount || this.amount <= 0 || this.taxRate < 0 || this.gstRate < 0) {
      this.hasResult = false;
      this.errorMessage = 'Enter a positive amount and non-negative tax/GST rates.';
      return;
    }

    this.errorMessage = undefined;
    const combinedRate = (this.taxRate + this.gstRate) / 100;

    if (this.isInclusive) {
      this.baseAmount = this.amount / (1 + combinedRate);
      this.totalTax = (this.baseAmount * this.taxRate) / 100;
      this.totalGST = (this.baseAmount * this.gstRate) / 100;
      this.finalAmount = this.amount;
    } else {
      this.baseAmount = this.amount;
      this.totalTax = (this.amount * this.taxRate) / 100;
      this.totalGST = (this.amount * this.gstRate) / 100;
      this.finalAmount = this.amount + this.totalTax + this.totalGST;
    }

    this.hasResult = true;
    this.substitutedTex = `\\text{Total} = ${this.baseAmount.toFixed(2)} \\times \\left(1 + \\frac{${this.taxRate} + ${this.gstRate}}{100}\\right) = ${this.finalAmount.toFixed(2)}`;
    this.copyText = `Base: ₹${this.baseAmount.toFixed(2)} | Tax: ₹${this.totalTax.toFixed(2)} | GST: ₹${this.totalGST.toFixed(2)} | Final: ₹${this.finalAmount.toFixed(2)}`;

    this.chartConfig = {
      type: 'doughnut',
      data: {
        labels: ['Base Amount', `Tax (${this.taxRate}%)`, `GST (${this.gstRate}%)`],
        datasets: [
          {
            data: [
              Number(this.baseAmount.toFixed(2)),
              Number(this.totalTax.toFixed(2)),
              Number(this.totalGST.toFixed(2)),
            ],
            backgroundColor: ['#0ea5e9', '#f59e0b', '#8b5cf6'],
            borderWidth: 0,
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
