import { Component, OnInit } from '@angular/core';
import { ValidationService } from '../../shared/services/validation.service';
import { CalculationStep, BaseCalculationResult } from '../../shared/interfaces/calculator-interfaces';

/**
 * Palindrome Checker Component
 * 
 * Features:
 * - Check if numbers or text are palindromes
 * - Case sensitivity options
 * - Space and punctuation handling
 * - Bulk palindrome checking
 * - Visual step-by-step analysis
 * - Export functionality
 * 
 * Mathematical Background:
 * A palindrome reads the same forwards and backwards
 * For numbers: 121, 1331, 9009
 * For text: "racecar", "A man a plan a canal Panama"
 */
@Component({
  selector: 'app-palindrome-checker',
  standalone: false,
  templateUrl: './palindrome-checker.component.html',
  styleUrl: './palindrome-checker.component.css'
})
export class PalindromeCheckerComponent implements OnInit {
  // Input Properties
  inputText: string = '';
  checkType: 'number' | 'text' = 'number';
  caseSensitive: boolean = false;
  ignoreSpaces: boolean = true;
  ignorePunctuation: boolean = true;
  bulkMode: boolean = false;
  bulkInput: string = '';

  // Configuration Constants
  readonly maxInputLength = 1000;
  readonly maxBulkItems = 100;

  // State Management
  result: PalindromeResult | null = null;
  bulkResults: PalindromeResult[] = [];
  steps: CalculationStep[] = [];
  isCalculating = false;
  error: string | null = null;

  constructor(private validationService: ValidationService) {}

  ngOnInit(): void {
    this.validateInput();
  }

  /**
   * Handle input changes and trigger validation
   */
  onInputChange(): void {
    this.error = null;
    if (this.inputText.trim()) {
      this.checkPalindrome();
    } else {
      this.result = null;
      this.steps = [];
    }
  }

  /**
   * Set quick preset values
   */
  setPreset(type: string): void {
    this.error = null;
    this.result = null;
    this.steps = [];

    switch (type) {
      case 'number-palindromes':
        this.checkType = 'number';
        this.inputText = '121';
        break;
      case 'text-palindromes':
        this.checkType = 'text';
        this.inputText = 'racecar';
        this.caseSensitive = false;
        break;
      case 'complex-text':
        this.checkType = 'text';
        this.inputText = 'A man a plan a canal Panama';
        this.caseSensitive = false;
        this.ignoreSpaces = true;
        this.ignorePunctuation = true;
        break;
      case 'case-sensitive':
        this.checkType = 'text';
        this.inputText = 'Aa';
        this.caseSensitive = true;
        break;
      case 'bulk-numbers':
        this.bulkMode = true;
        this.checkType = 'number';
        this.bulkInput = '121\n1331\n123\n9009\n1234';
        break;
    }

    if (!this.bulkMode) {
      this.checkPalindrome();
    }
  }

  /**
   * Main palindrome checking method
   */
  checkPalindrome(): void {
    if (!this.validateInput()) return;

    this.isCalculating = true;
    this.error = null;
    this.steps = [];

    try {
      const startTime = performance.now();

      if (this.bulkMode) {
        this.bulkResults = this.processBulkInput();
      } else {
        this.result = this.processSingleInput(this.inputText);
      }

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      if (this.result) {
        this.result.executionTime = executionTime;
      }

      this.generateSteps();
    } catch (error) {
      this.error = `Failed to check palindrome: ${error}`;
      this.result = null;
      this.bulkResults = [];
    } finally {
      this.isCalculating = false;
    }
  }

  /**
   * Process single input for palindrome check
   */
  private processSingleInput(input: string): PalindromeResult {
    const original = input.trim();
    const processed = this.preprocessText(original);
    const reversed = processed.split('').reverse().join('');
    const isPalindrome = processed === reversed;

    return {
      isValid: true,
      hasError: false,
      timestamp: new Date(),
      originalInput: original,
      processedInput: processed,
      reversedInput: reversed,
      isPalindrome,
      inputType: this.checkType,
      caseSensitive: this.caseSensitive,
      ignoreSpaces: this.ignoreSpaces,
      ignorePunctuation: this.ignorePunctuation,
      length: processed.length,
      executionTime: 0
    };
  }

  /**
   * Process bulk input for multiple palindrome checks
   */
  private processBulkInput(): PalindromeResult[] {
    const items = this.bulkInput.split('\n')
      .map(item => item.trim())
      .filter(item => item.length > 0)
      .slice(0, this.maxBulkItems);

    return items.map(item => this.processSingleInput(item));
  }

  /**
   * Preprocess text based on options
   */
  private preprocessText(text: string): string {
    let processed = text;

    if (!this.caseSensitive) {
      processed = processed.toLowerCase();
    }

    if (this.ignoreSpaces) {
      processed = processed.replace(/\s+/g, '');
    }

    if (this.ignorePunctuation) {
      processed = processed.replace(/[^a-zA-Z0-9\s]/g, '');
    }

    return processed;
  }

