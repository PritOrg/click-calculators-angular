import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-markup-margin-calculator',
  standalone: false,
  templateUrl: './markup-margin-calculator.component.html',
  styleUrl: './markup-margin-calculator.component.css',
})
export class MarkupMarginCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  cost = 100;
  price = 150;
  calculateFrom = 'cost-markup';
  markupPercent = 0;
  marginPercent = 0;
  profit = 0;

  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex =
    'Markup \\% = \\frac{\\text{Profit}}{\\text{Cost}} \\times 100 \\quad Margin \\% = \\frac{\\text{Profit}}{\\text{Price}} \\times 100';
  substitutedTex = '';
  methodName = 'Markup vs Margin Converter';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Markup is profit as % of cost. Margin is profit as % of selling price. They are NOT the same - markup is always higher than margin for the same profit.';

  commonMistake = 'Markup 50% on $100 cost = $150 price. Margin on $150 price with $50 profit = 33.3%, not 50%.';

  realWorldExample = 'Cost $100, Markup 50% → Price $150, Profit $50, Margin 33.3%.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const c = Number(params['c']);
      const p = Number(params['p']);
      if (c > 0) this.cost = c;
      if (p > 0) this.price = p;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.cost = 100;
    this.price = 150;
    this.calculateFrom = 'cost-markup';
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.cost || this.cost <= 0) {
      this.hasResult = false;
      this.errorMessage = 'Please enter a valid cost.';
      return;
    }

    this.errorMessage = undefined;

    if (this.calculateFrom === 'cost-markup') {
      if (!this.markupPercent || this.markupPercent < 0) {
        this.hasResult = false;
        this.errorMessage = 'Please enter markup percentage.';
        return;
      }
      this.profit = this.cost * (this.markupPercent / 100);
      this.price = this.cost + this.profit;
      this.marginPercent = (this.profit / this.price) * 100;
    } else {
      if (!this.price || this.price <= 0 || this.price <= this.cost) {
        this.hasResult = false;
        this.errorMessage = 'Price must be greater than cost.';
        return;
      }
      this.profit = this.price - this.cost;
      this.markupPercent = (this.profit / this.cost) * 100;
      this.marginPercent = (this.profit / this.price) * 100;
    }

    this.hasResult = true;

    this.substitutedTex = `\\text{Markup} = \\frac{${this.profit.toFixed(2)}}${this.cost.toFixed(2)}} \\times 100 = ${this.markupPercent.toFixed(2)}\\% \\quad
       \\text{Margin} = \\frac{${this.profit.toFixed(2)}}${this.price.toFixed(2)}} \\times 100 = ${this.marginPercent.toFixed(2)}\\%`;

    this.copyText = `Cost: ${this.numberFormatter.formatCurrency(this.cost)} | Price: ${this.numberFormatter.formatCurrency(this.price)} | Profit: ${this.numberFormatter.formatCurrency(this.profit)} | Markup: ${this.markupPercent.toFixed(2)}% | Margin: ${this.marginPercent.toFixed(2)}%`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          c: this.cost,
          p: this.price,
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
    searchParams.set('c', String(this.cost));
    searchParams.set('p', String(this.price));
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
