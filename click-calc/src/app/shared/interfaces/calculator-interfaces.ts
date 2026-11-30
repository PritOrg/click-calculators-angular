/**
 * Core Interfaces for Calculator Components
 * Provides type safety and consistency across all calculators
 */

/**
 * Base calculation result interface
 */
export interface BaseCalculationResult {
  isValid: boolean;
  hasError: boolean;
  errorMessage?: string;
  warningMessage?: string;
  timestamp: Date;
}

/**
 * Input validation result
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Base calculator configuration
 */
export interface CalculatorConfig {
  id: string;
  name: string;
  description: string;
  category: 'financial' | 'mathematical' | 'health' | 'conversion' | 'scientific';
  features: {
    supportsStepByStep?: boolean;
    supportsExport?: boolean;
    supportsHistory?: boolean;
    requiresValidation?: boolean;
  };
}

/**
 * Scientific Notation Calculator Interfaces
 */
export interface ScientificNotationInput {
  number: string;
  precision?: number;
}

export interface ScientificNotationResult extends BaseCalculationResult {
  original: string;
  scientificNotation: string;
  eNotation: string;
  mantissa: number;
  exponent: number;
  significantFigures: number;
  orderOfMagnitude: number;
  numberType: 'extreme' | 'large' | 'normal' | 'small';
  decimalPlaces: number;
}

export interface ScientificNotationStep {
  stepNumber: number;
  title: string;
  description: string;
  calculation: string;
  result: string;
  explanation: string;
}

/**
 * Discount Calculator Interfaces
 */
export interface DiscountCalculatorInput {
  originalPrice: number;
  discountPercentage: number;
  taxRate?: number;
  quantity?: number;
}

export interface DiscountCalculatorResult extends BaseCalculationResult {
  originalPrice: number;
  discountAmount: number;
  discountedPrice: number;
  taxAmount?: number;
  finalPrice: number;
  totalSavings: number;
  effectiveDiscountRate: number;
}

/**
 * EMI Calculator Interfaces
 */
export interface EMICalculatorInput {
  loanAmount: number;
  annualInterestRate: number;
  loanTenureYears: number;
  loanTenureMonths?: number;
}

export interface EMICalculatorResult extends BaseCalculationResult {
  emi: number;
  totalAmount: number;
  totalInterest: number;
  loanAmount: number;
  effectiveRate: number;
  monthlyRate: number;
  tenure: {
    years: number;
    months: number;
    totalMonths: number;
  };
  amortizationSchedule?: EMIPayment[];
}

export interface EMIPayment {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

/**
 * Weight Calculator Interfaces
 */
export interface WeightCalculatorInput {
  height: number; // in cm
  weight: number; // in kg
  age: number;
  gender: 'male' | 'female' | 'other';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  bodyFat?: number; // percentage
}

export interface WeightCalculatorResult extends BaseCalculationResult {
  bmi: number;
  bmiCategory: 'underweight' | 'normal' | 'overweight' | 'obese' | 'severely-obese';
  idealWeight: {
    robinson: number;
    miller: number;
    devine: number;
    hamwi: number;
    healthy: { min: number; max: number };
  };
  bodyFatPercentage?: number;
  dailyCalories?: {
    bmr: number;
    maintenance: number;
    weightLoss: number;
    weightGain: number;
  };
}

/**
 * Prime Factorization Interfaces
 */
export interface PrimeFactorizationInput {
  number: number;
  showTree?: boolean;
  showSteps?: boolean;
}

export interface PrimeFactorizationResult extends BaseCalculationResult {
  originalNumber: number;
  primeFactors: number[];
  uniquePrimeFactors: { factor: number; power: number }[];
  exponentialForm: string;
  primeFactorTree: TreeNode[];
  isPrime: boolean;
  factorCount: number;
}

export interface TreeNode {
  value: number;
  children?: TreeNode[];
  isPrime?: boolean;
  level?: number;
  divisor?: number;
}

/**
 * Fibonacci Series Generator Interfaces
 */
export interface FibonacciInput {
  numberOfTerms: number;
  startOption: 'standard' | 'alternative';
  displayMode: 'linear' | 'reversed';
}

export interface FibonacciResult extends BaseCalculationResult {
  series: number[];
  originalSeries: number[];
  sum: number;
  ratios: number[];
  convergenceValue: number;
  convergenceError: number;
  convergenceAnalysis: {
    isConverging: boolean;
    convergenceRate: number;
    stabilityIndex: number;
  };
  executionTime: number;
  largestTerm: number;
  averageValue: number;
  startOption: 'standard' | 'alternative';
  displayMode: 'linear' | 'reversed';
}

/**
 * Percentage Calculator Interfaces
 */
export interface PercentageCalculatorInput {
  mode: 'find-percentage' | 'find-value' | 'percentage-change' | 'percentage-of-percentage';
  value1: number;
  value2: number;
  percentage?: number;
}

export interface PercentageCalculatorResult extends BaseCalculationResult {
  mode: string;
  result: number;
  percentage?: number;
  calculation: string;
  explanation: string;
  formula: string;
}

/**
 * Trigonometry Calculator Interfaces
 */
export interface TrigonometryInput {
  angle: number;
  unit: 'degrees' | 'radians' | 'gradians';
  functions: ('sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot')[];
  precision?: number;
}

export interface TrigonometryResult extends BaseCalculationResult {
  angle: {
    original: number;
    degrees: number;
    radians: number;
    gradians: number;
  };
  values: {
    sin: number;
    cos: number;
    tan: number;
    csc: number;
    sec: number;
    cot: number;
  };
  quadrant: 1 | 2 | 3 | 4;
  specialAngle?: string;
  equivalentAngles: number[];
}

/**
 * Unit Converter Interfaces
 */
export interface UnitConverterInput {
  value: number;
  fromUnit: string;
  toUnit: string;
  category: 'length' | 'weight' | 'temperature' | 'volume' | 'area' | 'time';
  precision?: number;
}

export interface UnitConverterResult extends BaseCalculationResult {
  originalValue: number;
  convertedValue: number;
  fromUnit: UnitInfo;
  toUnit: UnitInfo;
  conversionFactor: number;
  formula: string;
  intermediateSteps?: ConversionStep[];
}

export interface UnitInfo {
  name: string;
  symbol: string;
  plural: string;
  category: string;
}

export interface ConversionStep {
  step: number;
  description: string;
  calculation: string;
  result: number;
}

/**
 * Calculator Step Interface
 * Generic interface for step-by-step calculations
 */
export interface CalculationStep {
  stepNumber: number;
  title: string;
  description: string;
  formula?: string;
  calculation?: string;
  result: string | number;
  explanation?: string;
  subSteps?: CalculationStep[];
  isHighlighted?: boolean;
  icon?: string;
}

/**
 * Calculator History Interface
 */
export interface CalculationHistory {
  id: string;
  calculatorType: string;
  timestamp: Date;
  inputs: Record<string, unknown>;
  result: BaseCalculationResult;
  metadata?: {
    userAgent: string;
    sessionId: string;
    notes?: string;
  };
}

/**
 * Export/Import Interfaces
 */
export interface ExportOptions {
  format: 'json' | 'csv' | 'pdf' | 'excel';
  includeSteps?: boolean;
  includeHistory?: boolean;
  filename?: string;
}

export interface ExportResult {
  success: boolean;
  format: string;
  data: string | Blob;
  filename: string;
  size: number;
}

/**
 * Theme and UI Interfaces
 */
export interface CalculatorTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  isDark: boolean;
}