  /**
   * Generate step-by-step analysis
   */
  private generateSteps(): void {
    this.steps = [];
    
    if (!this.result && this.bulkResults.length === 0) return;

    const currentResult = this.result || this.bulkResults[0];

    this.steps = [
      {
        stepNumber: 1,
        title: 'Input Processing',
        description: `Original input: "${currentResult.originalInput}"`,
        result: `Type: ${currentResult.inputType}`,
        explanation: 'Starting with the user-provided input'
      },
      {
        stepNumber: 2,
        title: 'Text Preprocessing',
        description: `Applied filtering options`,
        result: `Processed: "${currentResult.processedInput}"`,
        explanation: `Case sensitive: ${currentResult.caseSensitive}, Ignore spaces: ${currentResult.ignoreSpaces}, Ignore punctuation: ${currentResult.ignorePunctuation}`
      },
      {
        stepNumber: 3,
        title: 'Reverse Generation',
        description: 'Created reversed version of processed text',
        result: `Reversed: "${currentResult.reversedInput}"`,
        explanation: 'Reversing character order to compare with original'
      },
      {
        stepNumber: 4,
        title: 'Palindrome Check',
        description: 'Compare processed text with its reverse',
        result: `Result: ${currentResult.isPalindrome ? 'IS PALINDROME' : 'NOT PALINDROME'}`,
        explanation: currentResult.isPalindrome ? 
          'The processed text reads the same forwards and backwards' :
          'The processed text differs when reversed'
      }
    ];
  }

  /**
   * Validate user input
   */
  private validateInput(): boolean {
    if (this.bulkMode) {
      if (!this.bulkInput.trim()) {
        this.error = 'Please enter items to check (one per line)';
        return false;
      }
      
      const items = this.bulkInput.split('\n').filter(item => item.trim());
      if (items.length > this.maxBulkItems) {
        this.error = `Too many items. Maximum ${this.maxBulkItems} allowed.`;
        return false;
      }
    } else {
      if (!this.inputText.trim()) {
        this.error = 'Please enter text or number to check';
        return false;
      }
      
      if (this.inputText.length > this.maxInputLength) {
        this.error = `Input too long. Maximum ${this.maxInputLength} characters allowed.`;
        return false;
      }
      
      if (this.checkType === 'number' && !this.validationService.validateNumber(this.inputText, 'Input').valid) {
        this.error = 'Please enter a valid number';
        return false;
      }
    }
    
    return true;
  }

  /**
   * Reset calculator to initial state
   */
  reset(): void {
    this.inputText = '';
    this.bulkInput = '';
    this.bulkMode = false;
    this.checkType = 'number';
    this.caseSensitive = false;
    this.ignoreSpaces = true;
    this.ignorePunctuation = true;
    this.result = null;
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
      
      if (this.bulkMode && this.bulkResults.length > 0) {
        textToCopy = this.bulkResults.map(result => 
          `${result.originalInput}: ${result.isPalindrome ? 'PALINDROME' : 'NOT PALINDROME'}`
        ).join('\n');
      } else if (this.result) {
        textToCopy = `${this.result.originalInput}: ${this.result.isPalindrome ? 'PALINDROME' : 'NOT PALINDROME'}`;
      }
      
      await navigator.clipboard.writeText(textToCopy);
      console.log('Palindrome results copied to clipboard');
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  }

  /**
   * Export results as CSV
   */
  exportCSV(): void {
    try {
      const headers = ['Input', 'Processed', 'Reversed', 'Is Palindrome', 'Type'];
      const rows = [];
      
      if (this.bulkMode && this.bulkResults.length > 0) {
        rows.push(...this.bulkResults.map(result => [
          result.originalInput,
          result.processedInput,
          result.reversedInput,
          result.isPalindrome,
          result.inputType
        ]));
      } else if (this.result) {
        rows.push([
          this.result.originalInput,
          this.result.processedInput,
          this.result.reversedInput,
          this.result.isPalindrome,
          this.result.inputType
        ]);
      }
      
      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `palindrome_check_results_${Date.now()}.csv`;
      link.click();
    } catch (error) {
      this.error = `Failed to export CSV: ${error}`;
    }
  }

  /**
   * Format boolean for display
   */
  formatBoolean(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  /**
   * Get color class for palindrome result
   */
  getPalindromeResultClass(isPalindrome: boolean): string {
    return isPalindrome ? 'palindrome-positive' : 'palindrome-negative';
  }

  /**
   * Get count of palindromes in bulk results
   */
  getPalindromeCount(): number {
    return this.bulkResults.filter(r => r.isPalindrome).length;
  }

  /**
   * Get count of non-palindromes in bulk results
   */
  getNonPalindromeCount(): number {
    return this.bulkResults.filter(r => !r.isPalindrome).length;
  }
}

// Interface for palindrome results
interface PalindromeResult extends BaseCalculationResult {
  originalInput: string;
  processedInput: string;
  reversedInput: string;
  isPalindrome: boolean;
  inputType: 'number' | 'text';
  caseSensitive: boolean;
  ignoreSpaces: boolean;
  ignorePunctuation: boolean;
  length: number;
  executionTime: number;
}
