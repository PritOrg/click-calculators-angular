import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-unit-price-calculator',
  standalone: false,
  templateUrl: './unit-price-calculator.component.html',
  styleUrl: './unit-price-calculator.component.css',
})
export class UnitPriceCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  products: Array<{
    name: string;
    price: number;
    quantity: number;
    unit: string;
    unitPrice: number;
    bestValue: boolean;
  }> = [
    { name: 'Product A', price: 100, quantity: 500, unit: 'g', unitPrice: 0, bestValue: false },
    { name: 'Product B', price: 180, quantity: 1000, unit: 'g', unitPrice: 0, bestValue: false },
    { name: 'Product C', price: 300, quantity: 2000, unit: 'g', unitPrice: 0, bestValue: false },
  ];

  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'Unit Price = \\frac{\\text{Total Price}}{\\text{Quantity}}';
  substitutedTex = '';
  methodName = 'Unit Price / Price Per Ounce Calculator';
  methodComplexity = 'O(n)';
  methodExplanation =
    'Unit price calculates the cost per unit of measurement (per gram, per ounce, per liter, per piece) to compare different package sizes.';

  commonMistake = "Bigger packages aren't always cheaper per unit. Always compare unit prices, not total prices.";

  realWorldExample =
    '500g for ₹100 = ₹0.20/g. 1kg for ₹180 = ₹0.18/g. The 1kg pack is cheaper per gram despite higher total price.';

  units = [
    { value: 'g', label: 'Grams (g)' },
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'oz', label: 'Ounces (oz)' },
    { value: 'lb', label: 'Pounds (lb)' },
    { value: 'ml', label: 'Milliliters (ml)' },
    { value: 'l', label: 'Liters (l)' },
    { value: 'pcs', label: 'Pieces (pcs)' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      // Simple: just calculate with defaults
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.products = [
      { name: 'Product A', price: 100, quantity: 500, unit: 'g', unitPrice: 0, bestValue: false },
      { name: 'Product B', price: 180, quantity: 1000, unit: 'g', unitPrice: 0, bestValue: false },
      { name: 'Product C', price: 300, quantity: 2000, unit: 'g', unitPrice: 0, bestValue: false },
    ];
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.products || this.products.length === 0) {
      this.hasResult = false;
      this.errorMessage = 'Please add at least one product.';
      return;
    }

    this.errorMessage = undefined;

    let minUnitPrice = Infinity;
    for (const p of this.products) {
      if (!p.price || p.price <= 0 || !p.quantity || p.quantity <= 0) {
        p.unitPrice = 0;
        p.bestValue = false;
        continue;
      }
      p.unitPrice = p.price / p.quantity;
      if (p.unitPrice < minUnitPrice) minUnitPrice = p.unitPrice;
    }

    for (const p of this.products) {
      p.bestValue = p.unitPrice > 0 && p.unitPrice === minUnitPrice;
    }

    this.hasResult = true;

    this.substitutedTex = `\\text{Unit Price} = \\frac{\\text{Total Price}}{\\text{Quantity}} \\quad
       \\text{Best Value} = \\min(\\text{all unit prices})`;

    this.copyText = `Unit Price Comparison: ${this.products.map((p) => `${p.name}: ${this.numberFormatter.formatCurrency(p.unitPrice)}/${p.unit}`).join(' | ')} | Best: ${this.products.find((p) => p.bestValue)?.name}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  addProduct(): void {
    this.products.push({
      name: `Product ${this.products.length + 1}`,
      price: 0,
      quantity: 0,
      unit: 'g',
      unitPrice: 0,
      bestValue: false,
    });
    this.calculate(true);
  }

  removeProduct(index: number): void {
    if (this.products.length > 1) {
      this.products.splice(index, 1);
      this.calculate(true);
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    return `${base}?${searchParams.toString()}`;
  }

  formatCurrency(value: number): string {
    return this.numberFormatter.formatCurrency(value, this.currency);
  }

  get bestProduct() {
    return this.products.find((p) => p.bestValue);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }
}
