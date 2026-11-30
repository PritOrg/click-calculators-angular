import { Component, OnInit } from '@angular/core';
import { CalculationStep, BaseCalculationResult } from '../../shared/interfaces/calculator-interfaces';

/**
 * Armstrong Number Checker Component
 *
 * Features:
 * - Check if numbers are Armstrong numbers
 * - Generate Armstrong numbers in range
 * - Educational step-by-step analysis
 * - Mathematical explanation and visualization
 * - Bulk checking capabilities
 * - Export functionality
 *
 * Mathematical Background:
 * An Armstrong number (narcissistic number) is a number that is the sum of its own digits
 * each raised to the power of the number of digits.
 * Example: 153 = 1³ + 5³ + 3³ = 1 + 125 + 27 = 153
 */
@Component({
  selector: 'app-armstrong-number-checker',
  standalone: false,
  templateUrl: './armstrong-number-checker.component.html',
  styleUrl: './armstrong-number-checker.component.css',
})
export class ArmstrongNumberCheckerComponent implements OnInit {
  // Input Properties
  checkInput: number | null = null;
  inputNumber: string = '';
  rangeStart: number = 1;
  rangeEnd: number = 1000;
  digitCount: number = 3;
  mode: 'check' | 'generate' | 'bulk' = 'check';
  bulkInput: string = '';

  // Configuration Constants
  readonly maxNumber = 999999999; // 9 digits max for performance
  readonly maxRange = 100000;
  readonly maxBulkItems = 50;

  // State Management
  checkResult: ArmstrongResult | null = null;
  result: ArmstrongResult | null = null;
  generatedNumbers: number[] = [];
  bulkResults: ArmstrongResult[] = [];
  steps: CalculationStep[] = [];
  isCalculating = false;
  error: string | null = null;

  // Preset examples
  armstrongPresets = [153, 371, 407, 1634, 8208, 9474];

