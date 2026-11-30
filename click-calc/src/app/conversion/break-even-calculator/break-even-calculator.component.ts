import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-break-even-calculator',
  standalone: false,
  templateUrl: './break-even-calculator.component.html',
  styleUrl: './break-even-calculator.component.css',
})
export class BreakEvenCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  fixedCosts = 50000;
  variableCostPerUnit = 20;
  pricePerUnit = 50;
  expectedMonthlySales = 5000;

  breakEvenUnits = 0;
  breakEvenRevenue = 0;
  contributionMargin = 0;
  contributionMarginRatio = 0;
  marginOfSafety = 0;
  marginOfSafetyPercent = 0;
  monthsToBreakEven = 0;
  profitAtExpectedSales = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'Break-Even Units = \\frac{\\text{Fixed Costs}}{\\text{Price} - \\text{Variable Cost}}';
  substitutedTex = '';
  methodName = 'Break-Even Analysis Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Break-even analysis determines the point where total revenue equals total costs. Below break-even = loss; above = profit.';

  commonMistake =
    'Contribution margin per unit (price - variable cost) covers fixed costs. Fixed costs do not change with volume; variable costs do.';

  realWorldExample = 'Fixed ₹50,000, Price ₹50, Variable ₹20: BEP = 50,000/30 = 1,667 units = ₹83,350 revenue.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const fc = Number(params['fc']);
      const vc = Number(params['vc']);
      const p = Number(params['p']);
      if (fc > 0) this.fixedCosts = fc;
      if (vc > 0) this.variableCostPerUnit = vc;
      if (p > 0) this.pricePerUnit = p;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.fixedCosts = 50000;
    this.variableCostPerUnit = 20;
    this.pricePerUnit = 50;
    this.expectedMonthlySales = 5000;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (
      !this.fixedCosts ||
      this.fixedCosts <= 0 ||
      !this.variableCostPerUnit ||
      this.variableCostPerUnit < 0 ||
      !this.pricePerUnit ||
      this.pricePerUnit <= 0
    ) {
      this.breakEvenUnits = 0;
      this.breakEvenRevenue = 0;
      this.contributionMargin = 0;
      this.contributionMarginRatio = 0;
      this.marginOfSafety = 0;
      this.marginOfSafetyPercent = 0;
      this.monthsToBreakEven = 0;
      this.profitAtExpectedSales = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid fixed costs, variable cost, and price.';
      return;
    }

    this.errorMessage = undefined;

    if (this.pricePerUnit <= this.variableCostPerUnit) {
      this.hasResult = false;
      this.errorMessage = 'Price per unit must be greater than variable cost per unit.';
      return;
    }

    this.contributionMargin = this.pricePerUnit - this.variableCostPerUnit;
    this.contributionMarginRatio = this.contributionMargin / this.pricePerUnit;
    this.breakEvenUnits = Math.ceil(this.fixedCosts / this.contributionMargin);
    this.breakEvenRevenue = this.breakEvenUnits * this.pricePerUnit;
    this.marginOfSafety = this.expectedMonthlySales - this.breakEvenUnits;
    this.marginOfSafetyPercent =
      this.expectedMonthlySales > 0 ? (this.marginOfSafety / this.expectedMonthlySales) * 100 : 0;
    this.monthsToBreakEven = this.expectedMonthlySales > 0 ? this.breakEvenUnits / this.expectedMonthlySales : 0;
    this.profitAtExpectedSales = this.expectedMonthlySales * this.contributionMargin - this.fixedCosts;
    this.hasResult = true;

    this.substitutedTex = `\\text{BEP Units} = \\frac{${this.numberFormatter.formatLargeNumber(this.fixedCosts, 0)}}{${this.pricePerUnit} - ${this.variableCostPerUnit}} = ${this.breakEvenUnits} \\text{ units} \\quad
       \\text{BEP Revenue} = ${this.numberFormatter.formatCurrency(this.breakEvenRevenue)}`;

    this.copyText = `Fixed: ${this.numberFormatter.formatCurrency(this.fixedCosts)} | Price: ${this.numberFormatter.formatCurrency(this.pricePerUnit)} | Variable: ${this.numberFormatter.formatCurrency(this.variableCostPerUnit)} | BEP: ${this.breakEvenUnits} units = ${this.numberFormatter.formatCurrency(this.breakEvenRevenue)} | Margin: ${this.contributionMarginRatio.toFixed(2)}%`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          fc: this.fixedCosts,
          vc: this.variableCostPerUnit,
          p: this.pricePerUnit,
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
    searchParams.set('fc', String(this.fixedCosts));
    searchParams.set('vc', String(this.variableCostPerUnit));
    searchParams.set('p', String(this.pricePerUnit));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 0): string {
    return this.numberFormatter.formatNumber(value, decimals);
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
