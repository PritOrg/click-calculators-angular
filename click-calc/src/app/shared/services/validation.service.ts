import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

export interface ValidationOptions {
  required?: boolean;
  min?: number;
  max?: number;
  allowZero?: boolean;
  allowNegative?: boolean;
  maxDecimalPlaces?: number;
  customValidator?: (value: number) => ValidationResult;
}

@Injectable({
  providedIn: 'root'
})
export class ValidationService {

  constructor(private snackBar: MatSnackBar) {}

  /**
   * Comprehensive number validation with multiple options
   */
  validateNumber(value: any, fieldName: string, options: ValidationOptions = {}): ValidationResult {
    const {
      required = true,
      min,
      max,
      allowZero = true,
      allowNegative = true,
      maxDecimalPlaces,
      customValidator
    } = options;

    // Check if value exists
    if (value === null || value === undefined || value === '') {
      if (required) {
        return { valid: false, error: `${fieldName} is required` };
      }
      return { valid: true };
    }

    // Convert to number
    const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);

    // Check if it's a valid number
    if (isNaN(numValue) || !isFinite(numValue)) {
      return { valid: false, error: `${fieldName} must be a valid number` };
    }

    // Check zero constraint
    if (!allowZero && numValue === 0) {
      return { valid: false, error: `${fieldName} cannot be zero` };
    }

    // Check negative constraint
    if (!allowNegative && numValue < 0) {
      return { valid: false, error: `${fieldName} must be positive` };
    }

    // Check minimum value
    if (min !== undefined && numValue < min) {
      return { valid: false, error: `${fieldName} must be at least ${min}` };
    }

    // Check maximum value
    if (max !== undefined && numValue > max) {
      return { valid: false, error: `${fieldName} must be at most ${max}` };
    }

    // Check decimal places
    if (maxDecimalPlaces !== undefined) {
      const decimalPlaces = this.getDecimalPlaces(value.toString());
      if (decimalPlaces > maxDecimalPlaces) {
        return { 
          valid: false, 
          error: `${fieldName} can have at most ${maxDecimalPlaces} decimal places` 
        };
      }
    }

    // Apply custom validation
    if (customValidator) {
      const customResult = customValidator(numValue);
      if (!customResult.valid) {
        return customResult;
      }
    }