  // Known Armstrong Numbers for quick reference
  readonly knownArmstrongNumbers = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 153, 371, 407, 1634, 8208, 9474, 54748, 92727, 93084, 548834, 1741725, 4210818, 9800817,
    9926315,
  ];

  constructor() {}

  ngOnInit(): void {
    // Component initialization
  }

  /**
   * Reset results for mode changes
   */
  resetResults(): void {
    this.checkResult = null;
    this.generatedNumbers = [];
    this.bulkResults = [];
    this.error = null;
    this.steps = [];
  }

  /**
   * Check single Armstrong number
   */
  checkArmstrong(): void {
    if (!this.checkInput || this.checkInput < 0) {
      this.error = 'Please enter a valid positive number';
      return;
    }

    const num = this.checkInput;
    const isArmstrong = this.isArmstrongNumber(num);
    const calculation = this.getArmstrongCalculation(num);

    this.checkResult = {
      isValid: true,
      hasError: false,
      timestamp: new Date(),
      inputNumber: num,
      number: num,
      isArmstrong,
      digitCount: num.toString().length,
      digits: num
        .toString()
        .split('')
        .map((d) => parseInt(d)),
      powers: [],
      sum: 0,
      calculation: {
        digits: num
          .toString()
          .split('')
          .map((d) => parseInt(d)),
        digitCount: num.toString().length,
        formula: calculation.formula,
        sum: calculation.sum,
      },
      executionTime: 0,
    };

    this.error = null;
  }

  /**
   * Generate Armstrong numbers by digit count
   */
  generateArmstrong(): void {
    if (!this.digitCount || this.digitCount < 1 || this.digitCount > 5) {
      this.error = 'Please select a valid digit count (1-5)';
      return;
    }

    this.generatedNumbers = [];
    const start = this.digitCount === 1 ? 0 : Math.pow(10, this.digitCount - 1);
    const end = Math.pow(10, this.digitCount) - 1;

    for (let num = start; num <= end; num++) {
      if (this.isArmstrongNumber(num)) {
        this.generatedNumbers.push(num);
      }
    }

    this.error = null;
  }

  /**
   * Process bulk number checking
   */
  processBulkNumbers(): void {
    if (!this.bulkInput.trim()) {
      this.error = 'Please enter numbers to check';
      return;
    }

    const numbers = this.bulkInput
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((s) => parseInt(s))
      .filter((n) => !isNaN(n) && n >= 0)
      .slice(0, this.maxBulkItems);

    this.bulkResults = numbers.map((num) => {
      const isArmstrong = this.isArmstrongNumber(num);
      const calculation = this.getArmstrongCalculation(num);

      return {
        isValid: true,
        hasError: false,
        timestamp: new Date(),
        inputNumber: num,
        number: num,
        isArmstrong,
        digitCount: num.toString().length,
        digits: num
          .toString()
          .split('')
          .map((d) => parseInt(d)),
        powers: [],
        sum: 0,
        calculation: {
          digits: num
            .toString()
            .split('')
            .map((d) => parseInt(d)),
          digitCount: num.toString().length,
          formula: calculation.formula,
          sum: calculation.sum,
        },
        executionTime: 0,
      };
    });

    this.error = null;
  }

  /**
   * Export results in specified format
   */
  exportResults(format: 'txt' | 'csv'): void {
    try {
      let content = '';
      let filename = '';

      if (format === 'csv') {
        const headers = ['Number', 'Is Armstrong', 'Digit Count', 'Sum'];
        const rows = this.bulkResults.map((r) => [
          r.number,
          r.isArmstrong ? 'Yes' : 'No',
          r.digitCount,
          r.calculation.sum,
        ]);
        content = [headers, ...rows].map((row) => row.join(',')).join('\n');
        filename = 'armstrong_results.csv';
      } else {
        content = this.bulkResults
          .map((r) => `${r.number}: ${r.isArmstrong ? 'Armstrong' : 'Not Armstrong'} (Sum: ${r.calculation.sum})`)
          .join('\n');
        filename = 'armstrong_results.txt';
      }

      const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      this.error = `Export failed: ${error}`;
    }
  }

  /**
   * Set quick preset values
   */
  setPreset(type: string): void {
    this.error = null;
    this.result = null;
    this.steps = [];
    this.generatedNumbers = [];
    this.bulkResults = [];

    switch (type) {
      case 'armstrong-153':
        this.mode = 'check';
        this.inputNumber = '153';
        break;
      case 'armstrong-9474':
        this.mode = 'check';
        this.inputNumber = '9474';
        break;
      case 'non-armstrong':
        this.mode = 'check';
        this.inputNumber = '123';
        break;
      case 'generate-3digit':
        this.mode = 'generate';
        this.rangeStart = 100;
        this.rangeEnd = 999;
        break;
      case 'generate-4digit':
        this.mode = 'generate';
        this.rangeStart = 1000;
        this.rangeEnd = 9999;
        break;
      case 'bulk-check':
        this.mode = 'bulk';
        this.bulkInput = '1\n153\n123\n371\n407\n1634';
        break;
    }

    if (this.mode === 'check' && this.inputNumber) {
      this.checkArmstrongNumber();
    }
  }

  /**
   * Main calculation method based on current mode
   */
  calculate(): void {
    if (!this.validateInput()) return;

    this.isCalculating = true;
    this.error = null;

    try {
      const startTime = performance.now();

      switch (this.mode) {
        case 'check':
          this.checkArmstrongNumber();
          break;
        case 'generate':
          this.generateArmstrongNumbers();
          break;
        case 'bulk':
          this.processBulkCheck();
          break;
      }

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      if (this.result) {
        this.result.executionTime = executionTime;
      }
    } catch (error) {
      this.error = `Calculation failed: ${error}`;
      this.result = null;
      this.generatedNumbers = [];
      this.bulkResults = [];
    } finally {
      this.isCalculating = false;
    }
  }

  /**
   * Check if a single number is an Armstrong number
   */
  private checkArmstrongNumber(): void {
    const num = parseInt(this.inputNumber);
    if (isNaN(num) || num < 0) {
      this.error = 'Please enter a valid positive number';
      return;
    }

    const isArmstrong = this.isArmstrongNumber(num);
    const digitBreakdown = this.getDigitBreakdown(num);
    const calculation = this.getArmstrongCalculation(num);

    this.result = {
      isValid: true,
      hasError: false,
      timestamp: new Date(),
      inputNumber: num,
      number: num,
      isArmstrong,
      digitCount: digitBreakdown.digits.length,
      digits: digitBreakdown.digits,
      powers: digitBreakdown.powers,
      sum: digitBreakdown.sum,
      calculation: calculation,
      executionTime: 0,
    };

    this.generateStepsForSingle(num);
  }

  /**
   * Generate all Armstrong numbers in the specified range
   */
  private generateArmstrongNumbers(): void {
    this.generatedNumbers = [];

    for (let num = this.rangeStart; num <= this.rangeEnd; num++) {
      if (this.isArmstrongNumber(num)) {
        this.generatedNumbers.push(num);
      }
    }

    this.generateStepsForGeneration();
  }

  /**
   * Process bulk checking
   */
  private processBulkCheck(): void {
    const numbers = this.bulkInput
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => parseInt(line))
      .filter((num) => !isNaN(num) && num >= 0)
      .slice(0, this.maxBulkItems);

    this.bulkResults = numbers.map((num) => {
      const isArmstrong = this.isArmstrongNumber(num);
      const digitBreakdown = this.getDigitBreakdown(num);
      const calculation = this.getArmstrongCalculation(num);

      return {
        isValid: true,
        hasError: false,
        timestamp: new Date(),
        inputNumber: num,
        number: num,
        isArmstrong,
        digitCount: digitBreakdown.digits.length,
        digits: digitBreakdown.digits,
        powers: digitBreakdown.powers,
        sum: digitBreakdown.sum,
        calculation: calculation,
        executionTime: 0,
      };
    });
  }

  /**
   * Check if a number is an Armstrong number
   */
  private isArmstrongNumber(num: number): boolean {
    const digits = num
      .toString()
      .split('')
      .map((d) => parseInt(d));
    const power = digits.length;
    const sum = digits.reduce((acc, digit) => acc + Math.pow(digit, power), 0);
    return sum === num;
  }

  /**
   * Get digit breakdown for a number
   */
  private getDigitBreakdown(num: number): DigitBreakdown {
    const digits = num
      .toString()
      .split('')
      .map((d) => parseInt(d));
    const power = digits.length;
    const powers = digits.map((digit) => Math.pow(digit, power));
    const sum = powers.reduce((acc, val) => acc + val, 0);

    return { digits, powers, sum };
  }

  /**
   * Get formatted calculation structure
   */
  private getArmstrongCalculation(num: number): { digits: number[]; digitCount: number; formula: string; sum: number } {
    const digits = num
      .toString()
      .split('')
      .map((d) => parseInt(d));
    const power = digits.length;
    const calculations = digits.map((digit) => `${digit}^${power}`);
    const values = digits.map((digit) => Math.pow(digit, power));
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      digits,
      digitCount: power,
      formula: `${calculations.join(' + ')} = ${values.join(' + ')} = ${sum}`,
      sum: sum,
    };
  }

  /**
   * Validate user input
   */
  private validateInput(): boolean {
    switch (this.mode) {
      case 'check':
        if (!this.inputNumber.trim()) {
          this.error = 'Please enter a number to check';
          return false;
        }
        const num = parseInt(this.inputNumber);
        if (isNaN(num) || num < 0) {
          this.error = 'Please enter a valid positive number';
          return false;
        }
        if (num > this.maxNumber) {
          this.error = `Number too large. Maximum ${this.maxNumber} allowed.`;
          return false;
        }
        break;

      case 'generate':
        if (this.rangeStart < 0 || this.rangeEnd < 0) {
          this.error = 'Range values must be positive';
          return false;
        }
        if (this.rangeStart > this.rangeEnd) {
          this.error = 'Start value must be less than or equal to end value';
          return false;
        }
        if (this.rangeEnd - this.rangeStart > this.maxRange) {
          this.error = `Range too large. Maximum ${this.maxRange} numbers allowed.`;
          return false;
        }
        break;

      case 'bulk':
        if (!this.bulkInput.trim()) {
          this.error = 'Please enter numbers to check (one per line)';
          return false;
        }
        const items = this.bulkInput.split('\n').filter((line) => line.trim());
        if (items.length > this.maxBulkItems) {
          this.error = `Too many items. Maximum ${this.maxBulkItems} allowed.`;
          return false;
        }
        break;
    }

    return true;
  }

  /**
   * Generate steps for single number check
   */
  private generateStepsForSingle(num: number): void {
    const digits = num
      .toString()
      .split('')
      .map((d) => parseInt(d));
    const power = digits.length;
    const digitBreakdown = this.getDigitBreakdown(num);

    this.steps = [
      {
        stepNumber: 1,
        title: 'Number Analysis',
        description: `Analyzing number: ${num}`,
        result: `Number of digits: ${power}`,
        explanation: 'First, count the digits in the number to determine the power',
      },
      {
        stepNumber: 2,
        title: 'Digit Extraction',
        description: 'Extract individual digits',
        result: `Digits: [${digits.join(', ')}]`,
        explanation: 'Break down the number into its individual digits',
      },
      {
        stepNumber: 3,
        title: 'Power Calculation',
        description: `Raise each digit to the power of ${power}`,
        result: digitBreakdown.powers.map((p, i) => `${digits[i]}^${power} = ${p}`).join(', '),
        explanation: 'Calculate each digit raised to the power equal to the number of digits',
      },
      {
        stepNumber: 4,
        title: 'Sum Calculation',
        description: 'Add all the powered digits',
        result: `Sum: ${digitBreakdown.powers.join(' + ')} = ${digitBreakdown.sum}`,
        explanation: 'Add all the calculated powers together',
      },
      {
        stepNumber: 5,
        title: 'Armstrong Check',
        description: `Compare sum (${digitBreakdown.sum}) with original number (${num})`,
        result: `${num === digitBreakdown.sum ? 'IS ARMSTRONG NUMBER' : 'NOT ARMSTRONG NUMBER'}`,
        explanation:
          num === digitBreakdown.sum
            ? 'The sum equals the original number, so it is an Armstrong number'
            : 'The sum does not equal the original number, so it is not an Armstrong number',
      },
    ];
  }

  /**
   * Generate steps for number generation
   */
  private generateStepsForGeneration(): void {
    this.steps = [
      {
        stepNumber: 1,
        title: 'Range Definition',
        description: `Search range: ${this.rangeStart} to ${this.rangeEnd}`,
        result: `Total numbers to check: ${this.rangeEnd - this.rangeStart + 1}`,
        explanation: 'Define the range of numbers to search for Armstrong numbers',
      },
      {
        stepNumber: 2,
        title: 'Systematic Check',
        description: 'Check each number in the range using Armstrong formula',
        result: `Armstrong numbers found: ${this.generatedNumbers.length}`,
        explanation: 'Apply the Armstrong number test to each number in the range',
      },
      {
        stepNumber: 3,
        title: 'Results Collection',
        description: 'Collect all Armstrong numbers found',
        result: `Found: [${this.generatedNumbers.join(', ')}]`,
        explanation: 'List all numbers that satisfied the Armstrong number condition',
      },
    ];
  }

  /**
   * Reset calculator to initial state
   */
  reset(): void {
    this.inputNumber = '';
    this.bulkInput = '';
    this.mode = 'check';
    this.rangeStart = 1;
    this.rangeEnd = 1000;
    this.result = null;
    this.generatedNumbers = [];
    this.bulkResults = [];
    this.steps = [];
    this.error = null;
    this.isCalculating = false;
  }

  /**
   * Copy results to clipboard
   */
  async copyResults(): Promise<void> {
    try {
      let textToCopy = '';

      switch (this.mode) {
        case 'check':
          if (this.result) {
            textToCopy = `${this.result.inputNumber}: ${this.result.isArmstrong ? 'ARMSTRONG' : 'NOT ARMSTRONG'}\nCalculation: ${this.result.calculation}`;
          }
          break;
        case 'generate':
          textToCopy = `Armstrong numbers in range ${this.rangeStart}-${this.rangeEnd}:\n${this.generatedNumbers.join(', ')}`;
          break;
        case 'bulk':
          textToCopy = this.bulkResults
            .map((r) => `${r.inputNumber}: ${r.isArmstrong ? 'ARMSTRONG' : 'NOT ARMSTRONG'}`)
            .join('\n');
          break;
      }

      await navigator.clipboard.writeText(textToCopy);
      console.log('Armstrong results copied to clipboard');
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  }

  /**
   * Export results as CSV
   */
  exportCSV(): void {
    try {
      const headers = ['Number', 'Is Armstrong', 'Digit Count', 'Calculation', 'Sum'];
      const rows = [];

      if (this.mode === 'check' && this.result) {
        rows.push([
          this.result.inputNumber,
          this.result.isArmstrong,
          this.result.digitCount,
          this.result.calculation,
          this.result.sum,
        ]);
      } else if (this.mode === 'generate') {
        rows.push(
          ...this.generatedNumbers.map((num) => {
            const breakdown = this.getDigitBreakdown(num);
            const calculation = this.getArmstrongCalculation(num);
            return [num, true, breakdown.digits.length, calculation, breakdown.sum];
          })
        );
      } else if (this.mode === 'bulk') {
        rows.push(
          ...this.bulkResults.map((result) => [
            result.inputNumber,
            result.isArmstrong,
            result.digitCount,
            result.calculation,
            result.sum,
          ])
        );
      }

      const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `armstrong_numbers_${this.mode}_${Date.now()}.csv`;
      link.click();
    } catch (error) {
      this.error = `Failed to export CSV: ${error}`;
    }
  }

  /**
   * Get color class for Armstrong result
   */
  getArmstrongResultClass(isArmstrong: boolean): string {
    return isArmstrong ? 'armstrong-positive' : 'armstrong-negative';
  }

  /**
   * Format boolean for display
   */
  formatBoolean(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  /**
   * Get Armstrong count from bulk results
   */
  getArmstrongCount(): number {
    return this.bulkResults.filter((r) => r.isArmstrong).length;
  }

  /**
   * Get non-Armstrong count from bulk results
   */
  getNonArmstrongCount(): number {
    return this.bulkResults.filter((r) => !r.isArmstrong).length;
  }
}

// Interfaces
interface ArmstrongResult extends BaseCalculationResult {
  inputNumber: number;
  number: number;
  isArmstrong: boolean;
  digitCount: number;
  digits: number[];
  powers: number[];
  sum: number;
  calculation: {
    digits: number[];
    digitCount: number;
    formula: string;
    sum: number;
  };
  executionTime: number;
}

interface DigitBreakdown {
  digits: number[];
  powers: number[];
  sum: number;
}
