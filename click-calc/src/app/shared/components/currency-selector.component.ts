import { Component, Output, EventEmitter, Input } from '@angular/core';
import { Currency } from '../../shared/interfaces/locale.interfaces';
import { LocaleService } from '../../services/locale.service';

/**
 * CurrencySelectorComponent — allows switching currency independently
 * of locale (e.g., en-IN locale with USD currency for NRI users).
 */
@Component({
  selector: 'app-currency-selector',
  standalone: false,
  template: `
    <div
      class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 dark:bg-slate-800/60 p-1 backdrop-blur dark:border-slate-700/40"
    >
      <button
        *ngFor="let curr of currencies"
        type="button"
        (click)="selectCurrency(curr.code)"
        [class.active]="curr.code === activeCurrency?.code"
        class="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors
               active:bg-sky-600 active:text-white active:shadow-sm
               hover:bg-slate-100 dark:hover:bg-slate-700/50"
        [attr.aria-label]="'Select ' + curr.symbolNative"
        [attr.aria-pressed]="curr.code === activeCurrency?.code"
      >
        <span class="font-bold">{{ curr.symbol }}</span>
      </button>
    </div>

    <div class="mt-1 flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
      <span>{{ activeCurrency?.symbolNative }}</span>
      <span class="text-slate-400">•</span>
      <span>{{ activeCurrency?.fractionDigits }} decimal{{ activeCurrency?.fractionDigits !== 1 ? 's' : '' }}</span>
    </div>
  `,
})
export class CurrencySelectorComponent {
  @Input() activeCurrency?: Currency;
  @Output() currencyChange = new EventEmitter<string>();

  currencies: Currency[] = [
    {
      code: 'INR',
      symbol: '₹',
      symbolNative: 'Indian Rupee',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'USD',
      symbol: '$',
      symbolNative: 'US Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'GBP',
      symbol: '£',
      symbolNative: 'British Pound',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'EUR',
      symbol: '€',
      symbolNative: 'Euro',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'AUD',
      symbol: 'A$',
      symbolNative: 'Australian Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'CAD',
      symbol: 'C$',
      symbolNative: 'Canadian Dollar',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'AED',
      symbol: 'د.إ',
      symbolNative: 'UAE Dirham',
      fractionDigits: 2,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
    {
      code: 'JPY',
      symbol: '¥',
      symbolNative: 'Japanese Yen',
      fractionDigits: 0,
      decimalSeparator: '.',
      thousandSeparator: ',',
    },
  ];

  constructor(private localeService: LocaleService) {
    this.activeCurrency = this.localeService.getCurrency();
  }

  selectCurrency(code: string): void {
    this.currencyChange.emit(code);
  }
}