    return { valid: true };
  }

  /**
   * Validate range of values
   */
  validateRange(value: number, min: number, max: number, fieldName: string): ValidationResult {
    if (value < min || value > max) {
      return { 
        valid: false, 
        error: `${fieldName} must be between ${min} and ${max}` 
      };
    }
    return { valid: true };
  }

  /**
   * Validate percentage (0-100)
   */
  validatePercentage(value: any, fieldName: string): ValidationResult {
    const result = this.validateNumber(value, fieldName, { min: 0, max: 100 });
    if (!result.valid) {
      return result;
    }

    const numValue = Number(value);
    if (numValue > 100) {
      return { 
        valid: true, 
        warning: `${fieldName} is greater than 100%. This might produce unexpected results.` 
      };
    }

    return result;
  }

  /**
   * Validate interest rate
   */
  validateInterestRate(value: any, fieldName: string): ValidationResult {
    const result = this.validateNumber(value, fieldName, { min: 0, max: 100 });
    if (!result.valid) {
      return result;
    }

    const numValue = Number(value);
    if (numValue > 50) {
      return { 
        valid: true, 
        warning: `${fieldName} seems unusually high. Please verify this rate.` 
      };
    }

    return result;
  }

  /**
   * Validate currency amount
   */
  validateCurrency(value: any, fieldName: string, maxAmount: number = 10000000): ValidationResult {
    return this.validateNumber(value, fieldName, {
      min: 0,
      max: maxAmount,
      allowNegative: false,
      maxDecimalPlaces: 2
    });
  }

  /**
   * Validate scientific notation input
   */
  validateScientificNotation(value: any, fieldName: string): ValidationResult {
    if (!value) {
      return { valid: false, error: `${fieldName} is required` };
    }

    const strValue = value.toString().toLowerCase();
    
    // Check for basic scientific notation patterns
    const scientificPattern = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
    
    if (!scientificPattern.test(strValue)) {
      return { 
        valid: false, 
        error: `${fieldName} must be a valid number (e.g., 123, 1.23e5, -0.001)` 
      };
    }

    // Try to parse the number
    const numValue = parseFloat(strValue);
    if (!isFinite(numValue)) {
      return { 
        valid: false, 
        error: `${fieldName} results in an invalid number` 
      };
    }

    // Check for extreme values that might cause calculation issues
    if (Math.abs(numValue) > 1e308) {
      return { 
        valid: false, 
        error: `${fieldName} is too large to process` 
      };
    }

    if (numValue !== 0 && Math.abs(numValue) < 1e-324) {
      return { 
        valid: false, 
        error: `${fieldName} is too small to process` 
      };
    }

    return { valid: true };
  }

  /**
   * Validate integer input
   */
  validateInteger(value: any, fieldName: string, options: ValidationOptions = {}): ValidationResult {
    const result = this.validateNumber(value, fieldName, options);
    if (!result.valid) {
      return result;
    }

    const numValue = Number(value);
    if (!Number.isInteger(numValue)) {
      return { 
        valid: false, 
        error: `${fieldName} must be a whole number` 
      };
    }

    return result;
  }

  /**
   * Show validation error with snackbar
   */
  showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  /**
   * Show validation warning with snackbar
   */
  showWarning(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      panelClass: ['warning-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  /**
   * Show success message with snackbar
   */
  showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  /**
   * Batch validation for multiple fields
   */
  validateMultiple(validations: Array<{ 
    value: any; 
    fieldName: string; 
    validator: () => ValidationResult 
  }>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    for (const validation of validations) {
      const result = validation.validator();
      if (!result.valid && result.error) {
        errors.push(result.error);
      }
    }

    return { 
      valid: errors.length === 0, 
      errors 
    };
  }

  /**
   * Helper: Get number of decimal places
   */
  private getDecimalPlaces(value: string): number {
    const match = value.match(/(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/);
    if (!match) return 0;
    
    const decimals = match[1] ? match[1].length : 0;
    const exponent = match[2] ? parseInt(match[2]) : 0;
    
    return Math.max(0, decimals - exponent);
  }

  /**
   * Format validation message for accessibility
   */
  formatAccessibleError(fieldName: string, error: string): string {
    return `Error in ${fieldName}: ${error}`;
  }

  /**
   * Check if input represents a reasonable calculation
   */
  validateCalculationReasonableness(inputs: Record<string, number>, calculationType: string): ValidationResult {
    // Add specific business logic validation for different calculator types
    switch (calculationType) {
      case 'discount':
        if (inputs['originalPrice'] && inputs['discountPercentage']) {
          const finalPrice = inputs['originalPrice'] * (1 - inputs['discountPercentage'] / 100);
          if (finalPrice < 0) {
            return { 
              valid: false, 
              error: 'Discount percentage is greater than 100%, resulting in negative price' 
            };
          }
        }
        break;
        
      case 'emi':
        if (inputs['loanAmount'] && inputs['annualInterestRate'] && inputs['loanTenure']) {
          if (inputs['annualInterestRate'] > 50) {
            return { 
              valid: true, 
              warning: 'Interest rate seems unusually high for a loan' 
            };
          }
        }
        break;
        
      case 'weight':
        if (inputs['height'] && inputs['weight']) {
          const bmi = inputs['weight'] / Math.pow(inputs['height'] / 100, 2);
          if (bmi < 10 || bmi > 60) {
            return { 
              valid: true, 
              warning: 'BMI calculation results in an unusual value. Please verify your inputs.' 
            };
          }
        }
        break;
    }

    return { valid: true };
  }
}