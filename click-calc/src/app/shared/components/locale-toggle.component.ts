import { Component, Output, EventEmitter, Input } from '@angular/core';
import { LocaleConfig, LocaleCode } from '../../shared/interfaces/locale.interfaces';
import { LocaleService } from '../../services/locale.service';

/**
 * LocaleToggleComponent — switches between Indianized (en-IN) and
 * Globalized (en-US, en-GB, en-AU, en-CA, en-AE) locales.
 *
 * Changes currency, number system (lakhs/crores vs millions/billions),
 * measurement system, BMI standard, fiscal year, tax system, and date format.
 */
@Component({
  selector: 'app-locale-toggle',
  standalone: false,
  template: `
    <div
      class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 dark:bg-slate-800/60 p-1 backdrop-blur dark:border-slate-700/40"
    >
      <button
        *ngFor="let loc of locales"
        type="button"
        (click)="selectLocale(loc.code)"
        [class.active]="loc.code === currentLocale.code"
        [class.locale-india]="loc.code === 'en-IN'"
        [class.locale-global]="loc.code !== 'en-IN'"
        class="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors
               active:bg-sky-600 active:text-white active:shadow-sm
               hover:bg-slate-100 dark:hover:bg-slate-700/50
               disabled:opacity-50 disabled:cursor-not-allowed"
        [attr.aria-label]="'Switch to ' + loc.name"
        [attr.aria-pressed]="loc.code === currentLocale.code"
      >
        <span class="font-bold">{{
          loc.code === 'en-IN'
            ? 'IN'
            : loc.code === 'en-US'
              ? 'US'
              : loc.code === 'en-GB'
                ? 'UK'
                : loc.code === 'en-AU'
                  ? 'AU'
                  : loc.code === 'en-CA'
                    ? 'CA'
                    : 'AE'
        }}</span>
      </button>
    </div>

    <div class="mt-1 flex items-center gap-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">
      <span class="flex items-center gap-1">
        <span
          class="w-1.5 h-1.5 rounded-full"
          [class.bg-sky-500]="currentLocale.currency.code === 'INR'"
          [class.bg-blue-500]="currentLocale.currency.code === 'USD'"
          [class.bg-purple-500]="currentLocale.currency.code === 'GBP'"
          [class.bg-indigo-500]="currentLocale.currency.code === 'EUR'"
        ></span>
        {{ currentLocale.currency.symbol }} {{ currentLocale.currency.code }}
      </span>
      <span class="text-slate-400">•</span>
      <span>{{ currentLocale.numberSystem === 'indian' ? 'Lakhs/Crores' : 'Millions/Billions' }}</span>
      <span class="text-slate-400">•</span>
      <span>{{ currentLocale.bmiStandard === 'asian-indian' ? 'Asian BMI' : 'WHO BMI' }}</span>
    </div>
  `,
  styles: [
    `
      .locale-india.active {
        background: linear-gradient(135deg, #ff9933, #138808) !important;
      }
      .locale-global.active {
        background: #0ea5e9 !important;
      }
    `,
  ],
})
export class LocaleToggleComponent {
  @Input() activeLocale?: LocaleConfig;
  @Output() localeChange = new EventEmitter<LocaleCode>();

  locales: LocaleConfig[] = [];

  constructor(private localeService: LocaleService) {
    this.locales = this.localeService.getAvailableLocales();
  }

  get currentLocale(): LocaleConfig {
    return this.localeService.getLocale();
  }

  selectLocale(code: LocaleCode): void {
    this.localeService.setLocale(code);
    this.localeChange.emit(code);
  }
}