export interface CalculatorUIState {
  isLoading: boolean;
  showSteps: boolean;
  showHistory: boolean;
  expandedSections: string[];
  selectedTab?: string;
  errors: string[];
  warnings: string[];
}

/**
 * Accessibility Interfaces
 */
export interface AccessibilityOptions {
  announceResults: boolean;
  useHighContrast: boolean;
  reduceMotion: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'x-large';
  keyboardNavigation: boolean;
}

/**
 * Calculator Service Interface
 */
export interface CalculatorService<TInput, TResult extends BaseCalculationResult> {
  calculate(input: TInput): TResult | Promise<TResult>;
  validate(input: Partial<TInput>): ValidationResult;
  getSteps?(input: TInput, result?: TResult): CalculationStep[];
  exportResult?(result: TResult, options: ExportOptions): ExportResult;
}

/**
 * Mathematical Function Interfaces
 */
export interface MathFunction {
  name: string;
  symbol: string;
  description: string;
  domain: string;
  range: string;
  calculate: (x: number) => number;
  derivative?: (x: number) => number;
  integral?: (x: number) => number;
}

/**
 * Complex Number Interface (for advanced calculations)
 */
export interface ComplexNumber {
  real: number;
  imaginary: number;
  magnitude: number;
  angle: number; // in radians
  toString(): string;
}

/**
 * Matrix Interface (for matrix calculations)
 */
export interface Matrix {
  rows: number;
  cols: number;
  data: number[][];
  determinant?: number;
  inverse?: Matrix;
  transpose?: Matrix;
}

/**
 * Statistical Data Interface
 */
export interface StatisticalData {
  values: number[];
  mean: number;
  median: number;
  mode: number[];
  range: number;
  variance: number;
  standardDeviation: number;
  quartiles: {
    q1: number;
    q2: number;
    q3: number;
  };
  outliers: number[];
}

/**
 * Error Types for Calculator Operations
 */
export enum CalculatorErrorType {
  INVALID_INPUT = 'INVALID_INPUT',
  CALCULATION_ERROR = 'CALCULATION_ERROR',
  OVERFLOW_ERROR = 'OVERFLOW_ERROR',
  UNDERFLOW_ERROR = 'UNDERFLOW_ERROR',
  DIVISION_BY_ZERO = 'DIVISION_BY_ZERO',
  DOMAIN_ERROR = 'DOMAIN_ERROR',
  RANGE_ERROR = 'RANGE_ERROR',
  PRECISION_ERROR = 'PRECISION_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

/**
 * Calculator Error Interface
 */
export interface CalculatorError extends Error {
  type: CalculatorErrorType;
  code: string;
  details?: Record<string, unknown>;
  timestamp: Date;
  context?: string;
}

/**
 * Performance Metrics Interface
 */
export interface CalculationMetrics {
  executionTime: number; // in milliseconds
  memoryUsage?: number; // in bytes
  complexity: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)' | 'O(2^n)';
  inputSize?: number;
  optimizationsApplied: string[];
}

/**
 * Calculator Analytics Interface
 */
export interface CalculatorAnalytics {
  usage: {
    totalCalculations: number;
    uniqueUsers: number;
    averageSessionDuration: number;
    mostUsedCalculators: string[];
    errorRate: number;
  };
  performance: {
    averageResponseTime: number;
    cacheHitRate: number;
    memoryEfficiency: number;
  };
  userBehavior: {
    mostCommonInputs: Record<string, number>;
    stepByStepUsage: number;
    exportUsage: number;
    mobileVsDesktop: { mobile: number; desktop: number };
  };
}
