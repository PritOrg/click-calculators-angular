import { Injectable } from '@angular/core';
import Fuse from 'fuse.js';

export interface CalculatorItem {
  name: string;
  route: string;
  icon: string;
  category: string;
  tags: string[];
  description?: string;
  method?: string;
  featured?: boolean;
}

export interface CalculatorCategory {
  id: string;
  key: string;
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
    {
      name: 'Prime Number Generator',
      route: '/number/prime-number-generator',
      icon: 'scatter_plot',
      category: 'Math',
      tags: ['prime', 'number', 'generator', 'sieve', 'math'],
      description: 'Generate primes and inspect prime gaps & density',
      method: 'Sieve of Eratosthenes',
      featured: true,
    },
    {
      name: 'Fibonacci Generator',
      route: '/number/fibonacci-series-generator',
      icon: 'all_inclusive',
      category: 'Math',
      tags: ['fibonacci', 'sequence', 'golden ratio', 'series', 'math'],
      description: 'Generate Fibonacci sequence with golden ratio convergence',
      method: 'Recurrence + Phi',
    },
    {
      name: 'Palindrome Checker',
      route: '/number/palindrome-checker',
      icon: 'sync_alt',
      category: 'Math',
      tags: ['palindrome', 'checker', 'number', 'math'],
      description: 'Check numeric palindromes and digit symmetry',
      method: 'Digit Reversal',
    },
    {
      name: 'Armstrong Checker',
      route: '/number/armstrong-number-checker',
      icon: 'auto_awesome',
      category: 'Math',
      tags: ['armstrong', 'narcissistic', 'number', 'checker', 'math'],
      description: 'Verify Armstrong / narcissistic numbers',
      method: 'Power Sum',
    },
    {
      name: 'Factorial',
      route: '/number/factorial-calculator',
      icon: 'priority_high',
      category: 'Math',
      tags: ['factorial', 'math', 'calculator', 'big'],
      description: 'Exact factorials with step-by-step expansion',
      method: 'BigInt Product',
    },
    {
      name: 'LCM & GCD',
      route: '/number/lcm-gcd-calculator',
      icon: 'hub',
      category: 'Math',
      tags: ['lcm', 'gcd', 'euclid', 'math', 'divisor'],
      description: 'Least common multiple and greatest common divisor',
      method: 'Euclidean Algorithm',
    },
    {
      name: 'Permutation & Combination',
      route: '/number/permutation-combination-calc',
      icon: 'shuffle',
      category: 'Math',
      tags: ['permutation', 'combination', 'npr', 'ncr', 'probability'],
      description: 'Compute nPr and nCr with factorial breakdown',
      method: 'Combinatorics',
    },
    {
      name: 'Prime Factorization',
      route: '/number/prime-factorization',
      icon: 'account_tree',
      category: 'Math',
      tags: ['prime', 'factorization', 'factors', 'tree', 'math'],
      description: 'Decompose integers into prime power factors',
      method: 'Trial Division',
    },
    {
      name: 'Number System Converter',
      route: '/number/number-system-convertor',
      icon: 'swap_horiz',
      category: 'Math',
      tags: ['binary', 'decimal', 'hex', 'octal', 'converter'],
      description: 'Convert between Binary, Octal, Decimal, and Hex',
      method: 'Positional Base',
    },
    {
      name: 'Number System Operations',
      route: '/number/number-system-operations',
      icon: 'calculate',
      category: 'Math',
      tags: ['binary', 'operations', 'bitwise', 'math'],
      description: 'Arithmetic across Binary, Octal, Decimal, and Hex',
      method: 'Base-N Arithmetic',
    },
    {
      name: 'Large Number Calculator',
      route: '/number/large-number-calculator',
      icon: 'exposure',
      category: 'Math',
      tags: ['large', 'number', 'calculator', 'big', 'precision'],
      description: 'Arbitrary-precision arithmetic for huge integers',
      method: 'BigInt Engine',
    },
    {
      name: 'Scientific Notation',
      route: '/number/scientific-notation-calculator',
      icon: 'science',
      category: 'Math',
      tags: ['scientific', 'notation', 'exponential', 'mantissa'],
      description: 'Convert standard numbers to scientific & E-notation',
      method: 'Base-10 Exponent',
    },
    {
      name: 'Long Division',
      route: '/number/long-number-division-calculator',
      icon: 'percent',
      category: 'Math',
      tags: ['division', 'long', 'quotient', 'remainder'],
      description: 'Long division with quotient, remainder & steps',
      method: 'Euclidean Division',
    },
    {
      name: 'Decimal to Ratio',
      route: '/number/ratio-calculator',
      icon: 'balance',
      category: 'Math',
      tags: ['decimal', 'ratio', 'fraction', 'converter'],
      description: 'Convert decimals into simplified integer ratios',
      method: 'GCD Reduction',
    },

