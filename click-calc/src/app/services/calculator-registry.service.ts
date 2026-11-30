import { Injectable } from '@angular/core';

export interface CalculatorItem {
  name: string;
  route: string;
  icon: string;
  category: string;
  tags: string[];
  description?: string;
}

export interface CalculatorCategory {
  id: string;
  title: string;
  icon: string;
  color: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class CalculatorRegistryService {
  private readonly calculators: CalculatorItem[] = [
    // Math & Numbers
    { name: 'Prime Number Generator', route: '/number/prime-number-generator', icon: 'functions', category: 'Math', tags: ['prime', 'number', 'generator', 'math'], description: 'Generate primes using Sieve of Eratosthenes' },
    { name: 'Fibonacci Generator', route: '/number/fibonacci-series-generator', icon: 'functions', category: 'Math', tags: ['fibonacci', 'sequence', 'series', 'math'], description: 'Generate Fibonacci series' },
    { name: 'Palindrome Checker', route: '/number/palindrome-checker', icon: 'functions', category: 'Math', tags: ['palindrome', 'checker', 'number', 'math'], description: 'Check if a number is palindrome' },
    { name: 'Armstrong Checker', route: '/number/armstrong-number-checker', icon: 'functions', category: 'Math', tags: ['armstrong', 'number', 'checker', 'math'], description: 'Check Armstrong numbers' },
    { name: 'Factorial', route: '/number/factorial-calculator', icon: 'functions', category: 'Math', tags: ['factorial', 'math', 'calculator'], description: 'Calculate factorial' },
    { name: 'LCM & GCD', route: '/number/lcm-gcd-calculator', icon: 'functions', category: 'Math', tags: ['lcm', 'gcd', 'math', 'greatest', 'common', 'divisor'], description: 'LCM and GCD calculator' },
    { name: 'Permutation & Combination', route: '/number/permutation-combination-calc', icon: 'functions', category: 'Math', tags: ['permutation', 'combination', 'math', 'probability'], description: 'Permutation and combination' },
    { name: 'Prime Factorization', route: '/number/prime-factorization', icon: 'functions', category: 'Math', tags: ['prime', 'factorization', 'factors', 'math'], description: 'Prime factorization' },
    { name: 'Number System Converter', route: '/number/number-system-convertor', icon: 'functions', category: 'Math', tags: ['binary', 'decimal', 'hex', 'octal', 'converter'], description: 'Convert between number systems' },
    { name: 'Number System Operations', route: '/number/number-system-operations', icon: 'functions', category: 'Math', tags: ['binary', 'operations', 'math'], description: 'Operations in different number systems' },
    { name: 'Large Number Calculator', route: '/number/large-number-calculator', icon: 'functions', category: 'Math', tags: ['large', 'number', 'calculator', 'big'], description: 'Large number arithmetic' },
    { name: 'Scientific Notation', route: '/number/scientific-notation-calculator', icon: 'functions', category: 'Math', tags: ['scientific', 'notation', 'exponential'], description: 'Scientific notation converter' },
    { name: 'Long Division', route: '/number/long-number-division-calculator', icon: 'functions', category: 'Math', tags: ['division', 'long', 'math'], description: 'Long division visualization' },
    { name: 'Decimal to Ratio', route: '/number/ratio-calculator', icon: 'functions', category: 'Math', tags: ['decimal', 'ratio', 'fraction', 'converter'], description: 'Decimal to ratio converter' },

    // Financial
    { name: 'SIP Calculator', route: '/financial/sip-calculator', icon: 'functions', category: 'Finance', tags: ['sip', 'investment', 'mutual', 'fund', 'finance'], description: 'Systematic Investment Plan calculator' },
    { name: 'EMI Calculator', route: '/financial/emi-calculator', icon: 'functions', category: 'Finance', tags: ['emi', 'loan', 'mortgage', 'finance'], description: 'Equated Monthly Installment calculator' },
    { name: 'Interest Calculator', route: '/financial/interest-calculator', icon: 'functions', category: 'Finance', tags: ['interest', 'simple', 'compound', 'finance'], description: 'Simple and compound interest' },
    { name: 'Tax & GST Calculator', route: '/financial/tax-gst-calculator', icon: 'functions', category: 'Finance', tags: ['tax', 'gst', 'finance', 'vat'], description: 'Tax and GST calculator' },
    { name: 'Salary Calculator', route: '/salary-calculator', icon: 'functions', category: 'Finance', tags: ['salary', 'income', 'finance', 'wages'], description: 'Salary calculator' },

    // Percentage
    { name: 'Add Percentage', route: '/percentage/add', icon: 'functions', category: 'Percentage', tags: ['percentage', 'percent', 'add', 'increase'], description: 'Add percentage to value' },
    { name: 'Discount Calculator', route: '/percentage/discount-calc', icon: 'functions', category: 'Percentage', tags: ['discount', 'percentage', 'sale', 'price'], description: 'Discount calculator' },

    // Geometry
    { name: 'Polygon Calculator', route: '/geometry/polygon-calculator', icon: 'functions', category: 'Geometry', tags: ['polygon', 'area', 'perimeter', 'geometry'], description: 'Polygon calculator' },
    { name: 'Length Converter', route: '/geometry/length-converter', icon: 'functions', category: 'Geometry', tags: ['length', 'distance', 'converter', 'unit'], description: 'Length unit converter' },
    { name: 'Weight Converter', route: '/geometry/weight-converter', icon: 'functions', category: 'Geometry', tags: ['weight', 'mass', 'converter', 'unit'], description: 'Weight unit converter' },

    // Trigonometry
    { name: 'Trig Calculator', route: '/trigo/calculator', icon: 'functions', category: 'Trigonometry', tags: ['trigonometry', 'sin', 'cos', 'tan', 'trig'], description: 'Trigonometry calculator' },
    { name: 'Trig Converter', route: '/trigo/convertor', icon: 'functions', category: 'Trigonometry', tags: ['trigonometry', 'converter', 'trig'], description: 'Trigonometry converter' },
    { name: 'Right Triangle', route: '/trigo/right-triangle', icon: 'functions', category: 'Trigonometry', tags: ['triangle', 'right', 'trigonometry'], description: 'Right triangle solver' },
    { name: 'Complementary Angle', route: '/trigo/complementary-angle', icon: 'functions', category: 'Trigonometry', tags: ['angle', 'complementary', 'trigonometry'], description: 'Complementary/supplementary angles' },
    { name: 'Degrees to Radians', route: '/trigo/degrees-to-radians', icon: 'functions', category: 'Trigonometry', tags: ['degrees', 'radians', 'converter', 'trig'], description: 'Degrees to radians converter' },
    { name: 'Radians to Degrees', route: '/trigo/radians-to-degrees', icon: 'functions', category: 'Trigonometry', tags: ['radians', 'degrees', 'converter', 'trig'], description: 'Radians to degrees converter' },

    // Health & Utilities
    { name: 'BMI Calculator', route: '/health/ideal-weight-calculator', icon: 'functions', category: 'Health', tags: ['bmi', 'health', 'weight', 'body', 'mass', 'index'], description: 'BMI and ideal weight calculator' },
    { name: 'Overweight Calculator', route: '/health/over-weight-calculator', icon: 'functions', category: 'Health', tags: ['overweight', 'health', 'weight'], description: 'Overweight calculator' },
    { name: 'Matrix Calculator', route: '/matrices-calculator', icon: 'functions', category: 'Utilities', tags: ['matrix', 'matrices', 'linear', 'algebra'], description: 'Matrix operations' },
    { name: 'Table Generator', route: '/table-generator', icon: 'functions', category: 'Utilities', tags: ['table', 'multiplication', 'generator'], description: 'Multiplication table generator' },
  ];

  private readonly categories: CalculatorCategory[] = [
    { id: 'math', title: 'Math & Numbers', icon: 'functions', color: '#2196F3', description: 'Prime, Fibonacci, factorial, and number theory' },
    { id: 'finance', title: 'Finance', icon: 'attach_money', color: '#4CAF50', description: 'SIP, EMI, interest, tax, and salary calculators' },
    { id: 'percentage', title: 'Percentage', icon: 'percent', color: '#FF9800', description: 'Percentage and discount calculations' },
    { id: 'geometry', title: 'Geometry', icon: 'square', color: '#9C27B0', description: 'Polygon, length, and weight converters' },
    { id: 'trigonometry', title: 'Trigonometry', icon: 'triangle', color: '#E91E63', description: 'Trigonometric functions and conversions' },
    { id: 'health', title: 'Health', icon: 'fitness_center', color: '#FF5722', description: 'BMI and overweight calculators' },
    { id: 'utilities', title: 'Utilities', icon: 'build', color: '#795548', description: 'Matrix and table generators' },
  ];

  getAll(): CalculatorItem[] {
    return [...this.calculators];
  }

  getByCategory(category: string): CalculatorItem[] {
    return this.calculators.filter((c) => c.category === category);
  }

  getCategories(): CalculatorCategory[] {
    return [...this.categories];
  }

  getByRoute(route: string): CalculatorItem | undefined {
    return this.calculators.find((c) => c.route === route);
  }

  search(query: string): CalculatorItem[] {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return this.calculators.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }
}
