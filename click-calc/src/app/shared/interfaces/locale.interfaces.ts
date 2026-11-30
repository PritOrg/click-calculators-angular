/**
 * Locale, Currency, Measurement & Tax Interfaces
 * Powers Indianized + Globalized calculator variants across all 20 calculators.
 */

/**
 * Supported locale codes.
 */
export type LocaleCode = 'en-IN' | 'en-US' | 'en-GB' | 'en-AU' | 'en-CA' | 'en-AE';

/**
 * Currency definitions with symbol, code, and fraction digits.
 */
export interface Currency {
  code: 'INR' | 'USD' | 'GBP' | 'EUR' | 'AUD' | 'CAD' | 'AED' | 'JPY';
  symbol: string;
  symbolNative: string;
  fractionDigits: 0 | 1 | 2 | 3;
  decimalSeparator: '.';
  thousandSeparator: ',' | '.' | "'";
}

/**
 * Locale configuration — single source of truth for regional behavior.
 */
export interface LocaleConfig {
  code: LocaleCode;
  name: string;
  currency: Currency;
  numberSystem: 'indian' | 'international'; // lakhs/crores vs millions/billions
  decimalSeparator: '.';
  thousandSeparator: ',' | '.' | "'";
  measurementSystem: 'metric' | 'imperial' | 'dual';
  bmiStandard: 'who' | 'asian-indian';
  fiscalYearStart: Month; // April (India) vs January (US/UK/Intl)
  taxSystem: 'gst-india' | 'vat-uk' | 'vat-eu' | 'sales-tax-us' | 'gst-canada' | 'gst-australia' | 'gst-uae';
  dateFormat: 'dd/MM/yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';
  digitGrouping: 'indian' | 'international'; // 3,2,2 vs 3,3,3
}

/**
 * Month enum for fiscal year configuration.
 */
export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * Currency conversion result.
 */
export interface CurrencyConversion {
  from: Currency;
  to: Currency;
  amount: number;
  convertedAmount: number;
  rate: number;
  timestamp: Date;
}

/**
 * Measurement unit systems.
 */
export type UnitSystem = 'metric' | 'imperial' | 'indian-regional' | 'dual';

/**
 * Length units.
 */
export type LengthUnit = 'mm' | 'cm' | 'm' | 'km' | 'in' | 'ft' | 'yd' | 'mile';

/**
 * Weight units.
 */
export type WeightUnit = 'g' | 'kg' | 'tonne' | 'oz' | 'lb' | 'stone' | 'tola' | 'bhori' | 'ratti';

/**
 * Area units — includes Indian regional (bigha, guntha, cent, ground).
 */
export type AreaUnit =
  | 'sq-mm'
  | 'sq-cm'
  | 'sq-m'
  | 'hectare'
  | 'sq-km'
  | 'sq-in'
  | 'sq-ft'
  | 'sq-yd'
  | 'acre'
  | 'sq-mile'
  | 'bigha-up'
  | 'bigha-bihar'
  | 'bigha-west-bengal'
  | 'bigha-assam'
  | 'bigha-punjab'
  | 'guntha'
  | 'cent'
  | 'ground';

/**
 * Volume units.
 */
export type VolumeUnit = 'ml' | 'litre' | 'fl-oz' | 'gallon' | 'cup' | 'tablespoon' | 'teaspoon';

/**
 * Measurement conversion result.
 */
export interface MeasurementConversion {
  from: string;
  to: string;
  fromValue: number;
  toValue: number;
  system: UnitSystem;
  precision: number;
}

/**
 * Tax slab definition.
 */
export interface TaxSlab {
  min: number;
  max: number;
  rate: number;
  surchargeThreshold?: number;
  surchargeRate?: number;
}

/**
 * Tax regime configuration.
 */
export interface TaxRegime {
  id: string;
  name: string;
  country: string;
  slabs: TaxSlab[];
  cess?: number; // e.g., India 4% health & education cess
  standardDeduction?: number;
  rebates?: TaxRebate[];
  fiscalYearStart: Month;
}

/**
 * Tax rebate definition.
 */
export interface TaxRebate {
  id: string;
  name: string;
  maxAmount: number;
  condition?: string;
}

/**
 * Income tax calculation result.
 */
export interface TaxCalculationResult {
  regime: TaxRegime;
  taxableIncome: number;
  taxBeforeCess: number;
  cessAmount: number;
  surchargeAmount: number;
  totalTax: number;
  effectiveTaxRate: number;
  monthlyTax: number;
  netIncome: number;
  breakdown: TaxBreakdown[];
}

/**
 * Tax breakdown by slab.
 */
export interface TaxBreakdown {
  slab: string;
  amount: number;
  rate: number;
  tax: number;
}

/**
 * GST/VAT calculation result.
 */
export interface IndirectTaxResult {
  taxableValue: number;
  taxRate: number;
  cgst?: number; // India intra-state
  sgst?: number; // India intra-state
  igst?: number; // India inter-state
  vat?: number; // UK/EU
  gst?: number; // Canada/Australia/UAE
  totalTax: number;
  totalAmount: number;
  breakdown: string[];
}

/**
 * User preferences for personalization.
 */
export interface UserPreferences {
  locale: LocaleCode;
  currency: Currency['code'];
  measurementSystem: UnitSystem;
  bmiStandard: 'who' | 'asian-indian';
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  reduceMotion: boolean;
  showSteps: boolean;
  recentCalculators: string[];
  savedCalculations: SavedCalculation[];
}

/**
 * Saved calculation for history/personalization.
 */
export interface SavedCalculation {
  id: string;
  calculatorId: string;
  name: string;
  inputs: Record<string, unknown>;
  result: Record<string, unknown>;
  locale: LocaleCode;
  currency: Currency['code'];
  timestamp: Date;
}

/**
 * Preset chip definition for quick-start values.
 */
export interface CalculatorPreset {
  id: string;
  label: string;
  values: Record<string, number | string>;
  locale?: LocaleCode;
  description?: string;
}

/**
 * Step-by-step calculation step.
 */
export interface CalculationStep {
  stepNumber: number;
  title: string;
  description: string;
  formula?: string;
  result?: string;
  explanation?: string;
  highlighted?: boolean;
}

/**
 * Amortization schedule entry for loans.
 */
export interface AmortizationEntry {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

/**
 * Financial result with locale-aware formatting hints.
 */
export interface FinancialResult {
  value: number;
  formatted: string;
  currency: Currency;
  locale: LocaleCode;
}