    // Financial
    {
      name: 'SIP Calculator',
      route: '/financial/sip-calculator',
      icon: 'trending_up',
      category: 'Finance',
      tags: ['sip', 'investment', 'mutual', 'fund', 'wealth', 'finance'],
      description: 'Project mutual fund wealth with interactive growth charts',
      method: 'Compounded Annuity',
      featured: true,
    },
    {
      name: 'EMI Calculator',
      route: '/financial/emi-calculator',
      icon: 'account_balance',
      category: 'Finance',
      tags: ['emi', 'loan', 'mortgage', 'amortization', 'finance'],
      description: 'Monthly loan EMI, interest split & amortization chart',
      method: 'Reducing Balance',
      featured: true,
    },
    {
      name: 'Interest Calculator',
      route: '/financial/interest-calculator',
      icon: 'savings',
      category: 'Finance',
      tags: ['interest', 'simple', 'compound', 'finance'],
      description: 'Compare simple vs compound interest growth visually',
      method: 'Simple & Compound',
    },
    {
      name: 'Tax & GST Calculator',
      route: '/financial/tax-gst-calculator',
      icon: 'receipt_long',
      category: 'Finance',
      tags: ['tax', 'gst', 'finance', 'vat', 'invoice'],
      description: 'Inclusive and exclusive GST / tax breakdown',
      method: 'Tax Extraction',
    },
    {
      name: 'Salary Calculator',
      route: '/salary-calculator',
      icon: 'payments',
      category: 'Finance',
      tags: ['salary', 'income', 'ctc', 'take-home', 'wages'],
      description: 'Estimate take-home pay, deductions & annual breakdown',
      method: 'Payroll Breakdown',
    },

    // Percentage
    {
      name: 'Add Percentage',
      route: '/percentage/add',
      icon: 'add_circle_outline',
      category: 'Percentage',
      tags: ['percentage', 'percent', 'add', 'increase'],
      description: 'Add or subtract percentages with instant delta view',
      method: 'Proportional Scaling',
    },
    {
      name: 'Discount Calculator',
      route: '/percentage/discount-calc',
      icon: 'local_offer',
      category: 'Percentage',
      tags: ['discount', 'percentage', 'sale', 'savings'],
      description: 'Calculate final price, savings & effective discount',
      method: 'Markdown Formula',
    },

    // Geometry
    {
      name: 'Polygon Calculator',
      route: '/geometry/polygon-calculator',
      icon: 'hexagon',
      category: 'Geometry',
      tags: ['polygon', 'area', 'perimeter', '3d', 'geometry'],
      description: 'Interactive 2D & 3D regular polygon solver',
      method: '3D + Apothem',
      featured: true,
    },
    {
      name: 'Length Converter',
      route: '/geometry/length-converter',
      icon: 'straighten',
      category: 'Geometry',
      tags: ['length', 'distance', 'converter', 'metric', 'imperial'],
      description: 'Convert across metric and imperial length units',
      method: 'SI Factor',
    },
    {
      name: 'Weight Converter',
      route: '/geometry/weight-converter',
      icon: 'scale',
      category: 'Geometry',
      tags: ['weight', 'mass', 'converter', 'kg', 'lbs'],
      description: 'Convert across metric and imperial mass units',
      method: 'SI Factor',
    },

