/**
 * Calculator Default Values
 * Consistent starting values across all calculators
 */
export const CALCULATOR_DEFAULTS = {
  // Discount Calculator
  DISCOUNT: {
    originalPrice: 1000,
    discountPercentage: 15,
    taxRate: 8.5,
  },

  // EMI Calculator
  EMI: {
    loanAmount: 500000,
    annualInterestRate: 8.5,
    loanTenure: 10,
  },

  // Salary Calculator
  SALARY: {
    annualSalary: 600000,
    hoursPerWeek: 40,
    weeksPerYear: 52,
    workingDaysPerWeek: 5,
    workingDaysPerYear: 260,
  },

  // Weight Calculators
  WEIGHT: {
    height: 170, // cm
    weight: 70, // kg
    age: 30,
    activityLevel: 'moderate',
  },

  // Scientific Calculator
  SCIENTIFIC: {
    number: '123456789',
    precision: 6,
  },

  // Prime Factorization
  PRIME: {
    number: 120,
    maxNumber: 1000000,
  },

  // Percentage Calculator
  PERCENTAGE: {
    value: 250,
    percentage: 20,
    total: 1000,
  },

  // Trigonometry
  TRIGONOMETRY: {
    angle: 45,
    precision: 4,
  },

  // Length Converter
  LENGTH: {
    value: 100,
    fromUnit: 'cm',
    toUnit: 'inches',
  },

  // Tax Calculator
  TAX: {
    amount: 10000,
    taxRate: 18,
    includesTax: false,
  },
} as const;

/**
 * Conversion Constants
 * All conversion factors in one place
 */
export const CONVERSION_FACTORS = {
  // Length Conversions
  LENGTH: {
    // Base unit: meters
    MM_TO_M: 0.001,
    CM_TO_M: 0.01,
    M_TO_M: 1,
    KM_TO_M: 1000,
    INCH_TO_M: 0.0254,
    FOOT_TO_M: 0.3048,
    YARD_TO_M: 0.9144,
    MILE_TO_M: 1609.344,

    // Common direct conversions
    CM_TO_INCH: 0.393701,
    INCH_TO_CM: 2.54,
    KM_TO_MILE: 0.621371,
    MILE_TO_KM: 1.609344,
    M_TO_FOOT: 3.28084,
  },

  // Weight Conversions
  WEIGHT: {
    // Base unit: kilograms
    G_TO_KG: 0.001,
    KG_TO_KG: 1,
    LB_TO_KG: 0.453592,
    OZ_TO_KG: 0.0283495,

    // Common direct conversions
    KG_TO_LB: 2.20462,
    KG_TO_OZ: 35.274,
  },

  // Temperature Conversions
  TEMPERATURE: {
    CELSIUS_TO_FAHRENHEIT: (c: number) => (c * 9) / 5 + 32,
    FAHRENHEIT_TO_CELSIUS: (f: number) => ((f - 32) * 5) / 9,
    CELSIUS_TO_KELVIN: (c: number) => c + 273.15,
    KELVIN_TO_CELSIUS: (k: number) => k - 273.15,
    FAHRENHEIT_TO_KELVIN: (f: number) => ((f - 32) * 5) / 9 + 273.15,
    KELVIN_TO_FAHRENHEIT: (k: number) => ((k - 273.15) * 9) / 5 + 32,
  },

  // Time Conversions
  TIME: {
    SECOND_TO_MINUTE: 1 / 60,
    MINUTE_TO_HOUR: 1 / 60,
    HOUR_TO_DAY: 1 / 24,
    DAY_TO_WEEK: 1 / 7,
    DAY_TO_MONTH: 1 / 30.44, // average
    DAY_TO_YEAR: 1 / 365.25,

    // Common calculations
    SECONDS_PER_MINUTE: 60,
    MINUTES_PER_HOUR: 60,
    HOURS_PER_DAY: 24,
    DAYS_PER_WEEK: 7,
    DAYS_PER_MONTH: 30.44,
    DAYS_PER_YEAR: 365.25,
    WEEKS_PER_YEAR: 52.18,
  },

  // Financial Constants
  FINANCIAL: {
    MONTHS_PER_YEAR: 12,
    DAYS_PER_YEAR: 365,
    TYPICAL_WORKING_DAYS_PER_YEAR: 260,
    TYPICAL_WORKING_HOURS_PER_WEEK: 40,
  },

  // Mathematical Constants
  MATH: {
    PI: Math.PI,
    E: Math.E,
    GOLDEN_RATIO: 1.618033988749,
    SQRT_2: Math.SQRT2,
    SQRT_1_2: Math.SQRT1_2,
    LN_2: Math.LN2,
    LN_10: Math.LN10,
    LOG_2E: Math.LOG2E,
    LOG_10E: Math.LOG10E,
  },

  // Physical Constants (for scientific calculations)
  PHYSICS: {
    SPEED_OF_LIGHT: 299792458, // m/s
    AVOGADRO_NUMBER: 6.02214076e23,
    PLANCK_CONSTANT: 6.62607015e-34,
    ELEMENTARY_CHARGE: 1.602176634e-19,
    ELECTRON_MASS: 9.1093837015e-31, // kg
    PROTON_MASS: 1.67262192369e-27, // kg
    NEUTRON_MASS: 1.67492749804e-27, // kg
    GRAVITATIONAL_CONSTANT: 6.6743e-11, // m³/kg/s²
    BOLTZMANN_CONSTANT: 1.380649e-23, // J/K
  },
} as const;

