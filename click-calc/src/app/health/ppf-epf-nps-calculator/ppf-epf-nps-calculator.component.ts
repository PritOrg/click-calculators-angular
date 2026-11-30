import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-ppf-epf-nps-calculator',
  standalone: false,
  templateUrl: './ppf-epf-nps-calculator.component.html',
  styleUrl: './ppf-epf-nps-calculator.component.css',
})
export class PpfEpfNpsCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  scheme = 'ppf';
  annualContribution = 150000;
  years = 15;
  interestRate = 7.1;

  maturityValue = 0;
  totalInvested = 0;
  interestEarned = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'FV = P \\cdot \\frac{(1 + r)^n - 1}{r} \\cdot (1 + r)';
  substitutedTex = '';
  methodName = 'PPF / EPF / NPS Calculator';
  methodComplexity = 'O(1) Closed-form';
  methodExplanation =
    'PPF (Public Provident Fund) earns compound interest at government-set rates (currently 7.1%). Contributions up to ₹1.5L/year qualify for Section 80C deduction. EPF has employer + employee contributions. NPS has partial withdrawal rules.';

  commonMistake =
    'PPF has a 15-year lock-in with partial withdrawal allowed after 7 years. EPF is employer-linked. NPS requires 40% annuity purchase at maturity.';

  realWorldExample =
    'PPF: ₹1,50,000/year for 15 years at 7.1%: Maturity ≈ ₹41,34,000, Total Invested ₹22,50,000, Interest ≈ ₹18,84,000 (EEE tax-free).';

  schemes = [
    { id: 'ppf', label: 'PPF (Public Provident Fund)', rate: 7.1, maxContribution: 150000, lockIn: 15 },
    { id: 'epf', label: 'EPF (Employees Provident Fund)', rate: 8.25, maxContribution: 150000, lockIn: 0 },
    { id: 'nps', label: 'NPS (National Pension System)', rate: 9.0, maxContribution: 150000, lockIn: 0 },
    { id: 'ssy', label: 'SSY (Sukanya Samriddhi Yojana)', rate: 7.6, maxContribution: 150000, lockIn: 21 },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      const scheme = this.schemes.find((s) => s.id === this.scheme);
      if (scheme) this.interestRate = scheme.rate;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const amt = Number(params['amt']);
      const yrs = Number(params['yrs']);
      if (amt > 0) this.annualContribution = amt;
      if (yrs > 0) this.years = yrs;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  selectScheme(id: string): void {
    this.scheme = id;
    const scheme = this.schemes.find((s) => s.id === id);
    if (scheme) {
      this.interestRate = scheme.rate;
      this.annualContribution = Math.min(this.annualContribution, scheme.maxContribution);
      this.years = scheme.lockIn > 0 ? scheme.lockIn : this.years;
    }
    this.calculate(true);
  }

  reset(): void {
    this.scheme = 'ppf';
    const scheme = this.schemes.find((s) => s.id === 'ppf');
    if (scheme) {
      this.interestRate = scheme.rate;
      this.annualContribution = scheme.maxContribution;
      this.years = scheme.lockIn;
    }
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.annualContribution || this.annualContribution <= 0 || !this.years || this.years <= 0) {
      this.maturityValue = 0;
      this.totalInvested = 0;
      this.interestEarned = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter positive annual contribution and tenure.';
      return;
    }

    this.errorMessage = undefined;
    const rate = this.interestRate / 100;

    // Annuity due (contribution at beginning of year)
    if (rate === 0) {
      this.maturityValue = this.annualContribution * this.years;
    } else {
      this.maturityValue = this.annualContribution * ((Math.pow(1 + rate, this.years) - 1) / rate) * (1 + rate);
    }

    this.totalInvested = this.annualContribution * this.years;
    this.interestEarned = this.maturityValue - this.totalInvested;
    this.hasResult = true;

    const rFixed = rate.toFixed(4);
    this.substitutedTex = `FV = ${this.numberFormatter.formatLargeNumber(this.annualContribution, 0)} \\cdot
       \\frac{(1 + ${rFixed})^{${this.years}} - 1}{${rFixed}} \\cdot (1 + ${rFixed})
       = ${this.numberFormatter.formatCurrency(this.maturityValue)}`;

    this.copyText = `Scheme: ${this.scheme.toUpperCase()} | Contribution: ${this.numberFormatter.formatCurrency(this.annualContribution)}/yr | Rate: ${this.interestRate}% | Years: ${this.years} | Maturity: ${this.numberFormatter.formatCurrency(this.maturityValue)}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          amt: this.annualContribution,
          yrs: this.years,
          scheme: this.scheme,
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
    searchParams.set('amt', String(this.annualContribution));
    searchParams.set('yrs', String(this.years));
    searchParams.set('scheme', this.scheme);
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