    // Trigonometry
    {
      name: 'Trig Calculator',
      route: '/trigo/calculator',
      icon: 'timeline',
      category: 'Trigonometry',
      tags: ['trigonometry', 'sin', 'cos', 'tan', 'unit circle'],
      description: 'Interactive unit circle with sin, cos, tan & inverses',
      method: 'Unit Circle',
      featured: true,
    },
    {
      name: 'Trig Converter',
      route: '/trigo/convertor',
      icon: 'transform',
      category: 'Trigonometry',
      tags: ['trigonometry', 'converter', 'trig'],
      description: 'Convert between trigonometric ratios and angles',
      method: 'Trig Identities',
    },
    {
      name: 'Right Triangle',
      route: '/trigo/right-triangle',
      icon: 'change_history',
      category: 'Trigonometry',
      tags: ['triangle', 'right', 'pythagoras', 'trigonometry'],
      description: 'Live-scaled right triangle solver with 3D/SVG view',
      method: 'Pythagorean Solver',
      featured: true,
    },
    {
      name: 'Complementary Angle',
      route: '/trigo/complementary-angle',
      icon: 'architecture',
      category: 'Trigonometry',
      tags: ['angle', 'complementary', 'supplementary', 'trigonometry'],
      description: 'Find complementary and supplementary angles',
      method: '90° / 180° Complement',
    },
    {
      name: 'Degrees to Radians',
      route: '/trigo/degrees-to-radians',
      icon: 'rotate_right',
      category: 'Trigonometry',
      tags: ['degrees', 'radians', 'pi', 'converter'],
      description: 'Convert degrees to exact π-radians and decimals',
      method: 'π / 180 Scaling',
    },
    {
      name: 'Radians to Degrees',
      route: '/trigo/radians-to-degrees',
      icon: 'rotate_left',
      category: 'Trigonometry',
      tags: ['radians', 'degrees', 'converter', 'trig'],
      description: 'Convert radians to degrees, minutes & seconds',
      method: '180 / π Scaling',
    },

    // Health & Utilities
    {
      name: 'BMI Calculator',
      route: '/health/ideal-weight-calculator',
      icon: 'monitor_weight',
      category: 'Health',
      tags: ['bmi', 'health', 'weight', 'body', 'ideal'],
      description: 'BMI spectrum gauge & ideal weight range',
      method: 'Quetelet Index',
      featured: true,
    },
    {
      name: 'Overweight Calculator',
      route: '/health/over-weight-calculator',
      icon: 'fitness_center',
      category: 'Health',
      tags: ['overweight', 'health', 'weight', 'target'],
      description: 'Assess target weight delta and healthy range',
      method: 'WHO Range Delta',
    },
    {
      name: 'Matrix Calculator',
      route: '/matrices-calculator',
      icon: 'grid_on',
      category: 'Utilities',
      tags: ['matrix', 'matrices', 'determinant', 'linear algebra'],
      description: 'Matrix arithmetic, transpose & determinant',
      method: 'Linear Algebra',
    },
    {
      name: 'Table Generator',
      route: '/table-generator',
      icon: 'table_chart',
      category: 'Utilities',
      tags: ['table', 'multiplication', 'generator'],
      description: 'Generate multiplication & power tables cleanly',
      method: 'Tabular Grid',
    },

