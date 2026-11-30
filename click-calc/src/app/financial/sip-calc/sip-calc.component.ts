import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartConfiguration } from 'chart.js/auto';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

export interface SIPResult {
  futureValue: number;
  totalInvested: number;
  wealthGained: number;
  monthlyInvestment: number;
  monthlyRate: number;
  totalMonths: number;
  effectiveAnnualRate: number;
  realReturnRate: number;
  inflationAdjustedValue: number;
}

export interface SIPPreset {
  label: string;
  amount: number;
  rate: number;
  years: number;
  locale?: string;
}

@Component({
  selector: 'app-sip-calc',
  standalone: false,
  templateUrl: './sip-calc.component.html',
  styleUrl: './sip-calc.component.css',
})
export class SipCalcComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  // Inputs
  amount = 5000;
  rate = 12;
  years = 10;
  annuityDue = true;
  stepUpPercent = 0;
  inflationRate = 6;

  // Results
  result = 0;
  totalInvested = 0;
  wealthGained = 0;
  monthlyRate = 0;
  totalMonths = 0;
  effectiveAnnualRate = 0;
  realReturnRate = 0;
  inflationAdjustedValue = 0;
  hasResult = false;
  errorMessage?: string;
  warningMessage?: string;

  // Shell properties
  copyText = '';
  shareUrl = '';
  chartConfig?: ChartConfiguration;
  readonly Math = Math;
  // Formulas (KaTeX)
  readonly formulaTex = 'FV = P \\cdot \\frac{(1 + i)^n - 1}{i} \\cdot (1 + i)';
  substitutedTex = '';
  methodName = 'Systematic Investment Plan';
  methodComplexity = 'O(1) Closed-form';
  methodExplanation =
    'SIP calculates the future value of regular periodic investments compounded at a given rate. Each installment compounds for a different duration, with the first installment compounding for the full tenure and the last for just one period.';

  commonMistake =
    'Most SIP calculators ignore inflation. A 12% nominal return with 6% inflation gives only ~5.7% real return — your purchasing power grows much slower than the nominal number suggests.';

  realWorldExample =
    'SIP of ₹5,000/month at 12% for 10 years: Invested ₹6,00,000, maturity value ≈ ₹11,61,695, wealth gained ≈ ₹5,61,695. After 6% inflation, real value ≈ ₹6,47,000.';

  // Presets - Indianized + Globalized
  presets: SIPPreset[] = [
    { label: 'SIP ₹5k/month', amount: 5000, rate: 12, years: 10, locale: 'en-IN' },
    { label: 'SIP ₹10k/month', amount: 10000, rate: 12, years: 15, locale: 'en-IN' },
    { label: 'SIP ₹500/month', amount: 500, rate: 15, years: 20, locale: 'en-IN' },
    { label: 'SIP $500/month', amount: 500, rate: 10, years: 20, locale: 'en-US' },
    { label: 'SIP £300/month', amount: 300, rate: 7, years: 25, locale: 'en-GB' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.recalculateFromUrl();
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const a = Number(params['a']);
      const r = Number(params['r']);
      const y = Number(params['y']);
      if (a > 0) this.amount = a;
      if (!isNaN(r) && r >= 0) this.rate = r;
      if (y > 0) this.years = y;
      this.calculateSIP(false);
    } else {
      this.calculateSIP(true);
    }
  }

  applyPreset(preset: SIPPreset): void {
    this.amount = preset.amount;
    this.rate = preset.rate;
    this.years = preset.years;
    this.stepUpPercent = 0;
    this.calculateSIP(true);
  }

  reset(): void {
    this.applyPreset(this.presets[0]);
  }

  onInputChange(): void {
    this.calculateSIP(true);
  }

  calculateSIP(syncUrl = true): void {
    if (!this.amount || this.amount <= 0 || this.rate === null || this.rate < 0 || !this.years || this.years <= 0) {
      this.result = 0;
      this.totalInvested = 0;
      this.wealthGained = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter positive SIP amount and years, and a non-negative return rate.';
      return;
    }

    this.errorMessage = undefined;
    this.monthlyRate = this.rate / (12 * 100);
    this.totalMonths = Math.round(this.years * 12);
    const dueMultiplier = this.annuityDue ? 1 + this.monthlyRate : 1;

    // Zero interest rate handling
    if (this.monthlyRate === 0) {
      this.result = this.amount * this.totalMonths;
      this.effectiveAnnualRate = 0;
    } else {
      this.result =
        this.amount * ((Math.pow(1 + this.monthlyRate, this.totalMonths) - 1) / this.monthlyRate) * dueMultiplier;
      this.effectiveAnnualRate = (Math.pow(1 + this.monthlyRate, 12) - 1) * 100;
    }

    // Step-up SIP calculation (annual increase in investment)
    if (this.stepUpPercent > 0 && this.monthlyRate > 0) {
      let stepUpFV = 0;
      let currentMonthlyInvestment = this.amount;
      for (let m = 1; m <= this.totalMonths; m++) {
        if (m > 1 && m % 12 === 1) {
          currentMonthlyInvestment *= 1 + this.stepUpPercent / 100;
        }
        const monthsRemaining = this.totalMonths - m + 1;
        stepUpFV += currentMonthlyInvestment * Math.pow(1 + this.monthlyRate, monthsRemaining) * dueMultiplier;
      }
      this.result = stepUpFV;
    }

    this.totalInvested = this.amount * this.totalMonths;
    this.wealthGained = this.result - this.totalInvested;

    // Real return rate (after inflation)
    if (this.inflationRate >= 0 && this.rate > this.inflationRate) {
      this.realReturnRate = ((1 + this.rate / 100) / (1 + this.inflationRate / 100) - 1) * 100;
    } else {
      this.realReturnRate = 0;
    }

    // Inflation-adjusted value
    if (this.inflationRate > 0) {
      this.inflationAdjustedValue = this.result / Math.pow(1 + this.inflationRate / 100, this.years);
    } else {
      this.inflationAdjustedValue = this.result;
    }

    this.hasResult = true;

    const rFixed = this.monthlyRate.toFixed(4);
    this.substitutedTex = `FV = ${this.numberFormatter.formatLargeNumber(this.amount, 0)} \\cdot \\frac{(1 + ${rFixed})^{${this.totalMonths}} - 1}{${rFixed}} \\cdot (1 + ${rFixed}) = ${this.numberFormatter.formatCurrency(this.result)}`;

    this.copyText = `SIP Future Value: ${this.numberFormatter.formatCurrency(this.result)} | Invested: ${this.numberFormatter.formatCurrency(this.totalInvested)} | Gain: ${this.numberFormatter.formatCurrency(this.wealthGained)} | Rate: ${this.rate}% | Tenure: ${this.years} yrs`;

    this.shareUrl = this.buildShareUrl();

    // Build chart
    this.buildChart();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          a: this.amount,
          r: this.rate,
          y: this.years,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildChart(): void {
    if (this.years <= 0) {
      this.chartConfig = undefined;
      return;
    }

    const labels: string[] = [];
    const investedSeries: number[] = [];
    const valueSeries: number[] = [];

    const monthlyRate = this.monthlyRate;
    const dueMultiplier = this.annuityDue ? 1 + monthlyRate : 1;

    for (let y = 1; y <= this.years; y++) {
      const m = y * 12;
      labels.push(`Yr ${y}`);
      investedSeries.push(this.amount * m);

      if (monthlyRate === 0) {
        valueSeries.push(this.amount * m);
      } else {
        const fv = this.amount * ((Math.pow(1 + monthlyRate, m) - 1) / monthlyRate) * dueMultiplier;
        valueSeries.push(fv);
      }
    }

    this.chartConfig = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Invested Amount',
            data: investedSeries,
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.12)',
            fill: true,
            tension: 0.25,
          },
          {
            label: 'Maturity Value',
            data: valueSeries,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            fill: true,
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: string | number) => this.numberFormatter.formatLargeNumber(Number(value), 0),
            },
          },
        },
      },
    };
  }

  private recalculateFromUrl(): void {
    this.calculateSIP(true);
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('a', String(this.amount));
    searchParams.set('r', String(this.rate));
    searchParams.set('y', String(this.years));
    return `${base}?${searchParams.toString()}`;
  }

  formatCurrency(value: number): string {
    return this.numberFormatter.formatCurrency(value, this.currency);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }
}
