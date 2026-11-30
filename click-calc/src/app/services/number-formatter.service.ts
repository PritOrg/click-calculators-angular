import { Injectable } from '@angular/core';
import { LocaleConfig, Currency } from '../shared/interfaces/locale.interfaces';
import { LocaleService } from './locale.service';

/**
 * NumberFormatterService — formats numbers, currency, and percentages
 * according to the active locale.
 *
 * Indian system: ₹1,00,000 (1 lakh), ₹1,00,00,000 (1 crore), grouping 3,2,2
 * International: $100,000 (100 thousand), $100,000,000 (100 million), grouping 3,3,3
 */
@Injectable({
  providedIn: 'root',
})
export class NumberFormatterService {
  constructor(private localeService: LocaleService) {}

  /** Get current locale config. */
  private get locale(): LocaleConfig {
    return this.localeService.getLocale();
  }

  /**
   * Format a number with locale-appropriate digit grouping.
   * Indian: 1,00,000 | International: 100,000
   */
  formatNumber(value: number, decimals: number = 0): string {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    const fixed = abs.toFixed(decimals);
    const [intPart, decPart] = fixed.split('.');

    const grouped =
      this.locale.digitGrouping === 'indian' ? this.groupIndian(intPart) : this.groupInternational(intPart);

    const decimal = decPart && decimals > 0 ? `.${decPart}` : '';
    return `${sign}${grouped}${decimal}`;
  }

  /** Indian digit grouping: 3, then 2, then 2... (1,00,000) */
  private groupIndian(intPart: string): string {
    if (intPart.length <= 3) return intPart;
    const last3 = intPart.slice(-3);
    const rest = intPart.slice(0, -3);
    const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `${groupedRest},${last3}`;
  }

  /** International digit grouping: 3,3,3... (100,000) */
  private groupInternational(intPart: string): string {
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /**
   * Format currency with symbol and fraction digits.
   * Indian: ₹1,00,000.00 | International: $100,000.00
   */
  formatCurrency(value: number, currency?: Currency): string {
    const curr = currency || this.locale.currency;
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    const fixed = abs.toFixed(curr.fractionDigits);
    const [intPart, decPart] = fixed.split('.');

    const grouped =
      this.locale.digitGrouping === 'indian' ? this.groupIndian(intPart) : this.groupInternational(intPart);

    const decimal = decPart && curr.fractionDigits > 0 ? `.${decPart}` : '';
    return `${sign}${curr.symbol}${grouped}${decimal}`;
  }

  /** Format percentage with locale decimal separator. */
  formatPercentage(value: number, decimals: number = 2): string {
    return `${this.formatNumber(value, decimals)}%`;
  }

  /** Format large numbers in lakhs/crores (Indian) or millions/billions (International). */
  formatLargeNumber(value: number, decimals: number = 2): string {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    const isIndian = this.locale.numberSystem === 'indian';

    let formatted: string;
    let unit: string;

    if (isIndian) {
      if (abs >= 10000000) {
        // 1 crore
        formatted = (abs / 10000000).toFixed(decimals);
        unit = ' Cr';
      } else if (abs >= 100000) {
        // 1 lakh
        formatted = (abs / 100000).toFixed(decimals);
        unit = ' Lakh';
      } else {
        formatted = this.formatNumber(abs, decimals);
        unit = '';
      }
    } else {
      if (abs >= 1000000000) {
        // 1 billion
        formatted = (abs / 1000000000).toFixed(decimals);
        unit = ' B';
      } else if (abs >= 1000000) {
        // 1 million
        formatted = (abs / 1000000).toFixed(decimals);
        unit = ' M';
      } else if (abs >= 1000) {
        // 1 thousand
        formatted = (abs / 1000).toFixed(decimals);
        unit = ' K';
      } else {
        formatted = this.formatNumber(abs, decimals);
        unit = '';
      }
    }

    return `${sign}${formatted}${unit}`;
  }

  /** Parse a formatted number string back to a number (handles Indian grouping). */
  parseNumber(str: string): number {
    if (!str) return 0;
    const cleaned = str
      .replace(/[₹$£€¥]/g, '') // currency symbols
      .replace(/,/g, '') // thousand separators
      .replace(/[LakhCrKM B]/gi, '') // unit suffixes (rough)
      .trim();
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  /** Format a number as Indian lakhs/crores string (for display labels). */
  toIndianUnits(value: number): string {
    const abs = Math.abs(value);
    if (abs >= 10000000) return `₹${(abs / 10000000).toFixed(2)} Cr`;
    if (abs >= 100000) return `₹${(abs / 100000).toFixed(2)} Lakh`;
    return `₹${this.formatNumber(abs)}`;
  }

  /** Format a number as International millions/billions string. */
  toInternationalUnits(value: number): string {
    const abs = Math.abs(value);
    if (abs >= 1000000000) return `$${(abs / 1000000000).toFixed(2)} B`;
    if (abs >= 1000000) return `$${(abs / 1000000).toFixed(2)} M`;
    if (abs >= 1000) return `$${(abs / 1000).toFixed(2)} K`;
    return `$${this.formatNumber(abs)}`;
  }
}