    // Financial - New
    {
      name: 'Income Tax Calculator (India)',
      route: '/health/income-tax-calculator',
      icon: 'receipt_long',
      category: 'Tax',
      tags: ['income tax', 'old regime', 'new regime', '80c', 'india'],
      description: 'Old vs New regime comparison with FY 2024-25 slabs',
      method: 'Progressive Slabs',
      featured: true,
    },
    {
      name: 'GST Calculator (India)',
      route: '/financial/gst-calculator',
      icon: 'receipt',
      category: 'Tax',
      tags: ['gst', 'cgst', 'sgst', 'igst', 'india'],
      description: 'CGST + SGST intra-state or IGST inter-state',
      method: 'GST Slabs',
    },
    {
      name: 'Gold Loan Calculator',
      route: '/financial/gold-loan-calculator',
      icon: 'credit_card',
      category: 'Loan',
      tags: ['gold loan', 'ltv', 'india', 'jewellery'],
      description: 'Loan eligibility based on pure gold weight (RBI 75% LTV)',
      method: 'Pure Gold Weight',
    },
    {
      name: 'Credit Card Payoff',
      route: '/financial/credit-card-payoff-calculator',
      icon: 'payment',
      category: 'Finance',
      tags: ['credit card', 'apr', 'payoff', 'debt'],
      description: 'Months to payoff with APR compounding',
      method: 'Amortization',
    },

    // Investment - New
    {
      name: 'PPF / EPF / NPS Calculator',
      route: '/health/ppf-epf-nps-calculator',
      icon: 'savings',
      category: 'Investment',
      tags: ['ppf', 'epf', 'nps', 'retirement', 'india'],
      description: 'Provident fund & pension corpus with compound interest',
      method: 'Compound Interest',
      featured: true,
    },

