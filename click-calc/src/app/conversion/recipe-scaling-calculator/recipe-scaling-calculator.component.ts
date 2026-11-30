import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-recipe-scaling-calculator',
  standalone: false,
  templateUrl: './recipe-scaling-calculator.component.html',
  styleUrl: './recipe-scaling-calculator.component.css',
})
export class RecipeScalingCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  ingredient = 'Flour';
  originalAmount = 500;
  originalUnit = 'g';
  originalServings = 4;
  targetServings = 8;

  scaledAmount = 0;
  scaleFactor = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex =
    '\\text{Scaled Amount} = \\text{Original Amount} \\times \\frac{\\text{Target Servings}}{\\text{Original Servings}}';
  substitutedTex = '';
  methodName = 'Recipe Scaling Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Recipe scaling adjusts ingredient quantities proportionally based on the ratio of target servings to original servings.';

  commonMistake =
    'Baking recipes require precise measurements. Scaling by volume (cups) is less accurate than by weight (grams).';

  realWorldExample = 'Recipe for 4 servings uses 500g flour. For 8 servings: 500g × (8÷4) = 1000g flour.';

  units = [
    { value: 'g', label: 'Grams' },
    { value: 'kg', label: 'Kilograms' },
    { value: 'oz', label: 'Ounces' },
    { value: 'lb', label: 'Pounds' },
    { value: 'ml', label: 'Milliliters' },
    { value: 'l', label: 'Liters' },
    { value: 'cup', label: 'Cups' },
    { value: 'tbsp', label: 'Tablespoons' },
    { value: 'tsp', label: 'Teaspoons' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const amt = Number(params['amt']);
      const orig = Number(params['orig']);
      const tgt = Number(params['tgt']);
      if (amt > 0) this.originalAmount = amt;
      if (orig > 0) this.originalServings = orig;
      if (tgt > 0) this.targetServings = tgt;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.ingredient = 'Flour';
    this.originalAmount = 500;
    this.originalServings = 4;
    this.targetServings = 8;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (
      !this.originalAmount ||
      this.originalAmount <= 0 ||
      !this.originalServings ||
      this.originalServings <= 0 ||
      !this.targetServings ||
      this.targetServings <= 0
    ) {
      this.scaledAmount = 0;
      this.scaleFactor = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid amounts and servings.';
      return;
    }

    this.errorMessage = undefined;
    this.scaleFactor = this.targetServings / this.originalServings;
    this.scaledAmount = this.originalAmount * this.scaleFactor;
    this.hasResult = true;

    this.substitutedTex = `\\text{Scaled} = ${this.originalAmount} \\times \\frac{${this.targetServings}}{${this.originalServings}} = ${this.scaledAmount.toFixed(2)} \\text{ ${this.originalUnit}}`;

    this.copyText = `${this.ingredient}: ${this.originalAmount}${this.originalUnit} for ${this.originalServings} servings → ${this.scaledAmount.toFixed(2)}${this.originalUnit} for ${this.targetServings} servings (scale: ${this.scaleFactor.toFixed(2)}×)`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          amt: this.originalAmount,
          orig: this.originalServings,
          tgt: this.targetServings,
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
    searchParams.set('amt', String(this.originalAmount));
    searchParams.set('orig', String(this.originalServings));
    searchParams.set('tgt', String(this.targetServings));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }
}
