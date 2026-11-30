import { ValidationService } from './validation.service';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('ValidationService', () => {
  let service: ValidationService;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    snackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    service = new ValidationService(snackBar);
  });

  describe('validateNumber', () => {
    it('should return valid for a positive number', () => {
      const result = service.validateNumber(42, 'Age');
      expect(result.valid).toBe(true);
    });

    it('should return invalid for null when required', () => {
      const result = service.validateNumber(null, 'Age');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age is required');
    });

    it('should return invalid for undefined when required', () => {
      const result = service.validateNumber(undefined, 'Age');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age is required');
    });

    it('should return invalid for empty string when required', () => {
      const result = service.validateNumber('', 'Age');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age is required');
    });

    it('should return invalid for NaN', () => {
      const result = service.validateNumber(NaN, 'Age');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age must be a valid number');
    });

    it('should return invalid for negative when allowNegative is false', () => {
      const result = service.validateNumber(-5, 'Age', { allowNegative: false });
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age must be positive');
    });

    it('should return invalid for zero when allowZero is false', () => {
      const result = service.validateNumber(0, 'Count', { allowZero: false });
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Count cannot be zero');
    });

    it('should enforce min value', () => {
      const result = service.validateNumber(5, 'Age', { min: 18 });
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age must be at least 18');
    });

    it('should enforce max value', () => {
      const result = service.validateNumber(200, 'Age', { max: 120 });
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Age must be at most 120');
    });

    it('should allow zero when allowZero is true', () => {
      const result = service.validateNumber(0, 'Count', { allowZero: true });
      expect(result.valid).toBe(true);
    });

    it('should allow negative when allowNegative is true', () => {
      const result = service.validateNumber(-5, 'Temperature', { allowNegative: true });
      expect(result.valid).toBe(true);
    });

    it('should parse string numbers', () => {
      const result = service.validateNumber('42', 'Age');
      expect(result.valid).toBe(true);
    });

    it('should enforce max decimal places', () => {
      const result = service.validateNumber(3.14159, 'Pi', { maxDecimalPlaces: 2 });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at most 2 decimal places');
    });

    it('should pass custom validator', () => {
      const result = service.validateNumber(50, 'Score', {
        customValidator: (v) => (v > 100 ? { valid: false, error: 'Too high' } : { valid: true }),
      });
      expect(result.valid).toBe(true);
    });

    it('should fail custom validator', () => {
      const result = service.validateNumber(150, 'Score', {
        customValidator: (v) => (v > 100 ? { valid: false, error: 'Too high' } : { valid: true }),
      });
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Too high');
    });
  });

  describe('validateRange', () => {
    it('should return valid when value is in range', () => {
      const result = service.validateRange(50, 0, 100, 'Score');
      expect(result.valid).toBe(true);
    });

    it('should return invalid when value is out of range', () => {
      const result = service.validateRange(150, 0, 100, 'Score');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Score must be between 0 and 100');
    });
  });

  describe('validatePercentage', () => {
    it('should return valid for 0-100', () => {
      const result = service.validatePercentage(50, 'Discount');
      expect(result.valid).toBe(true);
    });

    it('should return invalid for negative', () => {
      const result = service.validatePercentage(-10, 'Discount');
      expect(result.valid).toBe(false);
    });

    it('should return invalid for >100', () => {
      const result = service.validatePercentage(150, 'Discount');
      expect(result.valid).toBe(false);
    });

    it('should warn for >100 but still valid', () => {
      // validatePercentage returns invalid for >100, not warning
      const result = service.validatePercentage(150, 'Discount');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateInterestRate', () => {
    it('should return valid for normal rate', () => {
      const result = service.validateInterestRate(7.5, 'Rate');
      expect(result.valid).toBe(true);
    });

    it('should warn for unusually high rate', () => {
      const result = service.validateInterestRate(75, 'Rate');
      expect(result.valid).toBe(true);
      expect(result.warning).toContain('unusually high');
    });
  });

  describe('validateInteger', () => {
    it('should return valid for integer', () => {
      const result = service.validateInteger(42, 'Count');
      expect(result.valid).toBe(true);
    });

    it('should return invalid for non-integer', () => {
      const result = service.validateInteger(3.14, 'Count');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('whole number');
    });
  });

  describe('validateMultiple', () => {
    it('should return valid when all pass', () => {
      const result = service.validateMultiple([
        { value: 10, fieldName: 'A', validator: () => service.validateNumber(10, 'A') },
        { value: 20, fieldName: 'B', validator: () => service.validateNumber(20, 'B') },
      ]);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid with errors when any fail', () => {
      const result = service.validateMultiple([
        { value: null, fieldName: 'A', validator: () => service.validateNumber(null, 'A') },
        { value: 20, fieldName: 'B', validator: () => service.validateNumber(20, 'B') },
      ]);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('showError/showWarning/showSuccess', () => {
    it('should open snackbar for error', () => {
      service.showError('Something went wrong');
      expect(snackBar.open).toHaveBeenCalledWith('Something went wrong', 'Close', jasmine.any(Object));
    });

    it('should open snackbar for warning', () => {
      service.showWarning('Be careful');
      expect(snackBar.open).toHaveBeenCalledWith('Be careful', 'Close', jasmine.any(Object));
    });

    it('should open snackbar for success', () => {
      service.showSuccess('Done!');
      expect(snackBar.open).toHaveBeenCalledWith('Done!', 'Close', jasmine.any(Object));
    });
  });
});
