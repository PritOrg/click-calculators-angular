import { Component } from '@angular/core';

@Component({
  selector: 'app-lcm-gcd-calculator',
  standalone: false,
  templateUrl: './lcm-gcd-calculator.component.html',
  styleUrl: './lcm-gcd-calculator.component.css',
})
export class LcmGcdCalculatorComponent {
  numbersInput = '18, 12';
  lcm: string | null = null;
  gcd: string | null = null;
  gcdSteps: string[] = [];
  lcmSteps: string[] = [];

  constructor() {
    this.calculateLCMGCD();
  }

  calculateLCMGCD(): void {
    const numbers = this.numbersInput
      .split(',')
      .map((num) => num.trim())
      .filter((num) => /^-?\d+$/.test(num))
      .map((num) => {
        const val = BigInt(num);
        return val < 0n ? -val : val;
      });

    if (numbers.length < 2) {
      this.lcm = null;
      this.gcd = null;
      this.gcdSteps = [];
      this.lcmSteps = [];
      return;
    }

    this.gcdSteps = [];
    this.lcmSteps = [];

    const gcdBig = numbers.reduce((acc, num) => this.findGCDWithSteps(acc, num));
    this.gcd = gcdBig.toString();

    const lcmBig = numbers.reduce((acc, num) => {
      if (acc === 0n || num === 0n) return 0n;
      const g = this.findGCD(acc, num);
      const l = (acc / g) * num;
      this.lcmSteps.push(`LCM(${acc}, ${num}) = (${acc} / ${g}) × ${num} = ${l}`);
      return l;
    });
    this.lcm = lcmBig.toString();
  }

  findGCD(a: bigint, b: bigint): bigint {
    while (b !== 0n) {
      const temp = b;
      b = a % b;
      a = temp;
    }
    return a;
  }

  findGCDWithSteps(a: bigint, b: bigint): bigint {
    const originalA = a;
    const originalB = b;
    while (b !== 0n) {
      const temp = b;
      const remainder = a % b;
      this.gcdSteps.push(`GCD(${originalA}, ${originalB}) → ${a} ÷ ${b} = remainder ${remainder}`);
      a = temp;
      b = remainder;
    }
    return a;
  }
}
