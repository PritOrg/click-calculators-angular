import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-date-fiscal-calculator',
  standalone: false,
  templateUrl: './date-fiscal-calculator.component.html',
  styleUrl: './date-fiscal-calculator.component.css',
})
export class DateFiscalCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  startDate = new Date().toISOString().split('T')[0];
  endDate = new Date().toISOString().split('T')[0];
  includeTime = false;

  daysDiff = 0;
  monthsDiff = 0;
  yearsDiff = 0;
  businessDays = 0;
  dayOfWeek = '';
  fiscalYear = '';
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = '\\text{Date Difference} = \\text{End Date} - \\text{Start Date}';
  substitutedTex = '';
  methodName = 'Date & Fiscal Year Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Calculates the difference between two dates in days, months, and years. Identifies fiscal year based on regional calendar (India: Apr-Mar).';

  commonMistake =
    'Fiscal year differs by country. India uses April-March, US uses Jan-Dec, UK uses April-March for tax.';

  realWorldExample = '2024-01-01 to 2025-03-31: 455 days, 14 months, 1 year. India FY: 2024-25. US FY: 2025.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const s = params['start'];
      const e = params['end'];
      if (s) this.startDate = s;
      if (e) this.endDate = e;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    const now = new Date();
    this.startDate = now.toISOString().split('T')[0];
    now.setMonth(now.getMonth() + 1);
    this.endDate = now.toISOString().split('T')[0];
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.startDate || !this.endDate) {
      this.daysDiff = 0;
      this.monthsDiff = 0;
      this.yearsDiff = 0;
      this.businessDays = 0;
      this.dayOfWeek = '';
      this.fiscalYear = '';
      this.hasResult = false;
      this.errorMessage = 'Please enter both dates.';
      return;
    }

    this.errorMessage = undefined;

    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    if (end < start) {
      this.hasResult = false;
      this.errorMessage = 'End date must be after start date.';
      return;
    }

    const diffTime = end.getTime() - start.getTime();
    this.daysDiff = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const startYear = start.getFullYear();
    const endYear = end.getFullYear();
    const startMonth = start.getMonth();
    const endMonth = end.getMonth();

    this.yearsDiff = endYear - startYear;
    this.monthsDiff = this.yearsDiff * 12 + (endMonth - startMonth);
    if (end.getDate() < start.getDate()) {
      this.monthsDiff--;
    }

    // Business days (Mon-Fri only)
    let businessDays = 0;
    const current = new Date(start);
    while (current <= end) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) businessDays++;
      current.setDate(current.getDate() + 1);
    }
    this.businessDays = businessDays;

    // Day of week for end date
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    this.dayOfWeek = days[end.getDay()];

    // Fiscal year (India: Apr-Mar)
    const fyStart = end.getMonth() >= 3 ? endYear : endYear - 1;
    const fyEnd = fyStart + 1;
    this.fiscalYear = `FY ${fyStart}-${fyEnd.toString().slice(-2)}`;

    this.hasResult = true;

    this.substitutedTex = `\\text{Days} = \\frac{\\text{End Date} - \\text{Start Date}}{86400000} = ${this.daysDiff} \\text{ days} \\quad
       \\text{Fiscal Year (India)} = ${this.fiscalYear}`;

    this.copyText = `From: ${this.startDate} | To: ${this.endDate} | Days: ${this.daysDiff} | Months: ${this.monthsDiff} | Years: ${this.yearsDiff} | Business Days: ${this.businessDays} | FY: ${this.fiscalYear} | Day: ${this.dayOfWeek}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          start: this.startDate,
          end: this.endDate,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('start', this.startDate);
    searchParams.set('end', this.endDate);
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 0): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }
}
