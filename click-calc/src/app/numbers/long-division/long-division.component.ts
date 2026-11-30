import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-long-division',
  templateUrl: './long-division.component.html',
  styleUrls: ['./long-division.component.css'],
  standalone: false,
})
export class LongDivisionComponent implements OnInit {
  dividend: number | null = 752834242;
  divisor: number | null = 39;
  steps: {
    partialDividend: number;
    divisor: number;
    quotient: number;
    partialProduct: number;
    remainder: number;
  }[] = [];
  finalQuotient: number | null = null;
  finalRemainder: number | null = null;
  decimalResult = '';
  errorMessage?: string;

  ngOnInit(): void {
    this.calculateDivision();
  }

  /**
   * True left-to-right digit-by-digit long division where every
   * quotient digit is guaranteed to be in 0..9.
   */
  calculateDivision(): void {
    this.errorMessage = undefined;
    this.steps = [];

    if (
      this.dividend === null ||
      this.divisor === null ||
      !Number.isFinite(this.dividend) ||
      !Number.isFinite(this.divisor)
    ) {
      this.errorMessage = 'Please enter valid finite numbers.';
      this.finalQuotient = null;
      this.finalRemainder = null;
      return;
    }

    if (this.divisor === 0) {
      this.errorMessage = 'Divisor cannot be zero.';
      this.finalQuotient = null;
      this.finalRemainder = null;
      return;
    }

    const absDividend = Math.abs(Math.trunc(this.dividend));
    const absDivisor = Math.abs(Math.trunc(this.divisor));
    const digits = absDividend.toString().split('').map(Number);

    let remainder = 0;
    let quotientStr = '';

    for (const digit of digits) {
      const partialDividend = remainder * 10 + digit;
      const quotientDigit = Math.floor(partialDividend / absDivisor);
      const partialProduct = quotientDigit * absDivisor;
      remainder = partialDividend - partialProduct;

      quotientStr += quotientDigit.toString();
      this.steps.push({
        partialDividend,
        divisor: absDivisor,
        quotient: quotientDigit,
        partialProduct,
        remainder,
      });
    }

    const sign = this.dividend < 0 !== this.divisor < 0 ? -1 : 1;
    this.finalQuotient = sign * parseInt(quotientStr || '0', 10);
    this.finalRemainder = remainder;
    this.decimalResult = (this.dividend / this.divisor).toFixed(6).replace(/\.?0+$/, '');
  }
}
