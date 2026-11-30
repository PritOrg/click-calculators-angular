import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-credit-card-payoff-calculator',
  standalone: false,
  templateUrl: './credit-card-payoff-calculator.component.html',
  styleUrl: './credit-card-payoff-calculator.component.css',
})
export class CreditCardPayoffCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  balance = 50000;
  apr = 36;
  monthlyPayment = 2000;

  monthsToPayoff = 0;
  totalInterest = 0;
  totalRepayment = 0;
  payoffDate = '';
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'n = -\\frac{\\ln(1 - \\frac{\\text{balance} \\times r}{\\text{payment}})}{\\ln(1 + r)}';
  substitutedTex = '';
  methodName = 'Credit Card Payoff Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Credit card payoff time is calculated using the amortization formula with monthly compounding interest.';

  commonMistake =
    'Minimum payments (typically 5% of balance) can take decades to pay off. Always pay more than the minimum.';

  realWorldExample = '₹50,000 balance at 36% APR with ₹2,000/month: 35 months to payoff, ₹19,500 total interest.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const b = Number(params['b']);
      const r = Number(params['r']);
      const p = Number(params['p']);
      if (b > 0) this.balance = b;
      if (!isNaN(r) && r >= 0) this.apr = r;
      if (p > 0) this.monthlyPayment = p;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.balance = 50000;
    this.apr = 36;
    this.monthlyPayment = 2000;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (
      !this.balance ||
      this.balance <= 0 ||
      this.apr === null ||
      this.apr < 0 ||
      !this.monthlyPayment ||
      this.monthlyPayment <= 0
    ) {
      this.monthsToPayoff = 0;
      this.totalInterest = 0;
      this.totalRepayment = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid balance, APR, and monthly payment.';
      return;
    }

    this.errorMessage = undefined;
    const monthlyRate = this.apr / (12 * 100);
    const monthlyInterest = this.balance * monthlyRate;

    if (this.monthlyPayment <= monthlyInterest) {
      this.monthsToPayoff = 0;
      this.totalInterest = 0;
      this.totalRepayment = 0;
      this.hasResult = false;
      this.errorMessage =
        'Monthly payment must exceed monthly interest (₹' + monthlyInterest.toFixed(2) + ') to pay off the balance.';
      return;
    }

    // Payoff time formula: n = -ln(1 - balance*r/payment) / ln(1+r)
    const ratio = (this.balance * monthlyRate) / this.monthlyPayment;
    if (ratio >= 1) {
      this.monthsToPayoff = 0;
      this.hasResult = false;
      this.errorMessage = 'Payment too low to cover interest.';
      return;
    }

    this.monthsToPayoff = Math.ceil(-Math.log(1 - ratio) / Math.log(1 + monthlyRate));

    // Calculate total interest
    let remaining = this.balance;
    let totalInterest = 0;
    let month = 0;
    while (remaining > 0 && month < 1200) {
      const interest = remaining * monthlyRate;
      remaining = remaining + interest - this.monthlyPayment;
      totalInterest += interest;
      month++;
    }
    this.totalInterest = Math.max(0, totalInterest);
    this.totalRepayment = this.balance + this.totalInterest;

    // Payoff date
    const payoffDate = new Date();
    payoffDate.setMonth(payoffDate.getMonth() + this.monthsToPayoff);
    this.payoffDate = payoffDate.toLocaleDateString(this.locale.code, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    this.hasResult = true;

    this.substitutedTex = `n = -\\frac{\\ln(1 - \\frac{${this.numberFormatter.formatLargeNumber(this.balance, 0)} \\times ${monthlyRate.toFixed(6)}}{${this.numberFormatter.formatCurrency(this.monthlyPayment)}})}{\\ln(1 + ${monthlyRate.toFixed(6)})} = ${this.monthsToPayoff} \\text{ months}`;

    this.copyText = `Balance: ${this.numberFormatter.formatCurrency(this.balance)} | APR: ${this.apr}% | Payment: ${this.numberFormatter.formatCurrency(this.monthlyPayment)}/mo | Payoff: ${this.monthsToPayoff} months | Interest: ${this.numberFormatter.formatCurrency(this.totalInterest)}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          b: this.balance,
          r: this.apr,
          p: this.monthlyPayment,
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
    searchParams.set('b', String(this.balance));
    searchParams.set('r', String(this.apr));
    searchParams.set('p', String(this.monthlyPayment));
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
