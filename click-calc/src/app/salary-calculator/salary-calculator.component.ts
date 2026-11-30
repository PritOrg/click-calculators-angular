import { Component } from '@angular/core';
import { ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-salary-calculator',
  templateUrl: './salary-calculator.component.html',
  styleUrls: ['./salary-calculator.component.css', '../../matStyles.css'],
  standalone: false,
})
export class SalaryCalculatorComponent {
  salary = 60000;
  hoursPerWeek = 40;
  weeksPerYear = 52;

  monthlySalary = 0;
  biweeklySalary = 0;
  weeklySalary = 0;
  dailySalary = 0;
  hourlyWage = 0;
  hasResult = false;
  errorMessage?: string;

  chartConfig?: ChartConfiguration;
  readonly formulaTex = '\\text{Hourly} = \\frac{\\text{Annual Salary}}{\\text{Weeks/Year} \\times \\text{Hours/Week}}';
  substitutedTex = '';
  copyText = '';

  constructor() {
    this.calculateSalaries();
  }

  applyPreset(annual: number): void {
    this.salary = annual;
    this.calculateSalaries();
  }

  reset(): void {
    this.salary = 60000;
    this.hoursPerWeek = 40;
    this.weeksPerYear = 52;
    this.calculateSalaries();
  }

  calculateSalaries(): void {
    if (this.salary <= 0 || this.hoursPerWeek <= 0 || this.weeksPerYear <= 0) {
      this.hasResult = false;
      this.errorMessage = 'Annual salary, hours per week, and weeks per year must all be positive.';
      return;
    }

    this.errorMessage = undefined;
    this.monthlySalary = this.salary / 12;
    this.weeklySalary = this.salary / this.weeksPerYear;
    this.biweeklySalary = 2 * this.weeklySalary;
    this.dailySalary = this.weeklySalary / 5;
    this.hourlyWage = this.weeklySalary / this.hoursPerWeek;
    this.hasResult = true;

    this.substitutedTex = `\\text{Hourly} = \\frac{${this.salary.toLocaleString()}}{${this.weeksPerYear} \\times ${this.hoursPerWeek}} = ${this.hourlyWage.toFixed(2)}`;
    this.copyText = `Annual: $${this.salary.toLocaleString()} | Monthly: $${this.monthlySalary.toFixed(2)} | Hourly: $${this.hourlyWage.toFixed(2)}`;

    this.chartConfig = {
      type: 'bar',
      data: {
        labels: ['Monthly', 'Bi-weekly', 'Weekly', 'Daily'],
        datasets: [
          {
            label: 'Pay Period Amount ($)',
            data: [
              Math.round(this.monthlySalary),
              Math.round(this.biweeklySalary),
              Math.round(this.weeklySalary),
              Math.round(this.dailySalary),
            ],
            backgroundColor: ['#0ea5e9', '#6366f1', '#10b981', '#f59e0b'],
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    };
  }
}