/**
 * UI Constants
 * Consistent UI values and breakpoints
 */
export const UI_CONSTANTS = {
  // Animation durations (ms)
  ANIMATION: {
    FAST: 200,
    NORMAL: 300,
    SLOW: 500,
    EXTRA_SLOW: 800,
  },

  // Breakpoints (px)
  BREAKPOINTS: {
    XS: 0,
    SM: 576,
    MD: 768,
    LG: 992,
    XL: 1200,
    XXL: 1400,
  },

  // Z-Index layers
  Z_INDEX: {
    DROPDOWN: 1000,
    STICKY: 1020,
    FIXED: 1030,
    MODAL_BACKDROP: 1040,
    MODAL: 1050,
    POPOVER: 1060,
    TOOLTIP: 1070,
  },

  // Common margins and paddings
  SPACING: {
    XS: 4,
    SM: 8,
    MD: 16,
    LG: 24,
    XL: 32,
    XXL: 48,
  },

  // Border radius values
  RADIUS: {
    SM: 4,
    MD: 8,
    LG: 12,
    XL: 16,
    FULL: 9999,
  },
} as const;

/**
 * Error Messages
 * Standardized error messages
 */
export const ERROR_MESSAGES = {
  REQUIRED: (field: string) => `${field} is required`,
  INVALID_NUMBER: (field: string) => `${field} must be a valid number`,
  POSITIVE_REQUIRED: (field: string) => `${field} must be positive`,
  NEGATIVE_NOT_ALLOWED: (field: string) => `${field} cannot be negative`,
  ZERO_NOT_ALLOWED: (field: string) => `${field} cannot be zero`,
  TOO_LARGE: (field: string, max: number) => `${field} cannot be larger than ${max}`,
  TOO_SMALL: (field: string, min: number) => `${field} cannot be smaller than ${min}`,
  OUT_OF_RANGE: (field: string, min: number, max: number) => `${field} must be between ${min} and ${max}`,

  // Specific calculator errors
  DISCOUNT_TOO_HIGH: 'Discount percentage results in negative price',
  INTEREST_RATE_HIGH: 'Interest rate seems unusually high',
  INVALID_SCIENTIFIC_NOTATION: 'Invalid scientific notation format',
  DIVISION_BY_ZERO: 'Division by zero is not allowed',
  CALCULATION_OVERFLOW: 'Calculation result is too large',
  CALCULATION_UNDERFLOW: 'Calculation result is too small',
} as const;

/**
 * Success Messages
 * Standardized success messages
 */
export const SUCCESS_MESSAGES = {
  CALCULATION_COMPLETE: 'Calculation completed successfully',
  COPIED_TO_CLIPBOARD: 'Copied to clipboard!',
  DATA_SAVED: 'Data saved successfully',
  EXPORT_COMPLETE: 'Export completed',
  IMPORT_COMPLETE: 'Import completed',
} as const;

/**
 * Input Limits
 * Safe limits for different types of inputs
 */
