import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-scientific-notation-calculator',
  templateUrl: './scientific-notation-calculator.component.html',
  styleUrl: './scientific-notation-calculator.component.css',
  standalone: false,
})
export class ScientificNotationCalculatorComponent implements OnInit {
  inputNumber = '100';
  result: {
    scientificNotation: string;
    eNotation: string;
    mantissa: number;
    exponent: number;
    significantFigures: number;
  } | null = null;

  ngOnInit(): void {
    this.convertToScientificNotation();
  }

  convertToScientificNotation(): void {
    const trimmed = (this.inputNumber ?? '').toString().trim();
    if (!trimmed || isNaN(Number(trimmed))) {
      this.result = null;
      return;
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      this.result = null;
      return;
    }

    if (num === 0) {
      this.result = {
        scientificNotation: '0 × 10^0',
        eNotation: '0e0',
        mantissa: 0,
        exponent: 0,
        significantFigures: 1,
      };
      return;
    }

    const exponent = Math.floor(Math.log10(Math.abs(num)));
    const mantissa = num / Math.pow(10, exponent);
    const significantFigures = this.countSignificantFigures(trimmed);

    this.result = {
      scientificNotation: `${Number(mantissa.toPrecision(12))} × 10^${exponent}`,
      eNotation: `${Number(mantissa.toPrecision(12))}e${exponent}`,
      mantissa: parseFloat(mantissa.toFixed(6)),
      exponent,
      significantFigures,
    };
  }

  private countSignificantFigures(raw: string): number {
    const mantissaPart = raw.toLowerCase().split('e')[0].replace(/^[+-]/, '');
    if (mantissaPart.includes('.')) {
      const cleaned = mantissaPart.replace('.', '').replace(/^0+/, '');
      return Math.max(1, cleaned.length);
    }
    const cleaned = mantissaPart.replace(/^0+|0+$/g, '');
    return Math.max(1, cleaned.length);
  }
}
