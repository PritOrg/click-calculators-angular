import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartConfiguration } from 'chart.js/auto';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

export interface EMIResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  loanAmount: number;
  monthlyRate: number;
  totalMonths: number;
  effectiveAnnualRate: number;
  amortizationSchedule: EMIAmortizationEntry[];
  interestPercentage: number;
  principalPercentage: number;
}

export interface EMIAmortizationEntry {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface EMPreset {
  label: string;
  amount: number;
  rate: number;
  years: number;
  locale?: string;
}

@Component({
  selector: 'app-emi-calculator',
  standalone: false,
  templateUrl: './emi-calculator.component.html',
  styleUrl: './emi-calculator.component.css',
})
export class EmiCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  // Inputs
  loanAmount = 500000;
  annualInterestRate = 7.5;
  loanTenure = 5;
  extraPayment = 0;
  pmaySubsidy = false;

  // Results
  emi = 0;
  totalPayment = 0;
  totalInterest = 0;
  monthlyInterestRate = 0;
  totalMonths = 0;
  effectiveAnnualRate = 0;
  interestPercentage = 0;
  principalPercentage = 0;
  amortizationSchedule: EMIAmortizationEntry[] = [];
  hasResult = false;
  errorMessage?: string;
  warningMessage?: string;

  // Shell properties
  copyText = '';
  shareUrl = '';
  chartConfig?: ChartConfiguration;
  readonly Math = Math;

  // Formulas (KaTeX)
  readonly formulaTex = 'EMI = \\frac{P \\cdot r \\cdot (1 + r)^n}{(1 + r)^n - 1}';
  substitutedTex = '';
  methodName = 'Reducing Balance EMI';
  methodComplexity = 'O(1) Closed-form';
  methodExplanation =
    'Each monthly EMI pays off accrued interest on the remaining principal first, and the rest reduces the principal. Early months are interest-heavy; later months are principal-heavy.';

  commonMistake =
    'A longer tenure lowers the EMI but dramatically increases total interest. A 20-year loan can cost nearly 2× the principal in interest alone.';

  realWorldExample =
    'Home loan of ₹50,00,000 at 8.5% for 20 years: EMI ≈ ₹43,391, total interest ≈ ₹54,13,840 — more than the loan principal itself.';

  // Presets - Indianized + Globalized
  presets: EMPreset[] = [
    { label: 'Home Loan (₹50L)', amount: 5000000, rate: 8.5, years: 20, locale: 'en-IN' },
    { label: 'Home Loan (₹75L)', amount: 7500000, rate: 8.75, years: 20, locale: 'en-IN' },
    { label: 'Car Loan (₹8L)', amount: 800000, rate: 9.2, years: 5, locale: 'en-IN' },
    { label: 'Personal (₹3L)', amount: 300000, rate: 12, years: 3, locale: 'en-IN' },
    { label: 'Mortgage ($500k)', amount: 500000, rate: 6.5, years: 30, locale: 'en-US' },
    { label: 'Mortgage (£300k)', amount: 300000, rate: 5.2, years: 25, locale: 'en-GB' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.recalculateFromUrl();
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const p = Number(params['p']);
      const r = Number(params['r']);
      const n = Number(params['n']);
      const x = Number(params['x']);
      if (p > 0) this.loanAmount = p;
      if (!isNaN(r) && r >= 0) this.annualInterestRate = r;
      if (n > 0) this.loanTenure = n;
      if (!isNaN(x) && x >= 0) this.extraPayment = x;
      this.pmaySubsidy = params['pmay'] === 'true';
      this.calculateEMI(false);
    } else {
      this.calculateEMI(true);
    }
  }

  applyPreset(preset: EMPreset): void {
    this.loanAmount = preset.amount;
    this.annualInterestRate = preset.rate;
    this.loanTenure = preset.years;
    this.extraPayment = 0;
    this.pmaySubsidy = false;
    this.calculateEMI(true);
  }

  reset(): void {
    this.applyPreset(this.presets[0]);
  }

  onInputChange(): void {
    this.calculateEMI(true);
  }

