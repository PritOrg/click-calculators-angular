import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-coffee-tea-calculator',
  standalone: false,
  templateUrl: './coffee-tea-calculator.component.html',
  styleUrl: './coffee-tea-calculator.component.css',
})
export class CoffeeTeaCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  beverage = 'coffee';
  dose = 15;
  ratio = 16;
  cups = 1;

  coffeeDose = 0;
  waterAmount = 0;
  yieldAmount = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = '\\text{Yield} = \\text{Dose} \\times \\text{Ratio}';
  substitutedTex = '';
  methodName = 'Coffee / Tea Brew Ratio Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Brew ratio is the ratio of coffee dose to water amount. A 1:16 ratio means 1g coffee per 16g water. Specialty coffee typically uses 1:15 to 1:18.';

  commonMistake = 'Brew ratio is by weight, not volume. 1g coffee ≠ 1ml water precisely due to density differences.';

  realWorldExample = 'Espresso 1:2 ratio: 18g dose → 36g yield. Pour-over 1:16 ratio: 20g dose → 320g water.';

  beverages = [
    { id: 'coffee', label: 'Coffee', defaultRatio: 16 },
    { id: 'tea', label: 'Tea', defaultRatio: 50 },
    { id: 'chai', label: 'Masala Chai', defaultRatio: 8 },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      const bev = this.beverages.find((b) => b.id === this.beverage);
      if (bev) this.ratio = bev.defaultRatio;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const d = Number(params['d']);
      const r = Number(params['r']);
      if (d > 0) this.dose = d;
      if (!isNaN(r)) this.ratio = r;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  selectBeverage(id: string): void {
    this.beverage = id;
    const bev = this.beverages.find((b) => b.id === id);
    if (bev) this.ratio = bev.defaultRatio;
    this.calculate(true);
  }

  reset(): void {
    this.beverage = 'coffee';
    this.dose = 15;
    this.ratio = 16;
    this.cups = 1;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.dose || this.dose <= 0 || !this.ratio || this.ratio <= 0) {
      this.coffeeDose = 0;
      this.waterAmount = 0;
      this.yieldAmount = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid dose and ratio.';
      return;
    }

    this.errorMessage = undefined;
    this.coffeeDose = this.dose * this.cups;
    this.waterAmount = this.coffeeDose * this.ratio;
    this.yieldAmount = this.coffeeDose + this.waterAmount;
    this.hasResult = true;

    this.substitutedTex = `\\text{Dose} = ${this.coffeeDose} \\text{g} \\quad
       \\text{Water} = ${this.coffeeDose} \\times ${this.ratio} = ${this.waterAmount} \\text{ml} \\quad
       \\text{Yield} = ${this.yieldAmount.toFixed(0)} \\text{ml}`;

    this.copyText = `${this.beverage}: ${this.coffeeDose}g dose × 1:${this.ratio} = ${this.waterAmount.toFixed(0)}ml water | Yield: ${this.yieldAmount.toFixed(0)}ml | Cups: ${this.cups}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          d: this.dose,
          r: this.ratio,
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
    searchParams.set('d', String(this.dose));
    searchParams.set('r', String(this.ratio));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 1): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  getBeverageLabel(): string {
    const map: Record<string, string> = {
      coffee: 'Coffee',
      tea: 'Tea',
      chai: 'Masala Chai',
    };
    return map[this.beverage] || this.beverage;
  }
}
