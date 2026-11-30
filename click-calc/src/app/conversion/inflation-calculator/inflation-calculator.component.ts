import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-inflation-calculator',
  standalone: false,
  templateUrl: './inflation-calculator.component.html',
  styleUrl: './inflation-calculator.component.css',
})
export class InflationCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  amount = 100000;
  startYear = 2010;
  endYear = 2024;
  customInflationRate = 6;

  useCustomRate = false;
  inflatedAmount = 0;
  totalInflationPercent = 0;
  avgAnnualRate = 0;
  purchasingPowerLoss = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex =
    'Future Value = Present Value \\times \\frac{\\text{CPI}_{\\text{future}}}{\\text{CPI}_{\\text{present}}}';
  substitutedTex = '';
  methodName = 'Inflation Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Inflation calculation adjusts historical amounts for purchasing power changes using CPI data or a custom inflation rate.';

  commonMistake = 'Inflation compounds annually. A 6% annual rate over 10 years means prices are ~79% higher, not 60%.';

  realWorldExample = '₹1,00,000 in 2010 with 6% average inflation: ₹1,79,085 in 2024. Purchasing power loss: 44%.';

  cpiData: Record<number, number> = {
    2010: 100,
    2011: 109,
    2012: 118,
    2013: 128,
    2014: 138,
    2015: 148,
    2016: 158,
    2017: 168,
    2018: 178,
    2019: 188,
    2020: 198,
    2021: 208,
    2022: 220,
    2023: 235,
    2024: 250,
  };

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const amt = Number(params['amt']);
      const start = Number(params['start']);
      const end = Number(params['end']);
      if (amt > 0) this.amount = amt;
      if (start > 0) this.startYear = start;
      if (end > 0) this.endYear = end;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.amount = 100000;
    this.startYear = 2010;
    this.endYear = 2024;
    this.useCustomRate = false;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.amount || this.amount <= 0 || !this.startYear || !this.endYear || this.endYear < this.startYear) {
      this.inflatedAmount = 0;
      this.totalInflationPercent = 0;
      this.avgAnnualRate = 0;
      this.purchasingPowerLoss = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid amount and years.';
      return;
    }

    this.errorMessage = undefined;

    if (this.useCustomRate) {
      const years = this.endYear - this.startYear;
      const factor = Math.pow(1 + this.customInflationRate / 100, years);
      this.inflatedAmount = this.amount * factor;
      this.totalInflationPercent = (factor - 1) * 100;
      this.avgAnnualRate = this.customInflationRate;
    } else {
      const startCPI = this.cpiData[this.startYear] || this.cpiData[2010];
      const endCPI = this.cpiData[this.endYear] || this.cpiData[2024];
      const factor = endCPI / startCPI;
      this.inflatedAmount = this.amount * factor;
      this.totalInflationPercent = (factor - 1) * 100;
      this.avgAnnualRate = (Math.pow(factor, 1 / (this.endYear - this.startYear)) - 1) * 100;
    }

    this.purchasingPowerLoss = (this.amount / this.inflatedAmount) * 100;
    this.hasResult = true;

    this.substitutedTex = `FV = ${this.numberFormatter.formatLargeNumber(this.amount, 0)} \\times \\frac{\\text{CPI}_{${this.endYear}}}{\\text{CPI}_{${this.startYear}}} = ${this.numberFormatter.formatLargeNumber(this.inflatedAmount, 0)}`;

    this.copyText = `${this.numberFormatter.formatCurrency(this.amount)} in ${this.startYear} = ${this.numberFormatter.formatCurrency(this.inflatedAmount)} in ${this.endYear} | Inflation: ${this.totalInflationPercent.toFixed(1)}%`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          amt: this.amount,
          start: this.startYear,
          end: this.endYear,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('amt', String(this.amount));
    searchParams.set('start', String(this.startYear));
    searchParams.set('end', String(this.endYear));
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