  calculateEMI(syncUrl = true): void {
    if (
      !this.loanAmount ||
      this.loanAmount <= 0 ||
      this.annualInterestRate === null ||
      this.annualInterestRate < 0 ||
      !this.loanTenure ||
      this.loanTenure <= 0
    ) {
      this.emi = 0;
      this.totalPayment = 0;
      this.totalInterest = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter positive loan amount and tenure, and a non-negative interest rate.';
      return;
    }

    this.errorMessage = undefined;
    this.monthlyInterestRate = this.annualInterestRate / (12 * 100);
    this.totalMonths = Math.round(this.loanTenure * 12);

    // Zero interest rate handling
    if (this.monthlyInterestRate === 0) {
      this.emi = this.loanAmount / this.totalMonths;
      this.effectiveAnnualRate = 0;
    } else {
      const factor = Math.pow(1 + this.monthlyInterestRate, this.totalMonths);
      this.emi = (this.loanAmount * this.monthlyInterestRate * factor) / (factor - 1);
      // Effective Annual Rate: (1 + monthlyRate)^12 - 1
      this.effectiveAnnualRate = (Math.pow(1 + this.monthlyInterestRate, 12) - 1) * 100;
    }

    // PMAY subsidy (India): up to ₹2.67L interest subsidy for EWS/LIG/MIG
    let subsidyAmount = 0;
    if (this.pmaySubsidy && this.locale.code === 'en-IN') {
      // Simplified: 6.5% interest subsidy on up to ₹6L loan for EWS/LIG
      const subsidyEligibleAmount = Math.min(this.loanAmount, 600000);
      subsidyAmount = subsidyEligibleAmount * 0.065 * this.loanTenure;
      subsidyAmount = Math.min(subsidyAmount, 267000); // Cap at ₹2.67L
    }

    // Build amortization schedule (first 12 + last 12 months, or all if <= 24)
    this.amortizationSchedule = this.buildAmortizationSchedule();

    this.totalPayment = this.emi * this.totalMonths - subsidyAmount;
    this.totalInterest = this.totalPayment - this.loanAmount;

    if (this.totalInterest < 0) this.totalInterest = 0;

    this.interestPercentage = this.totalPayment > 0 ? (this.totalInterest / this.totalPayment) * 100 : 0;
    this.principalPercentage = this.totalPayment > 0 ? (this.loanAmount / this.totalPayment) * 100 : 0;

    this.hasResult = true;

    // Build doughnut chart
    this.chartConfig = {
      type: 'doughnut',
      data: {
        labels: ['Principal Amount', 'Total Interest'],
        datasets: [
          {
            data: [Math.round(this.loanAmount), Math.round(this.totalInterest)],
            backgroundColor: ['#0ea5e9', '#f59e0b'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
      },
    };

    const rFixed = this.monthlyInterestRate.toFixed(5);
    this.substitutedTex = `EMI = \\frac{${this.numberFormatter.formatLargeNumber(this.loanAmount, 0)} \\cdot ${rFixed} \\cdot (1 + ${rFixed})^{${this.totalMonths}}}{(1 + ${rFixed})^{${this.totalMonths}} - 1} = ${this.numberFormatter.formatCurrency(this.emi)}`;

    this.copyText = `Monthly EMI: ${this.numberFormatter.formatCurrency(this.emi)} | Total Payment: ${this.numberFormatter.formatCurrency(this.totalPayment)} | Total Interest: ${this.numberFormatter.formatCurrency(this.totalInterest)} | Rate: ${this.annualInterestRate}% | Tenure: ${this.loanTenure} yrs`;

    this.shareUrl = this.buildShareUrl();

    // Warning for high interest
    if (this.annualInterestRate > 12) {
      this.warningMessage = 'Interest rate is high. Consider negotiating or checking for balance transfer options.';
    } else {
      this.warningMessage = undefined;
    }

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          p: this.loanAmount,
          r: this.annualInterestRate,
          n: this.loanTenure,
          x: this.extraPayment,
          pmay: this.pmaySubsidy,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildAmortizationSchedule(): EMIAmortizationEntry[] {
    const schedule: EMIAmortizationEntry[] = [];
    let balance = this.loanAmount;
    let cumulativePrincipal = 0;
    let cumulativeInterest = 0;
    const monthlyRate = this.monthlyInterestRate;
    const emi = this.emi;

    let monthsToShow = this.totalMonths;
    if (monthsToShow > 24) {
      // Show first 12 and last 12
      monthsToShow = 24;
    }

    for (let m = 1; m <= monthsToShow; m++) {
      const isLastSection = m > 12;
      const actualMonth = isLastSection ? this.totalMonths - 24 + m : m;
      const interest = balance * monthlyRate;
      const principal = emi - interest;
      balance -= principal;
      cumulativePrincipal += principal;
      cumulativeInterest += interest;

      schedule.push({
        month: actualMonth,
        emi,
        principal,
        interest,
        balance: Math.max(0, balance),
        cumulativePrincipal,
        cumulativeInterest,
      });
    }

    if (this.totalMonths > 24) {
      // Add a gap indicator
      schedule.push({
        month: -1,
        emi: 0,
        principal: 0,
        interest: 0,
        balance: -1,
        cumulativePrincipal: 0,
        cumulativeInterest: 0,
      } as EMIAmortizationEntry);
    }

    return schedule;
  }

  private recalculateFromUrl(): void {
    this.calculateEMI(true);
  }

  private buildShareUrl(): string {
    return this.shellBuildShareUrl({
      p: this.loanAmount,
      r: this.annualInterestRate,
      n: this.loanTenure,
      x: this.extraPayment,
      pmay: this.pmaySubsidy ? 1 : 0,
    });
  }

  private shellBuildShareUrl(params: Record<string, string | number>): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    for (const [key, value] of Object.entries(params)) {
      searchParams.set(key, String(value));
    }
    return `${base}?${searchParams.toString()}`;
  }

  getLocaleCurrency(): string {
    return this.currency.symbol;
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  formatCurrency(value: number): string {
    return this.numberFormatter.formatCurrency(value, this.currency);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }
}
