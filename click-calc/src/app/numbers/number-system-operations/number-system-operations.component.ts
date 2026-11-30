import { Component } from '@angular/core';

@Component({
  selector: 'app-number-system-operations',
  standalone: false,
  templateUrl: './number-system-operations.component.html',
  styleUrl: './number-system-operations.component.css',
})
export class NumberSystemOperationsComponent {
  number1 = '1010';
  number2 = '1010';
  base: number | 'custom' = 2;
  customBase: number | null = null;
  operation = 'add';
  result: string | null = null;

  availableBases = [
    { value: 2, label: 'Binary (Base 2)' },
    { value: 8, label: 'Octal (Base 8)' },
    { value: 10, label: 'Decimal (Base 10)' },
    { value: 16, label: 'Hexadecimal (Base 16)' },
    { value: 'custom', label: 'Custom Base' },
  ];

  availableOperations = [
    { value: 'add', label: 'Addition (+)' },
    { value: 'subtract', label: 'Subtraction (-)' },
    { value: 'multiply', label: 'Multiplication (×)' },
    { value: 'divide', label: 'Division (÷)' },
  ];

  private readonly digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  constructor() {
    this.performOperation();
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

  performOperation(): void {
    if (!this.number1 || !this.number2) {
      this.result = null;
      return;
    }

    const cleanNum1 = this.number1.replace(/\s+/g, '');
    const cleanNum2 = this.number2.replace(/\s+/g, '');
    const actualBase = this.base === 'custom' ? this.customBase : this.base;

    if (!actualBase || actualBase < 2 || actualBase > 36) {
      this.result = 'Invalid Base';
      return;
    }

    if (!this.isValidForBase(cleanNum1, actualBase) || !this.isValidForBase(cleanNum2, actualBase)) {
      this.result = `Invalid digit for Base ${actualBase}`;
      return;
    }

    const num1 = parseInt(cleanNum1, actualBase);
    const num2 = parseInt(cleanNum2, actualBase);

    switch (this.operation) {
      case 'add':
        this.result = (num1 + num2).toString(actualBase).toUpperCase();
        break;
      case 'subtract':
        this.result = (num1 - num2).toString(actualBase).toUpperCase();
        break;
      case 'multiply':
        this.result = (num1 * num2).toString(actualBase).toUpperCase();
        break;
      case 'divide': {
        if (num2 === 0) {
          this.result = 'Cannot divide by zero';
          return;
        }
        const quotient = Math.trunc(num1 / num2)
          .toString(actualBase)
          .toUpperCase();
        const rem = Math.abs(num1 % num2)
          .toString(actualBase)
          .toUpperCase();
        this.result = rem === '0' ? quotient : `${quotient} (R ${rem})`;
        break;
      }
      default:
        this.result = 'Invalid Operation';
    }
  }
}
