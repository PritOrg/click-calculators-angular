import { Component, OnInit } from '@angular/core';
import { ValidationService } from '../shared/services/validation.service';
import { BaseCalculationResult, ValidationResult } from '../shared/interfaces/calculator-interfaces';

// Matrix-specific interfaces
export interface MatrixCalculatorInput {
  matrixA: number[][];
  matrixB: number[][];
  operation: 'add' | 'subtract' | 'multiply';
}

export interface MatrixCalculatorResult extends BaseCalculationResult {
  result: number[][];
  operationSymbol: string;
  dimensions: {
    matrixA: string;
    matrixB: string;
    result: string;
  };
  calculationSteps: string[];
}

@Component({
  selector: 'app-matrices-calc',
  standalone: false,
  templateUrl: './matrices-calc.component.html',
  styleUrl: './matrices-calc.component.css',
})
export class MatricesCalcComponent implements OnInit {
  operation: string = 'add';
  matrixA: number[][] = [
    [1, 1],
    [1, 1],
  ];
  matrixB: number[][] = [
    [1, 1],
    [1, 1],
  ];
  result: number[][] = [];
  isCalculating: boolean = false;
  error: string | null = null;
  steps: string[] = [];

  // Add these new properties for better matrix management
  maxSize = 5; // Maximum matrix size
  minSize = 1; // Minimum matrix size

  constructor(private validationService: ValidationService) {}

  reset(): void {
    this.operation = 'add';
    this.matrixA = [
      [1, 1],
      [1, 1],
    ];
    this.matrixB = [
      [1, 1],
      [1, 1],
    ];
    this.calculateResult();
  }

  ngOnInit() {
    // Fix: Move calculation to ngOnInit instead of constructor to ensure data binding is ready
    this.calculateResult();
  }

  calculateResult() {
    // Fix: Clear error state at the start of calculation
    this.error = null;
    this.isCalculating = true;

    // Add slight delay for better UX
    setTimeout(() => {
      try {
        this.validateMatrices();
        this.performCalculation();

        // Show success message using ValidationService
        this.validationService.showSuccess('Matrix calculation completed successfully!');
      } catch (err: unknown) {
        this.error = (err as Error)?.message || 'Matrix calculation failed';
        this.result = [];

        // Show error message using ValidationService
        this.validationService.showError(this.error);
      } finally {
        this.isCalculating = false;
      }
    }, 100);
  }

  private validateMatrices() {
    // Enhanced validation with detailed error messages
    if (!this.matrixA || !this.matrixB) {
      throw new Error('Both matrices are required for calculation');
    }

    if (this.matrixA.length === 0 || this.matrixB.length === 0) {
      throw new Error('Matrices cannot be empty');
    }

    // Check for valid numeric values
    const matrixAValidation = this.validateMatrixValues(this.matrixA, 'Matrix A');
    if (!matrixAValidation.valid) {
      throw new Error(matrixAValidation.error!);
    }

    const matrixBValidation = this.validateMatrixValues(this.matrixB, 'Matrix B');
    if (!matrixBValidation.valid) {
      throw new Error(matrixBValidation.error!);
    }

    if (this.operation === 'add' || this.operation === 'subtract') {
      if (this.matrixA.length !== this.matrixB.length || this.matrixA[0].length !== this.matrixB[0].length) {
        throw new Error(
          `For ${this.operation === 'add' ? 'addition' : 'subtraction'}, matrices must have identical dimensions. ` +
            `Matrix A is ${this.matrixA.length}×${this.matrixA[0].length}, ` +
            `Matrix B is ${this.matrixB.length}×${this.matrixB[0].length}.`
        );
      }
    } else if (this.operation === 'multiply') {
      if (this.matrixA[0].length !== this.matrixB.length) {
        throw new Error(
          `For multiplication, the number of columns in Matrix A (${this.matrixA[0].length}) ` +
            `must equal the number of rows in Matrix B (${this.matrixB.length}).`
        );
      }
    }
  }