    // Conversion - New
    {
      name: 'Land Area Converter',
      route: '/conversion/land-area-converter',
      icon: 'hexagon',
      category: 'Conversion',
      tags: ['land', 'area', 'bigha', 'guntha', 'acre', 'india'],
      description: 'Metric, imperial & Indian regional area units',
      method: 'Conversion Factor',
    },
    {
      name: 'Recipe Scaling Calculator',
      route: '/conversion/recipe-scaling-calculator',
      icon: 'restaurant',
      category: 'Cooking',
      tags: ['recipe', 'scaling', 'cooking', 'ingredients'],
      description: 'Scale ingredient quantities by servings',
      method: 'Proportional Scaling',
    },
    {
      name: 'Coffee / Tea Brew Ratio',
      route: '/conversion/coffee-tea-calculator',
      icon: 'local_cafe',
      category: 'Beverage',
      tags: ['coffee', 'tea', 'brew ratio', 'extraction'],
      description: 'Dose, water & yield for perfect extraction',
      method: 'Brew Ratio',
    },
    {
      name: 'Inflation Calculator',
      route: '/conversion/inflation-calculator',
      icon: 'trending_up',
      category: 'Finance',
      tags: ['inflation', 'cpi', 'purchasing power', 'india'],
      description: 'CPI-based inflation adjustment',
      method: 'CPI Index',
    },
    {
      name: 'Date & Fiscal Year Calculator',
      route: '/conversion/date-fiscal-calculator',
      icon: 'calendar_today',
      category: 'Conversion',
      tags: ['date', 'fiscal year', 'india fy', 'business days'],
      description: 'Date difference & fiscal year identification',
      method: 'Date Arithmetic',
    },
    {
      name: 'Carbon Footprint Calculator',
      route: '/conversion/carbon-footprint-calculator',
      icon: 'eco',
      category: 'Environment',
      tags: ['carbon', 'co2', 'emissions', 'environment'],
      description: 'CO₂e emissions from home, transport & diet',
      method: 'Emission Factors',
    },
    {
      name: "Ohm's Law Calculator",
      route: '/conversion/ohms-law-calculator',
      icon: 'bolt',
      category: 'Electronics',
      tags: ['ohms law', 'voltage', 'current', 'resistance', 'power'],
      description: 'V = I × R, solve for any two values',
      method: "Ohm's Law",
    },
    {
      name: 'Resistor Color Code',
      route: '/conversion/resistor-color-calculator',
      icon: 'electric_bolt',
      category: 'Electronics',
      tags: ['resistor', 'color code', 'electronics', 'ohms'],
      description: '4-band resistor value & tolerance',
      method: 'Color Bands',
    },
    {
      name: 'Markup vs Margin Converter',
      route: '/conversion/markup-margin-calculator',
      icon: 'attach_money',
      category: 'Business',
      tags: ['markup', 'margin', 'profit', 'business'],
      description: 'Convert between markup % and margin %',
      method: 'Profit %',
    },
    {
      name: 'Break-Even Analysis',
      route: '/conversion/break-even-calculator',
      icon: 'balance',
      category: 'Business',
      tags: ['break-even', 'fixed cost', 'variable cost', 'business'],
      description: 'Break-even point & margin of safety',
      method: 'Contribution Margin',
    },
    {
      name: 'Unit Price Calculator',
      route: '/conversion/unit-price-calculator',
      icon: 'shopping_cart',
      category: 'Shopping',
      tags: ['unit price', 'price per unit', 'best value', 'shopping'],
      description: 'Compare price per unit across products',
      method: 'Unit Price',
    },
    {
      name: 'BMI Calculator (Asian-Indian)',
      route: '/health/bmi-calculator',
      icon: 'monitor_weight',
      category: 'Health',
      tags: ['bmi', 'health', 'asian-indian', 'who'],
      description: 'BMI with WHO & Asian-Indian cutoffs',
      method: 'Quetelet Index',
    },
    {
      name: 'BMR & TDEE Calculator',
      route: '/health/bmr-tdee-calculator',
      icon: 'local_fire_department',
      category: 'Health',
      tags: ['bmr', 'tdee', 'calories', 'metabolism'],
      description: 'Basal Metabolic Rate & Total Daily Energy Expenditure',
      method: 'Mifflin-St Jeor',
    },
  ];

  private readonly categories: CalculatorCategory[] = [
    {
      id: 'math',
      key: 'Math',
      title: 'Math & Numbers',
      icon: 'functions',
      color: '#0ea5e9',
      description: 'Primes, Fibonacci, factorials, bases & number theory',
    },
    {
      id: 'finance',
      key: 'Finance',
      title: 'Finance',
      icon: 'account_balance',
      color: '#10b981',
      description: 'SIP, EMI, interest, tax & salary projections',
    },
    {
      id: 'percentage',
      key: 'Percentage',
      title: 'Percentage',
      icon: 'percent',
      color: '#f59e0b',
      description: 'Percentage deltas and discount analysis',
    },
    {
      id: 'geometry',
      key: 'Geometry',
      title: 'Geometry',
      icon: 'hexagon',
      color: '#8b5cf6',
      description: 'Polygons, 3D geometry & unit conversions',
    },
    {
      id: 'trigonometry',
      key: 'Trigonometry',
      title: 'Trigonometry',
      icon: 'change_history',
      color: '#ec4899',
      description: 'Right triangles, unit circle & angle conversions',
    },
    {
      id: 'health',
      key: 'Health',
      title: 'Health',
      icon: 'monitor_weight',
      color: '#f97316',
      description: 'BMI spectrum and ideal weight targets',
    },
    {
      id: 'utilities',
      key: 'Utilities',
      title: 'Utilities',
      icon: 'grid_on',
      color: '#64748b',
      description: 'Matrices and multiplication tables',
    },
  ];

  private readonly fuse = new Fuse(this.calculators, {
    keys: [
      { name: 'name', weight: 0.5 },
      { name: 'tags', weight: 0.3 },
      { name: 'category', weight: 0.1 },
      { name: 'description', weight: 0.1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
  });

  getAll(): CalculatorItem[] {
    return [...this.calculators];
  }

  getFeatured(): CalculatorItem[] {
    return this.calculators.filter((c) => c.featured);
  }

  getByCategory(category: string): CalculatorItem[] {
    const q = category.toLowerCase();
    return this.calculators.filter((c) => c.category.toLowerCase() === q || c.category.toLowerCase().startsWith(q));
  }

  getCategories(): CalculatorCategory[] {
    return [...this.categories];
  }

  getByRoute(route: string): CalculatorItem | undefined {
    return this.calculators.find((c) => c.route === route);
  }

  search(query: string): CalculatorItem[] {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return this.fuse.search(trimmed).map((res) => res.item);
  }
}