export const INPUT_LIMITS = {
  // General numeric limits
  MAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER,
  MIN_SAFE_INTEGER: Number.MIN_SAFE_INTEGER,
  MAX_DECIMAL_PLACES: 10,

  // Currency limits
  MAX_CURRENCY: 1e12, // 1 trillion
  MIN_CURRENCY: 0,

  // Percentage limits
  MAX_PERCENTAGE: 1000, // Allow up to 1000% for some calculations
  MIN_PERCENTAGE: 0,

  // Interest rate limits
  MAX_INTEREST_RATE: 100,
  MIN_INTEREST_RATE: 0,

  // Time limits
  MAX_YEARS: 100,
  MIN_YEARS: 0,
  MAX_MONTHS: 1200, // 100 years
  MIN_MONTHS: 0,

  // Weight limits (kg)
  MAX_WEIGHT: 1000,
  MIN_WEIGHT: 0.001,

  // Height limits (cm)
  MAX_HEIGHT: 300,
  MIN_HEIGHT: 30,

  // Age limits
  MAX_AGE: 150,
  MIN_AGE: 0,

  // Scientific notation limits
  MAX_SCIENTIFIC_EXPONENT: 308,
  MIN_SCIENTIFIC_EXPONENT: -324,

  // Prime factorization limits
  MAX_PRIME_INPUT: 1000000,
  MIN_PRIME_INPUT: 2,
} as const;

/**
 * Unit Definitions
 * All supported units and their display names
 */
export const UNITS = {
  LENGTH: {
    MM: { name: 'Millimeters', symbol: 'mm', plural: 'millimeters' },
    CM: { name: 'Centimeters', symbol: 'cm', plural: 'centimeters' },
    M: { name: 'Meters', symbol: 'm', plural: 'meters' },
    KM: { name: 'Kilometers', symbol: 'km', plural: 'kilometers' },
    INCH: { name: 'Inches', symbol: 'in', plural: 'inches' },
    FOOT: { name: 'Feet', symbol: 'ft', plural: 'feet' },
    YARD: { name: 'Yards', symbol: 'yd', plural: 'yards' },
    MILE: { name: 'Miles', symbol: 'mi', plural: 'miles' },
  },

  WEIGHT: {
    G: { name: 'Grams', symbol: 'g', plural: 'grams' },
    KG: { name: 'Kilograms', symbol: 'kg', plural: 'kilograms' },
    LB: { name: 'Pounds', symbol: 'lb', plural: 'pounds' },
    OZ: { name: 'Ounces', symbol: 'oz', plural: 'ounces' },
    STONE: { name: 'Stone', symbol: 'st', plural: 'stone' },
    TON: { name: 'Tons', symbol: 't', plural: 'tons' },
  },

  TEMPERATURE: {
    C: { name: 'Celsius', symbol: '°C', plural: 'degrees Celsius' },
    F: { name: 'Fahrenheit', symbol: '°F', plural: 'degrees Fahrenheit' },
    K: { name: 'Kelvin', symbol: 'K', plural: 'kelvin' },
  },

  TIME: {
    SECOND: { name: 'Seconds', symbol: 's', plural: 'seconds' },
    MINUTE: { name: 'Minutes', symbol: 'min', plural: 'minutes' },
    HOUR: { name: 'Hours', symbol: 'h', plural: 'hours' },
    DAY: { name: 'Days', symbol: 'd', plural: 'days' },
    WEEK: { name: 'Weeks', symbol: 'w', plural: 'weeks' },
    MONTH: { name: 'Months', symbol: 'mo', plural: 'months' },
    YEAR: { name: 'Years', symbol: 'yr', plural: 'years' },
  },

  ANGLE: {
    DEGREE: { name: 'Degrees', symbol: '°', plural: 'degrees' },
    RADIAN: { name: 'Radians', symbol: 'rad', plural: 'radians' },
    GRADIAN: { name: 'Gradians', symbol: 'grad', plural: 'gradians' },
  },
} as const;

/**
 * Validation Patterns
 * Regular expressions for common validations
 */
export const VALIDATION_PATTERNS = {
  // Number patterns
  INTEGER: /^[+-]?\d+$/,
  DECIMAL: /^[+-]?\d*\.?\d+$/,
  POSITIVE_INTEGER: /^\d+$/,
  POSITIVE_DECIMAL: /^\d*\.?\d+$/,
  SCIENTIFIC_NOTATION: /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/,

  // Currency patterns
  CURRENCY: /^\d+(\.\d{1,2})?$/,

  // Percentage patterns
  PERCENTAGE: /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)$/,

  // Email and other formats
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[\+]?[\d\s\-\(\)]{10,}$/,
} as const;