  private validateMatrixValues(matrix: number[][], name: string): ValidationResult {
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix[i].length; j++) {
        const value = matrix[i][j];
        if (value === null || value === undefined || isNaN(value)) {
          return {
            valid: false,
            error: `${name} contains invalid values at position [${i + 1}, ${j + 1}]. Please enter valid numbers.`,
          };
        }
        if (!isFinite(value)) {
          return {
            valid: false,
            error: `${name} contains infinite values at position [${i + 1}, ${j + 1}]. Please enter finite numbers.`,
          };
        }
      }
    }
    return { valid: true };
  }

  private performCalculation() {
    switch (this.operation) {
      case 'add':
        this.result = this.addMatrices(this.matrixA, this.matrixB);
        break;
      case 'subtract':
        this.result = this.subtractMatrices(this.matrixA, this.matrixB);
        break;
      case 'multiply':
        this.result = this.multiplyMatrices(this.matrixA, this.matrixB);
        break;
    }
  }

  // Enhanced matrix management methods
  addRow(matrix: number[][], __isMatrixA: boolean) {
    if (matrix.length >= this.maxSize) {
      const errorMsg = `Maximum matrix size is ${this.maxSize}×${this.maxSize}`;
      this.validationService.showError(errorMsg);
      return;
    }
    const newRow = Array(matrix[0].length).fill(0);
    matrix.push(newRow);
    this.clearResult();
    this.calculateResult(); // Recalculate immediately
  }

  removeRow(matrix: number[][], _isMatrixA: boolean) {
    if (matrix.length > this.minSize) {
      matrix.pop();
      this.clearResult();
      this.calculateResult(); // Recalculate immediately
    } else {
      this.validationService.showWarning(`Minimum matrix size is ${this.minSize}×${this.minSize}`);
    }
  }

  addColumn(matrix: number[][], _isMatrixA: boolean) {
    if (matrix[0].length >= this.maxSize) {
      const errorMsg = `Maximum matrix size is ${this.maxSize}×${this.maxSize}`;
      this.validationService.showError(errorMsg);
      return;
    }
    matrix.forEach((row) => row.push(0));
    this.clearResult();
    this.calculateResult(); // Recalculate immediately
  }

  removeColumn(matrix: number[][], _isMatrixA: boolean) {
    if (matrix[0].length > this.minSize) {
      matrix.forEach((row) => row.pop());
      this.clearResult();
      this.calculateResult(); // Recalculate immediately
    } else {
      this.validationService.showWarning(`Minimum matrix size is ${this.minSize}×${this.minSize}`);
    }
  }

  clearResult() {
    this.result = [];
    this.error = null;
    this.steps = [];
  }

  // Real-time input validation and calculation
  onInputChange() {
    // Clear errors on input change and recalculate
    this.error = null;
    this.calculateResult();
  }

  // Reset calculator to initial state
  resetCalculator() {
    this.matrixA = [
      [1, 1],
      [1, 1],
    ];
    this.matrixB = [
      [1, 1],
      [1, 1],
    ];
    this.operation = 'add';
    this.clearResult();
    this.validationService.showSuccess('Calculator reset successfully');
    this.calculateResult();
  }

  addMatrices(A: number[][], B: number[][]): number[][] {
    return A.map((row, i) => row.map((cell, j) => cell + B[i][j]));
  }

  subtractMatrices(A: number[][], B: number[][]): number[][] {
    return A.map((row, i) => row.map((cell, j) => cell - B[i][j]));
  }

  multiplyMatrices(A: number[][], B: number[][]): number[][] {
    const result = Array(A.length)
      .fill(0)
      .map(() => Array(B[0].length).fill(0));
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B[0].length; j++) {
        for (let k = 0; k < A[0].length; k++) {
          result[i][j] += A[i][k] * B[k][j];
        }
      }
    }
    return result;
  }
}
