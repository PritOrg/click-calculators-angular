import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { LocaleConfig, LocaleCode, Currency, Month } from '../shared/interfaces/locale.interfaces';

/**
 * LocaleService — single source of truth for Indianized + Globalized behavior.
 *
 * Manages:
 *   • Active locale (en-IN, en-US, en-GB, en-AU, en-CA, en-AE)
 *   • Currency (INR, USD, GBP, EUR, AUD, CAD, AED, JPY)
 *   • Number system (Indian lakhs/crores vs International millions/billions)
 *   • Measurement system (metric / imperial / dual / indian-regional)
 *   • BMI standard (WHO vs Asian-Indian)
 *   • Fiscal year start (April for India, January for most others)
 *   • Tax system (GST-India, VAT-UK, VAT-EU, Sales-Tax-US, etc.)
 *   • Date format
 *   • Digit grouping (Indian 3,2,2 vs International 3,3,3)
 *
 * Persists to localStorage and exposes an Observable for reactive UI updates.
 */
@Injectable({
  providedIn: 'root',
})
export class LocaleService {
  private readonly STORAGE_KEY = 'cc_locale_prefs';

  // ---- Currency definitions ----
  private readonly CURRENCIES: Record<string, Currency> = {
    INR: {
      code: 'INR',
      symbol: '₹',
      symbolNative: 'रुपया',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    USD: {
      code: 'USD',
      symbol: '$',
      symbolNative: 'US Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    GBP: {
      code: 'GBP',
      symbol: '£',
      symbolNative: 'Pound Sterling',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    EUR: {
      code: 'EUR',
      symbol: '€',
      symbolNative: 'Euro',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    AUD: {
      code: 'AUD',
      symbol: 'A$',
      symbolNative: 'Australian Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    CAD: {
      code: 'CAD',
      symbol: 'C$',
      symbolNative: 'Canadian Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    AED: {
      code: 'AED',
      symbol: 'د.إ',
      symbolNative: 'UAE Dirham',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    JPY: {
      code: 'JPY',
      symbol: '¥',
      symbolNative: 'Japanese Yen',
      fractionDigits: 0,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
  };

  // ---- Locale configurations ----
  private readonly LOCALES: Record<LocaleCode, LocaleConfig> = {
    'en-IN': {
      code: 'en-IN',
      name: 'English (India)',
      currency: this.CURRENCIES['INR'],
      numberSystem: 'indian',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'dual',
      bmiStandard: 'asian-indian',
      fiscalYearStart: 4 as Month, // April
      taxSystem: 'gst-india',
      dateFormat: 'dd/MM/yyyy',
      digitGrouping: 'indian',
    },
    'en-US': {
      code: 'en-US',
      name: 'English (United States)',
      currency: this.CURRENCIES['USD'],
      numberSystem: 'international',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'imperial',
      bmiStandard: 'who',
      fiscalYearStart: 1 as Month, // January
      taxSystem: 'sales-tax-us',
      dateFormat: 'MM/dd/yyyy',
      digitGrouping: 'international',
    },
    'en-GB': {
      code: 'en-GB',
      name: 'English (United Kingdom)',
      currency: this.CURRENCIES['GBP'],
      numberSystem: 'international',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'dual',
      bmiStandard: 'who',
      fiscalYearStart: 4 as Month, // April (UK tax year)
      taxSystem: 'vat-uk',
      dateFormat: 'dd/MM/yyyy',
      digitGrouping: 'international',
    },
    'en-AU': {
      code: 'en-AU',
      name: 'English (Australia)',
      currency: this.CURRENCIES['AUD'],
      numberSystem: 'international',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'metric',
      bmiStandard: 'who',
      fiscalYearStart: 7 as Month, // July
      taxSystem: 'gst-australia',
      dateFormat: 'dd/MM/yyyy',
      digitGrouping: 'international',
    },
    'en-CA': {
      code: 'en-CA',
      name: 'English (Canada)',
      currency: this.CURRENCIES['CAD'],
      numberSystem: 'international',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'dual',
      bmiStandard: 'who',
      fiscalYearStart: 1 as Month,
      taxSystem: 'gst-canada',
      dateFormat: 'dd/MM/yyyy',
      digitGrouping: 'international',
    },
    'en-AE': {
      code: 'en-AE',
      name: 'English (UAE)',
      currency: this.CURRENCIES['AED'],
      numberSystem: 'international',
      decimalSeparator: '.',
      thousandSeparator: ',',
      measurementSystem: 'metric',
      bmiStandard: 'who',
      fiscalYearStart: 1 as Month,
      taxSystem: 'gst-uae',
      dateFormat: 'dd/MM/yyyy',
      digitGrouping: 'international',
    },
  };

  private localeSubject = new BehaviorSubject<LocaleConfig>(this.LOCALES['en-IN']);
  public locale$ = this.localeSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        try {
          const code = JSON.parse(saved) as LocaleCode;
          if (this.LOCALES[code]) {
            this.localeSubject.next(this.LOCALES[code]);
          }
        } catch {
          // ignore parse errors, default to en-IN
        }
      }
    }
  }

  /** Get all available locales. */
  getAvailableLocales(): LocaleConfig[] {
    return Object.values(this.LOCALES);
  }

  /** Get current locale config. */
  getLocale(): LocaleConfig {
    return this.localeSubject.value;
  }

  /** Get current locale code. */
  getLocaleCode(): LocaleCode {
    return this.localeSubject.value.code;
  }

  /** Get currency for current locale. */
  getCurrency(): Currency {
    return this.localeSubject.value.currency;
  }

  /** Set locale and persist. */
  setLocale(code: LocaleCode): void {
    const config = this.LOCALES[code];
    if (!config) return;
    this.localeSubject.next(config);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(code));
    }
  }

  /** Check if Indian number system (lakhs/crores). */
  isIndianNumberSystem(): boolean {
    return this.localeSubject.value.numberSystem === 'indian';
  }

  /** Check if Asian-Indian BMI standard. */
  isAsianIndianBMI(): boolean {
    return this.localeSubject.value.bmiStandard === 'asian-indian';
  }

  /** Check if metric measurement system. */
  isMetric(): boolean {
    return (
      this.localeSubject.value.measurementSystem === 'metric' || this.localeSubject.value.measurementSystem === 'dual'
    );
  }

  /** Get fiscal year start month. */
  getFiscalYearStart(): Month {
    return this.localeSubject.value.fiscalYearStart;
  }

  /** Get tax system. */
  getTaxSystem(): LocaleConfig['taxSystem'] {
    return this.localeSubject.value.taxSystem;
  }
}
