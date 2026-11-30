import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-gold-loan-calculator',
  standalone: false,
  templateUrl: './gold-loan-calculator.component.html',
  styleUrl: './gold-loan-calculator.component.css',
})
export class GoldLoanCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  weight = 100;
  weightUnit: 'grams' | 'tola' | 'bhori' = 'grams';
  purity: '24K' | '22K' | '18K' = '22K';
  goldRatePerGram = 5500;
  ltvPercent = 75;
  interestRate = 9;
  tenureMonths = 12;

  pureGoldWeight = 0;
  goldValue = 0;
  loanEligible = 0;
  emi = 0;
  totalInterest = 0;
  totalRepayment = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'Pure Gold = Weight \\times \\frac{Purity}{24}';
  substitutedTex = '';
  methodName = 'Gold Loan Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Gold loan eligibility is based on pure gold weight and current market rate. RBI mandates maximum LTV of 75%. Interest is calculated on reducing balance.';

  commonMistake = '22K gold is 91.6% pure, not 100%. Always calculate pure gold weight before determining loan value.';

  realWorldExample =
    '100g of 22K gold at ₹5,500/g: Pure gold = 91.6g, Value = ₹5,03,800, Loan eligible (75% LTV) = ₹3,77,850.';

  purityOptions = [
    { value: '24K', label: '24 Karat (99.9% pure)' },
    { value: '22K', label: '22 Karat (91.6% pure)' },
    { value: '18K', label: '18 Karat (75% pure)' },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const wt = Number(params['wt']);
      const rate = Number(params['rate']);
      if (wt > 0) this.weight = wt;
      if (!isNaN(rate)) this.goldRatePerGram = rate;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  onInputChange(): void {
    this.calculate(true);
  }

  reset(): void {
    this.weight = 100;
    this.weightUnit = 'grams';
    this.purity = '22K';
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.weight || this.weight <= 0 || !this.goldRatePerGram || this.goldRatePerGram <= 0) {
      this.pureGoldWeight = 0;
      this.goldValue = 0;
      this.loanEligible = 0;
      this.emi = 0;
      this.totalInterest = 0;
      this.totalRepayment = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid weight and gold rate.';
      return;
    }

    this.errorMessage = undefined;

    // Purity factor
    const purityFactor = this.purity === '24K' ? 0.999 : this.purity === '22K' ? 0.916 : 0.75;

    // Convert weight to grams if needed
    let weightInGrams = this.weight;
    if (this.weightUnit === 'tola' || this.weightUnit === 'bhori') {
      weightInGrams = this.weight * 11.6638;
    }

    this.pureGoldWeight = weightInGrams * purityFactor;
    this.goldValue = this.pureGoldWeight * this.goldRatePerGram;
    this.loanEligible = this.goldValue * (this.ltvPercent / 100);

    // EMI calculation (reducing balance)
    const monthlyRate = this.interestRate / (12 * 100);
    const n = this.tenureMonths;

    if (monthlyRate === 0) {
      this.emi = this.loanEligible / n;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      this.emi = (this.loanEligible * monthlyRate * factor) / (factor - 1);
    }

    this.totalRepayment = this.emi * n;
    this.totalInterest = this.totalRepayment - this.loanEligible;
    this.hasResult = true;

    this.substitutedTex = `\\text{Pure Gold} = ${weightInGrams.toFixed(2)}g \\times ${(purityFactor * 100).toFixed(1)}\\% = ${this.pureGoldWeight.toFixed(2)}g \\quad
       \\text{Value} = ${this.pureGoldWeight.toFixed(2)} \\times ₹${this.goldRatePerGram} = ₹${this.numberFormatter.formatLargeNumber(this.goldValue, 0)}`;

    this.copyText = `Gold: ${this.weight}${this.weightUnit} ${this.purity} | Pure: ${this.pureGoldWeight.toFixed(2)}g | Value: ₹${this.numberFormatter.formatLargeNumber(this.goldValue, 0)} | Loan (75% LTV): ₹${this.numberFormatter.formatLargeNumber(this.loanEligible, 0)} | EMI: ₹${this.emi.toFixed(2)}/mo`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          wt: this.weight,
          rate: this.goldRatePerGram,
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
    searchParams.set('wt', String(this.weight));
    searchParams.set('rate', String(this.goldRatePerGram));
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

  getPurityLabel(): string {
    const map: Record<string, string> = {
      '24K': '24 Karat (99.9%)',
      '22K': '22 Karat (91.6%)',
      '18K': '18 Karat (75.0%)',
    };
    return map[this.purity] || this.purity;
  }

  getPurityFactor(): number {
    return this.purity === '24K' ? 0.999 : this.purity === '22K' ? 0.916 : 0.75;
  }
}
