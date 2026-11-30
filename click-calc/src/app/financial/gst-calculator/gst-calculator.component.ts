import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';
import { TaxEngineService } from '../../services/tax-engine.service';

@Component({
  selector: 'app-gst-calculator',
  standalone: false,
  templateUrl: './gst-calculator.component.html',
})
export class GstCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private taxEngine = inject(TaxEngineService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  amount = 10000;
  gstRate = 18;
  isInclusive = false;
  isInterState = false;

  result = 0;
  baseAmount = 0;
  totalTax = 0;
  cgst = 0;
  sgst = 0;
  igst = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = '\\text{Total} = \\text{Base} \\times \\left(1 + \\frac{\\text{GST Rate}}{100}\\right)';
  substitutedTex = '';
  methodName = 'Goods & Services Tax (India)';
  methodComplexity = 'O(1)';
  methodExplanation =
    'GST is an indirect tax levied on the supply of goods and services in India. For intra-state supply, CGST + SGST are levied (each half of the total GST rate). For inter-state supply, IGST is levied at the full rate.';

  commonMistake =
    'GST is not simply added on top for inclusive pricing. If the amount includes GST, you must divide by (1 + rate) to find the base amount, not multiply by (1 - rate).';

  realWorldExample =
    'Product at ₹10,000 + 18% GST: Base ₹10,000, CGST ₹900, SGST ₹900, Total ₹11,800. If ₹11,800 is inclusive: Base = ₹11,800 ÷ 1.18 = ₹10,000.';

  gstSlabs = [
    { rate: 0, label: '0% (Exempt)' },
    { rate: 5, label: '5% (Essential goods)' },
    { rate: 12, label: '12% (Processed food)' },
    { rate: 18, label: '18% (Standard rate)' },
    { rate: 28, label: '28% (Luxury/sin goods)' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculateGST(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const amt = Number(params['amt']);
      const rate = Number(params['rate']);
      if (amt > 0) this.amount = amt;
      if (!isNaN(rate)) this.gstRate = rate;
      this.calculateGST(false);
    } else {
      this.calculateGST(true);
    }
  }

  applyGstSlab(rate: number): void {
    this.gstRate = rate;
    this.calculateGST(true);
  }

  reset(): void {
    this.amount = 10000;
    this.gstRate = 18;
    this.isInclusive = false;
    this.isInterState = false;
    this.calculateGST(true);
  }

  onInputChange(): void {
    this.calculateGST(true);
  }

  calculateGST(syncUrl = true): void {
    if (!this.amount || this.amount <= 0 || this.gstRate < 0) {
      this.result = 0;
      this.baseAmount = 0;
      this.totalTax = 0;
      this.cgst = 0;
      this.sgst = 0;
      this.igst = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter a positive amount and non-negative GST rate.';
      return;
    }

    this.errorMessage = undefined;
    const calc = this.taxEngine.calculateGST(this.amount, this.gstRate, this.isInclusive, this.isInterState);

    this.baseAmount = calc.taxableValue;
    this.totalTax = calc.totalTax;
    this.cgst = calc.cgst ?? 0;
    this.sgst = calc.sgst ?? 0;
    this.igst = calc.igst ?? 0;
    this.result = calc.totalAmount;
    this.hasResult = true;

    const rateFixed = this.gstRate.toFixed(0);
    this.substitutedTex = `\\text{Base} = ₹${this.numberFormatter.formatLargeNumber(this.baseAmount, 0)} \\times
       \\left(1 + \\frac{${rateFixed}}{100}\\right) = ₹${this.numberFormatter.formatCurrency(this.result)}`;

    this.copyText = `Base: ₹${this.numberFormatter.formatCurrency(this.baseAmount)} | GST: ₹${this.numberFormatter.formatCurrency(this.totalTax)} | Total: ₹${this.numberFormatter.formatCurrency(this.result)}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          amt: this.amount,
          rate: this.gstRate,
          inclusive: this.isInclusive ? 1 : 0,
          interstate: this.isInterState ? 1 : 0,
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
    searchParams.set('rate', String(this.gstRate));
    searchParams.set('inclusive', this.isInclusive ? '1' : '0');
    searchParams.set('interstate', this.isInterState ? '1' : '0');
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
