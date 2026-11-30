import { Component } from '@angular/core';

@Component({
  selector: 'app-number-system-converter',
  standalone: false,
  templateUrl: './number-system-converter.component.html',
  styleUrl: './number-system-converter.component.css',
})
export class NumberSystemConverterComponent {
  inputNumber = '10';
  fromBase: number | 'custom' = 10;
  toBase: number | 'custom' = 2;
  customFromBase: number | null = null;
  customToBase: number | null = null;
  convertedValue: string | null = null;

  availableBases = [
    { value: 2, label: 'Binary (Base 2)' },
    { value: 8, label: 'Octal (Base 8)' },
    { value: 10, label: 'Decimal (Base 10)' },
    { value: 16, label: 'Hexadecimal (Base 16)' },
    { value: 'custom', label: 'Custom Base' },
  ];

  private readonly digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  constructor() {
    this.convertNumber();
  }

  private isValidForBase(value: string, base: number): boolean {
    const unsigned = value.startsWith('-') ? value.slice(1) : value;
    if (!unsigned) return false;
    const allowed = this.digits.slice(0, base);
    return unsigned
      .toUpperCase()
      .split('')
      .every((ch) => allowed.includes(ch));
  }

  convertNumber(): void {
    if (!this.inputNumber) {
      this.convertedValue = null;
      return;
    }

    const cleanedInput = this.inputNumber.replace(/\s+/g, '');
    const actualFromBase = this.fromBase === 'custom' ? this.customFromBase : this.fromBase;
    const actualToBase = this.toBase === 'custom' ? this.customToBase : this.toBase;

    if (
      !actualFromBase ||
      !actualToBase ||
      actualFromBase < 2 ||
      actualToBase < 2 ||
      actualFromBase > 36 ||
      actualToBase > 36
    ) {
      this.convertedValue = 'Invalid Base';
      return;
    }

    if (!this.isValidForBase(cleanedInput, actualFromBase)) {
      this.convertedValue = `Invalid digit for Base ${actualFromBase}`;
      return;
    }

    const decimalValue = parseInt(cleanedInput, actualFromBase);
    this.convertedValue = decimalValue.toString(actualToBase).toUpperCase();
  }
}
