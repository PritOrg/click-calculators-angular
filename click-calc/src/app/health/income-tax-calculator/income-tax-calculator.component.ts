import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';
import { TaxEngineService } from '../../services/tax-engine.service';

@Component({
  selector: 'app-income-tax-calculator',
  standalone: false,
  templateUrl: './income-tax-calculator.component.html',
})
export class IncomeTaxCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private taxEngine = inject(TaxEngineService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  // Inputs
  grossIncome = 1000000;
  deductions80C = 150000;
  deductions80D = 25000;
  hra = 0;
  lta = 0;
  professionalTax = 0;

  // Results
  oldTax = 0;
  newTax = 0;
  oldEffectiveRate = 0;
  newEffectiveRate = 0;
  oldMonthlyTax = 0;
  newMonthlyTax = 0;
  oldNetIncome = 0;
  newNetIncome = 0;
  recommended: 'old' | 'new' = 'old';
  savings = 0;

  // Shell properties
  hasResult = false;
  errorMessage?: string;
  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  // Formulas (KaTeX)
  readonly formulaTex = 'Tax = \\sum \\text{slab}_i \\times \\text{rate}_i + \\text{Cess} (4\\%)';
  substitutedTex = '';
  methodName = 'India Income Tax (FY 2024-25 / AY 2025-26)';
  methodComplexity = 'O(slabs) Progressive';
  methodExplanation =
    'India income tax is calculated using progressive slab rates. The Old Regime allows deductions (80C, 80D, HRA, LTA, standard deduction) while the New Regime offers lower slab rates but no deductions (except standard deduction). A 4% Health & Education Cess is added on top.';

  commonMistake =
    'Many taxpayers assume the New Regime is always better. If you have significant 80C/80D deductions or HRA, the Old Regime often results in lower tax. Always compare both regimes.';

  realWorldExample =
    'Income ₹10,00,000 with ₹1,50,000 80C + ₹25,000 80D deductions: Old Regime tax ≈ ₹78,000 (7.8%), New Regime tax ≈ ₹52,000 (5.2%). New Regime saves ₹26,000.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculateTax(true);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const income = Number(params['income']);
      if (income > 0) this.grossIncome = income;
      this.calculateTax(false);
    } else {
      this.calculateTax(true);
    }
  }

  onInputChange(): void {
    this.calculateTax(true);
  }

  reset(): void {
    this.grossIncome = 1000000;
    this.deductions80C = 150000;
    this.deductions80D = 25000;
    this.hra = 0;
    this.lta = 0;
    this.professionalTax = 0;
    this.calculateTax(true);
  }

  calculateTax(syncUrl = true): void {
    if (!this.grossIncome || this.grossIncome < 0) {
      this.oldTax = 0;
      this.newTax = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter a valid gross income.';
      return;
    }

    this.errorMessage = undefined;
    const comparison = this.taxEngine.calculateIndiaIncomeTax(
      this.grossIncome,
      this.deductions80C,
      this.deductions80D,
      this.hra,
      this.lta,
      this.professionalTax
    );

    this.oldTax = comparison.old.totalTax;
    this.newTax = comparison.new.totalTax;
    this.oldEffectiveRate = comparison.old.effectiveTaxRate;
    this.newEffectiveRate = comparison.new.effectiveTaxRate;
    this.oldMonthlyTax = comparison.old.monthlyTax;
    this.newMonthlyTax = comparison.new.monthlyTax;
    this.oldNetIncome = comparison.old.netIncome;
    this.newNetIncome = comparison.new.netIncome;
    this.recommended = comparison.recommended;
    this.savings = Math.abs(this.oldTax - this.newTax);

    this.hasResult = true;

    this.substitutedTex = `\\text{Gross Income: } ₹${this.numberFormatter.formatLargeNumber(this.grossIncome, 0)} \\quad
       \\text{Old Regime: } ₹${this.numberFormatter.formatLargeNumber(this.oldTax, 0)} \\quad
       \\text{New Regime: } ₹${this.numberFormatter.formatLargeNumber(this.newTax, 0)}`;

    this.copyText = `Income: ₹${this.numberFormatter.formatLargeNumber(this.grossIncome, 0)} | Old Regime Tax: ₹${this.numberFormatter.formatLargeNumber(this.oldTax, 0)} | New Regime Tax: ₹${this.numberFormatter.formatLargeNumber(this.newTax, 0)} | Recommended: ${this.recommended.toUpperCase()} Regime`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: { income: this.grossIncome, locale: this.locale.code },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('income', String(this.grossIncome));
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
